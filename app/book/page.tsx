'use client';
import { useState, useMemo, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import Layout from '@/components/layout/Layout';
import FooterSection from '@/components/home/FooterSection';
import { ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { saveBookingDraft, loadBookingDraft, clearBookingDraft, type BookingDraft } from '@/lib/bookingDraft';

// How long to wait after the last change before persisting the draft, so a
// burst of edits (typing, rapid toggles) collapses into a single write.
const DRAFT_SAVE_DEBOUNCE_MS = 400;

// Step components (inline since they depend on state passed as props)
import ServiceStep from '@/components/booking/ServiceStep';
import StylistStep from '@/components/booking/StylistStep';
import DateStep from '@/components/booking/DateStep';
import TimeStep from '@/components/booking/TimeStep';
import DetailsStep from '@/components/booking/DetailsStep';
import PaymentStep from '@/components/booking/PaymentStep';
import ConfirmationStep from '@/components/booking/ConfirmationStep';

const STEPS = 6;
const STEP_LABELS = ['Services', 'Stylist', 'Date', 'Time', 'Details', 'Confirm'];

export default function BookPage() {
  return (
    <Suspense>
      <BookPageInner />
    </Suspense>
  );
}

function BookPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedService = searchParams.get('service') || '';
  const { data: session, status: sessionStatus } = useSession();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedStylistId, setSelectedStylistId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [bookingRef, setBookingRef] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { data: categories } = useQuery({ queryKey: ['book-categories'], queryFn: () => fetch('/api/categories').then(r => r.json()) });
  const { data: allServices } = useQuery({ queryKey: ['book-services'], queryFn: () => fetch('/api/services').then(r => r.json()) });
  const { data: stylists, isFetching: stylistsFetching } = useQuery({
    queryKey: ['book-stylists', selectedServiceIds],
    queryFn: () => fetch(`/api/stylists${selectedServiceIds.length ? `?services=${selectedServiceIds.join(',')}` : ''}`).then(r => r.json()),
  });

  // Drives the Services step's disabled/locked state: which remaining
  // services can still be combined with what's already selected, and — for a
  // combination that's already impossible (e.g. restored from a draft) —
  // which selected services conflict with each other.
  const { data: compatibilityData } = useQuery({
    queryKey: ['service-compatibility', selectedServiceIds],
    queryFn: () => fetch(`/api/services/compatibility?selected=${selectedServiceIds.join(',')}`).then(r => r.json()),
    enabled: selectedServiceIds.length > 0,
  });
  const compatibleServiceIds: string[] | null = selectedServiceIds.length > 0 ? (compatibilityData?.compatibleServiceIds ?? null) : null;
  const conflictingPairs: [string, string][] = compatibilityData?.conflictingPairs ?? [];

  // Once the stylist list has settled for the current service selection, an
  // empty result means no single stylist on staff can perform every selected
  // service — a combination problem, not "everyone is busy". Block progress
  // right at the Services step instead of letting the customer click through
  // to Time and see every slot look booked.
  const noEligibleStylist = selectedServiceIds.length > 0 && !stylistsFetching && Array.isArray(stylists) && stylists.length === 0;

  // Surface the incompatibility once, right when it appears — not on every
  // re-render while it's still true (e.g. unrelated state updates on step 1).
  const noEligibleStylistToasted = useRef(false);
  useEffect(() => {
    if (noEligibleStylist) {
      if (!noEligibleStylistToasted.current) {
        toast.error('No stylist is available for this combination of services.');
        noEligibleStylistToasted.current = true;
      }
    } else {
      noEligibleStylistToasted.current = false;
    }
  }, [noEligibleStylist]);

  // Restore an in-progress booking (whether saved before an auth redirect or
  // from ordinary autosave on a prior visit/refresh). Waits for the session
  // to resolve so the draft's owner can be checked — a draft must only come
  // back for the guest (or user) it was saved for, never across a logout and
  // never for a different account. Gates autosave via draftHydrated below so
  // a blank initial render can never overwrite a not-yet-restored draft.
  const restoredDraftRef = useRef(false);
  const [draftHydrated, setDraftHydrated] = useState(false);
  // Mirrors draftHydrated for the mount/unmount-only effect below, which
  // must always see the current value rather than the one from its first
  // render (a plain state read in a []-deps effect closure would go stale).
  const draftHydratedRef = useRef(false);
  draftHydratedRef.current = draftHydrated;
  useEffect(() => {
    if (restoredDraftRef.current || sessionStatus === 'loading') return;
    restoredDraftRef.current = true;
    const draft = loadBookingDraft(session?.user?.id ?? null);
    if (draft) {
      setStep(draft.step);
      setSelectedCategoryId(draft.selectedCategoryId);
      setSelectedServiceIds(draft.selectedServiceIds);
      setSelectedStylistId(draft.selectedStylistId);
      setSelectedDate(new Date(draft.selectedDate));
      setSelectedTime(draft.selectedTime);
      setCustomerName(draft.customerName);
      setCustomerPhone(draft.customerPhone);
      setCustomerEmail(draft.customerEmail);
      setSpecialRequests(draft.specialRequests);
      setCouponCode(draft.couponCode);
      setCouponApplied(draft.couponApplied);
      setDiscountAmount(draft.discountAmount);
    }
    setDraftHydrated(true);
  }, [sessionStatus, session?.user?.id]);

  // Only a draft with real progress is worth keeping — an untouched step-1
  // form would just be clutter, and clearing it here means backing out all
  // selections (or a fresh visit that never went anywhere) leaves no stale
  // draft behind.
  const hasDraftProgress = step > 1 || selectedServiceIds.length > 0 || !!customerName || !!customerPhone || !!customerEmail || !!specialRequests || couponApplied;

  // Mirrors the latest state into refs so the debounce timer and the
  // unload/unmount flush (below) always persist the most recent values
  // without needing every field in their own effect dependencies.
  const draftSnapshotRef = useRef<{ hasProgress: boolean; draft: BookingDraft; ownerId: string | null }>();
  draftSnapshotRef.current = {
    hasProgress: hasDraftProgress,
    ownerId: session?.user?.id ?? null,
    draft: {
      step,
      selectedCategoryId,
      selectedServiceIds,
      selectedStylistId,
      selectedDate: selectedDate.toISOString(),
      selectedTime,
      customerName,
      customerPhone,
      customerEmail,
      specialRequests,
      couponCode,
      couponApplied,
      discountAmount,
    },
  };
  // Set once the booking is confirmed or the customer explicitly cancels —
  // stops any further autosave/flush from resurrecting a draft that was just
  // intentionally cleared.
  const draftPersistenceDisabledRef = useRef(false);

  const persistDraftNow = () => {
    const snapshot = draftSnapshotRef.current;
    if (!snapshot) return;
    if (snapshot.hasProgress) saveBookingDraft(snapshot.draft, snapshot.ownerId);
    else clearBookingDraft();
  };

  // Debounced autosave: any change to services, stylist, date, time,
  // customer details, coupon, or step schedules a single write after a
  // short quiet period, so rapid edits don't hammer localStorage.
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => {
    if (!draftHydrated || draftPersistenceDisabledRef.current) return;
    clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(persistDraftNow, DRAFT_SAVE_DEBOUNCE_MS);
    return () => clearTimeout(saveTimeoutRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftHydrated, step, selectedCategoryId, selectedServiceIds, selectedStylistId, selectedDate, selectedTime, customerName, customerPhone, customerEmail, specialRequests, couponCode, couponApplied, discountAmount, session?.user?.id]);

  // Flush any pending debounced save immediately when the tab is closing
  // (beforeunload/pagehide) or when this page is left via client-side
  // navigation (unmount) — otherwise a change made just before leaving could
  // be lost since the debounce timer hadn't fired yet.
  useEffect(() => {
    const flushNow = () => {
      if (!draftHydratedRef.current || draftPersistenceDisabledRef.current) return;
      clearTimeout(saveTimeoutRef.current);
      persistDraftNow();
    };
    window.addEventListener('beforeunload', flushNow);
    window.addEventListener('pagehide', flushNow);
    return () => {
      window.removeEventListener('beforeunload', flushNow);
      window.removeEventListener('pagehide', flushNow);
      flushNow();
    };
    // Intentionally mount/unmount only — flushNow reads current values via
    // refs, which are always kept current regardless of which render's
    // closure ends up running.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-fill profile — uses the functional setState form so it never
  // clobbers values already restored from a saved draft (or typed by the
  // user) regardless of which resolves first.
  useEffect(() => {
    if (!session?.user?.id) return;
    fetch('/api/profile').then(r => r.json()).then(data => {
      if (data.name) setCustomerName(prev => prev || data.name);
      if (data.phone) setCustomerPhone(prev => prev || data.phone);
      if (data.email) setCustomerEmail(prev => prev || data.email);
    }).catch(() => {});
  }, [session?.user?.id]);

  // Pre-select service from URL param
  useEffect(() => {
    if (!preselectedService || !allServices?.length) return;
    const match = allServices.find((s: any) => s.name.toLowerCase().includes(preselectedService.toLowerCase()));
    if (match) setSelectedServiceIds([match.id]);
  }, [preselectedService, allServices]);

  const services = useMemo(() => !selectedCategoryId ? allServices ?? [] : (allServices ?? []).filter((s: any) => s.categoryId === selectedCategoryId), [allServices, selectedCategoryId]);
  const selectedServices = useMemo(() => (allServices ?? []).filter((s: any) => selectedServiceIds.includes(s.id)), [allServices, selectedServiceIds]);
  const totalPrice = useMemo(() => selectedServices.reduce((sum: number, s: any) => sum + s.price, 0), [selectedServices]);
  const totalDuration = useMemo(() => selectedServices.reduce((sum: number, s: any) => sum + s.durationMinutes, 0), [selectedServices]);

  const canProceed = useMemo(() => {
    if (step === 1) return selectedServiceIds.length > 0 && !stylistsFetching && !noEligibleStylist;
    if (step === 4) return selectedTime !== null;
    if (step === 5) return !!customerName.trim() && !!customerPhone.trim();
    return true;
  }, [step, selectedServiceIds, selectedTime, customerName, customerPhone, stylistsFetching, noEligibleStylist]);

  const handleApplyCoupon = async (code?: string) => {
    const codeToApply = code ?? couponCode;
    if (!codeToApply) return;
    const res = await fetch('/api/coupons/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: codeToApply, amount: totalPrice }) });
    const data = await res.json();
    if (!res.ok) { toast.error(data.error || 'Invalid coupon'); return; }
    setCouponCode(codeToApply);
    setDiscountAmount(data.discount);
    setCouponApplied(true);
    toast.success(`Coupon applied! ₹${data.discount} off`);
  };

  const saveDraftAndRedirectToLogin = () => {
    saveBookingDraft({
      step,
      selectedCategoryId,
      selectedServiceIds,
      selectedStylistId,
      selectedDate: selectedDate.toISOString(),
      selectedTime,
      customerName,
      customerPhone,
      customerEmail,
      specialRequests,
      couponCode,
      couponApplied,
      discountAmount,
    }, session?.user?.id ?? null);
    router.push(`/auth?callbackUrl=${encodeURIComponent('/book')}`);
  };

  const handleSubmit = async () => {
    if (submitting || !selectedTime) return;
    // The session can still be resolving right after the client-side
    // navigation back from /auth (SessionProvider hasn't finished its fetch
    // yet). Treating "loading" as "unauthenticated" here would bounce an
    // already-logged-in user back to /auth a second time. Just wait — this
    // resolves in a beat, well before the draft-restore + a manual click.
    if (sessionStatus === 'loading') return;
    // Browsing, selecting, and filling in details never requires an account —
    // only actually creating the booking does. Gate right here, at the last
    // possible moment, rather than on page load.
    if (!session?.user?.id) {
      saveDraftAndRedirectToLogin();
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: selectedServiceIds[0] ?? null,
          service_ids: selectedServiceIds,
          stylist_id: selectedStylistId,
          booking_date: selectedDate.toISOString().split('T')[0],
          booking_time: selectedTime,
          duration_minutes: totalDuration,
          amount: Math.max(0, totalPrice - discountAmount),
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail || null,
          special_requests: specialRequests || null,
          coupon_code: couponApplied ? couponCode : null,
          discount_amount: discountAmount || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          // Session expired between page load and submit — same recovery as
          // the pre-flight check above.
          saveDraftAndRedirectToLogin();
          return;
        }
        toast.error(data.error || 'Something went wrong');
        if (res.status === 409) {
          // Someone else took the slot between selection and submit — send the
          // customer back to pick a new time instead of leaving them stuck on
          // a payment step for a booking that can never succeed.
          setSelectedTime(null);
          setDirection(-1);
          setStep(4);
        }
        return;
      }
      // Stop the debounce timer and disable further autosaves before
      // clearing — otherwise a save already in flight from an edit made
      // moments before submitting (e.g. applying a coupon) could fire after
      // this and resurrect the draft we just completed.
      draftPersistenceDisabledRef.current = true;
      clearTimeout(saveTimeoutRef.current);
      clearBookingDraft();
      setBookingRef(data.bookingRef);
      setIsConfirmed(true);
    } catch { toast.error('Something went wrong. Please try again.'); }
    finally { setSubmitting(false); }
  };

  const handleCancelBooking = () => {
    if (!window.confirm('Cancel this booking? Your selections will be discarded.')) return;
    draftPersistenceDisabledRef.current = true;
    clearTimeout(saveTimeoutRef.current);
    clearBookingDraft();
    router.push('/');
  };

  const handleBookAnother = () => {
    // Re-enable autosave for the new session this starts.
    draftPersistenceDisabledRef.current = false;
    clearTimeout(saveTimeoutRef.current);
    clearBookingDraft();
    setStep(1);
    setDirection(1);
    setSelectedCategoryId(null);
    setSelectedServiceIds([]);
    setSelectedStylistId(null);
    setSelectedDate(new Date());
    setSelectedTime(null);
    setSpecialRequests('');
    setCouponCode('');
    setCouponApplied(false);
    setDiscountAmount(0);
    setBookingRef('');
    setIsConfirmed(false);
  };

  if (isConfirmed) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-[520px]">
            <ConfirmationStep bookingRef={bookingRef} selectedServices={selectedServices} selectedDate={selectedDate} selectedTime={selectedTime} customerName={customerName} finalAmount={Math.max(0, totalPrice - discountAmount)} onBookAnother={handleBookAnother} />
          </div>
        </div>
        <FooterSection />
      </Layout>
    );
  }

  const renderStep = () => {
    switch (step) {
      case 1: return <ServiceStep categories={categories} services={services} selectedCategoryId={selectedCategoryId} selectedServiceIds={selectedServiceIds} selectedServices={selectedServices} onCategorySelect={setSelectedCategoryId} onToggleService={(id: string) => setSelectedServiceIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])} totalDuration={totalDuration} totalPrice={totalPrice} noEligibleStylist={noEligibleStylist} compatibleServiceIds={compatibleServiceIds} conflictingPairs={conflictingPairs} />;
      case 2: return <StylistStep stylists={stylists} selectedStylistId={selectedStylistId} onSelect={setSelectedStylistId} />;
      case 3: return <DateStep selectedDate={selectedDate} onDateSelect={(d: Date) => { setSelectedDate(d); setSelectedTime(null); }} />;
      case 4: return <TimeStep selectedDate={selectedDate} selectedTime={selectedTime} onTimeSelect={setSelectedTime} totalDuration={totalDuration} selectedStylistId={selectedStylistId} selectedServiceIds={selectedServiceIds} />;
      case 5: return <DetailsStep customerName={customerName} customerPhone={customerPhone} customerEmail={customerEmail} specialRequests={specialRequests} onNameChange={setCustomerName} onPhoneChange={setCustomerPhone} onEmailChange={setCustomerEmail} onRequestsChange={setSpecialRequests} />;
      case 6: return <PaymentStep selectedServices={selectedServices} selectedDate={selectedDate} selectedTime={selectedTime} customerName={customerName} totalDuration={totalDuration} totalPrice={totalPrice} discount={discountAmount} couponCode={couponCode} onCouponChange={setCouponCode} onApplyCoupon={handleApplyCoupon} couponApplied={couponApplied} submitting={submitting} onSubmit={handleSubmit} />;
      default: return null;
    }
  };

  return (
    <Layout>
      <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="sticky top-[72px] lg:top-24 z-10 px-6 py-4" style={{ backgroundColor: 'var(--bg-overlay)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border-default)' }}>
          <div className="max-w-[600px] mx-auto">
            <div className="flex justify-between items-center mb-2.5">
              <span className="font-body text-xs uppercase tracking-widest" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Step {step} of {STEPS}</span>
              <div className="flex items-center gap-3">
                <span className="font-body text-xs" style={{ color: 'var(--clay)', fontWeight: 500 }}>{STEP_LABELS[step - 1]}</span>
                <button type="button" onClick={handleCancelBooking} className="font-body text-xs uppercase tracking-wider transition-opacity hover:opacity-70" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                  Cancel
                </button>
              </div>
            </div>
            <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-default)' }}>
              <motion.div className="h-full rounded-full" style={{ backgroundColor: 'var(--clay)' }} animate={{ width: `${(step / STEPS) * 100}%` }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          </div>
        </div>
        <div className="max-w-[600px] mx-auto px-6 pt-8 pb-40">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: direction * 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: direction * -20 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="fixed left-0 right-0 px-6 py-4 bottom-14 md:bottom-0" style={{ backgroundColor: 'var(--bg-overlay)', backdropFilter: 'blur(12px)', borderTop: '1px solid var(--border-default)', zIndex: 1036 }}>
          <div className="max-w-[600px] mx-auto flex gap-3">
            {step > 1 && (
              <button onClick={() => { setDirection(-1); setStep(s => s - 1); }} className="flex items-center gap-1 font-body text-sm px-5 rounded-full min-h-[52px] transition-all" style={{ border: '1.5px solid var(--border-default)', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-surface)' }}>
                <ChevronLeft size={16} /> Back
              </button>
            )}
            <button onClick={() => { if (step < STEPS) { setDirection(1); setStep(s => s + 1); } else handleSubmit(); }} disabled={!canProceed || submitting || (step === STEPS && sessionStatus === 'loading')}
              className="flex-1 font-body uppercase rounded-full min-h-[52px] transition-all disabled:opacity-40 hover:opacity-90 active:scale-[0.99]"
              style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 600, fontSize: 12, letterSpacing: '0.12em' }}>
              {submitting ? 'Processing...' : step === STEPS && sessionStatus === 'loading' ? 'Loading...' : step === STEPS ? `Confirm — ₹${Math.max(0, totalPrice - discountAmount).toLocaleString('en-IN')}` : 'Continue'}
            </button>
          </div>
        </div>
      </div>
      <div className="pb-40">
        <FooterSection />
      </div>
    </Layout>
  );
}

// Persists an in-progress booking across page refreshes, tab closes, and the
// redirect to /auth, so a customer never has to redo service/stylist/date/
// time/detail selection. It's looked up by a single well-known key (no
// per-user namespacing), so it must never be handed back to a different
// identity than the one it was saved for, and must never outlive its
// expiry window or survive a logout.
const BOOKING_DRAFT_KEY = 'lumiere-booking-draft';

// Generous enough to cover a customer closing the tab and returning later the
// same day (or restarting the browser), short enough that a long-abandoned
// draft won't resurrect a stale service/stylist/date selection.
const DRAFT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export type BookingDraft = {
  step: number;
  selectedCategoryId: string | null;
  selectedServiceIds: string[];
  selectedStylistId: string | null;
  selectedDate: string;
  selectedTime: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  specialRequests: string;
  couponCode: string;
  couponApplied: boolean;
  discountAmount: number;
};

type StoredBookingDraft = BookingDraft & {
  // The signed-in user id at save time, or null if saved while a guest.
  ownerId: string | null;
  savedAt: number;
};

export function saveBookingDraft(draft: BookingDraft, ownerId: string | null) {
  try {
    const stored: StoredBookingDraft = { ...draft, ownerId, savedAt: Date.now() };
    localStorage.setItem(BOOKING_DRAFT_KEY, JSON.stringify(stored));
  } catch {}
}

// currentUserId is the signed-in user's id, or null if the visitor is not
// authenticated. A draft only ever comes back for the same identity it was
// saved under (guest -> guest, or the same user id), or for a guest draft
// being claimed right after logging in — never across a logout, and never
// for a different user. Unlike a one-shot token, a valid draft is left in
// place so it keeps coming back across repeated refreshes; it's overwritten
// by the next autosave and removed by clearBookingDraft on completion,
// explicit cancellation, logout, or expiry.
export function loadBookingDraft(currentUserId: string | null): BookingDraft | null {
  try {
    const raw = localStorage.getItem(BOOKING_DRAFT_KEY);
    if (!raw) return null;
    const draft: StoredBookingDraft = JSON.parse(raw);
    const isExpired = typeof draft.savedAt !== 'number' || Date.now() - draft.savedAt > DRAFT_MAX_AGE_MS;
    const sameOwner = draft.ownerId === currentUserId;
    const guestDraftClaimedAfterLogin = draft.ownerId === null && currentUserId !== null;
    if (isExpired || !(sameOwner || guestDraftClaimedAfterLogin)) {
      // Never leave an expired or wrong-owner draft sitting around — it can
      // never be validly restored for this identity anyway.
      localStorage.removeItem(BOOKING_DRAFT_KEY);
      return null;
    }
    const { ownerId, savedAt, ...rest } = draft;
    return rest;
  } catch {
    return null;
  }
}

export function clearBookingDraft() {
  try {
    localStorage.removeItem(BOOKING_DRAFT_KEY);
  } catch {}
}

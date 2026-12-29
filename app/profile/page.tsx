'use client';
import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/layout/Layout';
import FadeUp from '@/components/ui/FadeUp';
import { User, CalendarDays, Star, Heart, CreditCard, Users, Settings, LogOut, Pencil, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { clearBookingDraft } from '@/lib/bookingDraft';

type Tab = 'dashboard' | 'bookings' | 'loyalty' | 'saved' | 'membership' | 'referral' | 'settings';
type Profile = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  birthday: string | null;
  loyaltyPoints: number | null;
  membershipTier: string | null;
  membershipExpiry: string | null;
  totalSpent: number | null;
  notificationEmail: boolean | null;
  notificationSms: boolean | null;
  notificationPush: boolean | null;
  referralCode: string | null;
  role: string | null;
  createdAt: string | null;
};
type ProfileForm = {
  name: string;
  phone: string;
  birthday: string;
  notificationEmail: boolean;
  notificationSms: boolean;
  notificationPush: boolean;
};
type Booking = {
  id: string;
  bookingRef: string;
  bookingDate: string;
  bookingTime: string;
  amount: number | string | null;
  status: string;
  serviceName: string | null;
};

const tabs: { key: Tab; label: string; icon: typeof User }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: User },
  { key: 'bookings', label: 'Bookings', icon: CalendarDays },
  { key: 'loyalty', label: 'Loyalty', icon: Star },
  { key: 'saved', label: 'Saved', icon: Heart },
  { key: 'membership', label: 'Membership', icon: CreditCard },
  { key: 'referral', label: 'Referral', icon: Users },
  { key: 'settings', label: 'Settings', icon: Settings },
];

const emptyProfileForm: ProfileForm = {
  name: '',
  phone: '',
  birthday: '',
  notificationEmail: true,
  notificationSms: false,
  notificationPush: false,
};

const toProfileForm = (profile?: Profile): ProfileForm => ({
  name: profile?.name || '',
  phone: profile?.phone || '',
  birthday: profile?.birthday || '',
  notificationEmail: profile?.notificationEmail ?? true,
  notificationSms: profile?.notificationSms ?? false,
  notificationPush: profile?.notificationPush ?? false,
});

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<ProfileForm>(emptyProfileForm);
  const { data: session, status } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => { if (status === 'unauthenticated') router.push('/auth'); }, [status, router]);

  const { data: profile } = useQuery<Profile>({ queryKey: ['profile'], queryFn: () => fetch('/api/profile').then(r => r.json()), enabled: !!session });
  const { data: bookings } = useQuery<Booking[]>({
    queryKey: ['my-bookings'],
    queryFn: async () => {
      const res = await fetch('/api/bookings');
      const data: unknown = await res.json().catch(() => []);
      if (!res.ok) {
        const message = data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
          ? data.error
          : 'Failed to load bookings';
        throw new Error(message);
      }
      return Array.isArray(data) ? data as Booking[] : [];
    },
    enabled: !!session,
  });
  const { data: loyaltyTx } = useQuery({ queryKey: ['loyalty-tx'], queryFn: () => fetch('/api/loyalty').then(r => r.json()), enabled: !!session && activeTab === 'loyalty' });

  useEffect(() => {
    if (profile && !isEditingProfile) setProfileForm(toProfileForm(profile));
  }, [profile, isEditingProfile]);

  const updateProfile = useMutation({
    mutationFn: async (values: ProfileForm) => {
      const name = values.name.trim();
      if (!name) throw new Error('Name is required');
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone: values.phone.trim() || null,
          birthday: values.birthday || null,
          notificationEmail: values.notificationEmail,
          notificationSms: values.notificationSms,
          notificationPush: values.notificationPush,
        }),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => null);
        throw new Error(error?.error || 'Failed to update profile');
      }
      return res.json() as Promise<Profile>;
    },
    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(['profile'], updatedProfile);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setProfileForm(toProfileForm(updatedProfile));
      setIsEditingProfile(false);
      toast.success('Profile updated');
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to update profile');
    },
  });

  const handleLogout = async () => { clearBookingDraft(); await signOut({ callbackUrl: '/' }); toast.success('Logged out'); };
  const getGreeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
  const inputStyle = { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)', borderColor: 'var(--gold-border)' };
  const handleEditProfile = () => { setProfileForm(toProfileForm(profile)); setIsEditingProfile(true); };
  const handleCancelProfile = () => { setProfileForm(toProfileForm(profile)); setIsEditingProfile(false); };
  const setProfileField = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => {
    setProfileForm(prev => ({ ...prev, [key]: value }));
  };
  const safeBookings = Array.isArray(bookings) ? bookings : [];
  const upcomingBookings = safeBookings
    .filter((b) => b.status === 'confirmed' && new Date(b.bookingDate) >= new Date())
    .slice(0, 3);

  if (status === 'loading' || !session) return null;

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-6">
          <div className="md:w-56 shrink-0">
            <div className="flex md:flex-col overflow-x-auto md:overflow-visible scrollbar-hide gap-1 pb-2 md:pb-0">
              {tabs.map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)} className="flex items-center gap-2 px-4 py-2.5 rounded-lg whitespace-nowrap min-h-[44px] transition-all font-body text-[13px]"
                  style={{ backgroundColor: activeTab === tab.key ? 'var(--gold-subtle)' : 'transparent', color: activeTab === tab.key ? 'var(--gold)' : 'var(--text-secondary)' }}>
                  <tab.icon size={16} />{tab.label}
                </button>
              ))}
              <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2.5 rounded-lg min-h-[44px] font-body text-[13px] md:mt-2" style={{ color: 'var(--error-text)' }}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            {activeTab === 'dashboard' && (
              <FadeUp>
                <h2 className="font-display text-[28px] md:text-[36px] mb-6" style={{ color: 'var(--text-primary)' }}>{getGreeting()}, {profile?.name?.split(' ')[0] || 'there'}! ✦</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
                  {[
                    { label: 'Loyalty Points', value: profile?.loyaltyPoints || 0, color: 'var(--gold)' },
                    { label: 'Total Spent', value: `₹${Number(profile?.totalSpent || 0).toLocaleString('en-IN')}`, color: 'var(--text-primary)' },
                    { label: 'Membership', value: profile?.membershipTier === 'none' ? 'None' : (profile?.membershipTier || 'None'), color: 'var(--gold)' },
                    { label: 'Bookings', value: safeBookings.length, color: 'var(--text-primary)' },
                  ].map((s, i) => (
                    <div key={i} className="rounded-xl p-4 border text-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                      <span className="font-display font-semibold text-[18px] sm:text-[24px] block break-words" style={{ color: s.color }}>{s.value}</span>
                      <span className="font-caption text-[10px] uppercase tracking-[1px]" style={{ color: 'var(--text-muted)' }}>{s.label}</span>
                    </div>
                  ))}
                </div>
                <h3 className="font-logo text-[12px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>Upcoming Bookings</h3>
                {upcomingBookings.length > 0 ? (
                  upcomingBookings.map((b) => (
                  <div key={b.id} className="rounded-xl p-4 border mb-3 flex justify-between items-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                    <div>
                      <span className="font-display text-[16px] block" style={{ color: 'var(--text-primary)' }}>{b.serviceName || 'Service'}</span>
                      <span className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>{format(new Date(b.bookingDate), 'EEE, MMM d')} · {b.bookingTime}</span>
                    </div>
                    <span className="font-caption text-[10px] uppercase tracking-[1px] px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--gold-subtle)', color: 'var(--gold)' }}>{b.status}</span>
                  </div>
                  ))
                ) : (
                  <p className="font-body text-[14px]" style={{ color: 'var(--text-muted)' }}>No upcoming bookings</p>
                )}
              </FadeUp>
            )}
            {activeTab === 'bookings' && (
              <FadeUp>
                <h2 className="font-display text-[28px] mb-6" style={{ color: 'var(--text-primary)' }}>My Bookings</h2>
                {safeBookings.length === 0 && <p className="font-body text-[14px]" style={{ color: 'var(--text-muted)' }}>No bookings yet.</p>}
                <div className="space-y-3">
                  {safeBookings.map((b) => (
                    <div key={b.id} className="rounded-xl p-4 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-display text-[18px] block" style={{ color: 'var(--text-primary)' }}>{b.serviceName || 'Service'}</span>
                          <span className="font-caption text-[10px] uppercase tracking-[1px]" style={{ color: 'var(--text-muted)' }}>{b.bookingRef}</span>
                        </div>
                        <span className="font-caption text-[10px] uppercase tracking-[1px] px-2 py-1 rounded-full"
                          style={{ backgroundColor: b.status === 'confirmed' ? 'var(--gold-subtle)' : b.status === 'completed' ? 'rgba(76,175,128,0.1)' : 'rgba(224,92,92,0.1)', color: b.status === 'confirmed' ? 'var(--gold)' : b.status === 'completed' ? 'var(--success-text)' : 'var(--error-text)' }}>
                          {b.status}
                        </span>
                      </div>
                      <div className="flex gap-4 font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                        <span>{format(new Date(b.bookingDate), 'MMM d, yyyy')}</span>
                        <span>{b.bookingTime}</span>
                        <span>₹{Number(b.amount).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </FadeUp>
            )}
            {activeTab === 'loyalty' && (
              <FadeUp>
                <h2 className="font-display text-[28px] mb-2" style={{ color: 'var(--text-primary)' }}>Loyalty Points</h2>
                <span className="font-display font-semibold text-[48px] block mb-6" style={{ color: 'var(--gold)' }}>{(profile?.loyaltyPoints || 0).toLocaleString('en-IN')}</span>
                <div className="w-full h-2 rounded-full mb-8" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                  <div className="h-full rounded-full" style={{ backgroundColor: 'var(--gold)', width: `${Math.min(100, ((profile?.loyaltyPoints || 0) / 2000) * 100)}%` }} />
                </div>
                <h3 className="font-logo text-[12px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>Transaction History</h3>
                <div className="space-y-2">
                  {loyaltyTx?.map((tx: any) => (
                    <div key={tx.id} className="flex justify-between items-center py-3 border-b" style={{ borderColor: 'var(--gold-border)' }}>
                      <div><span className="font-body text-[14px] block" style={{ color: 'var(--text-primary)' }}>{tx.description}</span><span className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>{format(new Date(tx.createdAt!), 'MMM d, yyyy')}</span></div>
                      <span className="font-display font-semibold text-[18px]" style={{ color: tx.type === 'redeemed' ? 'var(--error-text)' : 'var(--success-text)' }}>{tx.type === 'redeemed' ? '-' : '+'}{tx.points}</span>
                    </div>
                  ))}
                  {(!loyaltyTx || loyaltyTx.length === 0) && <p className="font-body text-[14px]" style={{ color: 'var(--text-muted)' }}>No transactions yet.</p>}
                </div>
              </FadeUp>
            )}
            {activeTab === 'referral' && (
              <FadeUp>
                <h2 className="font-display text-[28px] mb-4" style={{ color: 'var(--text-primary)' }}>Refer & Earn</h2>
                <p className="font-body text-[14px] mb-6" style={{ color: 'var(--text-secondary)' }}>Share your referral code with friends. When they sign up and book, you both earn 200 loyalty points!</p>
                <div className="rounded-xl p-5 border flex items-center justify-between" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                  <span className="font-logo text-[18px] tracking-[3px]" style={{ color: 'var(--gold)' }}>{profile?.referralCode || '...'}</span>
                  <button onClick={() => { navigator.clipboard.writeText(profile?.referralCode || ''); toast.success('Referral code copied!'); }} className="font-logo text-[10px] uppercase tracking-[2px] px-4 py-2 rounded-full min-h-[44px]" style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>Copy</button>
                </div>
              </FadeUp>
            )}
            {activeTab === 'settings' && (
              <FadeUp>
                <div className="flex items-center justify-between gap-3 mb-6">
                  <h2 className="font-display text-[28px]" style={{ color: 'var(--text-primary)' }}>Settings</h2>
                  {!isEditingProfile && (
                    <button onClick={handleEditProfile} className="font-logo text-[10px] uppercase tracking-[2px] px-4 py-2 rounded-full min-h-[44px] flex items-center gap-2" style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
                      <Pencil size={14} /> Edit
                    </button>
                  )}
                </div>
                <div className="space-y-4">
                  <div className="rounded-xl p-5 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                    <form onSubmit={(e) => { e.preventDefault(); updateProfile.mutate(profileForm); }}>
                      <h4 className="font-logo text-[11px] uppercase tracking-[2px] mb-3" style={{ color: 'var(--gold)' }}>Personal Info</h4>
                      <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                          <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Name</span>
                          {isEditingProfile ? (
                            <input value={profileForm.name} onChange={e => setProfileField('name', e.target.value)} className="w-full sm:w-72 h-10 px-3 rounded-lg border font-body text-[14px] focus:outline-none" style={inputStyle} />
                          ) : (
                            <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{profile?.name}</span>
                          )}
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                          <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Email</span>
                          <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{profile?.email}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                          <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Phone</span>
                          {isEditingProfile ? (
                            <input value={profileForm.phone} onChange={e => setProfileField('phone', e.target.value)} className="w-full sm:w-72 h-10 px-3 rounded-lg border font-body text-[14px] focus:outline-none" style={inputStyle} />
                          ) : (
                            <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{profile?.phone || 'Not set'}</span>
                          )}
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                          <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Birthday</span>
                          {isEditingProfile ? (
                            <input type="date" value={profileForm.birthday} onChange={e => setProfileField('birthday', e.target.value)} className="w-full sm:w-72 h-10 px-3 rounded-lg border font-body text-[14px] focus:outline-none" style={inputStyle} />
                          ) : (
                            <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{profile?.birthday || 'Not set'}</span>
                          )}
                        </div>
                      </div>

                      <h4 className="font-logo text-[11px] uppercase tracking-[2px] mt-6 mb-3" style={{ color: 'var(--gold)' }}>Notifications</h4>
                      <div className="space-y-3">
                        {[
                          { key: 'notificationEmail' as const, label: 'Email' },
                          { key: 'notificationSms' as const, label: 'SMS' },
                          { key: 'notificationPush' as const, label: 'Push' },
                        ].map(item => (
                          <label key={item.key} className="flex items-center justify-between gap-4">
                            <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                            {isEditingProfile ? (
                              <input type="checkbox" checked={profileForm[item.key]} onChange={e => setProfileField(item.key, e.target.checked)} className="h-5 w-5 accent-[#A07C2E]" />
                            ) : (
                              <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{profile?.[item.key] ? 'On' : 'Off'}</span>
                            )}
                          </label>
                        ))}
                      </div>

                      {isEditingProfile && (
                        <div className="flex flex-col sm:flex-row gap-3 mt-6">
                          <button type="submit" disabled={updateProfile.isPending} className="font-logo text-[10px] uppercase tracking-[2px] px-5 py-2 rounded-full min-h-[44px] flex items-center justify-center gap-2 disabled:opacity-60" style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
                            <Save size={14} /> {updateProfile.isPending ? 'Saving' : 'Save'}
                          </button>
                          <button type="button" onClick={handleCancelProfile} disabled={updateProfile.isPending} className="font-logo text-[10px] uppercase tracking-[2px] px-5 py-2 rounded-full min-h-[44px] flex items-center justify-center gap-2 border disabled:opacity-60" style={{ borderColor: 'var(--gold-border)', color: 'var(--text-secondary)' }}>
                            <X size={14} /> Cancel
                          </button>
                        </div>
                      )}
                    </form>
                  </div>
                </div>
              </FadeUp>
            )}
            {activeTab === 'saved' && <FadeUp><h2 className="font-display text-[28px] mb-6" style={{ color: 'var(--text-primary)' }}>Saved Looks</h2><p className="font-body text-[14px]" style={{ color: 'var(--text-muted)' }}>Save looks from our gallery to create your personal mood board.</p></FadeUp>}
            {activeTab === 'membership' && (
              <FadeUp>
                <h2 className="font-display text-[28px] mb-6" style={{ color: 'var(--text-primary)' }}>Membership Card</h2>
                {profile?.membershipTier && profile.membershipTier !== 'none' ? (
                  <div className="rounded-2xl p-6 relative overflow-hidden max-w-sm" style={{ background: profile.membershipTier === 'gold' ? 'linear-gradient(135deg, #A07C2E 0%, #E2C275 50%, #C9A84C 100%)' : profile.membershipTier === 'platinum' ? 'linear-gradient(135deg, #2C3E50 0%, #8FA5B7 50%, #4A6B8A 100%)' : 'linear-gradient(135deg, #6B6B6B 0%, #A8A8A8 50%, #7B7B7B 100%)' }}>
                    <span className="font-logo text-[14px] tracking-[4px] text-white/80 block">✦ LUXE</span>
                    <span className="font-display text-[24px] text-white block mt-4">{profile.name}</span>
                    <span className="font-logo text-[11px] uppercase tracking-[3px] text-white/70 block mt-1">{profile.membershipTier} Member</span>
                    <span className="font-body text-[11px] text-white/50 block mt-6">ID: {profile.id?.slice(0, 8).toUpperCase()}</span>
                  </div>
                ) : (
                  <div><p className="font-body text-[14px] mb-4" style={{ color: 'var(--text-muted)' }}>You don't have an active membership.</p><a href="/membership" className="font-logo text-[11px] uppercase tracking-[2px] px-6 py-3 rounded-full inline-block" style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>Explore Plans →</a></div>
                )}
              </FadeUp>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

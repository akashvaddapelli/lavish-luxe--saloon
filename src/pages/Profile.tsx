import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { User, CalendarDays, Star, Heart, CreditCard, Users, Settings, LogOut } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import FadeUp from '@/components/ui/FadeUp';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

type Tab = 'dashboard' | 'bookings' | 'loyalty' | 'saved' | 'membership' | 'referral' | 'settings';

const tabs: { key: Tab; label: string; icon: typeof User }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: User },
  { key: 'bookings', label: 'Bookings', icon: CalendarDays },
  { key: 'loyalty', label: 'Loyalty', icon: Star },
  { key: 'saved', label: 'Saved', icon: Heart },
  { key: 'membership', label: 'Membership', icon: CreditCard },
  { key: 'referral', label: 'Referral', icon: Users },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [userId, setUserId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) navigate('/auth');
      else setUserId(data.user.id);
    });
  }, [navigate]);

  const { data: profile } = useQuery({
    queryKey: ['profile', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  const { data: bookings } = useQuery({
    queryKey: ['my-bookings', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('bookings').select('*, services(name)').eq('user_id', userId!).order('created_at', { ascending: false }).limit(20);
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  const { data: loyaltyTx } = useQuery({
    queryKey: ['loyalty-tx', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('loyalty_transactions').select('*').eq('user_id', userId!).order('created_at', { ascending: false }).limit(20);
      if (error) throw error;
      return data;
    },
    enabled: !!userId && activeTab === 'loyalty',
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success('Logged out');
    navigate('/');
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (!userId) return null;

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-6">
          {/* Sidebar / Mobile Tabs */}
          <div className="md:w-56 shrink-0">
            <div className="flex md:flex-col overflow-x-auto md:overflow-visible scrollbar-hide gap-1 pb-2 md:pb-0">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg whitespace-nowrap min-h-[44px] transition-all font-body text-[13px]"
                  style={{
                    backgroundColor: activeTab === tab.key ? 'var(--gold-subtle)' : 'transparent',
                    color: activeTab === tab.key ? 'var(--gold)' : 'var(--text-secondary)',
                  }}
                >
                  <tab.icon size={16} />
                  {tab.label}
                </button>
              ))}
              <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2.5 rounded-lg min-h-[44px] font-body text-[13px] mt-2"
                style={{ color: 'var(--error)' }}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {activeTab === 'dashboard' && (
              <FadeUp>
                <h2 className="font-display text-[28px] md:text-[36px] mb-6" style={{ color: 'var(--text-primary)' }}>
                  {getGreeting()}, {profile?.full_name?.split(' ')[0] || 'there'}! ✦
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
                  {[
                    { label: 'Loyalty Points', value: profile?.loyalty_points || 0, color: 'var(--gold)' },
                    { label: 'Total Spent', value: `₹${Number(profile?.total_spent || 0).toLocaleString('en-IN')}`, color: 'var(--text-primary)' },
                    { label: 'Membership', value: profile?.membership_tier === 'none' ? 'None' : (profile?.membership_tier || 'None'), color: 'var(--gold)' },
                    { label: 'Bookings', value: bookings?.length || 0, color: 'var(--text-primary)' },
                  ].map((s, i) => (
                    <div key={i} className="rounded-xl p-4 border text-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                      <span className="font-display font-semibold text-[24px] block" style={{ color: s.color }}>{s.value}</span>
                      <span className="font-caption text-[10px] uppercase tracking-[1px]" style={{ color: 'var(--text-muted)' }}>{s.label}</span>
                    </div>
                  ))}
                </div>

                {/* Upcoming */}
                <h3 className="font-logo text-[12px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>Upcoming Bookings</h3>
                {bookings?.filter(b => b.status === 'confirmed' && new Date(b.booking_date) >= new Date()).slice(0, 3).map(b => (
                  <div key={b.id} className="rounded-xl p-4 border mb-3 flex justify-between items-center"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                    <div>
                      <span className="font-display text-[16px] block" style={{ color: 'var(--text-primary)' }}>{(b.services as any)?.name || 'Service'}</span>
                      <span className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>{format(new Date(b.booking_date), 'EEE, MMM d')} · {b.booking_time}</span>
                    </div>
                    <span className="font-caption text-[10px] uppercase tracking-[1px] px-2 py-1 rounded-full"
                      style={{ backgroundColor: 'var(--gold-subtle)', color: 'var(--gold)' }}>{b.status}</span>
                  </div>
                )) || <p className="font-body text-[14px]" style={{ color: 'var(--text-muted)' }}>No upcoming bookings</p>}
              </FadeUp>
            )}

            {activeTab === 'bookings' && (
              <FadeUp>
                <h2 className="font-display text-[28px] mb-6" style={{ color: 'var(--text-primary)' }}>My Bookings</h2>
                {bookings?.length === 0 && <p className="font-body text-[14px]" style={{ color: 'var(--text-muted)' }}>No bookings yet.</p>}
                <div className="space-y-3">
                  {bookings?.map(b => (
                    <div key={b.id} className="rounded-xl p-4 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-display text-[18px] block" style={{ color: 'var(--text-primary)' }}>{(b.services as any)?.name || 'Service'}</span>
                          <span className="font-caption text-[10px] uppercase tracking-[1px]" style={{ color: 'var(--text-muted)' }}>{b.booking_ref}</span>
                        </div>
                        <span className="font-caption text-[10px] uppercase tracking-[1px] px-2 py-1 rounded-full"
                          style={{
                            backgroundColor: b.status === 'confirmed' ? 'var(--gold-subtle)' : b.status === 'completed' ? 'rgba(76,175,128,0.1)' : 'rgba(224,92,92,0.1)',
                            color: b.status === 'confirmed' ? 'var(--gold)' : b.status === 'completed' ? 'var(--success)' : 'var(--error)',
                          }}>{b.status}</span>
                      </div>
                      <div className="flex gap-4 font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                        <span>{format(new Date(b.booking_date), 'MMM d, yyyy')}</span>
                        <span>{b.booking_time}</span>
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
                <span className="font-display font-semibold text-[48px] block mb-6" style={{ color: 'var(--gold)' }}>
                  {(profile?.loyalty_points || 0).toLocaleString('en-IN')}
                </span>
                <div className="w-full h-2 rounded-full mb-8" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                  <div className="h-full rounded-full" style={{ backgroundColor: 'var(--gold)', width: `${Math.min(100, ((profile?.loyalty_points || 0) / 2000) * 100)}%` }} />
                </div>
                <h3 className="font-logo text-[12px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>Transaction History</h3>
                <div className="space-y-2">
                  {loyaltyTx?.map(tx => (
                    <div key={tx.id} className="flex justify-between items-center py-3 border-b" style={{ borderColor: 'var(--gold-border)' }}>
                      <div>
                        <span className="font-body text-[14px] block" style={{ color: 'var(--text-primary)' }}>{tx.description}</span>
                        <span className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>{format(new Date(tx.created_at!), 'MMM d, yyyy')}</span>
                      </div>
                      <span className="font-display font-semibold text-[18px]" style={{ color: tx.type === 'redeemed' ? 'var(--error)' : 'var(--success)' }}>
                        {tx.type === 'redeemed' ? '-' : '+'}{tx.points}
                      </span>
                    </div>
                  ))}
                  {(!loyaltyTx || loyaltyTx.length === 0) && <p className="font-body text-[14px]" style={{ color: 'var(--text-muted)' }}>No transactions yet.</p>}
                </div>
              </FadeUp>
            )}

            {activeTab === 'saved' && (
              <FadeUp>
                <h2 className="font-display text-[28px] mb-6" style={{ color: 'var(--text-primary)' }}>Saved Looks</h2>
                <p className="font-body text-[14px]" style={{ color: 'var(--text-muted)' }}>Save looks from our gallery to create your personal mood board. Visit the gallery to start saving!</p>
              </FadeUp>
            )}

            {activeTab === 'membership' && (
              <FadeUp>
                <h2 className="font-display text-[28px] mb-6" style={{ color: 'var(--text-primary)' }}>Membership Card</h2>
                {profile?.membership_tier && profile.membership_tier !== 'none' ? (
                  <div className="rounded-2xl p-6 relative overflow-hidden max-w-sm"
                    style={{
                      background: profile.membership_tier === 'gold' ? 'linear-gradient(135deg, #A07C2E 0%, #E2C275 50%, #C9A84C 100%)'
                        : profile.membership_tier === 'platinum' ? 'linear-gradient(135deg, #2C3E50 0%, #8FA5B7 50%, #4A6B8A 100%)'
                        : 'linear-gradient(135deg, #6B6B6B 0%, #A8A8A8 50%, #7B7B7B 100%)',
                    }}>
                    <span className="font-logo text-[14px] tracking-[4px] text-white/80 block">✦ LUXE</span>
                    <span className="font-display text-[24px] text-white block mt-4">{profile.full_name}</span>
                    <span className="font-logo text-[11px] uppercase tracking-[3px] text-white/70 block mt-1">{profile.membership_tier} Member</span>
                    <span className="font-body text-[11px] text-white/50 block mt-6">ID: {profile.id.slice(0, 8).toUpperCase()}</span>
                  </div>
                ) : (
                  <div>
                    <p className="font-body text-[14px] mb-4" style={{ color: 'var(--text-muted)' }}>You don't have an active membership.</p>
                    <a href="/membership" className="font-logo text-[11px] uppercase tracking-[2px] px-6 py-3 rounded-full inline-block"
                      style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>Explore Plans →</a>
                  </div>
                )}
              </FadeUp>
            )}

            {activeTab === 'referral' && (
              <FadeUp>
                <h2 className="font-display text-[28px] mb-4" style={{ color: 'var(--text-primary)' }}>Refer & Earn</h2>
                <p className="font-body text-[14px] mb-6" style={{ color: 'var(--text-secondary)' }}>
                  Share your referral code with friends. When they sign up and book, you both earn 200 loyalty points!
                </p>
                <div className="rounded-xl p-5 border flex items-center justify-between" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                  <span className="font-logo text-[18px] tracking-[3px]" style={{ color: 'var(--gold)' }}>{profile?.referral_code || '...'}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(profile?.referral_code || '');
                      toast.success('Referral code copied! 📋');
                    }}
                    className="font-logo text-[10px] uppercase tracking-[2px] px-4 py-2 rounded-full min-h-[44px]"
                    style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}
                  >
                    Copy
                  </button>
                </div>
              </FadeUp>
            )}

            {activeTab === 'settings' && (
              <FadeUp>
                <h2 className="font-display text-[28px] mb-6" style={{ color: 'var(--text-primary)' }}>Settings</h2>
                <div className="space-y-4">
                  <div className="rounded-xl p-5 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                    <h4 className="font-logo text-[11px] uppercase tracking-[2px] mb-3" style={{ color: 'var(--gold)' }}>Personal Info</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between"><span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Name</span><span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{profile?.full_name}</span></div>
                      <div className="flex justify-between"><span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Email</span><span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{profile?.email}</span></div>
                      <div className="flex justify-between"><span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Phone</span><span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{profile?.phone || 'Not set'}</span></div>
                    </div>
                  </div>

                  <div className="rounded-xl p-5 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                    <h4 className="font-logo text-[11px] uppercase tracking-[2px] mb-3" style={{ color: 'var(--gold)' }}>Notifications</h4>
                    {['Email', 'SMS', 'Push'].map(n => (
                      <div key={n} className="flex justify-between items-center py-2">
                        <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{n} Notifications</span>
                        <div className="w-10 h-5 rounded-full" style={{ backgroundColor: 'var(--gold)' }}>
                          <div className="w-4 h-4 rounded-full bg-white mt-0.5 ml-5" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </FadeUp>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

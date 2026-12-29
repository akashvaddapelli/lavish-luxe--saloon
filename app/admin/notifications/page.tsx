'use client';
import { Component, ReactNode, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminLayout from '@/components/admin/AdminLayout';
import { format } from 'date-fns';
import {
  Send, Check, Mail, MessageSquare, Bell, X, Eye, Loader2, RotateCw,
  Scissors, CalendarDays, Clock, Hash, AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DOMPurify from 'dompurify';

const CHANNELS = ['email', 'push'] as const;
type Channel = typeof CHANNELS[number];

const STATUS_COLORS: Record<string, string> = {
  sent: '#3D6A2D', failed: '#C0392B', skipped: '#8A8A8A', pending: '#B07A4F',
};

const CHANNEL_ICONS: Record<string, typeof Mail> = { email: Mail, sms: MessageSquare, push: Bell };

type NotificationLog = {
  id: string;
  type: string;
  status: string;
  message: string;
  title: string;
  targetEmail: string | null;
  provider?: string | null;
  errorMessage?: string | null;
  createdAt: string | null;
};

// Notification messages are stored as simple formatting HTML (see app/api/bookings/route.ts),
// so history needs to render markup rather than escape it. Sanitize with a tight allowlist
// before using dangerouslySetInnerHTML to avoid XSS from admin-composed or malformed content.
function sanitizeMessageHtml(message: string): string {
  return DOMPurify.sanitize(message, { ALLOWED_TAGS: ['br', 'strong', 'b', 'em', 'i', 'p', 'span'], ALLOWED_ATTR: [] });
}

function formatSentAt(createdAt: string | null): string {
  if (!createdAt) return '—';
  const date = new Date(createdAt);
  return Number.isNaN(date.getTime()) ? '—' : format(date, 'MMM d, h:mm a');
}

// Booking notifications (see app/api/bookings/route.ts) encode fields as
// "<strong>Label:</strong> value" lines joined by <br>. Parsing these out lets the
// history render a compact structured preview instead of a wall of raw HTML.
function extractField(html: string, label: string): string | null {
  const match = html.match(new RegExp(`<strong>${label}:</strong>\\s*([^<]*)`, 'i'));
  return match ? match[1].trim() : null;
}

function getBookingPreview(html: string): { service: string; date: string; time: string; reference: string } | null {
  const service = extractField(html, 'Service');
  const date = extractField(html, 'Date');
  const time = extractField(html, 'Time');
  const reference = extractField(html, 'Reference') ?? extractField(html, 'Booking ID');
  if (service && date && time && reference) return { service, date, time, reference };
  return null;
}

// Isolates the history list so a single malformed row can't take down the whole page
// (including the Compose panel), which has no other error boundary above it.
class HistoryErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: unknown) {
    console.error('[admin/notifications] failed to render notification history:', error);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center font-body text-sm" style={{ color: 'var(--text-muted)' }}>
          Couldn&apos;t display notification history.
        </div>
      );
    }
    return this.props.children;
  }
}

function ChannelIcon({ channel }: { channel: string }) {
  const Icon = CHANNEL_ICONS[channel] ?? Bell;
  return (
    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--clay-subtle)' }}>
      <Icon size={14} style={{ color: 'var(--clay)' }} />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status] ?? '#8A8A8A';
  return (
    <span
      className="font-body text-[11px] px-2 py-0.5 rounded-full capitalize flex-shrink-0 whitespace-nowrap"
      style={{ backgroundColor: `${color}18`, color, fontWeight: 500 }}
    >
      {status || 'unknown'}
    </span>
  );
}

function BookingPreview({ preview }: { preview: { service: string; date: string; time: string; reference: string } }) {
  const rows = [
    { icon: Scissors, label: 'Service', value: preview.service },
    { icon: CalendarDays, label: 'Date', value: preview.date },
    { icon: Clock, label: 'Time', value: preview.time },
    { icon: Hash, label: 'Reference', value: preview.reference },
  ];
  return (
    <div className="flex flex-col gap-1 mt-2">
      {rows.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-center gap-1.5 min-w-0 font-body text-xs" style={{ color: 'var(--text-secondary)' }}>
          <Icon size={11} style={{ color: 'var(--text-muted)' }} className="flex-shrink-0" />
          <span className="flex-shrink-0" style={{ color: 'var(--text-muted)' }}>{label}:</span>
          <span className="truncate flex-1 min-w-0" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{value}</span>
        </div>
      ))}
    </div>
  );
}

function NotificationCard({ notification, onView }: { notification: NotificationLog; onView: () => void }) {
  const bookingPreview = getBookingPreview(String(notification.message ?? ''));

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onView}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onView(); } }}
      className="p-4 rounded-xl cursor-pointer transition-colors focus:outline-none"
      style={{ border: '1px solid var(--border-default)', backgroundColor: 'var(--bg-elevated)' }}
    >
      <div className="flex items-start gap-3">
        <ChannelIcon channel={notification.type} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-body text-sm truncate flex-1 min-w-0" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
              {notification.title || 'Notification'}
            </span>
            <StatusBadge status={notification.status} />
          </div>
          <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
            <span className="font-body text-xs truncate flex-1 min-w-0" style={{ color: 'var(--text-secondary)' }}>{notification.targetEmail || '—'}</span>
            <span className="font-body text-xs flex-shrink-0" style={{ color: 'var(--text-muted)' }}>·</span>
            <span className="font-body text-xs flex-shrink-0" style={{ color: 'var(--text-muted)' }}>{formatSentAt(notification.createdAt)}</span>
          </div>

          {bookingPreview ? (
            <BookingPreview preview={bookingPreview} />
          ) : (
            <p
              className="font-body text-xs mt-2 line-clamp-4"
              style={{ color: 'var(--text-secondary)', overflowWrap: 'break-word' }}
              dangerouslySetInnerHTML={{ __html: sanitizeMessageHtml(String(notification.message ?? '')) }}
            />
          )}

          {notification.status === 'failed' && notification.errorMessage && (
            <div className="flex items-start gap-1.5 mt-2">
              <AlertCircle size={11} style={{ color: STATUS_COLORS.failed }} className="flex-shrink-0 mt-0.5" />
              <span className="font-body text-xs line-clamp-2" style={{ color: STATUS_COLORS.failed }}>{notification.errorMessage}</span>
            </div>
          )}

          <button
            type="button"
            onClick={e => { e.stopPropagation(); onView(); }}
            className="flex items-center gap-1 font-body text-xs mt-2.5"
            style={{ color: 'var(--clay)', fontWeight: 500 }}
          >
            <Eye size={12} /> View details
          </button>
        </div>
      </div>
    </div>
  );
}

function NotificationDetailsModal({ notification, onClose }: { notification: NotificationLog; onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const Icon = CHANNEL_ICONS[notification.type] ?? Bell;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl flex flex-col"
        style={{ backgroundColor: 'var(--bg-surface)', maxHeight: '85vh' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 p-5 border-b flex-shrink-0" style={{ borderColor: 'var(--border-default)' }}>
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--clay-subtle)' }}>
              <Icon size={16} style={{ color: 'var(--clay)' }} />
            </div>
            <div className="min-w-0">
              <h2 className="font-headline text-lg truncate" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{notification.title || 'Notification'}</h2>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <StatusBadge status={notification.status} />
                <span className="font-body text-xs capitalize" style={{ color: 'var(--text-muted)' }}>{notification.type}</span>
                {notification.provider && (
                  <span className="font-body text-xs" style={{ color: 'var(--text-muted)' }}>via {notification.provider}</span>
                )}
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1.5 rounded-lg flex-shrink-0" style={{ color: 'var(--text-secondary)' }}>
            <X size={18} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <span className="font-body text-[11px] uppercase tracking-wide block mb-0.5" style={{ color: 'var(--text-muted)' }}>Recipient</span>
              <span className="font-body text-sm break-all" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{notification.targetEmail || '—'}</span>
            </div>
            <div>
              <span className="font-body text-[11px] uppercase tracking-wide block mb-0.5" style={{ color: 'var(--text-muted)' }}>Sent</span>
              <span className="font-body text-sm" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{formatSentAt(notification.createdAt)}</span>
            </div>
          </div>

          {notification.status === 'failed' && notification.errorMessage && (
            <div className="flex items-start gap-2 p-3 rounded-lg mb-4" style={{ backgroundColor: `${STATUS_COLORS.failed}12` }}>
              <AlertCircle size={14} style={{ color: STATUS_COLORS.failed }} className="flex-shrink-0 mt-0.5" />
              <span className="font-body text-xs" style={{ color: STATUS_COLORS.failed }}>{notification.errorMessage}</span>
            </div>
          )}

          <span className="font-body text-[11px] uppercase tracking-wide block mb-1.5" style={{ color: 'var(--text-muted)' }}>Message</span>
          <div
            className="font-body text-sm rounded-lg p-4"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)', overflowWrap: 'break-word' }}
            dangerouslySetInnerHTML={{ __html: sanitizeMessageHtml(String(notification.message ?? '')) }}
          />
        </div>
      </div>
    </div>
  );
}

export default function AdminNotifications() {
  const [channels, setChannels] = useState<Channel[]>(['email']);
  const [targetEmail, setTargetEmail] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [selected, setSelected] = useState<NotificationLog | null>(null);

  const { data: history, refetch, isFetching } = useQuery({
    queryKey: ['admin-notif-history'],
    queryFn: () => fetch('/api/admin/notifications').then(r => r.json()),
  });

  const toggleChannel = (c: Channel) =>
    setChannels(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);

  const handleSend = async () => {
    if (!title || !message) { toast.error('Title and message are required'); return; }
    if (!targetEmail) { toast.error('Recipient email is required'); return; }
    if (channels.length === 0) { toast.error('Select at least one channel'); return; }
    setSending(true);
    try {
      const res = await fetch('/api/admin/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetEmail, title, message, channels }),
      });
      if (!res.ok) { const d = await res.json(); toast.error(d.error || 'Failed to send'); return; }
      toast.success('Notification sent');
      setTitle(''); setMessage(''); setTargetEmail(''); setChannels(['email']);
      refetch();
    } catch { toast.error('Failed to send'); }
    finally { setSending(false); }
  };

  const chipStyle = (active: boolean) => ({
    backgroundColor: active ? 'var(--clay-subtle)' : 'var(--bg-elevated)',
    color: active ? 'var(--clay)' : 'var(--text-secondary)',
    border: `1.5px solid ${active ? 'var(--clay-border)' : 'transparent'}`,
    fontWeight: active ? 500 : 400,
  } as React.CSSProperties);

  const inputStyle = { backgroundColor: 'var(--bg-input)', border: '1.5px solid var(--border-default)', color: 'var(--text-primary)' } as React.CSSProperties;
  const disabled = sending || !title || !message || !targetEmail || channels.length === 0;

  return (
    <AdminGuard>
      <AdminLayout>
        <div className="max-w-[1100px] mx-auto">
          <div className="mb-8">
            <h1 className="font-headline text-2xl mb-1" style={{ color: 'var(--text-primary)', fontWeight: 600, letterSpacing: '0.04em' }}>Notifications</h1>
            <p className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>Send manual notifications and review delivery history</p>
          </div>

          <div className="grid lg:grid-cols-[360px_1fr] gap-6 items-start">
            <div className="rounded-xl p-5 space-y-4 lg:sticky lg:top-6" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
              <h2 className="font-body text-sm" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Compose</h2>

              <div>
                <label className="font-body text-xs block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Channel</label>
                <div className="flex gap-2">
                  {CHANNELS.map(c => (
                    <button key={c} type="button" disabled={sending} aria-pressed={channels.includes(c)} onClick={() => toggleChannel(c)} className="font-body text-xs px-4 py-2 rounded-full capitalize min-h-[36px] flex items-center gap-1.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed" style={chipStyle(channels.includes(c))}>
                      {channels.includes(c) && <Check size={11} strokeWidth={2.5} />}
                      {c}
                    </button>
                  ))}
                </div>
                {channels.length > 0 ? (
                  <p className="font-body text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>Selected: {channels.join(', ')}</p>
                ) : (
                  <p className="font-body text-xs mt-1.5" style={{ color: '#C0392B' }}>No channel selected — pick at least one</p>
                )}
              </div>

              <div>
                <label className="font-body text-xs block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Recipient Email</label>
                <input disabled={sending} value={targetEmail} onChange={e => setTargetEmail(e.target.value)} placeholder="user@email.com" className="w-full h-10 px-3 rounded-xl font-body text-sm focus:outline-none disabled:opacity-60" style={inputStyle} />
              </div>

              <div>
                <label className="font-body text-xs block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Title</label>
                <input disabled={sending} value={title} onChange={e => setTitle(e.target.value)} placeholder="Notification title" className="w-full h-10 px-3 rounded-xl font-body text-sm focus:outline-none disabled:opacity-60" style={inputStyle} />
              </div>

              <div>
                <label className="font-body text-xs block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Message</label>
                <textarea disabled={sending} value={message} onChange={e => setMessage(e.target.value)} rows={4} placeholder="Your message..." className="w-full px-3 py-2.5 rounded-xl font-body text-sm focus:outline-none resize-none disabled:opacity-60" style={inputStyle} />
              </div>

              <button onClick={handleSend} disabled={disabled} className="w-full flex items-center justify-center gap-2 font-body text-sm py-3 rounded-full min-h-[48px] disabled:opacity-40 disabled:cursor-not-allowed transition-opacity" style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}>
                {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                {sending ? 'Sending…' : 'Send Notification'}
              </button>
            </div>

            <div className="min-w-0">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-body text-sm" style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                  Sent History {history?.length ? <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({history.length})</span> : null}
                </h2>
                <button
                  type="button"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  aria-label="Refresh history"
                  className="p-1.5 rounded-lg transition-transform disabled:opacity-50"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <RotateCw size={14} className={isFetching ? 'animate-spin' : ''} />
                </button>
              </div>

              <div
                className="rounded-xl overflow-hidden flex flex-col"
                style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)', height: 'calc(100vh - 15rem)', minHeight: 420 }}
              >
                {!history?.length ? (
                  <div className="p-8 text-center font-body text-sm m-auto" style={{ color: 'var(--text-muted)' }}>No notifications sent yet</div>
                ) : (
                  <HistoryErrorBoundary>
                    <div className="flex-1 overflow-y-auto p-3 space-y-3">
                      {history.map((n: NotificationLog) => (
                        <NotificationCard key={n.id} notification={n} onView={() => setSelected(n)} />
                      ))}
                    </div>
                  </HistoryErrorBoundary>
                )}
              </div>
            </div>
          </div>
        </div>

        {selected && <NotificationDetailsModal notification={selected} onClose={() => setSelected(null)} />}
      </AdminLayout>
    </AdminGuard>
  );
}

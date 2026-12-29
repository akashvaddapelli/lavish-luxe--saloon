'use client';
import { Suspense, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { getProviders, getSession, signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

// Only allow same-origin relative paths as a post-login redirect target — a
// bare `callbackUrl` query param would otherwise let an attacker send users
// to an external site (open redirect) via a crafted login link.
function getSafeCallbackUrl(url: string | null): string {
  if (!url || !url.startsWith('/') || url.startsWith('//')) return '/';
  return url;
}

const loginSchema = z.object({ email: z.string().email('Please enter a valid email'), password: z.string().min(1, 'Password is required') });
const signupSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128, 'Password must be at most 128 characters'),
  full_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
});
type LoginForm = z.infer<typeof loginSchema>;
type SignupForm = z.infer<typeof signupSchema>;

const inputStyles: React.CSSProperties = { height: 56, borderRadius: 16, border: '1px solid rgba(47,33,26,0.2)', backgroundColor: '#FAF5EF', paddingLeft: 20, paddingRight: 16, color: '#2F211A', fontWeight: 400, fontSize: 15, outline: 'none', transition: 'border-color 0.3s ease, box-shadow 0.3s ease' };
const onFocus = (e: React.FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = 'rgba(47,33,26,0.45)'; e.target.style.boxShadow = '0 0 0 4px rgba(176,122,79,0.1)'; };
const onBlur = (e: React.FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = 'rgba(47,33,26,0.2)'; e.target.style.boxShadow = 'none'; };

export default function AuthPage() {
  return (
    <Suspense>
      <AuthPageInner />
    </Suspense>
  );
}

function AuthPageInner() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleAuthEnabled, setGoogleAuthEnabled] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallbackUrl = searchParams.get('callbackUrl');
  const callbackUrl = getSafeCallbackUrl(rawCallbackUrl);
  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const signupForm = useForm<SignupForm>({ resolver: zodResolver(signupSchema) });

  // An explicit callbackUrl always wins (e.g. an admin resuming a booking
  // shouldn't get yanked to /admin). /admin is only the default landing page
  // for admins when no callbackUrl was requested. signIn({redirect:false})
  // doesn't return role, so re-fetch the session once it's populated.
  const redirectAfterAuth = async () => {
    if (rawCallbackUrl) { router.push(callbackUrl); return; }
    const session = await getSession();
    const role = (session?.user as any)?.role;
    router.push(role === 'admin' ? '/admin' : callbackUrl);
  };

  useEffect(() => {
    let mounted = true;

    getProviders()
      .then(providers => {
        if (mounted) setGoogleAuthEnabled(Boolean(providers?.google));
      })
      .catch(() => {
        if (mounted) setGoogleAuthEnabled(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleLogin = async (data: LoginForm) => {
    setLoading(true);
    const result = await signIn('credentials', { email: data.email, password: data.password, redirect: false });
    setLoading(false);
    if (result?.code === 'RateLimited') toast.error('Too many login attempts. Please try again later.');
    else if (result?.error) toast.error('Invalid email or password');
    else { toast.success('Welcome back!'); await redirectAfterAuth(); }
  };

  const handleSignup = async (data: SignupForm) => {
    setLoading(true);
    const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: data.email, password: data.password, full_name: data.full_name }) });
    const json = await res.json();
    if (!res.ok) { toast.error(json.error || 'Registration failed'); setLoading(false); return; }
    const result = await signIn('credentials', { email: data.email, password: data.password, redirect: false });
    setLoading(false);
    if (result?.error) toast.error('Account created — please sign in');
    else { toast.success('Welcome to LUMIÈRE!'); await redirectAfterAuth(); }
  };

  const handleGoogle = () => signIn('google', { callbackUrl });

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 -mt-24 max-[1023px]:-mt-[72px]" style={{ backgroundColor: '#F2E8DC' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="w-full" style={{ maxWidth: 480 }}>
        <Link href="/" className="flex items-center gap-2 mb-8 min-h-[44px] transition-opacity hover:opacity-70" style={{ color: '#6C5A50' }}>
          <ArrowLeft size={18} /><span className="font-body text-[14px]" style={{ fontWeight: 400 }}>Back to Home</span>
        </Link>
        <div className="p-6 sm:p-12" style={{ backgroundColor: '#FFFFFF', borderRadius: 32, boxShadow: '0 20px 60px rgba(47,33,26,0.08)' }}>
          <div className="text-center mb-8">
            <Link href="/" className="font-headline inline-block transition-opacity hover:opacity-70" style={{ fontSize: 32, letterSpacing: 2, color: '#2F211A', fontWeight: 600 }}>LUMIÈRE</Link>
            <p className="font-body mt-2" style={{ fontSize: 14, color: '#6C5A50', fontWeight: 400 }}>{mode === 'login' ? 'Welcome back to your sanctuary' : 'Begin your beauty journey'}</p>
          </div>
          <div className="flex rounded-full p-1 mb-8" style={{ backgroundColor: '#F2E8DC' }}>
            {(['login', 'signup'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)} className="flex-1 font-body uppercase py-3 rounded-full min-h-[44px] transition-all duration-300"
                style={{ fontSize: 12, letterSpacing: '1.5px', fontWeight: mode === m ? 600 : 400, backgroundColor: mode === m ? '#FFFFFF' : 'transparent', color: mode === m ? '#2F211A' : '#6C5A50', boxShadow: mode === m ? '0 2px 8px rgba(47,33,26,0.08)' : 'none' }}>
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>
          {googleAuthEnabled && (
            <>
              <button type="button" onClick={handleGoogle} disabled={loading} className="w-full font-body flex items-center justify-center gap-3 min-h-[56px] mb-5 disabled:opacity-50 transition-all hover:scale-[1.02]"
                style={{ height: 56, borderRadius: 28, backgroundColor: '#FFFFFF', color: '#2F211A', fontSize: 14, fontWeight: 500, border: '1.5px solid rgba(47,33,26,0.15)', boxShadow: '0 2px 8px rgba(47,33,26,0.06)' }}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.616z" fill="#4285F4"/><path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/><path d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z" fill="#FBBC05"/><path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 6.293C4.672 4.166 6.656 3.58 9 3.58z" fill="#EA4335"/></svg>
                Continue with Google
              </button>
              <div className="flex items-center gap-3 mb-6"><div className="flex-1 h-px" style={{ backgroundColor: 'rgba(47,33,26,0.12)' }} /><span className="font-body text-xs uppercase" style={{ color: '#9B8A7E', letterSpacing: '1.5px' }}>or</span><div className="flex-1 h-px" style={{ backgroundColor: 'rgba(47,33,26,0.12)' }} /></div>
            </>
          )}
          <AnimatePresence mode="wait">
            {mode === 'login' ? (
              <motion.form key="login" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.25 }} onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-5">
                <Field label="Email" error={loginForm.formState.errors.email?.message}>
                  <input {...loginForm.register('email')} type="email" placeholder="your@email.com" className="w-full font-body" style={inputStyles} onFocus={onFocus} onBlur={onBlur} />
                </Field>
                <Field label="Password" error={loginForm.formState.errors.password?.message}>
                  <div className="relative">
                    <input {...loginForm.register('password')} type={showPassword ? 'text' : 'password'} placeholder="••••••••" className="w-full font-body" style={{ ...inputStyles, paddingRight: 52 }} onFocus={onFocus} onBlur={onBlur} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center" style={{ color: '#6C5A50' }}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                  </div>
                </Field>
                <AuthButton loading={loading}>{loading ? 'Signing In...' : 'Sign In'}</AuthButton>
              </motion.form>
            ) : (
              <motion.form key="signup" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }} onSubmit={signupForm.handleSubmit(handleSignup)} className="space-y-5">
                <Field label="Full Name" error={signupForm.formState.errors.full_name?.message}>
                  <input {...signupForm.register('full_name')} placeholder="Your full name" className="w-full font-body" style={inputStyles} onFocus={onFocus} onBlur={onBlur} />
                </Field>
                <Field label="Email" error={signupForm.formState.errors.email?.message}>
                  <input {...signupForm.register('email')} type="email" placeholder="your@email.com" className="w-full font-body" style={inputStyles} onFocus={onFocus} onBlur={onBlur} />
                </Field>
                <Field label="Password" error={signupForm.formState.errors.password?.message}>
                  <div className="relative">
                    <input {...signupForm.register('password')} type={showPassword ? 'text' : 'password'} placeholder="Min 8 characters" className="w-full font-body" style={{ ...inputStyles, paddingRight: 52 }} onFocus={onFocus} onBlur={onBlur} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center" style={{ color: '#6C5A50' }}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                  </div>
                </Field>
                <AuthButton loading={loading}>{loading ? 'Creating Account...' : 'Create Account'}</AuthButton>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

function AuthButton({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={loading} className="w-full font-body uppercase min-h-[56px] disabled:opacity-50 transition-all duration-300 hover:scale-[1.03]"
      style={{ height: 56, borderRadius: 28, backgroundColor: '#B07A4F', color: '#FFFFFF', fontSize: 13, fontWeight: 600, letterSpacing: '1px', border: 'none', marginTop: 8 }}>
      {children}
    </button>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="font-body uppercase block mb-2" style={{ fontSize: 11, letterSpacing: '1.5px', color: '#6C5A50', fontWeight: 500 }}>{label}</label>
      {children}
      {error && <p className="font-body text-[12px] mt-1.5" style={{ color: '#C45C4A', fontWeight: 400 }}>{error}</p>}
    </div>
  );
}

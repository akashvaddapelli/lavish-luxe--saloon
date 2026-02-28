import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '@/integrations/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const loginSchema = z.object({ email: z.string().email('Please enter a valid email'), password: z.string().min(6, 'Password must be at least 6 characters') });
const signupSchema = loginSchema.extend({ full_name: z.string().min(2, 'Name must be at least 2 characters').max(100) });
type LoginForm = z.infer<typeof loginSchema>;
type SignupForm = z.infer<typeof signupSchema>;

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const signupForm = useForm<SignupForm>({ resolver: zodResolver(signupSchema) });

  const handleLogin = async (data: LoginForm) => { setLoading(true); const { error } = await supabase.auth.signInWithPassword({ email: data.email, password: data.password }); setLoading(false); if (error) toast.error(error.message); else { toast.success('Welcome back!'); navigate('/'); } };
  const handleSignup = async (data: SignupForm) => { setLoading(true); const { error } = await supabase.auth.signUp({ email: data.email, password: data.password, options: { data: { full_name: data.full_name }, emailRedirectTo: window.location.origin } }); setLoading(false); if (error) toast.error(error.message); else toast.success('Check your email to confirm your account!'); };

  const inputStyles: React.CSSProperties = {
    height: 56,
    borderRadius: 16,
    border: '1px solid rgba(47,33,26,0.2)',
    backgroundColor: '#FAF5EF',
    paddingLeft: 20,
    paddingRight: 16,
    color: '#2F211A',
    fontWeight: 400,
    fontSize: 15,
    outline: 'none',
    transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
  };

  const inputFocusHandler = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = 'rgba(47,33,26,0.45)';
    e.target.style.boxShadow = '0 0 0 4px rgba(176,122,79,0.1)';
  };
  const inputBlurHandler = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = 'rgba(47,33,26,0.2)';
    e.target.style.boxShadow = 'none';
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ backgroundColor: '#F2E8DC' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="w-full" style={{ maxWidth: 480 }}>

        {/* Back button */}
        <button onClick={() => navigate('/')} className="flex items-center gap-2 mb-8 min-h-[44px] transition-opacity hover:opacity-70" style={{ color: '#6C5A50' }}>
          <ArrowLeft size={18} /><span className="font-body text-[14px]" style={{ fontWeight: 400 }}>Back to Home</span>
        </button>

        {/* Card */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 32,
          padding: 48,
          boxShadow: '0 20px 60px rgba(47,33,26,0.08)',
        }}>
          {/* Heading */}
          <div className="text-center mb-8">
            <h1 className="font-headline" style={{ fontSize: 32, letterSpacing: 2, color: '#2F211A', fontWeight: 600 }}>
              LUMIÈRE
            </h1>
            <p className="font-body mt-2" style={{ fontSize: 14, color: '#6C5A50', fontWeight: 400 }}>
              {mode === 'login' ? 'Welcome back to your sanctuary' : 'Begin your beauty journey'}
            </p>
          </div>

          {/* Pill Toggle */}
          <div className="flex rounded-full p-1 mb-8" style={{ backgroundColor: '#F2E8DC' }}>
            {(['login', 'signup'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)}
                className="flex-1 font-body uppercase py-3 rounded-full min-h-[44px] transition-all duration-300"
                style={{
                  fontSize: 12,
                  letterSpacing: '1.5px',
                  fontWeight: mode === m ? 600 : 400,
                  backgroundColor: mode === m ? '#FFFFFF' : 'transparent',
                  color: mode === m ? '#2F211A' : '#6C5A50',
                  boxShadow: mode === m ? '0 2px 8px rgba(47,33,26,0.08)' : 'none',
                }}>
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          {/* Forms */}
          <AnimatePresence mode="wait">
            {mode === 'login' ? (
              <motion.form key="login" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.25 }}
                onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-5">
                <Field label="Email" error={loginForm.formState.errors.email?.message}>
                  <input {...loginForm.register('email')} type="email" placeholder="your@email.com"
                    className="w-full font-body" style={inputStyles} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
                </Field>
                <Field label="Password" error={loginForm.formState.errors.password?.message}>
                  <div className="relative">
                    <input {...loginForm.register('password')} type={showPassword ? 'text' : 'password'} placeholder="••••••••"
                      className="w-full font-body" style={{ ...inputStyles, paddingRight: 52 }} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center" style={{ color: '#6C5A50' }}>
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </Field>
                <AuthButton loading={loading}>{loading ? 'Signing In...' : 'Sign In'}</AuthButton>
              </motion.form>
            ) : (
              <motion.form key="signup" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}
                onSubmit={signupForm.handleSubmit(handleSignup)} className="space-y-5">
                <Field label="Full Name" error={signupForm.formState.errors.full_name?.message}>
                  <input {...signupForm.register('full_name')} placeholder="Your full name"
                    className="w-full font-body" style={inputStyles} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
                </Field>
                <Field label="Email" error={signupForm.formState.errors.email?.message}>
                  <input {...signupForm.register('email')} type="email" placeholder="your@email.com"
                    className="w-full font-body" style={inputStyles} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
                </Field>
                <Field label="Password" error={signupForm.formState.errors.password?.message}>
                  <div className="relative">
                    <input {...signupForm.register('password')} type={showPassword ? 'text' : 'password'} placeholder="Min 6 characters"
                      className="w-full font-body" style={{ ...inputStyles, paddingRight: 52 }} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center" style={{ color: '#6C5A50' }}>
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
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
    <button type="submit" disabled={loading}
      className="w-full font-body uppercase min-h-[56px] disabled:opacity-50 transition-all duration-300 hover:scale-[1.03]"
      style={{
        height: 56,
        borderRadius: 28,
        backgroundColor: '#B07A4F',
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 600,
        letterSpacing: '1px',
        border: 'none',
        marginTop: 8,
      }}
      onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = '#9A6A42'; }}
      onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#B07A4F'; }}
    >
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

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

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 mb-8 min-h-[44px]" style={{ color: 'var(--text-secondary)' }}>
          <ArrowLeft size={18} /><span className="font-body text-[14px]" style={{ fontWeight: 300 }}>Back to Home</span>
        </button>
        <div className="text-center mb-8">
          <span className="font-logo text-[24px] tracking-[4px]" style={{ color: 'var(--cream)' }}>LUXE</span>
          <p className="font-body text-[13px] mt-2" style={{ color: 'var(--text-muted)', fontWeight: 300 }}>{mode === 'login' ? 'Welcome Back' : 'Create Your Account'}</p>
        </div>
        <div className="flex rounded-full p-1 mb-8" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--sage-border)' }}>
          {(['login', 'signup'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)} className="flex-1 font-body text-[12px] tracking-[1px] uppercase py-2.5 rounded-full transition-all min-h-[44px]"
              style={{ backgroundColor: mode === m ? 'var(--sage)' : 'transparent', color: mode === m ? 'var(--text-on-sage)' : 'var(--text-muted)', fontWeight: mode === m ? 400 : 300 }}>
              {m === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {mode === 'login' ? (
            <motion.form key="login" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-5">
              <Field label="Email" error={loginForm.formState.errors.email?.message}><input {...loginForm.register('email')} type="email" placeholder="your@email.com" className="w-full h-12 px-4 rounded-[var(--r-md)] border font-body text-[14px] focus:outline-none" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }} /></Field>
              <Field label="Password" error={loginForm.formState.errors.password?.message}>
                <div className="relative"><input {...loginForm.register('password')} type={showPassword ? 'text' : 'password'} placeholder="••••••••" className="w-full h-12 px-4 pr-12 rounded-[var(--r-md)] border font-body text-[14px] focus:outline-none" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
              </Field>
              <button type="submit" disabled={loading} className="w-full font-body text-[11px] tracking-[3px] uppercase py-3.5 rounded-full min-h-[48px] disabled:opacity-50 transition-all hover:scale-[1.015]" style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}>{loading ? 'Signing In...' : 'Sign In'}</button>
            </motion.form>
          ) : (
            <motion.form key="signup" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} onSubmit={signupForm.handleSubmit(handleSignup)} className="space-y-5">
              <Field label="Full Name" error={signupForm.formState.errors.full_name?.message}><input {...signupForm.register('full_name')} placeholder="Your full name" className="w-full h-12 px-4 rounded-[var(--r-md)] border font-body text-[14px] focus:outline-none" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }} /></Field>
              <Field label="Email" error={signupForm.formState.errors.email?.message}><input {...signupForm.register('email')} type="email" placeholder="your@email.com" className="w-full h-12 px-4 rounded-[var(--r-md)] border font-body text-[14px] focus:outline-none" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }} /></Field>
              <Field label="Password" error={signupForm.formState.errors.password?.message}>
                <div className="relative"><input {...signupForm.register('password')} type={showPassword ? 'text' : 'password'} placeholder="Min 6 characters" className="w-full h-12 px-4 pr-12 rounded-[var(--r-md)] border font-body text-[14px] focus:outline-none" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
              </Field>
              <button type="submit" disabled={loading} className="w-full font-body text-[11px] tracking-[3px] uppercase py-3.5 rounded-full min-h-[48px] disabled:opacity-50 transition-all hover:scale-[1.015]" style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}>{loading ? 'Creating Account...' : 'Create Account'}</button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (<div><label className="font-body text-[11px] tracking-[1px] uppercase block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 300 }}>{label}</label>{children}{error && <p className="font-body text-[12px] mt-1" style={{ color: 'var(--blush)', fontWeight: 300 }}>{error}</p>}</div>);
}

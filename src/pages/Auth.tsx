import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '@/integrations/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signupSchema = loginSchema.extend({
  full_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
});

type LoginForm = z.infer<typeof loginSchema>;
type SignupForm = z.infer<typeof signupSchema>;

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const signupForm = useForm<SignupForm>({ resolver: zodResolver(signupSchema) });

  const handleLogin = async (data: LoginForm) => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: data.email, password: data.password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Welcome back!');
      navigate('/');
    }
  };

  const handleSignup = async (data: SignupForm) => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.full_name },
        emailRedirectTo: window.location.origin,
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Check your email to confirm your account!');
    }
  };

  const inputStyle = {
    backgroundColor: 'var(--bg-input)',
    borderColor: 'var(--gold-border)',
    color: 'var(--text-primary)',
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Back */}
        <button onClick={() => navigate('/')} className="flex items-center gap-2 mb-8 min-h-[44px]" style={{ color: 'var(--text-secondary)' }}>
          <ArrowLeft size={18} />
          <span className="font-body text-[14px]">Back to Home</span>
        </button>

        {/* Logo */}
        <div className="text-center mb-8">
          <span className="font-logo text-[22px] font-semibold tracking-[5px]" style={{ color: 'var(--gold)' }}>✦ LUXE</span>
          <p className="font-caption text-[11px] uppercase tracking-[2px] mt-2" style={{ color: 'var(--text-muted)' }}>
            {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
          </p>
        </div>

        {/* Toggle */}
        <div className="flex rounded-full p-1 mb-8" style={{ backgroundColor: 'var(--bg-card)' }}>
          {(['login', 'signup'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className="flex-1 font-logo text-[11px] uppercase tracking-[2px] py-2.5 rounded-full transition-all min-h-[44px]"
              style={{
                backgroundColor: mode === m ? 'var(--gold)' : 'transparent',
                color: mode === m ? 'var(--bg-primary)' : 'var(--text-muted)',
              }}
            >
              {m === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {mode === 'login' ? (
            <motion.form
              key="login"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={loginForm.handleSubmit(handleLogin)}
              className="space-y-5"
            >
              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Email</label>
                <input
                  {...loginForm.register('email')}
                  type="email"
                  className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none transition-all"
                  style={inputStyle}
                  placeholder="your@email.com"
                />
                {loginForm.formState.errors.email && (
                  <p className="font-body text-[12px] mt-1" style={{ color: 'var(--error)' }}>{loginForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Password</label>
                <div className="relative">
                  <input
                    {...loginForm.register('password')}
                    type={showPassword ? 'text' : 'password'}
                    className="w-full h-12 px-4 pr-12 rounded-lg border font-body text-[15px] focus:outline-none transition-all"
                    style={inputStyle}
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="font-body text-[12px] mt-1" style={{ color: 'var(--error)' }}>{loginForm.formState.errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full font-logo text-[12px] uppercase tracking-[2px] py-3.5 rounded-full relative overflow-hidden transition-all min-h-[48px] disabled:opacity-50"
                style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}
              >
                <span className="relative z-10">{loading ? 'Signing In...' : 'Sign In'}</span>
                <span className="absolute inset-0" style={{
                  background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
                  backgroundSize: '250% 100%',
                  animation: 'btnShimmer 3.5s ease infinite',
                }} />
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="signup"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={signupForm.handleSubmit(handleSignup)}
              className="space-y-5"
            >
              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Full Name</label>
                <input
                  {...signupForm.register('full_name')}
                  type="text"
                  className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none transition-all"
                  style={inputStyle}
                  placeholder="Your full name"
                />
                {signupForm.formState.errors.full_name && (
                  <p className="font-body text-[12px] mt-1" style={{ color: 'var(--error)' }}>{signupForm.formState.errors.full_name.message}</p>
                )}
              </div>

              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Email</label>
                <input
                  {...signupForm.register('email')}
                  type="email"
                  className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none transition-all"
                  style={inputStyle}
                  placeholder="your@email.com"
                />
                {signupForm.formState.errors.email && (
                  <p className="font-body text-[12px] mt-1" style={{ color: 'var(--error)' }}>{signupForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Password</label>
                <div className="relative">
                  <input
                    {...signupForm.register('password')}
                    type={showPassword ? 'text' : 'password'}
                    className="w-full h-12 px-4 pr-12 rounded-lg border font-body text-[15px] focus:outline-none transition-all"
                    style={inputStyle}
                    placeholder="Min 6 characters"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {signupForm.formState.errors.password && (
                  <p className="font-body text-[12px] mt-1" style={{ color: 'var(--error)' }}>{signupForm.formState.errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full font-logo text-[12px] uppercase tracking-[2px] py-3.5 rounded-full relative overflow-hidden transition-all min-h-[48px] disabled:opacity-50"
                style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}
              >
                <span className="relative z-10">{loading ? 'Creating Account...' : 'Create Account'}</span>
                <span className="absolute inset-0" style={{
                  background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
                  backgroundSize: '250% 100%',
                  animation: 'btnShimmer 3.5s ease infinite',
                }} />
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

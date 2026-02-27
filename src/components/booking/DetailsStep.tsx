import { useState } from 'react';
import { motion } from 'framer-motion';

interface Props {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  specialRequests: string;
  onNameChange: (v: string) => void;
  onPhoneChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onRequestsChange: (v: string) => void;
}

export default function DetailsStep(props: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (field: string, value: string) => {
    const next = { ...errors };
    if (field === 'name' && !value.trim()) next.name = 'Name is required';
    else if (field === 'name') delete next.name;
    if (field === 'phone' && !/^\+?[\d\s-]{10,}$/.test(value)) next.phone = 'Enter a valid phone number';
    else if (field === 'phone') delete next.phone;
    if (field === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) next.email = 'Enter a valid email';
    else if (field === 'email') delete next.email;
    setErrors(next);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <h2 className="font-display text-3xl md:text-4xl mb-2" style={{ color: 'var(--text-primary)' }}>
        Your Details
      </h2>
      <p className="font-body text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
        We'll use this to confirm your appointment
      </p>

      <div className="space-y-5">
        <Field
          label="Full Name"
          value={props.customerName}
          onChange={(v) => { props.onNameChange(v); validate('name', v); }}
          onBlur={() => validate('name', props.customerName)}
          placeholder="Your full name"
          error={errors.name}
          required
        />
        <Field
          label="Phone"
          value={props.customerPhone}
          onChange={(v) => { props.onPhoneChange(v); validate('phone', v); }}
          onBlur={() => validate('phone', props.customerPhone)}
          placeholder="+91 98765 43210"
          error={errors.phone}
          required
        />
        <Field
          label="Email"
          value={props.customerEmail}
          onChange={(v) => { props.onEmailChange(v); validate('email', v); }}
          onBlur={() => validate('email', props.customerEmail)}
          placeholder="your@email.com"
          error={errors.email}
          required
        />
        <div>
          <label className="font-body text-xs block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
            Notes <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span>
          </label>
          <textarea
            value={props.specialRequests}
            onChange={e => props.onRequestsChange(e.target.value)}
            className="w-full h-24 px-4 py-3 rounded-[var(--r-md)] border font-body text-sm focus:outline-none resize-none transition-all"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
            placeholder="Any preferences or requests..."
          />
        </div>
      </div>
    </motion.div>
  );
}

function Field({ label, value, onChange, onBlur, placeholder, error, required }: {
  label: string; value: string; onChange: (v: string) => void; onBlur?: () => void;
  placeholder: string; error?: string; required?: boolean;
}) {
  return (
    <div>
      <label className="font-body text-xs block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
        {label} {required && <span style={{ color: 'var(--error-text)' }}>*</span>}
      </label>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onBlur}
        className="w-full h-12 px-4 rounded-[var(--r-md)] border font-body text-sm focus:outline-none transition-all"
        style={{
          backgroundColor: 'var(--bg-input)',
          borderColor: error ? 'var(--error)' : 'var(--border-default)',
          color: 'var(--text-primary)',
        }}
        placeholder={placeholder}
      />
      {error && (
        <span className="font-body text-xs mt-1 block" style={{ color: 'var(--error-text)' }}>{error}</span>
      )}
    </div>
  );
}

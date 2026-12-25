'use client';

import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { evaluatePasswordStrength } from '@/lib/auth-errors';

interface PasswordInputProps {
  id: string;
  name?: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  showStrength?: boolean;
}

export function PasswordInput({
  id,
  name,
  value,
  onChange,
  placeholder = '••••••••',
  autoComplete = 'current-password',
  required = true,
  minLength = 6,
  showStrength = false,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const strength = showStrength ? evaluatePasswordStrength(value) : null;

  return (
    <div>
      <div className="relative flex items-center">
        <input
          id={id}
          name={name || id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          minLength={minLength}
          className="ltr w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] py-2.5 pl-3 pr-11 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {strength && (
        <div className="mt-2 flex items-center gap-2">
          <div className="grid flex-1 grid-cols-3 gap-1">
            {[1, 2, 3].map((idx) => (
              <span
                key={idx}
                className="h-1 rounded-full transition-colors"
                style={{
                  backgroundColor:
                    idx <= strength.bars
                      ? strength.level === 'weak'
                        ? 'var(--danger)'
                        : strength.level === 'medium'
                        ? 'var(--accent)'
                        : 'var(--success)'
                      : 'var(--border-strong)',
                }}
              />
            ))}
          </div>
          <span
            className="text-xs font-semibold"
            style={{
              color:
                strength.level === 'weak'
                  ? 'var(--danger)'
                  : strength.level === 'medium'
                  ? 'var(--accent)'
                  : 'var(--success)',
            }}
          >
            {strength.label}
          </span>
        </div>
      )}
    </div>
  );
}

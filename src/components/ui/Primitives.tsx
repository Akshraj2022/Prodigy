import React from 'react';
import { Check, Loader2, X } from 'lucide-react';
import './primitives.css';

/* ------------------------------------------------ Brand Logo (Red Pentagon P) */
export function ProdigyLogo({
  size = 48,
  variant = 'transparent',
}: {
  size?: number;
  variant?: 'transparent' | 'tile';
}) {
  if (variant === 'tile') {
    return (
      <span
        className="prodigy-icon-tile"
        style={{ width: size, height: size, borderRadius: Math.round(size * 0.24) }}
      >
        <img
          src="/brand/prodigy-logo-original.jpg"
          alt="PRODIGY"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </span>
    );
  }
  return (
    <img
      src="/brand/prodigy-logo.png"
      alt="PRODIGY"
      style={{
        height: size,
        width: 'auto',
        objectFit: 'contain',
        display: 'block',
        flexShrink: 0,
      }}
    />
  );
}

/* ------------------------------------------------ Buttons */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`p-btn p-btn--${variant} p-btn--${size} ${fullWidth ? 'p-btn--full' : ''} pressable ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 size={16} className="p-spin" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
}

/* ------------------------------------------------ Inputs */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
}

export function Input({
  label,
  hint,
  error,
  leftIcon,
  id,
  className = '',
  ...rest
}: InputProps) {
  const inputId = id || (label ? `field-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);
  return (
    <div className={`p-field ${className}`}>
      {label && (
        <label className="p-field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className={`p-input-wrap ${error ? 'is-error' : ''}`}>
        {leftIcon && <span className="p-input-wrap__icon">{leftIcon}</span>}
        <input id={inputId} className="p-input" {...rest} />
      </div>
      {error ? (
        <span className="p-field__error">{error}</span>
      ) : hint ? (
        <span className="p-field__hint">{hint}</span>
      ) : null}
    </div>
  );
}

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function TextArea({ label, error, id, className = '', ...rest }: TextAreaProps) {
  const inputId = id || (label ? `field-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);
  return (
    <div className={`p-field ${className}`}>
      {label && (
        <label className="p-field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={`p-textarea ${error ? 'is-error' : ''}`}
        {...rest}
      />
      {error && <span className="p-field__error">{error}</span>}
    </div>
  );
}

/* ------------------------------------------------ Skill Tags & Status Indicators */
export function SkillTag({
  label,
  selected = false,
  removable = false,
  onClick,
  tone = 'neutral',
}: {
  label: string;
  selected?: boolean;
  removable?: boolean;
  onClick?: () => void;
  tone?: 'neutral' | 'accent';
}) {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`p-tag p-tag--interactive pressable ${selected ? 'is-selected' : ''} ${tone === 'accent' ? 'p-tag--accent' : ''}`}
      >
        <span>{label}</span>
        {selected && removable && <X size={13} strokeWidth={2} />}
        {selected && !removable && <Check size={13} strokeWidth={2.2} />}
      </button>
    );
  }
  return (
    <span className={`p-tag ${tone === 'accent' ? 'p-tag--accent' : ''}`}>
      {label}
    </span>
  );
}

export function StatusPill({
  label,
  tone = 'neutral',
  dot = false,
}: {
  label: string;
  tone?: 'neutral' | 'accent' | 'green' | 'amber' | 'obsidian';
  dot?: boolean;
}) {
  return (
    <span className={`p-status p-status--${tone}`}>
      {dot && <span className="p-status__dot" />}
      <span>{label}</span>
    </span>
  );
}

/* ------------------------------------------------ Avatar */
export function Avatar({
  src,
  name,
  size = 44,
  verified = false,
}: {
  src?: string;
  name: string;
  size?: number;
  verified?: boolean;
}) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <span className="p-avatar-wrap" style={{ width: size, height: size }}>
      {src ? (
        <img
          src={src}
          alt={name}
          className="p-avatar"
          style={{ width: size, height: size }}
        />
      ) : (
        <span className="p-avatar p-avatar--fallback" style={{ width: size, height: size }}>
          {initials}
        </span>
      )}
      {verified && (
        <span className="p-avatar__badge" title="Verified PRODIGY builder">
          <Check size={9} strokeWidth={2.8} />
        </span>
      )}
    </span>
  );
}

/* ------------------------------------------------ Section Header & Editorial Screen Header */
export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="p-section-head">
      <h2 className="t-h2">{title}</h2>
      {actionLabel && onAction && (
        <button type="button" className="p-section-head__btn pressable" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------ Segmented Control */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (val: T) => void;
}) {
  const activeIdx = Math.max(
    0,
    options.findIndex((o) => o.id === value)
  );
  return (
    <div
      className="p-segmented"
      role="tablist"
      style={{ ['--seg-count' as string]: options.length, ['--seg-idx' as string]: activeIdx }}
    >
      <span className="p-segmented__thumb" aria-hidden="true" />
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`p-segmented__item ${active ? 'is-active' : ''}`}
            onClick={() => onChange(opt.id)}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span className="p-segmented__count t-mono">{opt.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------ Empty & Loading States */
export function EmptyState({
  icon,
  title,
  body,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="p-empty">
      <div className="p-empty__icon">{icon}</div>
      <h3 className="t-card">{title}</h3>
      <p className="t-small">{body}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="p-card p-skeleton-card" aria-hidden="true">
      <div className="p-skeleton-row">
        <div className="skeleton-line" style={{ width: 44, height: 44, borderRadius: 999 }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="skeleton-line" style={{ width: '58%', height: 15 }} />
          <div className="skeleton-line" style={{ width: '82%', height: 13 }} />
        </div>
      </div>
      <div className="skeleton-line" style={{ width: '100%', height: 34, marginTop: 12 }} />
    </div>
  );
}

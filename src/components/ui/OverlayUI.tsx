import React, { useEffect } from 'react';
import { X, CheckCircle2, Info } from 'lucide-react';
import { Button } from './Primitives';
import './OverlayUI.css';

/* ------------------------------------------------ Bottom Sheet Modal */
export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="p-sheet-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <button
        type="button"
        className="p-sheet-scrim"
        aria-label="Close modal"
        onClick={onClose}
      />
      <div className="p-sheet">
        <div className="p-sheet__grabber" aria-hidden="true" />
        <div className="p-sheet__head">
          <div style={{ minWidth: 0 }}>
            <h3 className="t-h2">{title}</h3>
            {subtitle && <p className="t-small" style={{ marginTop: 2 }}>{subtitle}</p>}
          </div>
          <button
            type="button"
            className="p-sheet__close pressable"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-sheet__body">{children}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------ Confirmation Dialog */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'accent';
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div className="p-dialog-backdrop" role="alertdialog" aria-modal="true" aria-label={title}>
      <div className="p-dialog">
        <h3 className="t-h2">{title}</h3>
        <p className="t-small" style={{ marginTop: 8 }}>
          {message}
        </p>
        <div className="p-dialog__actions">
          <Button variant="secondary" fullWidth onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={tone} fullWidth onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------ Toast Banner */
export function ToastBanner({
  toast,
}: {
  toast: { id: number; message: string; tone?: 'success' | 'info' } | null;
}) {
  if (!toast) return null;

  return (
    <div className="p-toast-wrap" role="status" aria-live="polite">
      <div className="p-toast" key={toast.id}>
        {toast.tone === 'info' ? (
          <Info size={16} style={{ color: 'var(--accent-primary)' }} />
        ) : (
          <CheckCircle2 size={16} style={{ color: '#4ADE80' }} />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

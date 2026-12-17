/* eslint-disable react-refresh/only-export-components */
// Shared building blocks for the admin portal: page header, stat cards,
// panels, filters, modals and toasts – so every admin page looks the same.
import { createElement, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CircleAlert, CircleCheck, Search, X } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1];

export const fadeUp = (i = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay: 0.05 * i, ease: EASE },
});

export const PageHead = ({ title, subtitle, icon, actions }) => (
  <motion.div {...fadeUp()} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="flex items-center gap-4">
      {icon && (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-charcoal text-gold shadow-soft">
          {createElement(icon, { className: 'h-5 w-5' })}
        </div>
      )}
      <div>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight text-slate-900 md:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      </div>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </motion.div>
);

const TONES = {
  gold: { tile: 'bg-amber-50 text-amber-600 ring-amber-500/20', bar: 'bg-amber-500' },
  green: { tile: 'bg-emerald-50 text-emerald-600 ring-emerald-500/20', bar: 'bg-emerald-500' },
  red: { tile: 'bg-red-50 text-red-600 ring-red-500/20', bar: 'bg-red-500' },
  blue: { tile: 'bg-blue-50 text-blue-600 ring-blue-500/20', bar: 'bg-blue-500' },
  violet: { tile: 'bg-violet-50 text-violet-600 ring-violet-500/20', bar: 'bg-violet-500' },
  slate: { tile: 'bg-slate-100 text-slate-600 ring-slate-500/20', bar: 'bg-slate-400' },
};

export const StatCard = ({ label, value, icon, tone = 'slate', hint, to, index = 0, alert }) => {
  const t = TONES[tone] || TONES.slate;
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        {icon && (
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${t.tile}`}>
            {createElement(icon, { className: 'h-5 w-5' })}
          </span>
        )}
      </div>
      <p className="mt-2 font-heading text-[26px] font-extrabold leading-tight tracking-tight text-slate-900">{value}</p>
      {hint && (
        <p className={`mt-1 flex items-center gap-1.5 text-xs ${alert ? 'font-semibold text-amber-600' : 'text-slate-400'}`}>
          {alert && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />}
          {hint}
        </p>
      )}
      <span className={`absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100 ${t.bar}`} />
    </>
  );
  const cls = 'group relative block overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift';
  return (
    <motion.div {...fadeUp(index)}>
      {to ? <Link to={to} className={cls}>{body}</Link> : <div className={cls}>{body}</div>}
    </motion.div>
  );
};

export const Panel = ({ title, subtitle, icon, action, children, className = '', bodyClass = 'p-5', index = 0 }) => (
  <motion.section {...fadeUp(index)} className={`overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft ${className}`}>
    {(title || action) && (
      <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          {icon && (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              {createElement(icon, { className: 'h-4 w-4' })}
            </span>
          )}
          <div className="min-w-0">
            <h2 className="truncate font-heading text-[15px] font-bold text-slate-900">{title}</h2>
            {subtitle && <p className="truncate text-xs text-slate-500">{subtitle}</p>}
          </div>
        </div>
        {action}
      </header>
    )}
    <div className={bodyClass}>{children}</div>
  </motion.section>
);

// Segmented filter with a sliding highlight.
export const Segmented = ({ options, value, onChange, id = 'seg' }) => (
  <div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
    {options.map((o) => {
      const opt = typeof o === 'string' ? { value: o, label: o } : o;
      const active = opt.value === value;
      return (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`relative rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${active ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}
        >
          {active && <motion.span layoutId={`${id}-pill`} className="absolute inset-0 rounded-lg bg-white shadow-sm" transition={{ type: 'spring', stiffness: 450, damping: 35 }} />}
          <span className="relative inline-flex items-center gap-1.5">
            {opt.icon && createElement(opt.icon, { className: 'h-3.5 w-3.5' })}
            {opt.label}
            {opt.count != null && (
              <span className={`rounded-full px-1.5 text-[10px] ${active ? 'bg-charcoal text-white' : 'bg-slate-200 text-slate-600'}`}>{opt.count}</span>
            )}
          </span>
        </button>
      );
    })}
  </div>
);

export const SearchBox = ({ value, onChange, placeholder = 'Search…', className = '' }) => (
  <div className={`relative ${className}`}>
    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    <input className="input !rounded-xl !bg-white !py-2.5 !pl-10" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
  </div>
);

// Table helpers
export const TH = 'px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500';
export const TD = 'px-5 py-3.5 align-middle';
export const TableWrap = ({ children }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm">{children}</table>
  </div>
);
export const THead = ({ cols }) => (
  <thead className="border-b border-slate-100 bg-slate-50/70">
    <tr>{cols.map((c, i) => <th key={i} className={`${TH} ${c?.right ? '!text-right' : ''} ${c?.center ? '!text-center' : ''}`}>{c?.label ?? c}</th>)}</tr>
  </thead>
);

export const EmptyState = ({ icon, title, text, children }) => (
  <div className="flex flex-col items-center px-6 py-14 text-center">
    {icon && (
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        {createElement(icon, { className: 'h-6 w-6', strokeWidth: 1.5 })}
      </div>
    )}
    <p className="mt-4 font-heading font-bold text-slate-900">{title}</p>
    {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
    {children}
  </div>
);

export const Skeleton = ({ rows = 4 }) => (
  <div className="space-y-3 p-5">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100" style={{ opacity: 1 - i * 0.15 }} />
    ))}
  </div>
);

export const Modal = ({ open, onClose, title, subtitle, icon, tone = 'slate', size = 'max-w-lg', children, footer }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  const t = TONES[tone] || TONES.slate;
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE }}
            className={`flex max-h-[92vh] w-full ${size} flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
              <div className="flex items-center gap-3">
                {icon && (
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${t.tile}`}>
                    {createElement(icon, { className: 'h-5 w-5' })}
                  </span>
                )}
                <div>
                  <h2 className="font-heading text-lg font-bold text-slate-900">{title}</h2>
                  {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
                </div>
              </div>
              <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4">{footer}</footer>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Toasts: const { toast, toaster } = useToast(); render {toaster}; toast('Saved'); toast('Failed', 'error');
export const useToast = () => {
  const [items, setItems] = useState([]);
  const idRef = useRef(0);
  const toast = useCallback((message, type = 'success') => {
    idRef.current += 1;
    const id = idRef.current;
    setItems((list) => [...list, { id, message, type }]);
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 4000);
  }, []);
  const toaster = (
      <div className="pointer-events-none fixed right-4 top-4 z-[120] flex w-full max-w-sm flex-col gap-2">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className="pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lift"
            >
              {t.type === 'success' ? <CircleCheck className="h-5 w-5 shrink-0 text-emerald-500" /> : <CircleAlert className="h-5 w-5 shrink-0 text-red-500" />}
              <div>
                <p className="text-sm font-semibold text-slate-900">{t.type === 'success' ? 'Success' : 'Something went wrong'}</p>
                <p className="mt-0.5 text-sm text-slate-500">{t.message}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
  );
  return { toast, toaster };
};

export const Field = ({ label, hint, children, className = '' }) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 flex items-baseline justify-between gap-2 text-xs font-semibold text-slate-600">
      {label}
      {hint && <span className="font-normal text-slate-400">{hint}</span>}
    </span>
    {children}
  </label>
);

export const Avatar = ({ name = '?', className = 'h-9 w-9 text-xs' }) => {
  const initials = name.split(/\s+/).filter(Boolean).slice(-2).map((w) => w[0]).join('').toUpperCase() || '?';
  const hues = ['bg-amber-100 text-amber-700', 'bg-sky-100 text-sky-700', 'bg-emerald-100 text-emerald-700', 'bg-violet-100 text-violet-700', 'bg-rose-100 text-rose-700'];
  const hue = hues[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % hues.length];
  return <span className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${hue} ${className}`}>{initials}</span>;
};

export const rs = (n) => `Rs. ${Number(n || 0).toLocaleString('en-LK')}`;

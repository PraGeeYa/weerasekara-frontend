import { createElement, useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowRight, Check, CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { categoryIcon } from '../data/site';
import { formatRsShort, productPath } from '../utils/format';
import { motion, Reveal, WordsUp } from './motion';

export const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

// Dark photo banner used at the top of most public pages.
export const PageHeader = ({ eyebrow, title, subtitle, image = '/stone 2.jpeg', children }) => (
  <section className="relative overflow-hidden bg-charcoal pt-36 pb-20 md:pt-44 md:pb-28">
    <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 animate-kenburns" />
    <div className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/85 to-charcoal/40" />
    <div className="absolute inset-0 bg-grid-dark opacity-40" />
    <div className="absolute -bottom-px inset-x-0 h-16 bg-gradient-to-t from-white to-transparent" />
    <div className="container-x relative">
      {eyebrow && (
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="eyebrow !text-gold">
          {eyebrow}
        </motion.p>
      )}
      <h1 className="mt-4 max-w-3xl font-heading text-4xl md:text-6xl font-black tracking-tight !text-white text-balance">
        <WordsUp text={title} delay={0.1} />
      </h1>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.6 }}
          className="mt-5 max-w-2xl text-lg text-slate-300"
        >
          {subtitle}
        </motion.p>
      )}
      {children}
    </div>
  </section>
);

// Centred heading block for page sections.
export const SectionHeading = ({ eyebrow, title, text, align = 'center', action }) => (
  <Reveal className={`flex flex-col gap-4 ${align === 'center' ? 'items-center text-center mx-auto max-w-2xl' : 'md:flex-row md:items-end md:justify-between'}`}>
    <div className={align === 'center' ? '' : 'max-w-2xl'}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="section-title mt-3 text-balance">{title}</h2>
      {text && <p className="lead mt-4">{text}</p>}
    </div>
    {action}
  </Reveal>
);

export const ProductImage = ({ product, className = '', compact = false }) => {
  // Remember a photo that failed to load so we show the placeholder instead of a broken image.
  const [failed, setFailed] = useState('');
  if (product?.image && failed !== product.image) {
    return (
      <img
        src={product.image}
        alt={`${product.name} ${product.size || ''}`}
        className={`object-cover ${className}`}
        loading="lazy"
        onError={() => setFailed(product.image)}
      />
    );
  }
  return (
    <div className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 ${className}`}>
      <div className="absolute inset-0 bg-grid opacity-60 dark:bg-grid-dark" />
      {createElement(categoryIcon(product?.category), { className: `relative text-slate-400 ${compact ? 'h-6 w-6' : 'h-14 w-14'}`, strokeWidth: 1.25 })}
      {!compact && <span className="relative mt-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Photo coming soon</span>}
    </div>
  );
};

export const ProductCard = ({ product }) => (
  <Link to={productPath(product)} className="group card card-hover flex h-full flex-col overflow-hidden">
    <div className="relative h-56 overflow-hidden">
      <ProductImage product={product} className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-110" />
      <span
        className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold shadow-soft backdrop-blur ${
          product.inStock ? 'text-emerald-700' : 'text-red-600'
        }`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${product.inStock ? 'bg-emerald-500' : 'bg-red-500'}`} />
        {product.inStock ? 'In stock' : 'Out of stock'}
      </span>
    </div>
    <div className="flex flex-1 flex-col p-5">
      <p className="text-[11px] font-bold uppercase tracking-widest text-gold-dark">{product.category}</p>
      <h3 className="mt-1.5 font-heading text-lg font-bold">{product.name}</h3>
      <p className="text-sm text-slate-500">{product.size}</p>
      <div className="mt-auto flex items-end justify-between pt-5">
        <p className="font-heading text-xl font-extrabold text-slate-900">
          {formatRsShort(product.price)}
          <span className="text-xs font-medium text-slate-400"> / {product.unit || 'unit'}</span>
        </p>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition-all duration-300 group-hover:bg-gold group-hover:text-charcoal">
          <ArrowRight className="h-4 w-4 transition-transform group-hover:-rotate-45" />
        </span>
      </div>
    </div>
  </Link>
);

const STATUS_COLORS = {
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  sky: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
  orange: 'bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30',
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/30',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  red: 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-300 dark:ring-red-500/30',
  slate: 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-500/30',
};
const STATUS_TONE = {
  Pending: 'amber', Requested: 'amber', New: 'amber',
  Confirmed: 'sky', Quoted: 'sky', 'In Progress': 'sky', 'Partially Paid': 'sky',
  'Awaiting Payment': 'orange',
  Processing: 'violet', Manufacturing: 'violet',
  'Ready for Dispatch': 'indigo',
  'Out for Delivery': 'blue', 'Loaded to Truck': 'blue',
  Delivered: 'green', Accepted: 'green', Converted: 'green', Resolved: 'green', Paid: 'green',
  Cancelled: 'red', Rejected: 'red',
  Expired: 'slate',
};

export const StatusBadge = ({ status }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${STATUS_COLORS[STATUS_TONE[status] || 'slate']}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
    {status}
  </span>
);

const TIMELINE = ['Pending', 'Confirmed', 'Processing', 'Ready for Dispatch', 'Out for Delivery', 'Delivered'];
const LEGACY = { Manufacturing: 'Processing', 'Loaded to Truck': 'Out for Delivery', 'Awaiting Payment': 'Confirmed' };

export const OrderTimeline = ({ status, pickup }) => {
  if (status === 'Cancelled') {
    return <Notice type="error">This order was cancelled.</Notice>;
  }
  // Factory pickup orders skip the delivery step.
  const steps = pickup ? TIMELINE.filter((s) => s !== 'Out for Delivery') : TIMELINE;
  const key = LEGACY[status] || status;
  const current = steps.indexOf(pickup && key === 'Out for Delivery' ? 'Ready for Dispatch' : key);
  const pct = steps.length > 1 ? (Math.max(0, current) / (steps.length - 1)) * 100 : 0;
  return (
    <div className="relative">
      <div className="absolute left-4 right-4 top-4 hidden h-1 rounded-full bg-slate-200 dark:bg-white/10 sm:block" />
      <motion.div
        className="absolute left-4 top-4 hidden h-1 rounded-full bg-gold sm:block"
        initial={{ width: 0 }}
        animate={{ width: `calc((100% - 2rem) * ${pct / 100})` }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      />
      <ol className="relative grid grid-cols-2 gap-3 sm:flex sm:justify-between">
        {steps.map((step, i) => {
          const done = i <= current;
          return (
            <li key={step} className="flex items-center gap-2 sm:w-24 sm:flex-col sm:text-center">
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 * i }}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-4 ring-white dark:ring-slate-900 ${
                  done ? 'bg-gold text-charcoal' : 'bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-400'
                }`}
              >
                {done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
              </motion.span>
              <span className={`text-xs font-semibold sm:mt-2 ${done ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>{step}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export const ProtectedRoute = ({ children, admin = false }) => {
  const { isLoggedIn, isAdmin } = useAuth();
  const location = useLocation();
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (admin && !isAdmin) return <Navigate to="/account" replace />;
  return children;
};

const NOTICE = {
  info: { cls: 'bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-200 dark:ring-sky-500/30', Icon: Info },
  success: { cls: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/30', Icon: CircleCheck },
  error: { cls: 'bg-red-50 text-red-800 ring-red-200 dark:bg-red-500/10 dark:text-red-200 dark:ring-red-500/30', Icon: CircleX },
  warn: { cls: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30', Icon: TriangleAlert },
};

export const Notice = ({ type = 'info', children }) => {
  const { cls, Icon } = NOTICE[type] || NOTICE.info;
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-start gap-3 rounded-xl p-4 text-sm font-medium ring-1 ring-inset ${cls}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </motion.div>
  );
};

export const Empty = ({ icon: Icon, title, children }) => (
  <div className="card flex flex-col items-center p-12 text-center">
    {Icon && (
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/5">
        <Icon className="h-7 w-7" strokeWidth={1.5} />
      </div>
    )}
    <p className="mt-4 font-heading text-lg font-bold text-slate-900 dark:text-white">{title}</p>
    {children && <div className="mt-2 text-sm text-slate-500">{children}</div>}
  </div>
);

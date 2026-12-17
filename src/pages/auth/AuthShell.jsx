import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, CircleCheck } from 'lucide-react';

// Shared two-column layout for the login and sign-up pages.
const AuthShell = ({ title, subtitle, children }) => (
  <div className="grid min-h-screen bg-white lg:grid-cols-2">
    <div className="relative hidden overflow-hidden bg-charcoal lg:block">
      <img src="/stone.jpeg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-60 animate-kenburns" />
      <div className="absolute inset-0 bg-gradient-to-br from-charcoal via-charcoal/80 to-charcoal/30" />
      <div className="absolute inset-0 bg-grid-dark opacity-40" />
      <div className="relative flex h-full flex-col justify-between p-12">
        <Link to="/" className="inline-block w-fit rounded-2xl bg-white p-2.5 shadow-lift">
          <img src="/logo.jpeg" alt="Weerasekara Concrete Work" className="h-14 object-contain" />
        </Link>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <h2 className="font-heading text-5xl font-black leading-tight !text-white">
            Built Strong.<br /><span className="text-gold">Built to Last.</span>
          </h2>
          <p className="mt-4 max-w-md text-slate-300">Order concrete products, track deliveries and manage quotations – all in one place.</p>
          <ul className="mt-8 space-y-3 text-sm text-slate-300">
            {['Track every order from the yard to your site', 'Save delivery addresses for faster checkout', 'Accept quotations and reorder in one click'].map((t) => (
              <li key={t} className="flex items-center gap-3"><CircleCheck className="h-4 w-4 text-gold" /> {t}</li>
            ))}
          </ul>
        </motion.div>
        <p className="text-sm text-slate-500">© {new Date().getFullYear()} Weerasekara Concrete Work</p>
      </div>
    </div>
    <div className="flex items-center justify-center p-6 sm:p-12">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md">
        <Link to="/" className="mb-10 flex items-center gap-3 lg:hidden">
          <img src="/logo2.jpeg" alt="" className="h-12 w-12 rounded-xl object-cover" />
          <div>
            <p className="font-heading font-black text-slate-900">WEERASEKARA</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold-dark">Concrete Work</p>
          </div>
        </Link>
        <h1 className="font-heading text-3xl font-black tracking-tight">{title}</h1>
        {subtitle && <p className="mt-2 text-slate-500">{subtitle}</p>}
        <div className="mt-8">{children}</div>
        <Link to="/" className="mt-10 flex items-center justify-center gap-1.5 text-sm text-slate-500 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> Back to website
        </Link>
      </motion.div>
    </div>
  </div>
);

export default AuthShell;

import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BrickWall, ChevronRight, ExternalLink, FileText, HardHat, IdCard, Inbox, LayoutDashboard, LogOut, Menu,
  Package, ReceiptText, ScrollText, Users, Wallet, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/admin/AdminUI';

const GROUPS = [
  {
    title: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Sales',
    items: [
      { to: '/admin/orders', label: 'Orders', icon: Package },
      { to: '/admin/quotations', label: 'Quotations', icon: FileText },
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/inquiries', label: 'Inquiries', icon: Inbox },
    ],
  },
  {
    title: 'Catalogue',
    items: [{ to: '/admin/products', label: 'Products & Stock', icon: BrickWall }],
  },
  {
    title: 'Business',
    items: [
      { to: '/admin/finance', label: 'Finance & Cashier', icon: Wallet },
      { to: '/admin/ledger', label: 'Ledger', icon: ReceiptText },
      { to: '/admin/payroll', label: 'Production & Payroll', icon: HardHat },
      { to: '/admin/employees', label: 'Staff', icon: IdCard },
      { to: '/admin/logs', label: 'Audit Logs', icon: ScrollText },
    ],
  },
];

const ALL = GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })));

const Sidebar = ({ onNavigate }) => {
  const { displayName, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="flex h-full flex-col bg-charcoal">
      <Link to="/admin" onClick={onNavigate} className="flex items-center gap-3 px-5 py-5">
        <img src="/logo2.jpeg" alt="" className="h-10 w-10 rounded-xl object-cover ring-1 ring-white/10" />
        <div className="leading-tight">
          <p className="font-heading text-sm font-black tracking-wide text-white">WEERASEKARA</p>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Admin Portal</p>
        </div>
      </Link>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">{g.title}</p>
            <div className="space-y-0.5">
              {g.items.map((m) => (
                <NavLink key={m.to} to={m.to} end={m.end} onClick={onNavigate} className="relative block">
                  {({ isActive }) => (
                    <span
                      className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive ? 'text-white' : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="admin-nav"
                          className="absolute inset-0 rounded-xl bg-white/[0.08] ring-1 ring-inset ring-white/10"
                          transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                        />
                      )}
                      {isActive && <motion.span layoutId="admin-nav-bar" className="absolute -left-3 top-2 bottom-2 w-1 rounded-r-full bg-gold" />}
                      <m.icon className={`relative h-[18px] w-[18px] ${isActive ? 'text-gold' : ''}`} />
                      <span className="relative">{m.label}</span>
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
          <Avatar name={displayName} className="h-9 w-9 text-xs" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold capitalize text-white">{displayName}</p>
            <p className="text-[11px] text-slate-500">Administrator</p>
          </div>
          <button
            title="Log out"
            aria-label="Log out"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-500/15 hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminLayout = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const current = [...ALL].sort((a, b) => b.to.length - a.to.length).find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to))) || ALL[0];
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-700">
      <aside className="hidden w-[260px] shrink-0 lg:block">
        <Sidebar />
      </aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[270px] shadow-2xl lg:hidden"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            >
              <button onClick={() => setOpen(false)} className="absolute -right-12 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
              <Sidebar onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-4 border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-xl md:px-8">
          <button className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 lg:hidden" onClick={() => setOpen(true)} aria-label="Menu">
            <Menu className="h-5 w-5" />
          </button>
          <nav className="flex min-w-0 items-center gap-1.5 text-sm">
            <span className="hidden text-slate-400 sm:inline">{current.group}</span>
            <ChevronRight className="hidden h-4 w-4 text-slate-300 sm:inline" />
            <span className="truncate font-semibold text-slate-900">{current.label}</span>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-xs text-slate-400 md:inline">{today}</span>
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Live
            </span>
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">
              <ExternalLink className="h-3.5 w-3.5" /> <span className="hidden sm:inline">View website</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mx-auto max-w-[1400px] space-y-6 p-4 pb-24 md:p-8"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

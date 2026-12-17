import { useState } from 'react';
import { BrickWall, ExternalLink, FileText, HardHat, IdCard, Inbox, LayoutDashboard, LogOut, Menu, Package, ReceiptText, ScrollText, Users, Wallet } from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const GROUPS = [
  {
    title: 'Sales',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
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
      { to: '/admin/finance', label: 'Finance', icon: Wallet },
      { to: '/admin/ledger', label: 'Ledger', icon: ReceiptText },
      { to: '/admin/payroll', label: 'Payroll & Production', icon: HardHat },
      { to: '/admin/employees', label: 'Staff', icon: IdCard },
      { to: '/admin/logs', label: 'Audit Logs', icon: ScrollText },
    ],
  },
];

const AdminLayout = () => {
  const [open, setOpen] = useState(false);
  const { displayName, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="dark flex h-screen overflow-hidden bg-slate-950 text-white">
      <aside
        className={`${open ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/10 bg-charcoal transition-transform md:static md:translate-x-0`}
      >
        <Link to="/admin" className="flex items-center gap-3 border-b border-white/10 p-5">
          <img src="/logo2.jpeg" alt="" className="h-10 w-10 rounded-xl object-cover" />
          <div>
            <p className="font-heading text-sm font-black tracking-wide">WEERASEKARA</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Admin Portal</p>
          </div>
        </Link>
        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">{g.title}</p>
              {g.items.map((m) => (
                <NavLink
                  key={m.to}
                  to={m.to}
                  end={m.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                      isActive ? 'bg-gold text-charcoal shadow-glow' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <m.icon className="h-4 w-4" />
                  {m.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4 space-y-2">
          <p className="truncate text-xs text-slate-400">Signed in as <b className="text-slate-200">{displayName}</b></p>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/" className="btn-ghost !py-2 text-xs"><ExternalLink className="h-3.5 w-3.5" /> Site</Link>
            <button
              className="btn-ghost !py-2 text-xs"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              <LogOut className="h-3.5 w-3.5" /> Log out
            </button>
          </div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-white/10 bg-charcoal/80 px-4 md:hidden">
          <button className="btn-ghost !p-2" onClick={() => setOpen(true)} aria-label="Menu"><Menu className="h-5 w-5" /></button>
          <p className="font-heading font-bold">Admin Portal</p>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-8 pb-24">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

import { LayoutDashboard, FileText, Package, UserRound } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MENU = [
  { to: '/account', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/account/orders', label: 'My Orders', icon: Package },
  { to: '/account/quotations', label: 'My Quotations', icon: FileText },
  { to: '/account/profile', label: 'Profile & Addresses', icon: UserRound },
];

const CustomerLayout = () => {
  const { displayName } = useAuth();
  return (
    <div className="bg-slate-50/60"><div className="container-x pt-32 pb-24">
      <div className="mb-8">
        <p className="eyebrow">My account</p>
        <h1 className="mt-1 font-heading text-3xl font-black text-slate-900">Welcome back, <span className="capitalize">{displayName}</span>!</h1>
        <p className="text-slate-500">Manage your orders and construction materials.</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav className="flex h-fit gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-soft lg:sticky lg:top-24 lg:flex-col">
          {MENU.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.end}
              className={({ isActive }) =>
                `flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive ? 'bg-charcoal text-white shadow-soft' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <m.icon className="h-4 w-4" />
              {m.label}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
    </div>
  );
};

export default CustomerLayout;

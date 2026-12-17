import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, LayoutDashboard, LogOut, Menu, Phone, ShoppingCart, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { SITE } from '../data/site';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/calculator', label: 'Calculator' },
  { to: '/contact', label: 'Contact' },
];

// Pages that open with a dark photo banner, where the bar starts transparent.
const DARK_TOP = ['/', '/about', '/products', '/services', '/projects', '/calculator', '/quote', '/cart', '/checkout', '/track', '/contact', '/faq'];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  const { isLoggedIn, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solid = scrolled || open || !DARK_TOP.includes(pathname);
  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/');
  };

  return (
    <motion.header
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500 ${
        solid ? 'bg-white/85 backdrop-blur-xl shadow-[0_1px_0_rgba(15,23,42,.06),0_8px_24px_-12px_rgba(15,23,42,.12)]' : 'bg-transparent'
      }`}
    >
      {/* Top info strip, only before scrolling */}
      <div className={`hidden md:block overflow-hidden transition-all duration-500 ${scrolled ? 'max-h-0 opacity-0' : 'max-h-10 opacity-100'}`}>
        <div className={`container-x flex items-center justify-between py-2 text-xs ${solid ? 'text-slate-500' : 'text-white/70'}`}>
          <span>{SITE.hours} · {SITE.area}</span>
          <a href={`tel:${SITE.factoryTel}`} className="inline-flex items-center gap-1.5 hover:text-gold">
            <Phone className="h-3.5 w-3.5" /> {SITE.factoryPhone}
          </a>
        </div>
      </div>

      <div className={`container-x flex items-center justify-between gap-4 transition-all duration-500 ${scrolled ? 'h-16' : 'h-20'}`}>
        <Link to="/" className="flex shrink-0 items-center gap-3">
          <img src="/logo2.jpeg" alt="Weerasekara Concrete Work logo" className="h-11 w-11 rounded-xl object-cover shadow-soft ring-1 ring-black/5" />
          <div className="hidden leading-tight sm:block">
            <p className={`font-heading text-[15px] font-black tracking-wide transition-colors ${solid ? 'text-slate-900' : 'text-white'}`}>WEERASEKARA</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold">Concrete Work</p>
          </div>
        </Link>

        <nav className={`hidden xl:flex items-center gap-1 rounded-full p-1 transition-colors ${solid ? 'bg-slate-100/80' : 'bg-white/10 backdrop-blur'}`}>
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className="relative rounded-full px-4 py-2 text-sm font-medium">
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white shadow-soft" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                  )}
                  <span className={`relative transition-colors ${isActive ? 'text-slate-900' : solid ? 'text-slate-600 hover:text-slate-900' : 'text-white/80 hover:text-white'}`}>
                    {l.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/quote" className={`hidden md:inline-flex ${solid ? 'btn-outline' : 'btn-light'} !px-5 !py-2.5`}>
            Get a Quote
          </Link>
          <Link
            to="/cart"
            aria-label="Cart"
            className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors ${solid ? 'bg-slate-100 text-slate-800 hover:bg-slate-200' : 'bg-white/10 text-white hover:bg-white/20'}`}
          >
            <ShoppingCart className="h-5 w-5" />
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -right-1 -top-1 min-w-[20px] rounded-full bg-gold px-1 text-center text-[11px] font-bold leading-5 text-charcoal shadow-glow"
                >
                  {count > 999 ? '999+' : count}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          {isLoggedIn ? (
            <div className="hidden md:flex items-center gap-2">
              <Link to={isAdmin ? '/admin' : '/account'} className="btn-gold !px-5 !py-2.5">
                {isAdmin ? <LayoutDashboard className="h-4 w-4" /> : <UserRound className="h-4 w-4" />}
                {isAdmin ? 'Admin' : 'My Account'}
              </Link>
              <button
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
                className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${solid ? 'text-slate-500 hover:bg-slate-100' : 'text-white/70 hover:bg-white/10'}`}
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="hidden md:inline-flex btn-gold !px-5 !py-2.5">Login</Link>
          )}
          <button
            className={`xl:hidden flex h-11 w-11 items-center justify-center rounded-full ${solid ? 'bg-slate-100 text-slate-800' : 'bg-white/10 text-white'}`}
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="xl:hidden overflow-hidden border-t border-slate-200 bg-white"
          >
            <nav className="container-x flex flex-col gap-1 py-4" onClick={(e) => e.target.closest('a') && setOpen(false)}>
              {[...LINKS, { to: '/track', label: 'Track Order' }, { to: '/faq', label: 'FAQ' }].map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                  <NavLink
                    to={l.to}
                    end={l.end}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-4 py-3 font-medium ${isActive ? 'bg-gold/10 text-slate-900' : 'text-slate-600 hover:bg-slate-50'}`
                    }
                  >
                    {l.label}
                    <ArrowRight className="h-4 w-4 opacity-40" />
                  </NavLink>
                </motion.div>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to="/quote" className="btn-outline">Get a Quote</Link>
                {isLoggedIn ? (
                  <Link to={isAdmin ? '/admin' : '/account'} className="btn-gold">{isAdmin ? 'Admin' : 'My Account'}</Link>
                ) : (
                  <Link to="/login" className="btn-gold">Login</Link>
                )}
              </div>
              {isLoggedIn && (
                <button onClick={handleLogout} className="btn-ghost mt-2">
                  <LogOut className="h-4 w-4" /> Log out
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Navbar;

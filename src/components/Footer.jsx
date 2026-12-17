import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SITE, waLink } from '../data/site';
import { Reveal } from './motion';

const COLUMNS = [
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About Us' },
      { to: '/services', label: 'Services' },
      { to: '/projects', label: 'Our Projects' },
      { to: '/contact', label: 'Contact Us' },
      { to: '/faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Shop',
    links: [
      { to: '/products', label: 'All Products' },
      { to: '/calculator', label: 'Block Calculator' },
      { to: '/quote', label: 'Request a Quotation' },
      { to: '/cart', label: 'Cart & Checkout' },
      { to: '/track', label: 'Track Your Order' },
    ],
  },
];

const Footer = () => (
  <footer className="relative overflow-hidden bg-charcoal text-slate-400">
    <div className="absolute inset-0 bg-grid-dark opacity-50" />
    <div className="absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />

    {/* Call-to-action band */}
    <div className="container-x relative pt-20">
      <Reveal className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:flex-row md:items-center md:justify-between md:p-10">
        <div>
          <h2 className="font-heading text-2xl md:text-3xl font-extrabold !text-white">Planning a build? Let&apos;s talk.</h2>
          <p className="mt-2 text-slate-400">Get prices for bulk orders, custom sizes and site delivery.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/quote" className="btn-gold">Request a Quote <ArrowRight className="h-4 w-4" /></Link>
          <a href={waLink(SITE.whatsapp)} target="_blank" rel="noreferrer" className="btn-light">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
        </div>
      </Reveal>
    </div>

    <div className="container-x relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-4">
        <Link to="/" className="inline-block rounded-2xl bg-white p-2.5">
          <img src="/logo.jpeg" alt="Weerasekara Concrete Work" className="h-14 object-contain" />
        </Link>
        <p className="max-w-sm text-sm leading-relaxed">
          Quality concrete blocks and precast products made in {SITE.area}. Serving homeowners and contractors since {SITE.since}.
        </p>
        <p className="font-heading text-sm font-bold italic text-gold">{SITE.slogan}</p>
      </div>

      {COLUMNS.map((col) => (
        <div key={col.title} className="lg:col-span-2">
          <h3 className="text-sm font-semibold uppercase tracking-widest !text-white">{col.title}</h3>
          <ul className="mt-5 space-y-3">
            {col.links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="group inline-flex items-center gap-1 text-sm transition-colors hover:text-white">
                  {l.label}
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className="space-y-4 text-sm lg:col-span-4">
        <h3 className="text-sm font-semibold uppercase tracking-widest !text-white">Get in touch</h3>
        <p className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {SITE.address}</p>
        <p className="flex gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {SITE.hours}</p>
        <a href={`tel:${SITE.factoryTel}`} className="flex gap-3 hover:text-white"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> Factory: {SITE.factoryPhone}</a>
        {SITE.contacts.slice(0, 2).map((c) => (
          <a key={c.phone} href={`tel:${c.phone.replace(/\s/g, '')}`} className="flex gap-3 hover:text-white">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {c.phone} <span className="text-slate-500">· {c.role}</span>
          </a>
        ))}
        <a href={`mailto:${SITE.email}`} className="flex gap-3 break-all hover:text-white"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {SITE.email}</a>
      </div>
    </div>

    <div className="relative border-t border-white/10">
      <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-slate-500 md:flex-row">
        <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved. Matale, Sri Lanka.</p>
        <p>Developed by <span className="font-semibold text-slate-300">PraGeeYa</span></p>
      </div>
    </div>
  </footer>
);

export default Footer;

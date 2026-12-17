import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight, BadgeCheck, Calculator, CircleCheck, Factory, MapPin, MessageCircle, Phone, ShieldCheck, Truck,
} from 'lucide-react';
import { ProductCard, SectionHeading } from '../../components/ui';
import { CountUp, Reveal, Stagger, StaggerItem, WordsUp } from '../../components/motion';
import { useProducts } from '../../hooks/useProducts';
import { CATEGORIES, SITE } from '../../data/site';
import { blocksForWall } from '../../utils/calculators';
import { formatRsShort } from '../../utils/format';

const FEATURES = [
  { icon: ShieldCheck, title: 'Quality products', text: 'Measured mixes, machine-moulded and properly cured before leaving the yard.' },
  { icon: Truck, title: 'Reliable delivery', text: 'Our own lorry delivers straight to your site around Matale and nearby areas.' },
  { icon: Calculator, title: 'Easy estimation', text: 'Work out how many blocks you need with our free online calculator.' },
  { icon: MessageCircle, title: 'Talk to the owners', text: 'Call or WhatsApp the people who make your order – no middlemen.' },
];

const STEPS = [
  { title: 'Choose products', text: 'Browse the catalogue and pick sizes and quantities.' },
  { title: 'Place your order', text: 'Check out online or request a bulk quotation.' },
  { title: 'We confirm', text: 'We confirm stock, delivery charge and date with you.' },
  { title: 'Delivered to site', text: 'Loaded and delivered – or collect from the factory.' },
];

const MARQUEE = ['Hollow Blocks', 'Solid Blocks', 'Paving Blocks', 'Well Rings', 'Drainage Pipes', 'Fence Posts', 'Precast Slabs', 'Custom Orders'];

const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-center overflow-hidden bg-charcoal">
      <motion.div style={{ y }} className="absolute inset-0">
        <img src="/gif block.gif" alt="Concrete blocks being made at Weerasekara Concrete Work" className="h-full w-full object-cover opacity-45 animate-kenburns" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/85 to-charcoal/20" />
      <div className="absolute inset-0 bg-grid-dark opacity-40" />
      <div className="absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-gold/20 blur-[120px]" />

      <motion.div style={{ opacity: fade }} className="container-x relative grid items-center gap-12 pt-32 pb-24 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" /> Quality · Strength · Reliability
          </motion.p>
          <h1 className="mt-6 font-heading text-5xl font-black leading-[1.02] tracking-tight !text-white sm:text-6xl lg:text-7xl">
            <WordsUp text="Building a Stronger Tomorrow." highlight={['Stronger']} delay={0.15} />
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7 }} className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
            Reliable concrete blocks and precast products for residential, commercial and industrial construction – made in {SITE.area}.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.7 }} className="mt-10 flex flex-wrap gap-3">
            <Link to="/products" className="btn-gold !px-8 !py-4 text-base group">
              Explore Products <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/quote" className="btn-light !px-8 !py-4 text-base">Request a Quote</Link>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-300">
            {['Quality products', 'Reliable delivery', 'Easy estimation'].map((t) => (
              <span key={t} className="inline-flex items-center gap-2"><CircleCheck className="h-4 w-4 text-gold" /> {t}</span>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 40, rotate: 2 }}
          animate={{ opacity: 1, x: 0, rotate: 0 }}
          transition={{ delay: 0.5, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative hidden lg:col-span-5 lg:block"
        >
          <div className="relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl">
            <img src="/stone.jpeg" alt="Cured concrete blocks stacked at our yard" className="h-[480px] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/15 bg-white/10 p-4 text-white backdrop-blur-md">
              <p className="text-xs uppercase tracking-widest text-white/70">Best seller</p>
              <p className="font-heading text-lg font-bold !text-white">6&quot; Hollow Concrete Block</p>
            </div>
          </div>
          <div className="absolute -left-10 top-10 animate-float rounded-2xl bg-white p-4 shadow-lift">
            <div className="flex items-center gap-3">
              <div className="icon-tile !h-10 !w-10"><Truck className="h-5 w-5" /></div>
              <div>
                <p className="text-xs text-slate-500">Site delivery</p>
                <p className="text-sm font-bold text-slate-900">Matale &amp; nearby</p>
              </div>
            </div>
          </div>
          <div className="absolute -right-6 bottom-28 animate-float rounded-2xl bg-white p-4 shadow-lift [animation-delay:1.5s]">
            <div className="flex items-center gap-3">
              <div className="icon-tile !h-10 !w-10"><BadgeCheck className="h-5 w-5" /></div>
              <div>
                <p className="text-xs text-slate-500">Serving since</p>
                <p className="text-sm font-bold text-slate-900">{SITE.since}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-white/50 md:flex"
      >
        Scroll
        <span className="flex h-9 w-5 justify-center rounded-full border border-white/30 pt-1.5">
          <motion.span animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} className="h-1.5 w-1 rounded-full bg-gold" />
        </span>
      </motion.div>
    </section>
  );
};

const MiniCalculator = () => {
  const [length, setLength] = useState(40);
  const [height, setHeight] = useState(10);
  const { total } = blocksForWall({ length, height, openings: 0, wastagePct: 5 });
  return (
    <div className="card p-6 md:p-8 shadow-lift">
      <div className="flex items-center gap-3">
        <div className="icon-tile"><Calculator className="h-5 w-5" /></div>
        <div>
          <p className="font-heading text-lg font-bold text-slate-900">Quick block estimate</p>
          <p className="text-sm text-slate-500">Enter your wall size</p>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4">
        <label>
          <span className="label">Length (ft)</span>
          <input type="number" min="0" className="input" value={length} onChange={(e) => setLength(e.target.value)} />
        </label>
        <label>
          <span className="label">Height (ft)</span>
          <input type="number" min="0" className="input" value={height} onChange={(e) => setHeight(e.target.value)} />
        </label>
      </div>
      <div className="mt-6 flex items-end justify-between gap-4 rounded-2xl bg-charcoal p-6 text-white">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold">Blocks needed (+5%)</p>
          <motion.p key={total} initial={{ opacity: 0.4, y: 6 }} animate={{ opacity: 1, y: 0 }} className="font-heading text-5xl font-black">
            {total.toLocaleString()}
          </motion.p>
        </div>
        <p className="text-right text-sm text-slate-300">
          ≈ {formatRsShort(total * 150)}
          <br />
          <span className="text-xs text-slate-500">at Rs. 150 / 6&quot; block</span>
        </p>
      </div>
      <Link to="/calculator" className="btn-outline mt-5 w-full group">
        Open full calculator <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
};

const Home = () => {
  const { products } = useProducts();
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const show = featured.length ? featured : products.slice(0, 4);
  const years = new Date().getFullYear() - SITE.since;

  return (
    <div>
      <Hero />

      {/* Marquee strip */}
      <div className="overflow-hidden border-y border-slate-200 bg-slate-50 py-5">
        <div className="flex w-max animate-marquee gap-12 pr-12">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} className="flex items-center gap-12 font-heading text-lg font-bold uppercase tracking-wide text-slate-400">
              {m} <span className="h-2 w-2 rotate-45 bg-gold" />
            </span>
          ))}
        </div>
      </div>

      {/* Stats */}
      <section className="py-16">
        <Stagger className="container-x grid grid-cols-2 gap-6 md:grid-cols-4">
          {[
            { value: years, suffix: '+', label: 'Years in business' },
            { value: 8, suffix: '', label: 'Product categories' },
            { value: 3, suffix: '', label: 'Direct contacts' },
            { value: 7, suffix: ' days', label: 'Open every week' },
          ].map((s) => (
            <StaggerItem key={s.label} className="text-center md:border-r md:border-slate-200 md:last:border-r-0">
              <p className="font-heading text-4xl font-black text-slate-900 md:text-5xl">
                <CountUp to={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-2 text-sm text-slate-500">{s.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Categories */}
      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading
            align="left"
            eyebrow="Our range"
            title="Explore our products"
            text="Everything you need for walls, floors, drainage and boundaries – made at our own yard."
            action={<Link to="/products" className="btn-outline group">View catalogue <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>}
          />
          <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((c) => (
              <StaggerItem key={c.name}>
                <Link to={`/products?category=${encodeURIComponent(c.name)}`} className="group card card-hover flex h-full flex-col p-6">
                  <div className="icon-tile transition-all duration-300 group-hover:bg-gold group-hover:text-charcoal">
                    <c.icon className="h-6 w-6" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-5 font-heading text-lg font-bold">{c.name}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-slate-500">{c.blurb}</p>
                  <p className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    View products <ArrowRight className="h-4 w-4 text-gold transition-transform group-hover:translate-x-1" />
                  </p>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Best sellers */}
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Popular" title="Best-selling products" text="Prices are per unit and exclude delivery." />
          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {show.map((p) => (
              <StaggerItem key={p._id}><ProductCard product={p} /></StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* About / why us */}
      <section className="section bg-slate-50">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2">
          <Reveal x={-30} y={0} className="relative">
            <div className="overflow-hidden rounded-3xl shadow-lift">
              <img src="/stone 2.jpeg" alt="Fresh blocks curing at our yard" className="h-[520px] w-full object-cover transition-transform duration-[1.5s] hover:scale-105" />
            </div>
            <div className="absolute -bottom-8 -right-4 hidden w-56 overflow-hidden rounded-2xl border-8 border-slate-50 shadow-lift md:block">
              <img src="/Block.jpeg" alt="Our delivery lorry loaded with blocks" className="h-64 w-full object-cover" />
            </div>
            <div className="absolute -left-4 top-8 rounded-2xl bg-charcoal px-5 py-4 text-white shadow-lift">
              <p className="font-heading text-3xl font-black text-gold"><CountUp to={years} suffix="+" /></p>
              <p className="text-xs text-slate-300">years of quality</p>
            </div>
          </Reveal>
          <div>
            <Reveal>
              <p className="eyebrow">Why choose us</p>
              <h2 className="section-title mt-3">A family business you can call directly</h2>
              <p className="lead mt-5">
                Since {SITE.since}, we have supplied concrete blocks and precast products to homes and building sites across the Matale area.
                We make, cure and deliver our own products – so we know exactly what you are getting.
              </p>
            </Reveal>
            <Stagger className="mt-10 grid gap-5 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <StaggerItem key={f.title} className="flex gap-4">
                  <div className="icon-tile"><f.icon className="h-5 w-5" /></div>
                  <div>
                    <h3 className="font-heading font-bold">{f.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{f.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal delay={0.2}>
              <Link to="/about" className="btn-dark mt-10 group">More about us <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Process + calculator */}
      <section className="section">
        <div className="container-x grid gap-16 lg:grid-cols-2">
          <div>
            <SectionHeading align="left" eyebrow="How ordering works" title="From order to site in four steps" />
            <Stagger as="ol" className="relative mt-10 space-y-8 before:absolute before:left-5 before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-slate-200">
              {STEPS.map((s, i) => (
                <StaggerItem as="li" key={s.title} className="relative flex gap-5">
                  <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-charcoal font-heading text-sm font-bold text-gold ring-8 ring-white">
                    0{i + 1}
                  </span>
                  <div className="pt-1.5">
                    <h3 className="font-heading font-bold">{s.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{s.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal delay={0.2} className="mt-10 flex gap-4 rounded-2xl bg-gold/10 p-5 text-sm text-slate-700 ring-1 ring-gold/20">
              <Truck className="h-5 w-5 shrink-0 text-gold-dark" />
              <span><b className="text-slate-900">Delivery</b> charges depend on distance and load, and are confirmed before you pay. Factory pickup is also available.</span>
            </Reveal>
          </div>
          <Reveal delay={0.15} className="lg:pt-16"><MiniCalculator /></Reveal>
        </div>
      </section>

      {/* Gallery */}
      <section className="section bg-charcoal">
        <div className="container-x">
          <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow !text-gold">From our yard</p>
              <h2 className="section-title mt-3 !text-white">Our work in pictures</h2>
            </div>
            <Link to="/projects" className="btn-light group">See projects <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
          </Reveal>
          <Stagger className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { src: '/stone.jpeg', cap: 'Cured blocks ready for dispatch', icon: Factory },
              { src: '/stone 2.jpeg', cap: 'Fresh blocks curing in the yard', icon: ShieldCheck },
              { src: '/Block.jpeg', cap: 'Loading for site delivery', icon: Truck },
            ].map((g) => (
              <StaggerItem key={g.src}>
                <figure className="group relative h-96 overflow-hidden rounded-3xl">
                  <img src={g.src} alt={g.cap} className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/20 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
                  <figcaption className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-6 text-white transition-transform duration-500 group-hover:-translate-y-1">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-charcoal"><g.icon className="h-5 w-5" /></span>
                    <span className="font-semibold">{g.cap}</span>
                  </figcaption>
                </figure>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Location */}
      <section className="section">
        <div className="container-x grid gap-6 lg:grid-cols-5">
          <Reveal className="min-h-[360px] overflow-hidden rounded-3xl border border-slate-200 shadow-soft lg:col-span-3">
            <iframe title="Factory location" src={SITE.mapEmbed} className="h-full min-h-[360px] w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </Reveal>
          <Reveal delay={0.1} className="relative flex flex-col justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-gold to-gold-dark p-8 text-charcoal md:p-10 lg:col-span-2">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/20 blur-2xl" />
            <h2 className="relative font-heading text-3xl font-black !text-charcoal">Ready to build something strong?</h2>
            <p className="relative mt-3 font-medium">Visit the factory, call our desk or request a quotation today.</p>
            <div className="relative mt-7 flex flex-wrap gap-3">
              <Link to="/quote" className="btn bg-charcoal text-white hover:bg-slate-800 hover:-translate-y-0.5">Request a Quote</Link>
              <a href={`tel:${SITE.factoryTel}`} className="btn bg-white/40 hover:bg-white/70"><Phone className="h-4 w-4" /> {SITE.factoryPhone}</a>
            </div>
            <p className="relative mt-7 flex gap-2 text-sm font-semibold"><MapPin className="h-4 w-4 shrink-0" /> {SITE.address}</p>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default Home;

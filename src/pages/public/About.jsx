import { Link } from 'react-router-dom';
import { ArrowRight, Cog, Droplets, Eye, Phone, Scale, Search, Target, Truck } from 'lucide-react';
import { PageHeader, SectionHeading } from '../../components/ui';
import { CountUp, Reveal, Stagger, StaggerItem } from '../../components/motion';
import { SITE } from '../../data/site';

const PROCESS = [
  { icon: Scale, title: 'Measured mix', text: 'Cement, sand and aggregate are batched to a consistent mix for every run.' },
  { icon: Cog, title: 'Machine moulding', text: 'Blocks are pressed in moulds so every block has the same size and finish.' },
  { icon: Droplets, title: 'Curing', text: 'Fresh blocks are kept and watered in the yard until they gain strength.' },
  { icon: Search, title: 'Checking', text: 'Broken or damaged blocks are removed before stacking for sale.' },
  { icon: Truck, title: 'Delivery', text: 'Stacked blocks are loaded onto our lorry and delivered to your site.' },
];

const About = () => (
  <div>
    <PageHeader
      eyebrow="About us"
      title="A family business built on strong foundations"
      subtitle={`${SITE.name} makes concrete blocks and precast products in ${SITE.area}, serving customers since ${SITE.since}.`}
      image="/stone.jpeg"
    />

    <section className="section">
      <div className="container-x grid items-center gap-16 lg:grid-cols-2">
        <div>
          <Reveal>
            <p className="eyebrow">Our story</p>
            <h2 className="section-title mt-3">From one yard to the region&apos;s building sites</h2>
            <div className="lead mt-6 space-y-4">
              <p>
                We started in {SITE.since} with a simple goal: make good concrete blocks that builders can rely on, at a fair price,
                and deliver them on time. Today we supply homeowners, masons and contractors across the Matale district.
              </p>
              <p>
                We are owner-run. When you call us you speak to the people who make and deliver your order – which means quick answers,
                honest advice and flexible delivery.
              </p>
            </div>
          </Reveal>
          <Stagger className="mt-10 grid gap-5 sm:grid-cols-2">
            {[
              { icon: Eye, title: 'Our vision', text: 'To be the most trusted concrete products supplier in the region.' },
              { icon: Target, title: 'Our mission', text: 'Consistent quality, honest pricing and dependable delivery for every customer, big or small.' },
            ].map((v) => (
              <StaggerItem key={v.title} className="card card-hover p-6">
                <div className="icon-tile"><v.icon className="h-5 w-5" /></div>
                <h3 className="mt-4 font-heading font-bold">{v.title}</h3>
                <p className="mt-1.5 text-sm text-slate-500">{v.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
        <Reveal x={30} y={0} className="relative">
          <div className="overflow-hidden rounded-3xl shadow-lift">
            <img src="/owners .jpeg" alt="The owners of Weerasekara Concrete Work" className="h-[560px] w-full object-cover object-top" />
          </div>
          <div className="absolute -bottom-6 -left-6 rounded-2xl bg-charcoal px-6 py-5 text-white shadow-lift">
            <p className="font-heading text-4xl font-black text-gold"><CountUp to={new Date().getFullYear() - SITE.since} suffix="+" /></p>
            <p className="text-sm text-slate-300">years serving Matale</p>
          </div>
        </Reveal>
      </div>
    </section>

    <section className="section bg-slate-50">
      <div className="container-x">
        <SectionHeading eyebrow="How we make it" title="Our manufacturing process" text="Five simple steps, done carefully every day." />
        <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {PROCESS.map((p, i) => (
            <StaggerItem key={p.title} className="card card-hover relative p-6">
              <span className="absolute right-5 top-4 font-heading text-4xl font-black text-slate-100">0{i + 1}</span>
              <div className="icon-tile relative"><p.icon className="h-5 w-5" /></div>
              <h3 className="relative mt-5 font-heading font-bold">{p.title}</h3>
              <p className="relative mt-1.5 text-sm text-slate-500">{p.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
        <Stagger className="mt-12 grid gap-5 md:grid-cols-3">
          {['/stone 2.jpeg', '/stone.jpeg', '/Block.jpeg'].map((src) => (
            <StaggerItem key={src} className="group overflow-hidden rounded-3xl">
              <img src={src} alt="Our factory yard" className="h-72 w-full object-cover transition-transform duration-1000 group-hover:scale-110" />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>

    <section className="section">
      <div className="container-x">
        <SectionHeading eyebrow="Our team" title="The people behind your order" />
        <Stagger className="mt-14 grid gap-6 md:grid-cols-3">
          {SITE.contacts.map((c) => (
            <StaggerItem key={c.name} className="group card card-hover overflow-hidden">
              <div className="relative h-80 overflow-hidden">
                <img src={c.photo} alt={c.name} className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div className="p-6">
                <h3 className="font-heading text-lg font-bold">{c.name}</h3>
                <p className="text-sm font-semibold text-gold-dark">{c.role}</p>
                <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="mt-4 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
                  <Phone className="h-4 w-4" /> {c.phone}
                </a>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal className="mt-14 text-center">
          <Link to="/contact" className="btn-dark group">Contact our team <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
        </Reveal>
      </div>
    </section>
  </div>
);

export default About;

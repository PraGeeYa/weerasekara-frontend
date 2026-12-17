import { Link } from 'react-router-dom';
import { ArrowRight, Boxes, Calculator, CircleCheck, Factory, HardHat, Truck, Wrench } from 'lucide-react';
import { PageHeader } from '../../components/ui';
import { Reveal, Stagger, StaggerItem } from '../../components/motion';

const SERVICES = [
  { icon: Factory, title: 'Concrete product manufacturing', text: 'Hollow and solid blocks, paving blocks, rings, posts and precast items made at our own yard.' },
  { icon: Boxes, title: 'Wholesale & bulk supply', text: 'Special prices for contractors, hardware shops and large projects. Ask for a quotation.' },
  { icon: Truck, title: 'Transport to site', text: 'Our lorry delivers directly to your site. Charges are based on distance and load size.' },
  { icon: HardHat, title: 'Bulk construction materials', text: 'We can help arrange sand and aggregate together with your block order.' },
  { icon: Wrench, title: 'Custom concrete products', text: 'Need a special size or shape? Tell us your specification and we will quote.' },
  { icon: Calculator, title: 'Free estimation', text: 'Not sure how many blocks you need? Use our calculator or send us your plan.' },
];

const Services = () => (
  <div>
    <PageHeader eyebrow="Services" title="More than just blocks" subtitle="From manufacturing to delivery, we handle the concrete side of your build." image="/Block.jpeg" />
    <section className="section">
      <div className="container-x">
        <Stagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <StaggerItem key={s.title} className="group card card-hover relative overflow-hidden p-8">
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold/0 transition-all duration-500 group-hover:bg-gold/10" />
              <span className="absolute right-6 top-6 font-heading text-sm font-bold text-slate-300">0{i + 1}</span>
              <div className="icon-tile !h-14 !w-14 transition-all duration-300 group-hover:bg-gold group-hover:text-charcoal">
                <s.icon className="h-6 w-6" />
              </div>
              <h2 className="mt-6 font-heading text-xl font-bold">{s.title}</h2>
              <p className="mt-2 leading-relaxed text-slate-500">{s.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>

    <section className="section bg-slate-50">
      <div className="container-x grid items-center gap-16 lg:grid-cols-2">
        <Reveal x={-30} y={0} className="overflow-hidden rounded-3xl shadow-lift">
          <img src="/Block.jpeg" alt="Our delivery lorry with a load of blocks" className="h-[460px] w-full object-cover" />
        </Reveal>
        <Reveal>
          <p className="eyebrow">Delivery</p>
          <h2 className="section-title mt-3">Delivered straight to your site</h2>
          <ul className="mt-8 space-y-4">
            {[
              'Delivery across Matale and surrounding areas',
              'Delivery charge confirmed before you pay',
              'Choose a preferred delivery date at checkout',
              'Factory pickup available at no transport cost',
            ].map((t) => (
              <li key={t} className="flex items-start gap-3 text-slate-700">
                <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" /> {t}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/quote" className="btn-gold group">Request a quotation <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
            <Link to="/contact" className="btn-outline">Ask about delivery</Link>
          </div>
        </Reveal>
      </div>
    </section>
  </div>
);

export default Services;

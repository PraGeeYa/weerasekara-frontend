import { Link } from 'react-router-dom';
import { ArrowRight, Camera } from 'lucide-react';
import { PageHeader } from '../../components/ui';
import { Reveal, Stagger, StaggerItem } from '../../components/motion';

// Add real completed projects here (name, location, products supplied, photo).
const GALLERY = [
  { src: '/stone.jpeg', title: 'Cured block stock', text: 'Blocks stacked after curing, ready for customer orders.', tag: 'Yard' },
  { src: '/stone 2.jpeg', title: 'Production yard', text: 'Fresh blocks laid out to cure at our Hadungamuwa yard.', tag: 'Production' },
  { src: '/Block.jpeg', title: 'Site delivery', text: 'Our lorry ready to deliver blocks to a customer site.', tag: 'Delivery' },
  { src: '/gif block.gif', title: 'Block making', text: 'Blocks being moulded at the factory.', tag: 'Production' },
];

const Projects = () => (
  <div>
    <PageHeader eyebrow="Our projects" title="Our work in pictures" subtitle="A look at our yard, production and deliveries. Completed customer projects will be added here." image="/stone 2.jpeg" />
    <section className="section">
      <div className="container-x">
        <Stagger className="grid gap-6 md:grid-cols-3">
          {GALLERY.map((g, i) => (
            <StaggerItem key={g.src} className={i === 0 ? 'md:col-span-2 md:row-span-2' : i === 3 ? 'md:col-span-3' : ''}>
              <figure className="group relative h-full min-h-[320px] overflow-hidden rounded-3xl">
                <img src={g.src} alt={g.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/10 to-transparent" />
                <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 backdrop-blur">{g.tag}</span>
                <figcaption className="absolute inset-x-0 bottom-0 p-7 transition-transform duration-500 group-hover:-translate-y-2">
                  <h2 className="font-heading text-2xl font-bold !text-white">{g.title}</h2>
                  <p className="mt-1 text-sm text-slate-300">{g.text}</p>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal className="mt-16 flex flex-col items-center rounded-3xl bg-slate-50 p-12 text-center ring-1 ring-slate-200">
          <div className="icon-tile !h-14 !w-14"><Camera className="h-6 w-6" /></div>
          <h2 className="mt-5 font-heading text-2xl font-bold">Built with our blocks?</h2>
          <p className="mt-2 max-w-md text-slate-500">Send us a photo of your finished house or wall and we may feature it here.</p>
          <Link to="/contact" className="btn-dark mt-6 group">Share your project <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
        </Reveal>
      </div>
    </section>
  </div>
);

export default Projects;

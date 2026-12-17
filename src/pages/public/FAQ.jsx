import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CircleHelp, Plus } from 'lucide-react';
import { PageHeader } from '../../components/ui';
import { Reveal, Stagger, StaggerItem } from '../../components/motion';
import { SITE } from '../../data/site';

const FAQS = [
  { q: 'How do I place an order?', a: 'Add products to your cart and check out, or request a quotation for large orders. We call you to confirm stock, delivery charge and date before you pay.' },
  { q: 'How much is delivery?', a: 'Delivery charges depend on distance and the size of the load. We confirm the exact charge after you order. Factory pickup has no transport cost.' },
  { q: 'Which areas do you deliver to?', a: 'We deliver across Matale and nearby areas. Contact us for deliveries further away.' },
  { q: 'How can I pay?', a: 'Cash on delivery, cash on pickup, bank transfer or advance payment. Please wait for our confirmation before transferring money.' },
  { q: 'Is there a minimum order?', a: 'Some products have a minimum quantity, shown on the product page. For very small orders please call us.' },
  { q: 'How do I know how many blocks I need?', a: 'Use our free block calculator. Enter the wall length and height and subtract doors and windows. Always confirm with your mason.' },
  { q: 'Can I cancel an order?', a: 'Pending orders can be cancelled from your account. After confirmation, please call us.' },
  { q: 'Do you make custom sizes?', a: 'Yes – send us a quotation request describing the product and quantity.' },
];

const Item = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`card overflow-hidden transition-colors ${open ? '!border-gold/50' : ''}`}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-4 p-6 text-left" aria-expanded={open}>
        <span className="font-heading font-bold text-slate-900">{q}</span>
        <motion.span animate={{ rotate: open ? 45 : 0 }} className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${open ? 'bg-gold text-charcoal' : 'bg-slate-100 text-slate-600'}`}>
          <Plus className="h-4 w-4" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
            <p className="px-6 pb-6 leading-relaxed text-slate-600">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FAQ = () => (
  <div>
    <PageHeader eyebrow="Help" title="Frequently asked questions" subtitle="Quick answers about ordering, delivery and payment." />
    <section className="section">
      <Stagger className="container-x max-w-3xl space-y-3">
        {FAQS.map((f) => (
          <StaggerItem key={f.q}><Item {...f} /></StaggerItem>
        ))}
      </Stagger>
      <Reveal className="container-x mt-12 max-w-3xl">
        <div className="flex flex-col items-center gap-3 rounded-3xl bg-slate-50 p-8 text-center ring-1 ring-slate-200">
          <CircleHelp className="h-8 w-8 text-gold-dark" />
          <p className="text-slate-600">
            Still have a question? Call <a href={`tel:${SITE.factoryTel}`} className="font-bold text-slate-900 hover:text-gold-dark">{SITE.factoryPhone}</a> or{' '}
            <Link to="/contact" className="font-bold text-slate-900 hover:text-gold-dark">send us a message</Link>.
          </p>
        </div>
      </Reveal>
    </section>
  </div>
);

export default FAQ;

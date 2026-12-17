import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';

const NotFound = () => (
  <div className="container-x flex min-h-[70vh] flex-col items-center justify-center pt-32 pb-24 text-center">
    <motion.p
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      className="bg-gradient-to-br from-gold to-gold-dark bg-clip-text font-heading text-[8rem] font-black leading-none text-transparent"
    >
      404
    </motion.p>
    <h1 className="mt-4 font-heading text-3xl font-bold">Page not found</h1>
    <p className="mt-2 text-slate-500">The page you are looking for doesn&apos;t exist or was moved.</p>
    <div className="mt-8 flex gap-3">
      <Link to="/" className="btn-dark"><ArrowLeft className="h-4 w-4" /> Go home</Link>
      <Link to="/products" className="btn-outline">Browse products</Link>
    </div>
  </div>
);

export default NotFound;

import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { MessageCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { PageFade, ScrollProgress } from '../components/motion';
import { SITE, waLink } from '../data/site';

const PublicLayout = () => {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <ScrollProgress />
      <Navbar />
      <main className="flex-1">
        <PageFade routeKey={pathname}>
          <Outlet />
        </PageFade>
      </main>
      <Footer />
      <motion.a
        href={waLink(SITE.whatsapp, 'Hello Weerasekara Concrete Work, I would like to know about your products.')}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, type: 'spring', stiffness: 260, damping: 18 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="group fixed bottom-5 right-5 z-40 flex h-14 items-center gap-2 rounded-full bg-emerald-500 pl-4 pr-4 text-white shadow-[0_12px_30px_-8px_rgba(16,185,129,.7)]"
      >
        <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-emerald-400/40 [animation-duration:2.5s]" />
        <MessageCircle className="h-6 w-6" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-[120px]">Chat with us</span>
      </motion.a>
    </div>
  );
};

export default PublicLayout;

/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useScroll, useSpring } from 'motion/react';

const EASE = [0.22, 1, 0.36, 1];

// Fades and slides content in the first time it scrolls into view.
export const Reveal = ({ children, delay = 0, y = 28, x = 0, className = '', as = 'div' }) => {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
};

// Container whose <StaggerItem> children appear one after another.
export const Stagger = ({ children, className = '', gap = 0.08, as = 'div' }) => {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </Tag>
  );
};

export const staggerItem = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

export const StaggerItem = ({ children, className = '', as = 'div' }) => {
  const Tag = motion[as];
  return (
    <Tag className={className} variants={staggerItem}>
      {children}
    </Tag>
  );
};

// Counts up to a number when it scrolls into view.
export const CountUp = ({ to, suffix = '', prefix = '', duration = 1.6 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    const controls = animate(0, to, { duration, ease: 'easeOut', onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [inView, to, duration]);
  return (
    <span ref={ref}>
      {prefix}
      {value.toLocaleString()}
      {suffix}
    </span>
  );
};

// Thin gold bar at the top of the page showing scroll progress.
export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-gold-dark via-gold to-gold-light" />;
};

// Fades each page in when the route changes.
export const PageFade = ({ children, routeKey }) => (
  <motion.div key={routeKey} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>
    {children}
  </motion.div>
);

// Splits a headline into words that rise into place.
export const WordsUp = ({ text, className = '', highlight = [], delay = 0 }) => (
  <motion.span
    className={className}
    initial="hidden"
    animate="show"
    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: delay } } }}
  >
    {text.split(' ').map((w, i) => (
      <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
        <motion.span
          className={`inline-block ${highlight.includes(w) ? 'text-gold' : ''}`}
          variants={{ hidden: { y: '110%' }, show: { y: 0, transition: { duration: 0.8, ease: EASE } } }}
        >
          {w}&nbsp;
        </motion.span>
      </span>
    ))}
  </motion.span>
);

export { motion, EASE };

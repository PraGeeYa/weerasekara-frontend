import { motion } from 'motion/react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SITE, waLink } from '../../data/site';
import { formatRs, orderRef } from '../../utils/format';
import { CircleCheck, MessageCircle } from 'lucide-react';

const OrderSuccess = () => {
  const { state } = useLocation();
  const { isLoggedIn } = useAuth();
  const order = state?.order;
  if (!order) return <Navigate to="/" replace />;
  const ref = orderRef(order);

  return (
    <div className="container-x pt-36 pb-24 max-w-2xl text-center">
      <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }} className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50"><CircleCheck className="h-12 w-12" /></motion.div>
      <h1 className="mt-6 font-heading text-4xl font-black text-slate-900">Order received!</h1>
      <p className="mt-3 text-slate-600">Thank you, {order.customerName}. We will call you to confirm stock, delivery charge and date.</p>
      <div className="card mt-8 p-6 text-left space-y-2">
        <div className="flex justify-between text-sm"><span className="text-slate-500">Order reference</span><b className="font-heading text-xl text-gold-dark">{ref}</b></div>
        <div className="flex justify-between text-sm"><span className="text-slate-500">Products total</span><b className="text-slate-900">{formatRs(order.totalAmount)}</b></div>
        <div className="flex justify-between text-sm"><span className="text-slate-500">Delivery</span><b className="text-slate-900">{order.deliveryType}</b></div>
        <div className="flex justify-between text-sm"><span className="text-slate-500">Payment</span><b className="text-slate-900">{order.paymentMethod}</b></div>
      </div>
      <p className="mt-4 text-sm text-slate-500">Save your reference – you can track the order with it and your phone number.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {isLoggedIn ? (
          <Link to={`/account/orders/${order._id}`} className="btn-gold">View my order</Link>
        ) : (
          <Link to={`/track?ref=${ref}`} className="btn-gold">Track this order</Link>
        )}
        <a href={waLink(SITE.whatsapp, `Hello, I placed order ${ref} on the website.`)} target="_blank" rel="noreferrer" className="btn-outline">
          <MessageCircle className="h-4 w-4" /> Message us on WhatsApp
        </a>
      </div>
    </div>
  );
};

export default OrderSuccess;

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../services/api';
import { Notice, OrderTimeline, StatusBadge } from '../../components/ui';
import { useCart } from '../../context/CartContext';
import { errorMessage, formatDate, formatDateTime, formatRs, orderRef } from '../../utils/format';
import { ArrowLeft, Printer, RotateCcw } from 'lucide-react';

const OrderDetails = () => {
  const { id } = useParams();
  const { addItem } = useCart();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get(`/orders/${id}`).then((r) => setOrder(r.data)).catch((err) => setError(errorMessage(err)));
  }, [id]);

  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      const r = await api.patch(`/orders/${id}/cancel`);
      setOrder({ ...order, ...r.data.order });
      setMsg('Order cancelled.');
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const reorder = () => {
    order.items.forEach((i) => {
      const p = i.productId && typeof i.productId === 'object' ? i.productId : null;
      if (p) addItem({ ...p, _id: p._id }, i.quantity);
    });
    setMsg('Items added to your cart at current prices.');
  };

  const printInvoice = () => window.print();

  if (error && !order) return <Notice type="error">{error}</Notice>;
  if (!order) return <p className="text-slate-500">Loading order…</p>;

  return (
    <div className="space-y-6">
      <Link to="/account/orders" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4" /> All orders</Link>
      {msg && <Notice type="success">{msg} {msg.includes('cart') && <Link to="/cart" className="underline font-bold">View cart</Link>}</Notice>}
      {error && <Notice type="error">{error}</Notice>}

      <div className="card p-6 space-y-6" id="invoice">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Order</p>
            <h2 className="font-heading text-2xl font-black text-slate-900">{orderRef(order)}</h2>
            <p className="text-sm text-slate-500">Placed {formatDateTime(order.createdAt)}</p>
          </div>
          <StatusBadge status={order.orderStatus} />
        </div>

        <OrderTimeline status={order.orderStatus} pickup={order.deliveryType === 'Factory Pickup'} />

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr><th className="py-2">Product</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Unit price</th><th className="py-2 text-right">Total</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((i, idx) => (
                <tr key={idx}>
                  <td className="py-3 text-slate-900">{i.name || i.productId?.name} <span className="text-slate-500">{i.size || i.productId?.size}</span></td>
                  <td className="py-3 text-right text-slate-600">{i.quantity.toLocaleString()}</td>
                  <td className="py-3 text-right text-slate-600">{formatRs(i.unitPrice ?? i.productId?.price)}</td>
                  <td className="py-3 text-right text-slate-900">{formatRs(i.lineTotal ?? (i.productId?.price || 0) * i.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ml-auto max-w-xs space-y-1 text-sm">
          <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{formatRs(order.subtotal || order.totalAmount - (order.transportCost || 0))}</span></div>
          <div className="flex justify-between text-slate-600"><span>Delivery</span><span>{order.transportCost ? formatRs(order.transportCost) : order.deliveryType === 'Factory Pickup' ? 'Pickup' : 'To be confirmed'}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>- {formatRs(order.discount)}</span></div>}
          <div className="flex justify-between border-t border-slate-200 pt-2 font-heading text-lg font-black text-slate-900"><span>Total</span><span>{formatRs(order.totalAmount)}</span></div>
          <div className="flex justify-between text-slate-500"><span>Payment</span><span>{order.paymentMethod} · {order.paymentStatus}</span></div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="label">Delivery</p>
            <p className="text-slate-600">{order.deliveryType}</p>
            {order.deliveryAddress && <p className="text-slate-600">{order.deliveryAddress}</p>}
            {order.preferredDate && <p className="text-slate-500">Preferred: {formatDate(order.preferredDate)}</p>}
          </div>
          <div>
            <p className="label">Contact</p>
            <p className="text-slate-600">{order.customerName}</p>
            <p className="text-slate-600">{order.phoneNumber}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 print:hidden">
        <button onClick={printInvoice} className="btn-outline"><Printer className="h-4 w-4" /> Print / save invoice</button>
        <button onClick={reorder} className="btn-ghost"><RotateCcw className="h-4 w-4" /> Reorder</button>
        {order.orderStatus === 'Pending' && <button onClick={cancel} className="btn !bg-red-500/15 text-red-600 hover:!bg-red-500/25">Cancel order</button>}
      </div>
    </div>
  );
};

export default OrderDetails;

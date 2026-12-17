import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Banknote, BrickWall, CircleDollarSign, HandCoins, HardHat, History, Phone, PenLine, Users } from 'lucide-react';
import api from '../../services/api';
import { Avatar, EmptyState, Field, Modal, PageHead, Panel, StatCard, rs, useToast } from '../../components/admin/AdminUI';

const DEFAULT_RATE = 1000;

const EmployeePayroll = () => {
  const [entryType, setEntryType] = useState('production'); // 'production' or 'advance'
  const [formData, setFormData] = useState({ employeeId: '', value: '', description: '' });
  const [operators, setOperators] = useState([]);
  const [settling, setSettling] = useState(null);
  const { toast, toaster } = useToast();

  const totalBags = operators.reduce((sum, op) => sum + (op.bagsThisWeek || 0), 0);
  const totalPayable = operators.reduce((sum, op) => sum + ((op.bagsThisWeek || 0) * (op.ratePerBag || DEFAULT_RATE) - (op.advanceTaken || 0)), 0);
  const totalAdvances = operators.reduce((sum, op) => sum + (op.advanceTaken || 0), 0);

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees');
      setOperators(res.data.map((emp) => ({ ...emp, id: emp._id })));
    } catch (error) {
      console.error(error);
      toast('දත්ත ලබාගැනීම අසාර්ථකයි! (Could not load staff)', 'error');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request resolves
    fetchEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.employeeId || !formData.value) return toast('කරුණාකර සියලුම දත්ත ඇතුලත් කරන්න! (Fill in all fields)', 'error');
    try {
      await api.post('/employees/payroll/record', { employeeId: formData.employeeId, type: entryType, value: formData.value });
      toast(entryType === 'production' ? `සිමෙන්ති කොට්ට ${formData.value} ක් එකතු කරන ලදී! (${formData.value} bags added)` : `රු. ${formData.value} ක අත්තිකාරමක් සටහන් කරන ලදී! (Advance recorded)`);
      setFormData({ employeeId: '', value: '', description: '' });
       
      fetchEmployees();
    } catch (error) {
      console.error(error);
      toast('සටහන් කිරීම අසාර්ථකයි! Server error', 'error');
    }
  };

  const confirmSettle = async () => {
    const { id, name, amount } = settling;
    setSettling(null);
    try {
      await api.post('/employees/payroll/settle', { employeeId: id, netPayable: amount });
      toast(`${name} ගේ පඩි ගෙවීම සාර්ථකයි! (Paid ${rs(amount)}, sent to Finance)`);
       
      fetchEmployees();
    } catch (error) {
      console.error(error);
      toast('පඩි ගෙවීම අසාර්ථකයි! Server error', 'error');
    }
  };

  const selected = operators.find((op) => op.id === formData.employeeId);
  const inputValue = parseFloat(formData.value) || 0;
  const selectedRate = selected?.ratePerBag || DEFAULT_RATE;
  const isProd = entryType === 'production';

  return (
    <>
      {toaster}
      <PageHead icon={HardHat} title="Production & Payroll" subtitle="Record bags produced and advances, then settle each operator's pay." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} label="Cement bags this week (සතියේ මුළු)" value={`${totalBags.toLocaleString()} bags`} icon={BrickWall} tone="gold" />
        <StatCard index={1} label="Total payable (ගෙවීමට ඇති)" value={rs(totalPayable)} icon={CircleDollarSign} tone="green" />
        <StatCard index={2} label="Advances taken" value={rs(totalAdvances)} icon={HandCoins} tone="red" />
        <StatCard index={3} label="Operators" value={operators.length} icon={Users} tone="slate" />
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <Panel index={4} className="h-fit xl:sticky xl:top-6 xl:col-span-5" title="Add record" subtitle="නව සටහන" icon={PenLine}>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1.5">
            {[
              { id: 'production', label: 'Production', icon: BrickWall, on: 'bg-charcoal text-white' },
              { id: 'advance', label: 'Advance', icon: HandCoins, on: 'bg-red-600 text-white' },
            ].map((t) => (
              <button key={t.id} type="button" onClick={() => setEntryType(t.id)} className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${entryType === t.id ? `${t.on} shadow-soft` : 'text-slate-600 hover:bg-white'}`}>
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <Field label="Operator" hint="සේවකයා">
              <select name="employeeId" value={formData.employeeId} onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })} className="input">
                <option value="">Select operator…</option>
                {operators.map((op) => <option key={op.id} value={op.id}>{op.name} – {op.position}</option>)}
              </select>
            </Field>
            <Field label={isProd ? 'Cement bags used' : 'Advance amount'} hint={isProd ? 'කොට්ට ගණන' : 'අත්තිකාරම් (Rs)'}>
              <input type="number" min="1" name="value" value={formData.value} onChange={(e) => setFormData({ ...formData, value: e.target.value })} placeholder={isProd ? 'Number of bags' : 'Rs. 0'} className="input font-heading !text-lg font-bold" />
            </Field>

            <AnimatePresence>
              {selected && inputValue > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className={`rounded-xl p-4 ring-1 ring-inset ${isProd ? 'bg-emerald-50 ring-emerald-200' : 'bg-red-50 ring-red-200'}`}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{isProd ? 'Earnings preview' : 'Advance preview'}</p>
                    <div className="mt-2 flex items-end justify-between gap-3">
                      <p className="text-sm text-slate-600">{isProd ? `${inputValue} bags × Rs. ${selectedRate}` : `Advance to ${selected.name}`}</p>
                      <p className={`font-heading text-2xl font-extrabold ${isProd ? 'text-emerald-600' : 'text-red-600'}`}>
                        {isProd ? '+' : '−'} {rs(isProd ? inputValue * selectedRate : inputValue)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button type="submit" className={`btn w-full !rounded-xl ${isProd ? 'bg-charcoal text-white hover:bg-slate-800' : 'bg-red-600 text-white hover:bg-red-700'}`}>
              {isProd ? 'Confirm & add production' : 'Confirm advance'}
            </button>
          </form>
        </Panel>

        <div className="space-y-4 xl:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[15px] font-bold text-slate-900">Payroll balances <span className="font-normal text-slate-400">(සේවක දත්ත සහ ගෙවීම්)</span></h2>
          </div>
          {operators.length === 0 && <Panel><EmptyState icon={Users} title="No staff yet" text="Add staff on the Staff page first." /></Panel>}
          {operators.map((op, i) => {
            const bags = op.bagsThisWeek || 0;
            const advance = op.advanceTaken || 0;
            const rate = op.ratePerBag || DEFAULT_RATE;
            const gross = bags * rate;
            const net = gross - advance;
            return (
              <Panel key={op.id} index={Math.min(i + 5, 10)} bodyClass="p-5">
                <div className="flex flex-wrap items-center gap-4">
                  <Avatar name={op.name} className="h-12 w-12 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-heading font-bold text-slate-900">{op.name}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">{op.position}</span>
                      <span>Rs. {rate.toLocaleString()} / bag</span>
                      <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" /> {op.phone || 'No phone'}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Net payable</p>
                    <p className={`font-heading text-2xl font-extrabold ${net > 0 ? 'text-slate-900' : 'text-slate-400'}`}>{rs(net)}</p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 divide-x divide-slate-100 rounded-xl bg-slate-50 py-3 text-center">
                  <div>
                    <p className="text-[11px] text-slate-500">Production</p>
                    <p className="text-sm font-semibold text-slate-900">{bags} bags</p>
                    <p className="text-xs text-emerald-600">{rs(gross)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Advance</p>
                    <p className="text-sm font-semibold text-red-600">− {rs(advance)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Paid to date</p>
                    <p className="text-sm font-semibold text-slate-900">{rs(op.totalPaid)}</p>
                    <p className="text-xs text-slate-400">Last {rs(op.lastPaymentAmount)}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-400"><History className="h-3.5 w-3.5" /> Settling sends the payment to Finance as an expense.</p>
                  <button
                    onClick={() => (net > 0 ? setSettling({ id: op.id, name: op.name, amount: net }) : toast('ගෙවීමට මුදලක් නොමැත! (Nothing to pay)', 'error'))}
                    disabled={net <= 0}
                    className="btn !rounded-xl !px-4 !py-2 bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <Banknote className="h-4 w-4" /> {net > 0 ? 'Settle pay' : 'No balance'}
                  </button>
                </div>
              </Panel>
            );
          })}
        </div>
      </div>

      <Modal
        open={Boolean(settling)}
        onClose={() => setSettling(null)}
        icon={Banknote}
        tone="green"
        title="Settle payment?"
        subtitle={settling?.name}
        footer={<><button className="btn-ghost !rounded-xl" onClick={() => setSettling(null)}>Cancel</button><button className="btn !rounded-xl bg-emerald-600 text-white hover:bg-emerald-700" onClick={confirmSettle}>Yes, mark as paid</button></>}
      >
        {settling && (
          <div className="space-y-3 text-sm text-slate-600">
            <p>{settling.name} සඳහා රු. {settling.amount.toLocaleString()} ක පඩිය ගෙව්වාද?</p>
            <p className="rounded-xl bg-emerald-50 p-4 font-heading text-2xl font-extrabold text-emerald-700">{rs(settling.amount)}</p>
            <p>This resets their production and advance for the week and records the payment in Finance.</p>
          </div>
        )}
      </Modal>
    </>
  );
};

export default EmployeePayroll;

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Check, Landmark, PenLine, ReceiptText, Wallet } from 'lucide-react';
import api from '../../services/api';
import { Field, PageHead, Panel, rs, useToast } from '../../components/admin/AdminUI';

// Bank accounts money can be deposited to.
const BOSS_ACCOUNTS = [
  { id: 'J_K_Weerasekara', name: 'W M J K Weerasekara', accNo: '78252000', bank: 'BOC, Wilgamuwa' },
  { id: 'P_K_Weerasekara', name: 'W M P K Weerasekara', accNo: '71639510', bank: 'BOC, Wilgamuwa' },
];

const TYPES = [
  { id: 'income', label: 'Income', hint: 'Money in', icon: ArrowDownLeft, on: 'bg-emerald-600 text-white', tint: 'text-emerald-600', category: 'Daily Sales' },
  { id: 'expense', label: 'Expense', hint: 'Money out', icon: ArrowUpRight, on: 'bg-red-600 text-white', tint: 'text-red-600', category: 'Employee Payment' },
  { id: 'bank_transfer', label: 'Bank deposit', hint: 'Cash to bank', icon: Landmark, on: 'bg-blue-600 text-white', tint: 'text-blue-600', category: 'Bank Deposit' },
];

const EMPTY = { type: 'income', category: 'Daily Sales', amount: '', description: '', employeeId: '', targetAccount: '' };

const FinanceManagement = () => {
  const [cashierBalance, setCashierBalance] = useState(0);
  const [bossAccount, setBossAccount] = useState(0);
  const [employees, setEmployees] = useState([]);
  const [recent, setRecent] = useState([]);
  const [transaction, setTransaction] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const { toast, toaster } = useToast();

  const fetchData = async () => {
    try {
      const [balanceRes, empRes, txRes] = await Promise.all([
        api.get('/finance/balances'),
        api.get('/employees'),
        api.get('/finance/transactions').catch(() => ({ data: [] })),
      ]);
      setCashierBalance(balanceRes.data.cashier || 0);
      setBossAccount(balanceRes.data.bossAccount || 0);
      setEmployees(empRes.data);
      setRecent(txRes.data.slice(0, 6));
    } catch (error) {
      console.error('Error fetching finance data', error);
      toast('දත්ත ලබාගැනීම අසාර්ථකයි! (Could not load data)', 'error');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request resolves
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => setTransaction({ ...transaction, [e.target.name]: e.target.value });

  const setType = (t) =>
    setTransaction({
      ...transaction,
      type: t.id,
      category: t.category,
      targetAccount: t.id === 'bank_transfer' ? transaction.targetAccount : '',
      employeeId: t.id === 'bank_transfer' ? '' : transaction.employeeId,
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (transaction.type === 'bank_transfer' && !transaction.targetAccount) {
      return toast('කරුණාකර මුදල් බැර කරන ගිණුම තෝරන්න! (Select an account)', 'error');
    }
    if (transaction.category === 'Employee Payment' && !transaction.employeeId) {
      return toast('කරුණාකර පඩිය ලබාදෙන සේවකයාව තෝරන්න! (Select an employee)', 'error');
    }
    setSaving(true);
    try {
      let finalDescription = transaction.description;
      if (transaction.type === 'bank_transfer') {
        const acc = BOSS_ACCOUNTS.find((a) => a.id === transaction.targetAccount);
        finalDescription = `Bank Deposit - ${acc.name} (${acc.accNo}) - ${transaction.description}`;
      }
      const response = await api.post('/finance/transactions', { ...transaction, description: finalDescription });
      toast(response.data.message || 'ගනුදෙනුව සාර්ථකයි! (Transaction saved)');
      setTransaction(EMPTY);
       
      fetchData();
    } catch (error) {
      toast(error.response?.data?.message || 'ගනුදෙනුව අසාර්ථකයි! (Transaction failed)', 'error');
    } finally {
      setSaving(false);
    }
  };

  const type = TYPES.find((t) => t.id === transaction.type);
  const amount = Number(transaction.amount) || 0;
  const after = transaction.type === 'income' ? cashierBalance + amount : cashierBalance - amount;

  return (
    <>
      {toaster}
      <PageHead
        icon={Wallet}
        title="Finance & Cashier"
        subtitle="Record daily sales, expenses, wages and bank deposits."
        actions={<Link to="/admin/ledger" className="btn-ghost !rounded-xl !px-4 !py-2.5"><ReceiptText className="h-4 w-4" /> Open ledger</Link>}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-2xl bg-charcoal p-6 text-white shadow-lift">
          <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-400">Cash drawer <span className="text-slate-500">(ලාච්චුව)</span></p>
              <p className="mt-2 font-heading text-4xl font-extrabold tracking-tight">{rs(cashierBalance)}</p>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400"><Wallet className="h-5 w-5" /></span>
          </div>
          <p className="relative mt-6 text-xs text-slate-500">Income adds to the drawer. Expenses and bank deposits take from it.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft">
          <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500">Owner master account</p>
              <p className="mt-2 font-heading text-4xl font-extrabold tracking-tight text-slate-900">{rs(bossAccount)}</p>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Landmark className="h-5 w-5" /></span>
          </div>
          <p className="relative mt-6 text-xs text-slate-400">Total deposited to the owners' BOC accounts.</p>
        </motion.div>
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <Panel index={2} className="xl:col-span-3" title="Record a transaction" subtitle="නව ගනුදෙනුව" icon={PenLine}>
          <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1.5">
            {TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t)}
                className={`flex flex-col items-center gap-1 rounded-lg px-2 py-3 text-xs font-semibold transition-all sm:flex-row sm:justify-center sm:gap-2 sm:text-sm ${transaction.type === t.id ? `${t.on} shadow-soft` : 'text-slate-600 hover:bg-white'}`}
              >
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-5 md:grid-cols-2">
            {transaction.type !== 'bank_transfer' && (
              <Field label="Category" hint="වර්ගය">
                <select name="category" value={transaction.category} onChange={handleChange} className="input">
                  {transaction.type === 'income' ? (
                    <>
                      <option value="Daily Sales">Daily Concrete Sales (දවසේ විකුණුම්)</option>
                      <option value="Hire">Vehicle Hire (හයර්)</option>
                      <option value="Other Income">Other Income (වෙනත්)</option>
                    </>
                  ) : (
                    <>
                      <option value="Employee Payment">Employee Wage (දවසේ පඩිය)</option>
                      <option value="Fuel">Fuel (තෙල් ගැසීම්)</option>
                      <option value="Repairs">Vehicle Repair (රෙපෙයාර්)</option>
                      <option value="Materials">Raw Materials (අමුද්‍රව්‍ය)</option>
                      <option value="Other Expense">Other Expense (වෙනත්)</option>
                    </>
                  )}
                </select>
              </Field>
            )}

            {transaction.category === 'Employee Payment' && (
              <Field label="Employee" hint="සේවකයා">
                <select name="employeeId" value={transaction.employeeId} onChange={handleChange} required className="input">
                  <option value="">Select employee…</option>
                  {employees.map((emp) => <option key={emp._id} value={emp._id}>{emp.name}</option>)}
                </select>
              </Field>
            )}

            <Field label="Amount" hint="මුදල">
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">Rs.</span>
                <input type="number" name="amount" value={transaction.amount} onChange={handleChange} required min="1" className="input !pl-12 font-heading !text-lg font-bold" placeholder="0" />
              </div>
            </Field>

            <Field label="Description" hint="විස්තරය" className={transaction.category === 'Employee Payment' || transaction.type === 'bank_transfer' ? '' : 'md:col-span-2'}>
              <input type="text" name="description" value={transaction.description} onChange={handleChange} required className="input" placeholder="Short description…" />
            </Field>

            <AnimatePresence>
              {transaction.type === 'bank_transfer' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden md:col-span-2">
                  <p className="mb-2 text-xs font-semibold text-slate-600">Deposit to</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {BOSS_ACCOUNTS.map((acc) => {
                      const on = transaction.targetAccount === acc.id;
                      return (
                        <button
                          type="button"
                          key={acc.id}
                          onClick={() => setTransaction({ ...transaction, targetAccount: acc.id })}
                          className={`relative rounded-xl border p-4 text-left transition-all ${on ? 'border-blue-500 bg-blue-50 ring-4 ring-blue-500/10' : 'border-slate-200 hover:border-slate-300'}`}
                        >
                          {on && <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white"><Check className="h-3 w-3" strokeWidth={3} /></span>}
                          <p className="font-semibold text-slate-900">{acc.name}</p>
                          <p className="mt-1 font-mono text-sm text-slate-600">{acc.accNo}</p>
                          <p className="mt-1 text-xs text-slate-400">{acc.bank}</p>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 md:col-span-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Drawer after this: <span className={`font-semibold ${after < 0 ? 'text-red-600' : 'text-slate-900'}`}>{rs(after)}</span>
              </p>
              <button type="submit" disabled={saving} className={`btn !rounded-xl !px-6 ${type.on} hover:opacity-90`}>
                <type.icon className="h-4 w-4" />
                {saving ? 'Saving…' : transaction.type === 'income' ? 'Add income to cashier' : transaction.type === 'expense' ? 'Deduct expense' : 'Confirm bank deposit'}
              </button>
            </div>
          </form>
        </Panel>

        <Panel
          index={3}
          className="xl:col-span-2"
          title="Recent transactions"
          icon={ReceiptText}
          bodyClass="divide-y divide-slate-100"
          action={<Link to="/admin/ledger" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900">View all <ArrowRight className="h-3.5 w-3.5" /></Link>}
        >
          {recent.length === 0 && <p className="p-5 text-sm text-slate-400">No transactions recorded yet.</p>}
          {recent.map((tx) => {
            const t = TYPES.find((x) => x.id === tx.type) || TYPES[0];
            return (
              <div key={tx._id} className="flex items-center gap-3 px-5 py-3.5">
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 ${t.tint}`}><t.icon className="h-4 w-4" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{tx.category}</p>
                  <p className="truncate text-xs text-slate-400">{tx.description}</p>
                </div>
                <p className={`text-sm font-semibold ${t.tint}`}>{tx.type === 'expense' ? '−' : tx.type === 'income' ? '+' : ''}{Number(tx.amount).toLocaleString()}</p>
              </div>
            );
          })}
        </Panel>
      </div>
    </>
  );
};

export default FinanceManagement;

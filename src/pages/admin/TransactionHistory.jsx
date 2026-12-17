import { useEffect, useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Landmark, Pencil, ReceiptText, Trash2 } from 'lucide-react';
import api from '../../services/api';
import {
  EmptyState, Field, Modal, PageHead, Panel, SearchBox, Segmented, Skeleton, StatCard, TD, TableWrap, THead, rs, useToast,
} from '../../components/admin/AdminUI';

const TYPE = {
  income: { icon: ArrowDownLeft, color: 'text-emerald-600', bg: 'bg-emerald-50', sign: '+' },
  expense: { icon: ArrowUpRight, color: 'text-red-600', bg: 'bg-red-50', sign: '−' },
  bank_transfer: { icon: Landmark, color: 'text-blue-600', bg: 'bg-blue-50', sign: '' },
};

const formatDate = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState(null); // 'edit' | 'delete'
  const [selectedTx, setSelectedTx] = useState(null);
  const [actionReason, setActionReason] = useState('');
  const [editForm, setEditForm] = useState({ amount: '', category: '', description: '' });
  const { toast, toaster } = useToast();

  const fetchTransactions = async () => {
    try {
      const response = await api.get('/finance/transactions');
      setTransactions(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast('Failed to load records. (දත්ත ලබාගැනීම අසාර්ථකයි!)', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request resolves
    fetchTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openEdit = (tx) => {
    setSelectedTx(tx);
    setEditForm({ amount: tx.amount, category: tx.category, description: tx.description });
    setActionReason('');
    setMode('edit');
  };

  const openDelete = (tx) => {
    setSelectedTx(tx);
    setActionReason('');
    setMode('delete');
  };

  const close = () => setMode(null);

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!actionReason.trim()) return toast('A reason is required to make changes! (හේතුවක් ඇතුළත් කිරීම අනිවාර්යයි!)', 'error');
    try {
      await api.put(`/finance/transactions/${selectedTx._id}`, { ...editForm, reason: actionReason });
      toast('Record updated successfully! (වාර්තාව යාවත්කාලීන කරන ලදී!)');
      close();
       
      fetchTransactions();
    } catch (error) {
      toast(error.response?.data?.message || 'Failed to update record.', 'error');
    }
  };

  const handleDeleteSubmit = async (e) => {
    e.preventDefault();
    if (!actionReason.trim()) return toast('A reason is required to delete! (හේතුවක් ඇතුළත් කිරීම අනිවාර්යයි!)', 'error');
    try {
      await api.delete(`/finance/transactions/${selectedTx._id}`, { data: { reason: actionReason } });
      toast('Record deleted successfully! (වාර්තාව ඉවත් කරන ලදී!)');
      close();
       
      fetchTransactions();
    } catch (error) {
      toast(error.response?.data?.message || 'Failed to delete record.', 'error');
    }
  };

  const sum = (t) => transactions.filter((tx) => tx.type === t).reduce((s, tx) => s + tx.amount, 0);
  const totalIncome = sum('income');
  const totalExpense = sum('expense');
  const totalBankDeposit = sum('bank_transfer');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return transactions
      .filter((tx) => activeTab === 'all' || tx.type === activeTab)
      .filter((tx) => !q || `${tx.category} ${tx.description}`.toLowerCase().includes(q));
  }, [transactions, activeTab, search]);

  const count = (t) => transactions.filter((tx) => tx.type === t).length;

  return (
    <>
      {toaster}
      <PageHead icon={ReceiptText} title="Ledger & History" subtitle="Every income, expense and bank deposit. Changes need a reason and are kept in the audit log." />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard index={0} label="Total income (මුළු ආදායම්)" value={rs(totalIncome)} icon={ArrowDownLeft} tone="green" />
        <StatCard index={1} label="Total expenses (මුළු වියදම්)" value={rs(totalExpense)} icon={ArrowUpRight} tone="red" />
        <StatCard index={2} label="Bank deposits (බැංකු තැන්පතු)" value={rs(totalBankDeposit)} icon={Landmark} tone="blue" />
      </div>

      <Panel index={3} bodyClass="">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <Segmented
            id="ledger"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { value: 'all', label: 'All', count: transactions.length },
              { value: 'income', label: 'Income', count: count('income') },
              { value: 'expense', label: 'Expenses', count: count('expense') },
              { value: 'bank_transfer', label: 'Bank deposits', count: count('bank_transfer') },
            ]}
          />
          <SearchBox className="lg:w-72" value={search} onChange={setSearch} placeholder="Search category or description" />
        </div>
        {loading ? <Skeleton rows={6} /> : filtered.length === 0 ? (
          <EmptyState icon={ReceiptText} title="No records found" text="Nothing matches this filter." />
        ) : (
          <TableWrap>
            <THead cols={['Date & time', 'Category', 'Description', { label: 'Amount (Rs)', right: true }, { label: '', right: true }]} />
            <tbody className="divide-y divide-slate-100">
              {filtered.map((tx) => {
                const t = TYPE[tx.type] || TYPE.income;
                return (
                  <tr key={tx._id} className="group transition hover:bg-slate-50/80">
                    <td className={`${TD} whitespace-nowrap text-slate-500`}>{formatDate(tx.createdAt)}</td>
                    <td className={TD}>
                      <div className="flex items-center gap-2.5">
                        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${t.bg} ${t.color}`}><t.icon className="h-4 w-4" /></span>
                        <span className="font-medium text-slate-900">{tx.category}</span>
                      </div>
                    </td>
                    <td className={`${TD} max-w-[320px] truncate text-slate-500`} title={tx.description}>{tx.description}</td>
                    <td className={`${TD} whitespace-nowrap text-right font-heading font-bold ${t.color}`}>{t.sign}{tx.amount.toLocaleString()}</td>
                    <td className={`${TD} whitespace-nowrap text-right`}>
                      <div className="flex justify-end gap-1 opacity-60 transition group-hover:opacity-100">
                        <button onClick={() => openEdit(tx)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900" title="Edit"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => openDelete(tx)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      <Modal
        open={mode === 'edit'}
        onClose={close}
        icon={Pencil}
        tone="blue"
        title="Edit record"
        subtitle={selectedTx ? `${selectedTx.category} · ${formatDate(selectedTx.createdAt)}` : ''}
        footer={<><button className="btn-ghost !rounded-xl" onClick={close}>Cancel</button><button className="btn-dark !rounded-xl" form="edit-tx">Save changes</button></>}
      >
        <form id="edit-tx" onSubmit={handleEditSubmit} className="space-y-4">
          <Field label="Amount" hint="මුදල"><input type="number" value={editForm.amount} onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })} required className="input" /></Field>
          <Field label="Description" hint="විස්තරය"><input type="text" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} required className="input" /></Field>
          <Field label="Reason for this change *" hint="වෙනස් කිරීමට හේතුව">
            <textarea value={actionReason} onChange={(e) => setActionReason(e.target.value)} required rows="2" placeholder="Type the exact reason…" className="input !border-amber-300 !bg-amber-50/50" />
          </Field>
        </form>
      </Modal>

      <Modal
        open={mode === 'delete'}
        onClose={close}
        icon={Trash2}
        tone="red"
        title="Delete record?"
        subtitle={selectedTx ? `${selectedTx.category} · Rs. ${selectedTx.amount.toLocaleString()}` : ''}
        footer={<><button className="btn-ghost !rounded-xl" onClick={close}>Cancel</button><button className="btn !rounded-xl bg-red-600 text-white hover:bg-red-700" form="delete-tx">Delete permanently</button></>}
      >
        <form id="delete-tx" onSubmit={handleDeleteSubmit} className="space-y-4">
          <p className="text-sm text-slate-600">This removes the record from the ledger. You must give a reason; it is saved in the audit log.</p>
          <Field label="Reason for deletion *" hint="ඉවත් කිරීමට හේතුව">
            <textarea value={actionReason} onChange={(e) => setActionReason(e.target.value)} required rows="2" placeholder="e.g. Entered by mistake, wrong amount…" className="input !border-red-200 !bg-red-50/50" />
          </Field>
        </form>
      </Modal>
    </>
  );
};

export default TransactionHistory;

import { Fragment, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, IdCard, Pencil, Phone, Trash2, UserPlus, Users, Wallet } from 'lucide-react';
import api from '../../services/api';
import {
  Avatar, EmptyState, Field, Modal, PageHead, Panel, Skeleton, StatCard, TD, TableWrap, THead, rs, useToast,
} from '../../components/admin/AdminUI';

const POSITIONS = [
  { value: 'Laborer', label: 'Laborer (කම්කරු)' },
  { value: 'Machine Operator', label: 'Machine Operator (යන්ත්‍ර ක්‍රියාකරු)' },
  { value: 'Driver', label: 'Driver (රියදුරු)' },
  { value: 'Manager', label: 'Manager (කළමනාකරු)' },
  { value: 'Accountant', label: 'Accountant (ගණකාධිකාරී)' },
];
const EMPTY = { name: '', position: 'Laborer', phone: '' };
const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A');

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [empForm, setEmpForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const { toast, toaster } = useToast();

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
      toast('Failed to load employees. (දත්ත ලබාගැනීම අසාර්ථකයි!)', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request resolves
    fetchEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setEmpForm(EMPTY);
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/employees/${editId}`, empForm);
        toast('Employee updated successfully! (සේවක දත්ත යාවත්කාලීන කරන ලදී!)');
      } else {
        await api.post('/employees', empForm);
        toast('New employee added successfully! (නව සේවකයෙකු ඇතුළත් කරන ලදී!)');
      }
       
      fetchEmployees();
      resetForm();
    } catch {
      toast('Failed to save employee. (දෝෂයකි!)', 'error');
    }
  };

  const startEdit = (emp, e) => {
    e.stopPropagation();
    setEditId(emp._id);
    setEmpForm({ name: emp.name, position: emp.position, phone: emp.phone });
  };

  const confirmDelete = async () => {
    const emp = toDelete;
    setToDelete(null);
    try {
      await api.delete(`/employees/${emp._id}`);
      toast('Employee removed successfully! (සේවකයා ඉවත් කරන ලදී!)');
       
      fetchEmployees();
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast('Failed to delete. (ඉවත් කිරීම අසාර්ථකයි!)', 'error');
    }
  };

  const totalPaid = employees.reduce((sum, emp) => sum + (emp.totalPaid || 0), 0);
  const roles = new Set(employees.map((e) => e.position)).size;

  return (
    <>
      {toaster}
      <PageHead icon={IdCard} title="Staff" subtitle="Manage staff details and view each person's payment history." />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard index={0} label="Staff members" value={employees.length} icon={Users} tone="slate" />
        <StatCard index={1} label="Roles" value={roles} icon={IdCard} tone="violet" />
        <StatCard index={2} label="Total paid (මුළු වියදම)" value={rs(totalPaid)} icon={Wallet} tone="gold" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel index={3} className="h-fit xl:sticky xl:top-6" title={editId ? 'Edit employee' : 'Add employee'} subtitle={editId ? 'වෙනස් කරන්න' : 'නව සේවකයෙක්'} icon={editId ? Pencil : UserPlus}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Full name" hint="නම"><input type="text" value={empForm.name} onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })} required className="input" placeholder="e.g. Nimal Perera" /></Field>
            <Field label="Position" hint="තනතුර">
              <select value={empForm.position} onChange={(e) => setEmpForm({ ...empForm, position: e.target.value })} className="input">
                {POSITIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </Field>
            <Field label="Phone" hint="දුරකථන"><input type="text" value={empForm.phone} onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })} required className="input" placeholder="07X XXX XXXX" /></Field>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn-dark flex-1 !rounded-xl">{editId ? 'Update employee' : 'Save employee'}</button>
              {editId && <button type="button" onClick={resetForm} className="btn-ghost !rounded-xl">Cancel</button>}
            </div>
          </form>
        </Panel>

        <Panel index={4} className="xl:col-span-2" title="Staff list & paysheets" subtitle="Click a row to see the payment history" icon={Users} bodyClass="">
          {loading ? <Skeleton rows={5} /> : employees.length === 0 ? (
            <EmptyState icon={Users} title="No employees yet" text="Add your first staff member using the form." />
          ) : (
            <TableWrap>
              <THead cols={['', 'Employee', { label: 'Total paid', right: true }, { label: '', right: true }]} />
              <tbody className="divide-y divide-slate-100">
                {employees.map((emp) => {
                  const open = expanded === emp._id;
                  return (
                    <Fragment key={emp._id}>
                      <tr onClick={() => setExpanded(open ? null : emp._id)} className={`group cursor-pointer transition ${open ? 'bg-amber-50/40' : 'hover:bg-slate-50/80'}`}>
                        <td className={`${TD} w-10 !pr-0`}><ChevronRight className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-90' : ''}`} /></td>
                        <td className={TD}>
                          <div className="flex items-center gap-3">
                            <Avatar name={emp.name} />
                            <div>
                              <p className="font-semibold text-slate-900">{emp.name}</p>
                              <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">{emp.position}</span>
                                <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" /> {emp.phone}</span>
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className={`${TD} text-right font-heading font-bold text-slate-900`}>{rs(emp.totalPaid)}</td>
                        <td className={`${TD} whitespace-nowrap text-right`}>
                          <button onClick={(e) => startEdit(emp, e)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900" title="Edit"><Pencil className="h-4 w-4" /></button>
                          <button onClick={(e) => { e.stopPropagation(); setToDelete(emp); }} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button>
                        </td>
                      </tr>
                      <AnimatePresence initial={false}>
                        {open && (
                          <tr>
                            <td colSpan="4" className="bg-slate-50/70 p-0">
                              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                <div className="p-5">
                                  <div className="mb-3 flex items-center justify-between">
                                    <p className="text-sm font-semibold text-slate-900">Paysheet history</p>
                                    <p className="text-xs text-slate-500">Total earned {rs(emp.totalPaid)}</p>
                                  </div>
                                  {emp.paymentHistory?.length > 0 ? (
                                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                                      <table className="w-full text-sm">
                                        <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                          <tr><th className="px-4 py-2.5">Date</th><th className="px-4 py-2.5">Description</th><th className="px-4 py-2.5 text-right">Amount</th></tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                          {emp.paymentHistory.map((p, idx) => (
                                            <tr key={idx}>
                                              <td className="px-4 py-2.5 text-slate-500">{formatDate(p.date)}</td>
                                              <td className="px-4 py-2.5 text-slate-700">{p.reason || p.description || 'Daily wage'}</td>
                                              <td className="px-4 py-2.5 text-right font-semibold text-emerald-600">+{p.amount.toLocaleString()}</td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  ) : (
                                    <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center text-sm text-slate-500">No payments recorded for this employee yet.</p>
                                  )}
                                </div>
                              </motion.div>
                            </td>
                          </tr>
                        )}
                      </AnimatePresence>
                    </Fragment>
                  );
                })}
              </tbody>
            </TableWrap>
          )}
        </Panel>
      </div>

      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        icon={Trash2}
        tone="red"
        title="Delete employee?"
        subtitle={toDelete?.name}
        footer={<><button className="btn-ghost !rounded-xl" onClick={() => setToDelete(null)}>Cancel</button><button className="btn !rounded-xl bg-red-600 text-white hover:bg-red-700" onClick={confirmDelete}>Yes, delete</button></>}
      >
        <p className="text-sm text-slate-600">This can't be undone. (මෙම සේවකයා ඉවත් කිරීමට ඔබට විශ්වාසද?)</p>
      </Modal>
    </>
  );
};

export default EmployeeManagement;

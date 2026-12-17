import React, { useState, useEffect } from 'react';
import api from '../../services/api'; 

const EmployeePayroll = () => {
  // --- UI States ---
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  // --- Form State ---
  const [entryType, setEntryType] = useState('production'); // 'production' or 'advance'
  const [formData, setFormData] = useState({
    employeeId: '',
    value: '', // Bags count or Advance amount
    description: ''
  });

  // --- Real Database Data ---
  const [operators, setOperators] = useState([]);

  // Dashboard Stats
  const totalBagsToday = operators.reduce((sum, op) => sum + (op.bagsThisWeek || 0), 0);
  const totalPayable = operators.reduce((sum, op) => sum + (((op.bagsThisWeek || 0) * (op.ratePerBag || 1000)) - (op.advanceTaken || 0)), 0);

  // --- Handlers ---
  const showToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 1. Database එකෙන් දත්ත ලබා ගැනීම (Fetch Data)
  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees');
      const formattedData = res.data.map(emp => ({
        ...emp,
        id: emp._id 
      }));
      setOperators(formattedData);
    } catch (error) {
      console.error(error);
      showToast("දත්ත ලබාගැනීම අසාර්ථකයි!", "error");
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // 2. Production හෝ Advance එකතු කිරීම (Submit Record)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.employeeId || !formData.value) {
      return showToast("කරුණාකර සියලුම දත්ත ඇතුලත් කරන්න!", "error");
    }

    try {
      await api.post('/employees/payroll/record', {
        employeeId: formData.employeeId,
        type: entryType,
        value: formData.value
      });

      const msg = entryType === 'production' 
        ? `සිමෙන්ති කොට්ට ${formData.value} ක් එකතු කරන ලදී! ✅` 
        : `රු. ${formData.value} ක අත්තිකාරමක් සටහන් කරන ලදී! ✅`;
        
      showToast(msg, "success");
      setFormData({ employeeId: '', value: '', description: '' });
      fetchEmployees(); 

    } catch (error) {
      console.error(error);
      showToast("සටහන් කිරීම අසාර්ථකයි! Server Error", "error");
    }
  };

  // 3. පඩි ගෙවීම (Settle Payment)
  const handleSettlePayment = async (id, name, amount) => {
    if (amount <= 0) return showToast("ගෙවීමට මුදලක් නොමැත!", "error");
    
    const confirmSettle = window.confirm(`${name} සඳහා රු. ${amount.toLocaleString()} ක පඩිය ගෙව්වාද?`);
    if (confirmSettle) {
      try {
        await api.post('/employees/payroll/settle', {
          employeeId: id,
          netPayable: amount
        });

        showToast(`${name} ගේ පඩි ගෙවීම සාර්ථකයි! (Sent to Finance) ✅`, "success");
        fetchEmployees(); 

      } catch (error) {
        console.error(error);
        showToast("පඩි ගෙවීම අසාර්ථකයි! Server Error", "error");
      }
    }
  };

  // --- CSS Classes ---
  const glassCard = "bg-slate-900/40 backdrop-blur-2xl border border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-[2rem] p-6 transition-all duration-500 hover:border-white/10";
  const glassInput = "w-full p-4 bg-slate-950/50 border border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all font-bold text-white placeholder-slate-600 shadow-inner";

  // තෝරාගත් සේවකයාගේ දත්ත ගණනය කිරීම සඳහා (Live Preview)
  const selectedOperator = operators.find(op => op.id === formData.employeeId);
  const inputValue = parseFloat(formData.value) || 0;
  // NaN Error එක එන එක නවත්වන්න Default 1000 ගන්නවා
  const selectedRate = selectedOperator?.ratePerBag || 1000;

  return (
    <div className="relative w-full h-full font-sans animate-fade-in-up">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed top-6 right-6 z-[100] max-w-sm w-full rounded-2xl border ${toastType === 'success' ? 'border-emerald-500/30 bg-slate-900/95 shadow-[0_10px_30px_rgba(16,185,129,0.2)]' : 'border-red-500/30 bg-slate-900/95 shadow-[0_10px_30px_rgba(239,68,68,0.2)]'} backdrop-blur-xl p-4 animate-[fade-in-up_0.3s_ease-out]`}>
          <div className="flex items-start gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl border ${toastType === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
              {toastType === 'success' ? '✓' : '⚠️'}
            </div>
            <div>
              <p className="text-sm font-black text-white tracking-wider uppercase">{toastType === 'success' ? 'Success' : 'Error'}</p>
              <p className="text-sm font-bold text-slate-400 mt-0.5">{toastMessage}</p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        
        {/* Page Header */}
        <div className="mb-8 border-b border-white/5 pb-6">
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight flex items-center gap-4 drop-shadow-md">
            <div className="bg-slate-900 border border-white/10 p-3 rounded-2xl shadow-inner">
              <span className="text-3xl">👷‍♂️</span>
            </div>
            <div>
              Production <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">&</span> Payroll
            </div>
          </h2>
          <p className="text-slate-400 font-bold mt-3 uppercase tracking-widest text-xs">
            Manage operator production, advances, and settle payments.
          </p>
        </div>

        {/* Top Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-slate-800 to-slate-950 border border-white/10 p-6 rounded-3xl flex items-center justify-between group overflow-hidden relative shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl group-hover:bg-orange-500/20 transition-all"></div>
            <div>
              <p className="text-[10px] text-orange-400 font-black uppercase tracking-widest mb-1">Total Cement Bags (සතියේ මුළු)</p>
              <h3 className="text-4xl font-black text-white">{totalBagsToday} <span className="text-lg text-slate-500">Bags</span></h3>
            </div>
            <div className="text-4xl bg-slate-900 p-4 rounded-2xl border border-white/5">🧱</div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-950 border border-white/10 p-6 rounded-3xl flex items-center justify-between group overflow-hidden relative shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all"></div>
            <div>
              <p className="text-[10px] text-emerald-400 font-black uppercase tracking-widest mb-1">Total Payable (ගෙවීමට ඇති)</p>
              <h3 className="text-4xl font-black text-white"><span className="text-lg text-slate-500 mr-1">Rs.</span>{totalPayable.toLocaleString()}</h3>
            </div>
            <div className="text-4xl bg-slate-900 p-4 rounded-2xl border border-white/5">💰</div>
          </div>
        </div>

        {/* Main Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: Data Entry Form */}
          <div className={`lg:col-span-5 ${glassCard} h-fit sticky top-24`}>
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
              <span className="text-orange-500 text-2xl">✍️</span> Add Record <span className="text-xs text-slate-500">(නව සටහන)</span>
            </h3>

            {/* Entry Type Toggle */}
            <div className="flex gap-2 mb-6 bg-slate-950/50 p-1.5 rounded-xl border border-white/5">
              <button 
                onClick={() => setEntryType('production')}
                className={`flex-1 py-3 rounded-lg font-black text-[11px] uppercase tracking-widest transition-all ${entryType === 'production' ? 'bg-orange-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                🧱 Production
              </button>
              <button 
                onClick={() => setEntryType('advance')}
                className={`flex-1 py-3 rounded-lg font-black text-[11px] uppercase tracking-widest transition-all ${entryType === 'advance' ? 'bg-red-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                💸 Advance
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Select Employee */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Select Operator (සේවකයා)</label>
                <select name="employeeId" value={formData.employeeId} onChange={handleInputChange} className={glassInput}>
                  <option className="bg-slate-900" value="">-- තෝරන්න --</option>
                  {operators.map(op => <option className="bg-slate-900" key={op.id} value={op.id}>{op.name} - {op.position}</option>)}
                </select>
              </div>

              {/* Value Input */}
              <div>
                <label className={`block text-[10px] font-black mb-2 uppercase tracking-widest ${entryType === 'production' ? 'text-orange-400' : 'text-red-400'}`}>
                  {entryType === 'production' ? 'Cement Bags Used (කැපූ ගල් / කොට්ට ගණන)' : 'Advance Amount (අත්තිකාරම් මුදල Rs.)'}
                </label>
                <input 
                  type="number" 
                  name="value" 
                  value={formData.value} 
                  onChange={handleInputChange} 
                  placeholder={entryType === 'production' ? "කොට්ට ගණන..." : "Rs. 0.00"}
                  className={`${glassInput} text-xl text-white font-black`}
                />
              </div>

              {/* --- LIVE CALCULATION PREVIEW BOX --- */}
              {selectedOperator && formData.value && inputValue > 0 && (
                <div className="bg-slate-950/60 p-5 rounded-2xl border border-white/10 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] animate-fade-in-up relative overflow-hidden mt-4">
                  <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-[40px] pointer-events-none ${entryType === 'production' ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}></div>
                  
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3 border-b border-white/5 pb-2">
                    {entryType === 'production' ? 'Daily Earnings Preview (පඩි ගණනය)' : 'Advance Deduction Preview (අත්තිකාරම්)'}
                  </p>
                  
                  {entryType === 'production' ? (
                    <div className="flex flex-col gap-2 relative z-10">
                      <div className="flex justify-between items-center text-sm font-bold text-slate-300">
                        <span>{inputValue} Bags × Rs. {selectedRate}</span>
                        <span>Rs. {(inputValue * selectedRate).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Adding:</span>
                        <span className="text-2xl font-black text-emerald-400 drop-shadow-md">
                          + Rs. {(inputValue * selectedRate).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 relative z-10">
                      <div className="flex justify-between items-center text-sm font-bold text-slate-300">
                        <span>Advance to {selectedOperator.name}</span>
                        <span>Rs. {inputValue.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Deducting:</span>
                        <span className="text-2xl font-black text-red-400 drop-shadow-md">
                          - Rs. {inputValue.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Add Button */}
              <button type="submit" className={`w-full text-white font-black py-4 rounded-xl mt-4 text-sm tracking-widest uppercase transition-all transform hover:-translate-y-1 ${entryType === 'production' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_10px_20px_rgba(16,185,129,0.3)]' : 'bg-red-600 hover:bg-red-500 shadow-[0_10px_20px_rgba(239,68,68,0.3)]'}`}>
                {entryType === 'production' ? '✅ Confirm & Add Production' : '💸 Confirm Advance'}
              </button>
            </form>
          </div>

          {/* RIGHT: Operator Balances Cards */}
          <div className="lg:col-span-7 space-y-5">
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
              <span className="text-emerald-500 text-2xl">💳</span> Payroll Balances & History <span className="text-xs text-slate-500">(සේවක දත්ත සහ ගෙවීම්)</span>
            </h3>

            {operators.map((op) => {
              const bagsThisWeek = op.bagsThisWeek || 0;
              const advanceTaken = op.advanceTaken || 0;
              const ratePerBag = op.ratePerBag || 1000;

              const grossEarned = bagsThisWeek * ratePerBag;
              const netPayable = grossEarned - advanceTaken;

              return (
                <div key={op.id} className="bg-slate-900/40 backdrop-blur-md border border-white/5 p-6 rounded-3xl hover:border-white/10 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.3)] group relative overflow-hidden flex flex-col gap-4">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-all pointer-events-none"></div>
                  
                  {/* --- අලුතින් එකතු කළ Employee Details Section --- */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center relative z-10 border-b border-white/5 pb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-slate-800 rounded-full border-2 border-slate-600 flex items-center justify-center text-xl shadow-inner">
                        👷‍♂️
                      </div>
                      <div>
                        <h4 className="font-black text-white text-lg">{op.name}</h4>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="bg-slate-950 text-slate-400 text-[9px] px-2 py-1 rounded-md font-black uppercase tracking-widest border border-white/5">
                            {op.position} • Rs.{ratePerBag}/Bag
                          </span>
                          <span className="text-[11px] text-orange-400 font-bold bg-orange-500/10 px-2 py-1 rounded-md border border-orange-500/20">
                            📞 {op.phone || 'No Phone Number'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Breakdown Stats */}
                  <div className="flex gap-4 md:gap-8 w-full bg-slate-950/40 p-3 rounded-2xl border border-white/5 relative z-10">
                    <div className="flex-1 text-center">
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1">Production</p>
                      <p className="text-sm font-black text-emerald-400">{bagsThisWeek} <span className="text-[10px]">Bags</span></p>
                      <p className="text-xs font-bold text-slate-300">Rs.{grossEarned.toLocaleString()}</p>
                    </div>
                    <div className="w-px bg-white/10"></div>
                    <div className="flex-1 text-center">
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1">Advance</p>
                      <p className="text-sm font-black text-red-400">- Rs.{advanceTaken.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Payment Section & History */}
                  <div className="mt-2 flex flex-col md:flex-row justify-between items-end gap-4 relative z-10">
                    
                    {/* --- අලුතින් එකතු කළ Payment History Section --- */}
                    <div className="text-left w-full md:w-auto bg-slate-900/50 p-3 rounded-xl border border-white/5">
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1 border-b border-white/10 pb-1">Payment History (ගෙවීම් ඉතිහාසය)</p>
                      <p className="text-xs font-bold text-slate-400 mt-1">
                        Total Paid: <span className="text-emerald-400">Rs. {(op.totalPaid || 0).toLocaleString()}</span>
                      </p>
                      <p className="text-[10px] font-bold text-slate-500 mt-0.5">
                        Last Payment: Rs. {(op.lastPaymentAmount || 0).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                      <div className="text-right">
                        <p className="text-[10px] text-emerald-400/80 font-black uppercase tracking-widest mb-1">Net Payable (අතට මුදල)</p>
                        <h3 className="text-2xl font-black text-white">Rs. {netPayable.toLocaleString()}</h3>
                      </div>
                      
                      <button 
                        onClick={() => handleSettlePayment(op.id, op.name, netPayable)}
                        disabled={netPayable <= 0}
                        className={`px-5 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${netPayable > 0 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-500 hover:text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}
                      >
                        {netPayable > 0 ? '💳 Settle' : 'No Balance'}
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}

          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeePayroll;
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator, 
  Coins, 
  History as HistoryIcon, 
  BrainCircuit, 
  Save, 
  PlusCircle, 
  Trash2, 
  ChevronRight,
  RefreshCcw,
  AlertCircle,
  ArrowDownCircle,
  Info,
  Wallet,
  ArrowRightCircle,
  Edit3,
  HelpCircle,
  X,
  Smartphone,
  Users,
  CheckCircle2,
  Receipt,
  Sparkles,
  TrendingUp,
  Banknote,
  Scale,
  CreditCard as CardIcon,
  Globe,
  AlertTriangle,
  RotateCcw,
  Share
} from 'lucide-react';
import { FiscalReport, CashCounter, DailyStorage, AppTab } from './types';
import { DEFAULT_CASH_IN, DENOMINATIONS, formatCurrency } from './constants';
import { analyzeReport } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.CALCULATOR);
  const [history, setHistory] = useState<DailyStorage[]>([]);
  const [showHelp, setShowHelp] = useState(false);
  const [cashIn, setCashIn] = useState<number>(DEFAULT_CASH_IN);
  const [isEditingCashIn, setIsEditingCashIn] = useState(false);
  
  // Fiscal Report State
  const [report, setReport] = useState<FiscalReport>({
    dailyTurnover: 0,
    cash: 0,
    cards: 0,
    bankTransfer: 0,
    refunds: 0,
    expenses: 0
  });

  const [counts, setCounts] = useState<CashCounter>(
    DENOMINATIONS.reduce((acc, d) => ({ ...acc, [d.label]: 0 }), {})
  );

  const [manualPhysicalTotal, setManualPhysicalTotal] = useState<number | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    const storedHistory = localStorage.getItem('kasa_history');
    if (storedHistory) {
      try {
        const parsed = JSON.parse(storedHistory);
        if (Array.isArray(parsed)) setHistory(parsed);
      } catch (e) {
        console.error("Greška pri učitavanju historije", e);
      }
    }

    const storedCashIn = localStorage.getItem('dkpro_cash_in');
    if (storedCashIn) setCashIn(parseFloat(storedCashIn));
  }, []);

  const saveHistory = (newHistory: DailyStorage[]) => {
    setHistory(newHistory);
    localStorage.setItem('kasa_history', JSON.stringify(newHistory));
  };

  const handleDeleteEntry = (id: string) => {
    if (confirm("Da li ste sigurni da želite obrisati ovaj zapis?")) {
      const updated = history.filter(item => item.id !== id);
      saveHistory(updated);
    }
  };

  const handleUpdateCashIn = (val: number) => {
    setCashIn(val);
    localStorage.setItem('dkpro_cash_in', val.toString());
  };

  const actualCashTurnover = useMemo(() => Math.max(0, report.cash - cashIn), [report.cash, cashIn]);
  const calculatedSumOfPayments = useMemo(() => 
    report.cash + report.cards + report.bankTransfer, 
  [report.cash, report.cards, report.bankTransfer]);

  const displayTurnover = report.dailyTurnover > 0 ? report.dailyTurnover : calculatedSumOfPayments;
  const netCashFromSales = useMemo(() => actualCashTurnover - report.refunds - report.expenses, [actualCashTurnover, report.refunds, report.expenses]);
  const expectedCashInDrawer = useMemo(() => report.cash - report.refunds - report.expenses, [report.cash, report.refunds, report.expenses]);
  const deposit = useMemo(() => Math.max(0, netCashFromSales), [netCashFromSales]);
  
  const countedFromDenominations = useMemo(() => 
    DENOMINATIONS.reduce((sum, denom) => sum + (denom.value * (counts[denom.label] || 0)), 0), [counts]);

  const physicalCashTotal = useMemo(() => 
    manualPhysicalTotal !== null ? manualPhysicalTotal : countedFromDenominations, [manualPhysicalTotal, countedFromDenominations]);

  const difference = useMemo(() => physicalCashTotal - expectedCashInDrawer, [physicalCashTotal, expectedCashInDrawer]);

  const handleSaveDay = () => {
    if (displayTurnover <= 0) {
      alert("Unesite podatke prije pohranjivanja.");
      return;
    }
    const newEntry: DailyStorage = {
      id: Date.now().toString(),
      date: new Date().toLocaleString('bs-BA'),
      report: { ...report, dailyTurnover: displayTurnover },
      countedCash: physicalCashTotal,
      expectedCash: expectedCashInDrawer,
      deposit,
      difference
    };
    saveHistory([newEntry, ...history]);
    alert("Dnevni izvještaj uspješno pohranjen!");
    setActiveTab(AppTab.HISTORY);
  };

  const clearInputs = (confirmRequired = true) => {
    if (!confirmRequired || confirm("Da li ste sigurni da želite obrisati sve trenutne unose?")) {
      setReport({ dailyTurnover: 0, cash: 0, cards: 0, bankTransfer: 0, refunds: 0, expenses: 0 });
      setCounts(DENOMINATIONS.reduce((acc, d) => ({ ...acc, [d.label]: 0 }), {}));
      setManualPhysicalTotal(null);
      setAiAnalysis(null);
      setActiveTab(AppTab.CALCULATOR);
    }
  };

  const handleRunAI = async () => {
    setIsAnalyzing(true);
    const result = await analyzeReport({
      id: 'preview',
      date: new Date().toISOString(),
      report: { ...report, dailyTurnover: displayTurnover, cash: actualCashTurnover },
      countedCash: physicalCashTotal,
      expectedCash: expectedCashInDrawer,
      deposit,
      difference
    });
    setAiAnalysis(result);
    setIsAnalyzing(false);
    setActiveTab(AppTab.AI_INSIGHTS);
  };

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto bg-slate-50 shadow-2xl border-x border-slate-200">
      {/* Header */}
      <header className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6 sticky top-0 z-40 shadow-lg">
        <div className="flex justify-between items-center mb-1">
          <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
            <div className="bg-orange-500 p-1.5 rounded-lg shadow-inner">
              <Calculator size={20} className="text-white" />
            </div>
            DK<span className="text-orange-400">pro</span>
          </h1>
          <div className="flex gap-2">
             <button onClick={() => setShowHelp(true)} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-colors relative">
               <HelpCircle size={20} className="text-orange-300" />
               <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
             </button>
             <button onClick={() => setActiveTab(AppTab.RESET)} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
               <RotateCcw size={20} className="text-slate-400" />
             </button>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mt-2">
          {!isEditingCashIn ? (
            <button 
              onClick={() => setIsEditingCashIn(true)}
              className="group flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-black/20 w-fit px-3 py-1 rounded-full border border-white/5 hover:bg-black/30 transition-all"
            >
              <Wallet size={12} className="text-orange-500" /> 
              Polog: <span className="text-white">{formatCurrency(cashIn)}</span>
              <Edit3 size={10} className="text-slate-500 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-full border border-orange-500/50 animate-in fade-in slide-in-from-left-2 duration-300">
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">Polog:</span>
              <input 
                type="number" 
                autoFocus
                step="0.01"
                value={cashIn} 
                onChange={(e) => handleUpdateCashIn(parseFloat(e.target.value) || 0)}
                onKeyDown={(e) => e.key === 'Enter' && setIsEditingCashIn(false)}
                className="bg-transparent border-none text-[10px] font-black text-white w-16 focus:ring-0 outline-none"
              />
              <button onClick={() => setIsEditingCashIn(false)} className="p-0.5 hover:bg-white/10 rounded-full transition-colors">
                <CheckCircle2 size={12} className="text-green-500" />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Area */}
      <main className="flex-1 overflow-y-auto pb-32 pt-4">
        {activeTab === AppTab.CALCULATOR && (
          <div className="px-5 space-y-7 animate-in fade-in duration-300">
            {/* Input Cards */}
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-orange-500 rounded-full"></div>
                  <h2 className="text-xs font-black text-slate-900 uppercase tracking-widest">Podaci sa izvještaja</h2>
                </div>
                {(report.dailyTurnover === 0 || report.dailyTurnover === calculatedSumOfPayments) && calculatedSumOfPayments > 0 && (
                  <div className="flex items-center gap-1.5 text-[9px] font-black text-orange-500 uppercase bg-orange-50 px-3 py-1 rounded-full animate-pulse">
                    <Sparkles size={10} /> Auto-zbir (sa pologom)
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <InputBox 
                    label="Ukupan Dnevni Promet (sa pologom)" 
                    value={report.dailyTurnover || (calculatedSumOfPayments > 0 ? calculatedSumOfPayments : 0)} 
                    onChange={(v) => setReport({...report, dailyTurnover: v})} 
                    primary 
                    placeholder={calculatedSumOfPayments > 0 ? calculatedSumOfPayments.toFixed(2) : "0.00"}
                  />
                  <p className="text-[8px] text-slate-400 mt-1 ml-1 leading-tight font-medium italic">Ova vrijednost uključuje stvarni promet + početni polog ({formatCurrency(cashIn)}).</p>
                </div>
                <div className="col-span-1">
                  <InputBox 
                    label="Gotovina (sa pologom)" 
                    value={report.cash} 
                    onChange={(v) => setReport({...report, cash: v})} 
                  />
                  <p className="text-[8px] text-slate-400 mt-1 ml-1 leading-tight font-medium italic">Gotovina sa izvještaja.</p>
                </div>
                <InputBox label="Kartice" value={report.cards} onChange={(v) => setReport({...report, cards: v})} />
                <InputBox label="Virman / Žiro" value={report.bankTransfer} onChange={(v) => setReport({...report, bankTransfer: v})} />
                <div className="col-span-2 grid grid-cols-2 gap-4 pt-2 border-t border-slate-50">
                  <InputBox label="Reklamacije" value={report.refunds} onChange={(v) => setReport({...report, refunds: v})} danger />
                  <InputBox label="Rashodi" value={report.expenses} onChange={(v) => setReport({...report, expenses: v})} danger />
                </div>
              </div>
            </div>

            {/* Stanje Kase Card */}
            <div className="bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
               
               <div className="relative z-10 space-y-6">
                 <div className="flex justify-between items-center text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                   <span>Očekivano u kasi</span>
                   <span className="bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded-md border border-orange-500/20">Finalni obračun</span>
                 </div>
                 
                 <div className="text-center space-y-1">
                   <div className="text-5xl font-black text-white tracking-tighter">
                     {formatCurrency(expectedCashInDrawer)}
                   </div>
                   <p className="text-slate-500 text-xs font-medium italic">Uključuje polog od {formatCurrency(cashIn)}</p>
                 </div>

                 <div className="flex gap-3">
                   <div className="flex-1 bg-white/5 border border-white/5 rounded-2xl p-4">
                     <span className="block text-[9px] text-slate-500 font-bold uppercase mb-1">Pazar (Neto)</span>
                     <span className="text-lg font-black text-slate-200">{formatCurrency(netCashFromSales)}</span>
                   </div>
                   <div className="flex-1 bg-green-500/10 border border-green-500/10 rounded-2xl p-4">
                     <span className="block text-[9px] text-green-500/60 font-bold uppercase mb-1">Polog za banku</span>
                     <span className="text-lg font-black text-green-400">{formatCurrency(deposit)}</span>
                   </div>
                 </div>
               </div>
            </div>

            {/* Brojanje Card */}
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 space-y-8">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-orange-400 rounded-full"></div>
                  <h2 className="text-xs font-black text-slate-900 uppercase tracking-widest">Fizičko Stanje</h2>
                </div>
                <button 
                  onClick={() => setActiveTab(AppTab.COUNTER)}
                  className="bg-orange-50 hover:bg-orange-100 text-orange-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Brojač
                </button>
              </div>

              <div className="text-center group relative">
                <span className="text-slate-400 text-[10px] uppercase tracking-widest font-black mb-2 block">Unesi izbrojani iznos</span>
                <input 
                  type="number" 
                  step="0.01"
                  value={physicalCashTotal || ''}
                  onChange={(e) => setManualPhysicalTotal(parseFloat(e.target.value) || 0)}
                  className="w-full text-center text-5xl font-black text-slate-900 tracking-tighter bg-transparent border-none focus:ring-0 outline-none placeholder:text-slate-200"
                  placeholder="0.00"
                />
                <div className="w-20 h-1 bg-orange-100 mx-auto mt-2 rounded-full opacity-50"></div>
              </div>

              <div className={`p-6 rounded-3xl flex flex-col items-center gap-2 transition-all duration-500 ${difference === 0 ? 'bg-slate-50' : (difference > 0 ? 'bg-green-50' : 'bg-red-50')}`}>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Razlika</span>
                <div className={`text-4xl font-black ${difference < 0 ? 'text-red-500' : (difference > 0 ? 'text-green-500' : 'text-slate-400')}`}>
                  {difference > 0 ? '+' : ''}{formatCurrency(difference)}
                </div>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="grid grid-cols-2 gap-4 pb-10">
               <button onClick={handleSaveDay} className="flex flex-col items-center gap-2 bg-slate-900 text-white p-6 rounded-[2rem] shadow-xl hover:shadow-slate-200 active:scale-95 transition-all">
                  <Save size={24} className="text-orange-400" />
                  <span className="text-xs font-black uppercase tracking-widest">Sačuvaj Dan</span>
               </button>
               <button onClick={handleRunAI} disabled={isAnalyzing} className="flex flex-col items-center gap-2 bg-orange-500 text-white p-6 rounded-[2rem] shadow-xl shadow-orange-200 hover:bg-orange-600 active:scale-95 transition-all disabled:opacity-50">
                  <BrainCircuit size={24} />
                  <span className="text-xs font-black uppercase tracking-widest">{isAnalyzing ? 'Radi...' : 'AI Analiza'}</span>
               </button>
            </div>
          </div>
        )}

        {activeTab === AppTab.COUNTER && (
          <div className="px-6 pb-20 animate-in slide-in-from-right duration-300">
             <div className="flex items-center justify-between py-6 sticky top-0 bg-slate-50/80 backdrop-blur-md z-10">
                <h2 className="text-2xl font-black tracking-tighter">Brojač Apoena</h2>
                <div className="bg-slate-900 text-white px-5 py-2.5 rounded-2xl text-lg font-black shadow-lg">
                  {formatCurrency(countedFromDenominations)}
                </div>
             </div>
             <div className="space-y-3">
               {DENOMINATIONS.map((d) => (
                 <div key={d.label} className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                   <div>
                     <span className="font-black text-slate-800 text-xl tracking-tight">{d.label}</span>
                     <p className="text-[10px] font-bold text-slate-400 uppercase">{formatCurrency(d.value * (counts[d.label] || 0))}</p>
                   </div>
                   <div className="flex items-center gap-3">
                      <button onClick={() => { setCounts(p => ({...p, [d.label]: Math.max(0, (p[d.label] || 0)-1)})); setManualPhysicalTotal(null); }} className="w-10 h-10 bg-slate-50 rounded-xl font-bold hover:bg-red-50 text-red-400 transition-all">-</button>
                      <input type="number" value={counts[d.label] || ''} onChange={(e) => { setCounts(p => ({...p, [d.label]: parseInt(e.target.value) || 0})); setManualPhysicalTotal(null); }} className="w-14 text-center font-black text-lg bg-transparent border-none outline-none focus:ring-0" />
                      <button onClick={() => { setCounts(p => ({...p, [d.label]: (p[d.label] || 0)+1})); setManualPhysicalTotal(null); }} className="w-10 h-10 bg-slate-50 rounded-xl font-bold hover:bg-orange-50 text-orange-500 transition-all">+</button>
                   </div>
                 </div>
               ))}
               <button onClick={() => setActiveTab(AppTab.CALCULATOR)} className="w-full mt-6 bg-slate-900 text-white py-5 rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all">Gotovo</button>
             </div>
          </div>
        )}

        {activeTab === AppTab.RESET && (
          <div className="px-6 h-[70vh] flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in zoom-in duration-300">
             <div className="w-24 h-24 bg-red-100 rounded-[2.5rem] flex items-center justify-center text-red-500 shadow-inner">
                <RotateCcw size={48} />
             </div>
             <div className="space-y-3">
                <h2 className="text-3xl font-black tracking-tight text-slate-900">Nova Smjena?</h2>
                <p className="text-slate-500 max-w-[280px] mx-auto text-sm leading-relaxed font-medium">
                  Klikom na dugme ispod, svi trenutni unosi u kalkulatoru i brojaču će biti pobrisani.
                </p>
             </div>
             
             <div className="w-full space-y-3">
                <button 
                  onClick={() => clearInputs(false)} 
                  className="w-full py-6 bg-red-500 text-white rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl shadow-red-100 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  Očisti Sve
                </button>
                <button 
                  onClick={() => setActiveTab(AppTab.CALCULATOR)} 
                  className="w-full py-5 bg-slate-200 text-slate-600 rounded-3xl font-black uppercase tracking-[0.2em] active:scale-95 transition-all"
                >
                  Odustani
                </button>
             </div>
          </div>
        )}

        {activeTab === AppTab.HISTORY && (
          <div className="px-6 space-y-4 animate-in slide-in-from-left duration-300">
             <h2 className="text-2xl font-black tracking-tighter py-4">Arhiva Dana</h2>
             {history.length === 0 ? (
                <div className="py-20 text-center text-slate-400 space-y-4">
                   <HistoryIcon size={48} className="mx-auto opacity-20" />
                   <p className="font-medium">Nema pohranjenih zapisa.</p>
                </div>
             ) : (
                history.map((item) => (
                   <div key={item.id} className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 space-y-5">
                      <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                         <div className="flex items-center gap-2">
                           <HistoryIcon size={14} className="text-orange-400" />
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.date}</span>
                         </div>
                         <button onClick={() => handleDeleteEntry(item.id)} className="text-slate-300 hover:text-red-400 p-1 transition-colors">
                            <Trash2 size={16} />
                         </button>
                      </div>

                      <div className="space-y-4">
                         <div className="space-y-2">
                           <div className="flex justify-between items-center">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ukupan Promet</span>
                              <span className="text-lg font-black text-slate-900">{formatCurrency(item.report.dailyTurnover)}</span>
                           </div>
                           
                           <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                             <div className="flex flex-col gap-0.5">
                                <span className="text-[8px] font-bold text-slate-400 uppercase">Gotovina</span>
                                <span className="text-[10px] font-black text-slate-700">{formatCurrency(Math.max(0, item.report.cash - cashIn))}</span>
                             </div>
                             <div className="flex flex-col gap-0.5">
                                <span className="text-[8px] font-bold text-slate-400 uppercase">Kartice</span>
                                <span className="text-[10px] font-black text-slate-700">{formatCurrency(item.report.cards || 0)}</span>
                             </div>
                             <div className="flex flex-col gap-0.5">
                                <span className="text-[8px] font-bold text-slate-400 uppercase">Virman</span>
                                <span className="text-[10px] font-black text-slate-700">{formatCurrency(item.report.bankTransfer || 0)}</span>
                             </div>
                           </div>
                         </div>

                         <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-4">
                            <div className="space-y-1">
                               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter block">Polog za banku</span>
                               <span className="text-md font-black text-orange-600">{formatCurrency(item.deposit)}</span>
                            </div>
                            <div className="space-y-1">
                               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter block">Razlika</span>
                               <span className={`text-md font-black ${item.difference < 0 ? 'text-red-500' : 'text-green-500'}`}>
                                  {item.difference > 0 ? '+' : ''}{formatCurrency(item.difference)}
                               </span>
                            </div>
                         </div>
                      </div>
                   </div>
                ))
             )}
          </div>
        )}

        {activeTab === AppTab.AI_INSIGHTS && (
          <div className="px-6 space-y-6 animate-in slide-in-from-bottom duration-300">
             <h2 className="text-2xl font-black tracking-tighter py-4">Pametna Analiza</h2>
             <div className="bg-gradient-to-br from-slate-900 to-black p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl"></div>
                <div className="relative z-10 prose prose-invert max-w-none">
                  <p className="text-sm font-medium leading-relaxed italic opacity-95 whitespace-pre-wrap">
                    {aiAnalysis || "Pokreni analizu na glavnom ekranu da dobiješ uvid u promet."}
                  </p>
                </div>
             </div>
          </div>
        )}
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white/80 backdrop-blur-xl border-t border-slate-100 px-3 py-5 flex justify-around items-center z-50 rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <NavBtn active={activeTab === AppTab.CALCULATOR} onClick={() => setActiveTab(AppTab.CALCULATOR)} icon={<Calculator />} label="Kasa" />
        <NavBtn active={activeTab === AppTab.COUNTER} onClick={() => setActiveTab(AppTab.COUNTER)} icon={<Coins />} label="Brojač" />
        <NavBtn active={activeTab === AppTab.RESET} onClick={() => setActiveTab(AppTab.RESET)} icon={<RotateCcw />} label="Osvježi" highlight />
        <NavBtn active={activeTab === AppTab.HISTORY} onClick={() => setActiveTab(AppTab.HISTORY)} icon={<HistoryIcon />} label="Arhiva" />
        <NavBtn active={activeTab === AppTab.AI_INSIGHTS} onClick={() => setActiveTab(AppTab.AI_INSIGHTS)} icon={<BrainCircuit />} label="AI" />
      </nav>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-white w-full max-sm:max-w-[95%] max-w-md rounded-[2.5rem] p-8 shadow-2xl space-y-6 relative animate-in zoom-in duration-300 overflow-y-auto max-h-[90vh]">
            <button onClick={() => setShowHelp(false)} className="absolute top-6 right-6 p-2 bg-slate-50 rounded-full text-slate-400 hover:text-slate-900 transition-colors">
              <X size={20} />
            </button>
            
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="bg-orange-500 p-2.5 rounded-2xl text-white shadow-lg shadow-orange-200"><Smartphone size={24} /></div>
                <h3 className="text-xl font-black tracking-tight">Instalacija na Telefon</h3>
              </div>
              
              <div className="bg-orange-50 p-5 rounded-3xl space-y-4 border border-orange-100">
                <p className="text-slate-700 text-sm font-bold leading-relaxed">
                  Da biste koristili DKpro kao pravu aplikaciju (bez ulaska u AI Studio):
                </p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="bg-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border border-orange-200 flex-shrink-0 mt-0.5">1</div>
                    <p className="text-[12px] text-slate-600">Dok gledate ovaj ekran, pritisnite <strong>tri tačkice</strong> (⋮) u gornjem desnom uglu Chrome-a ili <strong>Share</strong> ikonu (kvadrat sa strelicom) u Safariju.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border border-orange-200 flex-shrink-0 mt-0.5">2</div>
                    <p className="text-[12px] text-slate-600">Pronađite opciju <strong className="text-orange-600 text-sm">"Add to Home Screen"</strong> (Dodaj na početni ekran).</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border border-orange-200 flex-shrink-0 mt-0.5">3</div>
                    <p className="text-[12px] text-slate-600">Potvrdite i dobićete ikonicu na telefonu koja radi nezavisno!</p>
                  </div>
                </div>
              </div>

              <div className="h-px bg-slate-100 w-full"></div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                   <div className="bg-slate-100 p-2 rounded-xl text-slate-600"><Scale size={18} /></div>
                   <h4 className="font-black text-sm uppercase tracking-widest">Kratki Vodič</h4>
                </div>
                <ul className="text-slate-500 text-xs space-y-2 list-disc pl-4 leading-relaxed">
                  <li><strong>Gotovina:</strong> Unosite iznos koji vidite na kraju izvještaja (već uključuje polog).</li>
                  <li><strong>Osvježi:</strong> Koristite srednji gumb u navigaciji za početak nove smjene.</li>
                  <li><strong>Polog:</strong> Kliknite na iznos pologa u vrhu ekrana da ga promijenite.</li>
                </ul>
              </div>
            </div>

            <button onClick={() => setShowHelp(false)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all">Spremi uputstvo</button>
          </div>
        </div>
      )}
    </div>
  );
};

interface InputBoxProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  primary?: boolean;
  danger?: boolean;
  placeholder?: string;
}

const InputBox: React.FC<InputBoxProps> = ({ label, value, onChange, primary = false, danger = false, placeholder = "0.00" }) => (
  <div className="space-y-1.5">
    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
    <div className="relative group">
      <input 
        type="number" 
        step="0.01"
        value={value || ''}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className={`w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 font-black outline-none transition-all focus:ring-4 focus:ring-orange-500/5 focus:bg-white focus:border-orange-400 ${primary ? 'text-lg text-slate-900' : 'text-md'} ${danger ? 'text-red-500 border-red-50 focus:border-red-200' : 'text-slate-600'}`}
        placeholder={placeholder}
      />
      <span className={`absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase transition-colors ${danger ? 'text-red-300 group-focus-within:text-red-500' : 'text-slate-300 group-focus-within:text-orange-400'}`}>KM</span>
    </div>
  </div>
);

const NavBtn = ({ active, onClick, icon, label, highlight = false }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 flex-1 transition-all group ${active ? 'scale-110' : 'opacity-40 hover:opacity-70'}`}>
    <div className={`p-2.5 rounded-2xl transition-all ${active ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' : (highlight ? 'bg-orange-50 text-orange-600' : 'text-slate-900')}`}>
      {React.cloneElement(icon as React.ReactElement, { size: active ? 20 : 18 })}
    </div>
    <span className={`text-[8px] font-black uppercase tracking-tighter ${active ? 'text-slate-900' : 'text-slate-400'}`}>{label}</span>
  </button>
);

export default App;
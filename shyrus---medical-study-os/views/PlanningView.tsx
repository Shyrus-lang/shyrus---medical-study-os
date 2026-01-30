import React, { useState } from 'react';
import { Target, Battery, Clock, Stethoscope, Sparkles, BrainCircuit, RefreshCcw, ShieldAlert, Zap, CalendarDays, Milestone, ChevronRight, ListOrdered, Plus, Trash2, CheckCircle2, Flag, ShieldCheck } from 'lucide-react';
import { AppState, DailyLog, Quest, ScheduleEntry, LongTermGoal } from '../types';
import { getAdaptivePlan, getFailSafePlan } from '../services/geminiService';

const PlanningView = ({ state, setState }: { state: AppState, setState: React.Dispatch<React.SetStateAction<AppState>> }) => {
  const [activeTab, setActiveTab] = useState<'Tactical' | 'Strategic' | 'Presets'>('Tactical');
  const [energy, setEnergy] = useState<'Fresh' | 'Average' | 'Exhausted'>('Average');
  const [hours, setHours] = useState(6);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [failSafeText, setFailSafeText] = useState<string | null>(null);

  // Strategic/Monthly Goal Form
  const [newLongTerm, setNewLongTerm] = useState({ title: '', date: '', type: 'Milestone' as LongTermGoal['type'] });

  const generatePlan = async () => {
    setIsGenerating(true);
    setAiMessage(null);
    setFailSafeText(null);
    
    const result = await getAdaptivePlan(state, energy, hours);
    
    if (result) {
      const newQuests: Quest[] = result.quests.map((q: any, i: number) => ({
        id: `quest-ai-${Date.now()}-${i}`,
        ...q,
        completed: false
      }));

      // Automatically generate schedule blocks for the first 3 quests
      const newScheduleEntries: ScheduleEntry[] = result.quests.slice(0, 3).map((q: any, i: number) => {
        const startHour = 8 + (i * 3);
        return {
          id: `sched-ai-${Date.now()}-${i}`,
          startTime: `${startHour.toString().padStart(2, '0')}:00`,
          endTime: `${(startHour + 2).toString().padStart(2, '0')}:00`,
          label: q.title,
          type: 'Study',
          subject: q.subject
        };
      });

      setState(prev => ({
        ...prev,
        quests: [...prev.quests, ...newQuests],
        dailySchedule: [...prev.dailySchedule, ...newScheduleEntries].sort((a, b) => a.startTime.localeCompare(b.startTime))
      }));
      setAiMessage(result.encouragement + " Daily time table updated.");
    }
    
    setIsGenerating(false);
  };

  const activateFailSafe = async () => {
    setIsGenerating(true);
    const result = await getFailSafePlan(state);
    setFailSafeText(result);
    setIsGenerating(false);
  };

  const addLongTermGoal = () => {
    if (!newLongTerm.title || !newLongTerm.date) return;
    const goal: LongTermGoal = {
      id: `ltg-${Date.now()}`,
      title: newLongTerm.title,
      targetDate: newLongTerm.date,
      type: newLongTerm.type,
      completed: false
    };
    setState(prev => ({ ...prev, longTermGoals: [...prev.longTermGoals, goal].sort((a, b) => a.targetDate.localeCompare(b.targetDate)) }));
    setNewLongTerm({ title: '', date: '', type: 'Milestone' });
  };

  const deleteLongTermGoal = (id: string) => {
    setState(prev => ({ ...prev, longTermGoals: prev.longTermGoals.filter(g => g.id !== id) }));
  };

  const toggleLongTermGoal = (id: string) => {
    setState(prev => ({ ...prev, longTermGoals: prev.longTermGoals.map(g => g.id === id ? { ...g, completed: !g.completed } : g) }));
  };

  const applyFmgePreset = () => {
    if (!confirm("This will overwrite your current Objective and inject the 160-day FMGE Master Timetable. Proceed?")) return;

    const FMGE_START = "2024-02-01";
    const FMGE_EXAM = "2024-07-10";

    const phases: LongTermGoal[] = [
      { id: 'fmge-p1', title: 'Phase 1: FIRST READ (73 Days)', targetDate: '2024-04-14', type: 'Milestone', completed: false },
      { id: 'fmge-p2', title: 'Phase 2: Revision Block I', targetDate: '2024-05-31', type: 'Milestone', completed: false },
      { id: 'fmge-p3', title: 'Phase 3: Revision Block II', targetDate: '2024-06-25', type: 'Milestone', completed: false },
      { id: 'fmge-p4', title: 'Phase 4: Final Rapid + GT Polish', targetDate: '2024-07-09', type: 'Revision', completed: false },
    ];

    const timelineData = [
      { d: '2024-02-01', s: 'Anatomy', m: 'NEW' }, { d: '2024-02-02', s: 'Anatomy', m: 'NEW' },
      { d: '2024-02-03', s: 'Anatomy', m: 'NEW' }, { d: '2024-02-04', s: 'Anatomy', m: 'REVISION' },
      { d: '2024-02-05', s: 'Anatomy', m: 'NEW' }, { d: '2024-02-06', s: 'Physiology', m: 'NEW' },
      { d: '2024-02-07', s: 'Physiology', m: 'NEW' }, { d: '2024-02-08', s: 'Biochemistry', m: 'NEW' },
      { d: '2024-02-09', s: 'Biochemistry', m: 'NEW' }, { d: '2024-02-10', s: 'Biochemistry', m: 'NEW' },
      { d: '2024-02-11', s: 'Biochem + Physio', m: 'REVISION' }, { d: '2024-02-12', s: 'Pathology', m: 'NEW' },
      { d: '2024-02-13', s: 'Pathology', m: 'NEW' }, { d: '2024-02-14', s: 'Pathology', m: 'NEW' },
      { d: '2024-02-15', s: 'Pathology', m: 'NEW' }, { d: '2024-02-16', s: 'Pathology', m: 'NEW' },
      { d: '2024-02-17', s: 'Microbiology', m: 'NEW' }, { d: '2024-02-18', s: 'Path + Micro', m: 'REVISION' },
      { d: '2024-02-19', s: 'Microbiology', m: 'NEW' }, { d: '2024-02-20', s: 'Microbiology', m: 'NEW' },
      { d: '2024-02-21', s: 'Microbiology', m: 'NEW' }, { d: '2024-02-22', s: 'Pharmacology', m: 'NEW' },
      { d: '2024-02-23', s: 'Pharmacology', m: 'NEW' }, { d: '2024-02-24', s: 'Pharmacology', m: 'NEW' },
      { d: '2024-02-25', s: 'Pharma', m: 'REVISION' }, { d: '2024-02-26', s: 'Pharmacology', m: 'NEW' },
      { d: '2024-02-27', s: 'Psychiatry', m: 'NEW' }, { d: '2024-02-28', s: 'Psychiatry', m: 'NEW' },
      { d: '2024-02-29', s: 'Psychiatry', m: 'NEW' }, { d: '2024-03-01', s: 'Dermatology', m: 'NEW' },
      { d: '2024-03-02', s: 'Dermatology', m: 'NEW' }, { d: '2024-03-03', s: 'Psych + Derma', m: 'REVISION' },
      { d: '2024-03-04', s: 'Dermatology', m: 'NEW' }, { d: '2024-03-05', s: 'ENT', m: 'NEW' },
      { d: '2024-03-06', s: 'ENT', m: 'NEW' }, { d: '2024-03-07', s: 'ENT', m: 'NEW' },
      { d: '2024-03-08', s: 'Ophthalmology', m: 'NEW' }, { d: '2024-03-09', s: 'Ophthalmology', m: 'NEW' },
      { d: '2024-03-10', s: 'ENT + Ophtha', m: 'REVISION' }, { d: '2024-03-11', s: 'Ophthalmology', m: 'NEW' },
      { d: '2024-03-12', s: 'PSM', m: 'NEW' }, { d: '2024-03-13', s: 'PSM', m: 'NEW' },
      { d: '2024-03-14', s: 'PSM', m: 'NEW' }, { d: '2024-03-15', s: 'PSM', m: 'NEW' },
      { d: '2024-03-16', s: 'PSM', m: 'NEW' }, { d: '2024-03-17', s: 'PSM', m: 'REVISION' },
      { d: '2024-03-18', s: 'Surgery', m: 'NEW' }, { d: '2024-03-19', s: 'Surgery', m: 'NEW' },
      { d: '2024-03-20', s: 'Surgery', m: 'NEW' }, { d: '2024-03-21', s: 'Surgery', m: 'NEW' },
      { d: '2024-03-22', s: 'Surgery', m: 'NEW' }, { d: '2024-03-23', s: 'Surgery', m: 'NEW' },
      { d: '2024-03-24', s: 'Surgery', m: 'REVISION' }, { d: '2024-03-25', s: 'OBGYN', m: 'NEW' },
      { d: '2024-03-26', s: 'OBGYN', m: 'NEW' }, { d: '2024-03-27', s: 'OBGYN', m: 'NEW' },
      { d: '2024-03-28', s: 'OBGYN', m: 'NEW' }, { d: '2024-03-29', s: 'OBGYN', m: 'NEW' },
      { d: '2024-03-30', s: 'OBGYN', m: 'NEW' }, { d: '2024-03-31', s: 'OBGYN', m: 'REVISION' },
      { d: '2024-04-01', s: 'Pediatrics', m: 'NEW' }, { d: '2024-04-02', s: 'Pediatrics', m: 'NEW' },
      { d: '2024-04-03', s: 'Pediatrics', m: 'NEW' }, { d: '2024-04-04', s: 'Radiology', m: 'NEW' },
      { d: '2024-04-05', s: 'Radiology', m: 'NEW' }, { d: '2024-04-06', s: 'Orthopedics', m: 'NEW' },
      { d: '2024-04-07', s: 'Peds + Radio', m: 'REVISION' }, { d: '2024-04-08', s: 'Orthopedics', m: 'NEW' },
      { d: '2024-04-09', s: 'Medicine', m: 'NEW' }, { d: '2024-04-10', s: 'Medicine', m: 'NEW' },
      { d: '2024-04-11', s: 'Medicine', m: 'NEW' }, { d: '2024-04-12', s: 'Medicine', m: 'NEW' },
      { d: '2024-04-13', s: 'Medicine', m: 'NEW' }, { d: '2024-04-14', s: 'Medicine', m: 'REVISION' },
    ];

    const quests: Quest[] = timelineData.map((item, i) => ({
      id: `fmge-q-${i}`,
      title: `${item.m}: ${item.s}`,
      subject: item.s,
      duration: 180,
      type: 'Main',
      completed: false,
      dueTime: item.d
    }));

    const dailySchedule: ScheduleEntry[] = [
      { id: 'fmge-s1', startTime: '06:00', endTime: '08:00', label: 'Morning High Yield Sprint', type: 'Study' },
      { id: 'fmge-s2', startTime: '09:00', endTime: '13:00', label: 'Main Content Chunk (First Read)', type: 'Study' },
      { id: 'fmge-s3', startTime: '15:00', endTime: '19:00', label: 'MCQs + PYQ Parallel Solving', type: 'Study' },
      { id: 'fmge-s4', startTime: '21:00', endTime: '23:00', label: 'Daily Rapid Recap', type: 'Revision' },
    ];

    setState(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        exam: 'FMGE 2024',
        examDate: FMGE_EXAM
      },
      quests: quests,
      longTermGoals: phases,
      dailySchedule: dailySchedule,
      weeklyGoals: []
    }));

    alert("Sir, the FMGE Master Timetable is now operational. Zero Hour: July 10.");
  };

  return (
    <div className="h-full space-y-8 animate-in slide-in-from-right-4 duration-500 pb-20">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
              <Target size={24} className="text-teal-400" />
              Tactics Forge
            </h1>
            <p className="text-sm text-slate-500">Operational planning and Strategic acceleration.</p>
          </div>
          
          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button 
              onClick={() => setActiveTab('Tactical')}
              className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'Tactical' ? 'bg-teal-500 text-slate-950' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Daily Forge
            </button>
            <button 
              onClick={() => setActiveTab('Strategic')}
              className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'Strategic' ? 'bg-teal-500 text-slate-950' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Strategic Map
            </button>
            <button 
              onClick={() => setActiveTab('Presets')}
              className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'Presets' ? 'bg-teal-500 text-slate-950' : 'text-slate-500 hover:text-slate-300'}`}
            >
              System Presets
            </button>
          </div>
        </div>

        {activeTab === 'Tactical' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-8 shadow-2xl">
               <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Pre-Mission Configuration</h3>
                  <span className="text-[10px] text-slate-500 font-mono">Tomorrow Deployment</span>
               </div>
               
               <div className="space-y-6">
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Battery size={14} className="text-teal-400" />
                      Anticipated Energy Capacity
                    </label>
                    <div className="flex gap-2">
                      {(['Exhausted', 'Average', 'Fresh'] as const).map((level) => (
                        <button
                          key={level}
                          onClick={() => setEnergy(level)}
                          className={`flex-grow h-12 rounded-xl border transition-all flex items-center justify-center font-bold text-[10px] uppercase tracking-widest ${
                            energy === level ? 'bg-teal-500 border-teal-500 text-slate-950 shadow-lg shadow-teal-500/20' : 'bg-slate-950 border-slate-800 text-slate-500'
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Clock size={14} className="text-teal-400" />
                      Daily Operational Hours: <span className="text-teal-400 ml-auto font-mono">{hours}H</span>
                    </label>
                    <input 
                      type="range" min="1" max="16" value={hours} 
                      onChange={(e) => setHours(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-teal-500 border border-slate-800"
                    />
                  </div>

                  <button 
                    onClick={generatePlan}
                    disabled={isGenerating}
                    className="w-full py-4 bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold rounded-xl transition-all flex items-center justify-center gap-3 active:scale-[0.98] shadow-lg shadow-teal-500/10"
                  >
                    {isGenerating ? <RefreshCcw size={18} className="animate-spin" /> : <BrainCircuit size={18} />}
                    <span className="uppercase tracking-[0.2em] text-xs font-black">{isGenerating ? 'Synthesizing...' : 'Forge Operations'}</span>
                  </button>
               </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              {aiMessage && (
                <div className="p-6 bg-teal-500/5 border border-teal-500/20 rounded-2xl animate-in zoom-in-95 duration-500">
                  <Sparkles className="text-teal-400 mb-2" size={20} />
                  <p className="text-xs text-teal-200/80 leading-relaxed italic">"{aiMessage}"</p>
                </div>
              )}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <ListOrdered size={14} /> Schedule Sync Status
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-[10px] text-slate-400">
                    <span className="uppercase tracking-widest">Schedule Entries</span>
                    <span className="font-mono text-teal-400 font-bold">{state.dailySchedule.length}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400">
                    <span className="uppercase tracking-widest">Active Quests</span>
                    <span className="font-mono text-slate-200">{state.quests.filter(q => !q.completed).length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Strategic' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
                 <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
                      <Milestone size={16} className="text-teal-400" />
                      Monthly Milestones (Long-Term)
                    </h3>
                 </div>

                 <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
                    <input 
                      type="text" 
                      placeholder="Goal Title (e.g. Finish Anatomy First Pass)" 
                      value={newLongTerm.title}
                      onChange={(e) => setNewLongTerm(p => ({...p, title: e.target.value}))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none focus:ring-1 focus:ring-teal-500"
                    />
                    <div className="flex gap-2">
                       <input 
                         type="date" 
                         value={newLongTerm.date}
                         onChange={(e) => setNewLongTerm(p => ({...p, date: e.target.value}))}
                         className="flex-grow bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-[10px] text-slate-400 outline-none"
                       />
                       <button onClick={addLongTermGoal} className="px-4 py-2 bg-teal-500 text-slate-950 rounded-lg text-[10px] font-black uppercase tracking-widest">Add</button>
                    </div>
                 </div>

                 <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                    {state.longTermGoals.map(goal => (
                      <div key={goal.id} className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center group">
                        <div className="flex items-center gap-3">
                           <button onClick={() => toggleLongTermGoal(goal.id)} className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${goal.completed ? 'bg-teal-500 border-teal-500 text-slate-950' : 'border-slate-700 text-transparent hover:border-teal-500/50'}`}>
                             <CheckCircle2 size={14} />
                           </button>
                           <div>
                             <span className={`text-xs font-bold ${goal.completed ? 'text-slate-600 line-through' : 'text-slate-200'}`}>{goal.title}</span>
                             <p className="text-[9px] font-mono text-slate-500 uppercase">{goal.targetDate}</p>
                           </div>
                        </div>
                        <button onClick={() => deleteLongTermGoal(goal.id)} className="p-1.5 text-slate-800 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                    {state.longTermGoals.length === 0 && (
                      <p className="text-center py-10 text-[10px] uppercase font-bold text-slate-700 tracking-widest">No Strategic Milestones Defined</p>
                    )}
                 </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl flex flex-col">
                 <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest flex items-center gap-2">
                      <ShieldAlert size={16} />
                      Fail-Safe core
                    </h3>
                 </div>
                 <p className="text-xs text-slate-500 leading-relaxed mb-8 uppercase tracking-tight">
                   Subject coverage analysis in progress. Activate Fail-Safe to initiate high-yield compression of pending nodes.
                 </p>
                 <button 
                  onClick={activateFailSafe}
                  className="mt-auto py-3 bg-red-500/10 border border-red-500/40 text-red-400 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-red-500/20 transition-all flex items-center justify-center gap-2"
                 >
                   <Zap size={14} />
                   Acceleration Sequence
                 </button>
              </div>
            </div>

            {failSafeText && (
              <div className="p-8 bg-slate-900 border border-red-500/30 rounded-2xl animate-in fade-in duration-500">
                 <div className="flex items-center gap-3 mb-4">
                    <BrainCircuit className="text-red-400" size={20} />
                    <h4 className="text-xs font-bold text-red-400 uppercase tracking-[0.2em]">Operational Compression Results</h4>
                 </div>
                 <div className="text-[11px] text-slate-300 leading-relaxed font-mono whitespace-pre-wrap bg-slate-950 p-6 rounded-xl border border-slate-800 shadow-inner">
                   {failSafeText}
                 </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Presets' && (
          <div className="animate-in fade-in zoom-in-95 duration-500 space-y-8">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-12 opacity-5">
                  <Flag size={150} className="text-teal-500" />
               </div>
               
               <div className="relative z-10 max-w-2xl space-y-6">
                  <div className="space-y-2">
                     <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic">FMGE Tactical Engine</h2>
                     <p className="text-[10px] text-teal-500 font-black uppercase tracking-[0.4em]">One-Click Preset Activation</p>
                  </div>

                  <div className="space-y-4">
                     <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                        <div className="flex items-start gap-4">
                           <ShieldCheck className="text-teal-400 shrink-0" size={24} />
                           <div>
                              <h4 className="text-xs font-black text-slate-100 uppercase tracking-widest">Master Execution Protocol</h4>
                              <p className="text-[10px] text-slate-500 mt-1 leading-relaxed uppercase">
                                Applying this preset locks the OS into the 160-day FMGE tactical plan (Feb 1 - July 10). It populates all 19 subjects across 4 critical phases with fixed daily study missions and strategic milestones.
                              </p>
                           </div>
                        </div>

                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                           <li className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase">
                              <div className="w-1 h-1 bg-teal-500 rounded-full"></div>
                              First Read: 1 Feb - 14 Apr
                           </li>
                           <li className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase">
                              <div className="w-1 h-1 bg-teal-500 rounded-full"></div>
                              Revision I: 15 Apr - 31 May
                           </li>
                           <li className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase">
                              <div className="w-1 h-1 bg-teal-500 rounded-full"></div>
                              Revision II: 1 Jun - 25 Jun
                           </li>
                           <li className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase">
                              <div className="w-1 h-1 bg-teal-500 rounded-full"></div>
                              Rapid Polish: 26 Jun - 9 Jul
                           </li>
                        </ul>
                     </div>

                     <button 
                        onClick={applyFmgePreset}
                        className="w-full py-5 bg-teal-500 text-slate-950 font-black rounded-2xl uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 hover:bg-teal-400 shadow-xl shadow-teal-500/20 active:scale-95 transition-all"
                     >
                        <Zap size={18} />
                        Execute FMGE 160-Day Master Plan
                     </button>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-xl flex items-start gap-6">
                  <div className="w-14 h-14 bg-teal-500/10 border border-teal-500/20 rounded-2xl flex items-center justify-center shrink-0">
                     <ShieldCheck className="text-teal-400" size={28} />
                  </div>
                  <div>
                     <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2">Immutable Protocol</h4>
                     <p className="text-[10px] text-slate-600 leading-relaxed uppercase">
                        Plan structure is word-for-word as designed. No auto-optimization or rescheduling permitted. Revisions are block-based for safety.
                     </p>
                  </div>
               </div>
               <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-xl flex items-start gap-6">
                  <div className="w-14 h-14 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center shrink-0">
                     <ShieldAlert className="text-amber-500" size={28} />
                  </div>
                  <div>
                     <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2">Duty Recovery Buffer</h4>
                     <p className="text-[10px] text-slate-600 leading-relaxed uppercase">
                        Includes 6 floating buffer days for duty recovery. Sundays are locked to REVISION ONLY mode to prevent phase collapse.
                     </p>
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlanningView;

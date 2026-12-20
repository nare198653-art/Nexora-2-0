import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Target, Zap, Clock, CheckCircle2 } from 'lucide-react';
import { UserProfile, Task, DailyDebriefRecord, FocusSessionRecord } from '../types';

interface DailyDebriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  tasks: Task[];
  focusSessions?: FocusSessionRecord[];
  onPrepareTomorrow: (plan: string) => void;
  onSaveDebrief?: (debrief: Omit<DailyDebriefRecord, 'id' | 'userId'>) => void;
}

export const DailyDebriefModal: React.FC<DailyDebriefModalProps> = ({
  isOpen,
  onClose,
  tasks,
  focusSessions = [],
  onPrepareTomorrow,
  onSaveDebrief
}) => {
  const [tomorrowPlan, setTomorrowPlan] = useState('');
  const todayKey = new Date().toISOString().split('T')[0];
  const completedTasks = tasks.filter((task) => task.completed).length;
  const totalTasks = tasks.length;
  const completedTodaySessions = focusSessions.filter((session) =>
    session.status === 'completed' &&
    new Date(session.startedAt).toISOString().split('T')[0] === todayKey
  );
  const deepWorkSeconds = completedTodaySessions.reduce(
    (total, session) => total + Math.max(0, session.elapsedSeconds || 0),
    0
  );
  const deepWorkTime = Math.round(deepWorkSeconds / 60);
  const focusScore = completedTodaySessions.length
    ? Math.round(completedTodaySessions.reduce((total, session) => {
        const elapsed = Math.max(0, session.elapsedSeconds || 0);
        const planned = Math.max(1, session.durationSeconds || elapsed);
        return total + Math.min(100, elapsed / planned * 100);
      }, 0) / completedTodaySessions.length)
    : 0;

  const handleSave = () => {
    onSaveDebrief?.({
      dateKey: todayKey,
      completedTasksCount: completedTasks,
      totalTasksCount: totalTasks,
      focusScore,
      deepWorkMinutes: deepWorkTime,
      xpEarned: 0,
      biggestWin: completedTasks > 0 ? `${completedTasks} task${completedTasks === 1 ? '' : 's'} completed` : '',
      needsAttention: totalTasks > completedTasks ? `${totalTasks - completedTasks} task${totalTasks - completedTasks === 1 ? '' : 's'} remain` : '',
      oneLesson: tomorrowPlan.trim(),
      tomorrowMission: tomorrowPlan.trim() || undefined
    });
    if (tomorrowPlan.trim()) onPrepareTomorrow(tomorrowPlan.trim());
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md rounded-[32px] border border-slate-800 bg-slate-900 p-7 shadow-2xl"
          >
            <button onClick={onClose} className="absolute right-5 top-5 rounded-full bg-slate-800 p-2 text-slate-400 hover:text-white">
              <X size={16} />
            </button>
            <h2 className="text-xl font-bold text-white">Daily Debrief</h2>
            <p className="mt-1 text-sm text-slate-400">Recorded activity only.</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                <Target className="mb-2 text-emerald-400" size={18} />
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Tasks</p>
                <p className="mt-1 text-2xl font-bold text-white">{completedTasks}/{totalTasks}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                <Zap className="mb-2 text-orange-400" size={18} />
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Focus completion</p>
                <p className="mt-1 text-2xl font-bold text-white">{focusScore}%</p>
              </div>
              <div className="col-span-2 rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                <Clock className="mb-2 text-sky-400" size={18} />
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Recorded focus time</p>
                <p className="mt-1 text-2xl font-bold text-white">{deepWorkTime} minutes</p>
              </div>
            </div>
            {totalTasks === 0 && completedTodaySessions.length === 0 && (
              <p className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-slate-400">
                No activity recorded today.
              </p>
            )}
            <label className="mt-5 block">
              <span className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-slate-500">Optional tomorrow mission</span>
              <input
                value={tomorrowPlan}
                onChange={(event) => setTomorrowPlan(event.target.value)}
                placeholder="What is the next concrete task?"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
              />
            </label>
            <button onClick={handleSave} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-4 text-[11px] font-bold uppercase tracking-widest text-slate-950">
              Save debrief <CheckCircle2 size={14} />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

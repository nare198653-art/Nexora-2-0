export type ActivityDay = {
  dateKey: string;
  completedTasks: number;
  plannedTasks: number;
  actualFocusSeconds: number;
  goalCompletionRate: number;
};

export type ProductivityComparison = {
  status: 'baseline' | 'comparison' | 'no-data';
  completedTasks: number;
  plannedTasks: number;
  actualFocusSeconds: number;
  goalCompletionRate: number;
  completedTaskChange: number;
  focusTimeChangeSeconds: number;
  goalCompletionRateChange: number;
  improvementPercent: number;
};

export function localDateKey(date: Date, timeZoneOffsetMinutes = date.getTimezoneOffset()) {
  const local = new Date(date.getTime() - timeZoneOffsetMinutes * 60_000);
  return local.toISOString().split('T')[0];
}

export function calculateDay(
  date: Date,
  tasks: Array<{ completed: boolean; completedAt?: number; scheduledFor?: string }>,
  goals: Array<{ completed?: boolean }>,
  sessions: Array<{ status: string; elapsedSeconds?: number; startedAt: number }>
): ActivityDay {
  const dateKey = localDateKey(date);
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const completedTasks = tasks.filter((task) =>
    task.completed &&
    ((task.completedAt && task.completedAt >= start.getTime() && task.completedAt < end.getTime()) ||
      (!task.completedAt && task.scheduledFor === dateKey))
  ).length;
  const plannedTasks = tasks.filter((task) => task.scheduledFor === dateKey || (!task.scheduledFor && dateKey === localDateKey(date))).length;
  const actualFocusSeconds = sessions
    .filter((session) => session.status === 'completed' && session.startedAt >= start.getTime() && session.startedAt < end.getTime())
    .reduce((total, session) => total + Math.max(0, session.elapsedSeconds || 0), 0);
  const completedGoals = goals.filter((goal) => goal.completed).length;
  const goalCompletionRate = goals.length ? Math.round(completedGoals / goals.length * 100) : 0;
  return { dateKey, completedTasks, plannedTasks, actualFocusSeconds, goalCompletionRate };
}

export function compareWithPreviousDay(today: ActivityDay, previous?: ActivityDay): ProductivityComparison {
  if (!previous) {
    return {
      status: 'baseline',
      completedTasks: today.completedTasks,
      plannedTasks: today.plannedTasks,
      actualFocusSeconds: today.actualFocusSeconds,
      goalCompletionRate: today.goalCompletionRate,
      completedTaskChange: 0,
      focusTimeChangeSeconds: 0,
      goalCompletionRateChange: 0,
      improvementPercent: 0
    };
  }
  const todayRecorded = today.completedTasks > 0 || today.plannedTasks > 0 || today.actualFocusSeconds > 0;
  const previousRecorded = previous.completedTasks > 0 || previous.plannedTasks > 0 || previous.actualFocusSeconds > 0;
  if (!todayRecorded && !previousRecorded) {
    return {
      status: 'no-data',
      completedTasks: 0,
      plannedTasks: 0,
      actualFocusSeconds: 0,
      goalCompletionRate: 0,
      completedTaskChange: 0,
      focusTimeChangeSeconds: 0,
      goalCompletionRateChange: 0,
      improvementPercent: 0
    };
  }
  const taskChange = today.completedTasks - previous.completedTasks;
  const focusChange = today.actualFocusSeconds - previous.actualFocusSeconds;
  const goalChange = today.goalCompletionRate - previous.goalCompletionRate;
  const improvement = previous.actualFocusSeconds > 0
    ? Math.round((today.actualFocusSeconds - previous.actualFocusSeconds) / previous.actualFocusSeconds * 100)
    : (today.actualFocusSeconds > 0 ? 100 : 0);
  return {
    status: 'comparison',
    completedTasks: today.completedTasks,
    plannedTasks: today.plannedTasks,
    actualFocusSeconds: today.actualFocusSeconds,
    goalCompletionRate: today.goalCompletionRate,
    completedTaskChange: taskChange,
    focusTimeChangeSeconds: focusChange,
    goalCompletionRateChange: goalChange,
    improvementPercent: Math.max(-100, improvement)
  };
}

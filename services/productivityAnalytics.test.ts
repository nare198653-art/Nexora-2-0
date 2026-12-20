import assert from 'node:assert/strict';
import { compareWithPreviousDay, calculateDay, ActivityDay } from './productivityAnalytics';

const today: ActivityDay = {
  dateKey: '2026-12-20',
  completedTasks: 2,
  plannedTasks: 3,
  actualFocusSeconds: 3600,
  goalCompletionRate: 50
};

assert.equal(compareWithPreviousDay(today).status, 'baseline');
assert.equal(compareWithPreviousDay(today).improvementPercent, 0);

const previous: ActivityDay = {
  dateKey: '2026-12-19',
  completedTasks: 3,
  plannedTasks: 3,
  actualFocusSeconds: 4500,
  goalCompletionRate: 60
};

const decrease = compareWithPreviousDay(today, previous);
assert.equal(decrease.status, 'comparison');
assert.equal(decrease.completedTaskChange, -1);
assert.equal(decrease.focusTimeChangeSeconds, -900);
assert.equal(decrease.goalCompletionRateChange, -10);
assert.equal(decrease.improvementPercent, -20);

const noActivity = compareWithPreviousDay({
  dateKey: '2026-12-20',
  completedTasks: 0,
  plannedTasks: 0,
  actualFocusSeconds: 0,
  goalCompletionRate: 0
}, {
  dateKey: '2026-12-19',
  completedTasks: 0,
  plannedTasks: 0,
  actualFocusSeconds: 0,
  goalCompletionRate: 0
});
assert.equal(noActivity.status, 'no-data');

const date = new Date('2026-12-20T12:00:00');
const calculated = calculateDay(
  date,
  [{ completed: true, completedAt: new Date('2026-12-20T10:00:00').getTime(), scheduledFor: '2026-12-20' }],
  [{ completed: true }],
  [{ status: 'completed', elapsedSeconds: 1500, startedAt: new Date('2026-12-20T09:00:00').getTime() }]
);
assert.equal(calculated.completedTasks, 1);
assert.equal(calculated.actualFocusSeconds, 1500);
assert.equal(calculated.goalCompletionRate, 100);

console.log('productivity analytics tests passed');

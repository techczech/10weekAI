import { create } from 'zustand';
import { content } from '../data/content';

interface AppState {
  completedTasks: string[];
  temporary: boolean;
  toggleTask: (taskId: string) => void;
  resetProgress: () => void;
}

const key = '10weekai-storage';
const taskIds = new Set(content.flatMap(week => week.tasks.map(task => task.id)));

function readProgress() {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return { raw, completedTasks: [], temporary: false };

    const record = JSON.parse(raw);
    const tasks: unknown = record?.state?.completedTasks;
    if (Array.isArray(tasks)) {
      // Recover recognisable ticks for display, but never rewrite a partial or newer record.
      const completedTasks = [...new Set(tasks.filter((id): id is string => taskIds.has(id)))];
      const valid = record.version === 0 && Object.keys(record).length === 2 &&
        Object.keys(record.state).length === 1 && completedTasks.length === tasks.length;
      return { raw, completedTasks, temporary: !valid };
    }
  } catch {
    // An unreadable store is different from one we know to be empty.
  }
  return { raw: null, completedTasks: [], temporary: true };
}

export const useStore = create<AppState>((set, get) => {
  const initial = readProgress();
  let lastSaved = initial.raw;
  let pending = false;

  function warn() {
    pending = false;
    set({ temporary: true });
  }

  function save() {
    if (!pending) return;
    pending = false;
    try {
      if (localStorage.getItem(key) !== lastSaved) return warn();
      const next = JSON.stringify({ state: { completedTasks: get().completedTasks }, version: 0 });
      localStorage.setItem(key, next);
      lastSaved = next;
    } catch {
      warn();
    }
  }

  function update(completedTasks: string[]) {
    set({ completedTasks });
    if (get().temporary || pending) return;
    pending = true;
    try {
      if (navigator.locks) {
        // On immediate reload the document may disappear before its lock is granted.
        window.addEventListener('pagehide', save);
        void navigator.locks.request(key, save).catch(warn)
          .finally(() => window.removeEventListener('pagehide', save));
      } else save();
    } catch {
      warn();
    }
  }

  return {
    completedTasks: initial.completedTasks,
    temporary: initial.temporary,
    toggleTask: (taskId) => {
      const tasks = get().completedTasks;
      update(tasks.includes(taskId) ? tasks.filter(id => id !== taskId) : [...tasks, taskId]);
    },
    resetProgress: () => update([]),
  };
});

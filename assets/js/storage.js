// assets/js/storage.js
const Storage = {
  KEY: 'hot100_progress',

  getProgress() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY)) || {};
    } catch {
      return {};
    }
  },

  markCompleted(problemId, success) {
    const p = this.getProgress();
    p[problemId] = { completed: success, time: Date.now() };
    localStorage.setItem(this.KEY, JSON.stringify(p));
  },

  isCompleted(problemId) {
    return !!this.getProgress()[problemId]?.completed;
  },

  getStats() {
    const p = this.getProgress();
    const completed = Object.values(p).filter(v => v.completed).length;
    return { completed, total: 80, percent: Math.round((completed / 80) * 100) };
  }
};

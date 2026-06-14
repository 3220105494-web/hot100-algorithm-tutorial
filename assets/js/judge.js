// assets/js/judge.js
const Judge = {
  _worker: null,

  _getWorker() {
    if (!this._worker) {
      this._worker = new Worker('assets/js/judge-worker.js');
    }
    return this._worker;
  },

  run(code, testCases, timeoutMs = 2000) {
    return new Promise((resolve) => {
      const worker = this._getWorker();

      const timeout = setTimeout(() => {
        resolve({
          results: [{
            index: 0, passed: false,
            input: null, expected: null, actual: null,
            error: `全局超时：代码执行超过 ${timeoutMs}ms`
          }]
        });
      }, timeoutMs + 500);

      worker.onmessage = (e) => {
        clearTimeout(timeout);
        resolve(e.data);
      };

      worker.postMessage({ code, testCases, timeout: timeoutMs });
    });
  },

  reset() {
    if (this._worker) {
      this._worker.terminate();
      this._worker = null;
    }
  }
};

// assets/js/editor.js
let monacoEditor = null;

const Editor = {
  async init(container) {
    require.config({
      paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' }
    });

    return new Promise((resolve) => {
      require(['vs/editor/editor.main'], () => {
        monaco.editor.defineTheme('dark-tech', {
          base: 'vs-dark',
          inherit: true,
          rules: [
            { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
            { token: 'keyword', foreground: '38bdf8' },
            { token: 'string', foreground: '34d399' },
            { token: 'number', foreground: 'f59e0b' },
            { token: 'type', foreground: 'a78bfa' },
            { token: 'function', foreground: '38bdf8' },
          ],
          colors: {
            'editor.background': '#020617',
            'editor.foreground': '#e2e8f0',
            'editor.lineHighlightBackground': '#0f172a',
            'editor.selectionBackground': '#1e3a5f',
            'editor.inactiveSelectionBackground': '#1e293b',
          }
        });

        monacoEditor = monaco.editor.create(container, {
          value: '// 选择一个题目开始\nfunction solution() {\n  \n}',
          language: 'javascript',
          theme: 'dark-tech',
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Cascadia Code', monospace",
          minimap: { enabled: false },
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
        });

        resolve(monacoEditor);
      });
    });
  },

  getValue() {
    return monacoEditor ? monacoEditor.getValue() : '';
  },

  setValue(code) {
    if (monacoEditor) monacoEditor.setValue(code);
  },

  getLanguage() {
    return monacoEditor ? monacoEditor.getModel().getLanguageId() : 'javascript';
  }
};

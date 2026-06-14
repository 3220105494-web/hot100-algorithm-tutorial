// assets/js/markdown.js
const MarkdownRenderer = {
  async loadProblem(filePath) {
    try {
      const resp = await fetch(filePath);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const raw = await resp.text();
      return this.parseFrontmatter(raw);
    } catch (e) {
      console.error('Failed to load problem:', e);
      return { error: e.message };
    }
  },

  parseFrontmatter(raw) {
    const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!match) return { body: marked.parse(raw), meta: {} };

    const meta = {};
    match[1].split('\n').forEach(line => {
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) return;
      const key = line.slice(0, colonIdx).trim();
      let val = line.slice(colonIdx + 1).trim();
      try { val = JSON.parse(val); } catch { /* keep as string */ }
      meta[key] = val;
    });

    const body = marked.parse(match[2]);
    return { meta, body };
  },

  renderTo(html, container) {
    container.innerHTML = html;
    container.querySelectorAll('pre code').forEach(block => {
      hljs.highlightElement(block);
    });
  }
};

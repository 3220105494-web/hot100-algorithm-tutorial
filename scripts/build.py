#!/usr/bin/env python3
"""Build script: compile MD content into standalone HTML and MD tutorial packages."""
import json, os, shutil, sys
from pathlib import Path

# Force UTF-8 output on Windows
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = Path(__file__).parent.parent
CONTENT = ROOT / 'content'
OUTPUT_MD = ROOT / 'output' / 'md'
OUTPUT_HTML = ROOT / 'output' / 'html'

TEMPLATE = '''<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="LeetCode Hot 100 算法速通教程 - 16章80+题深度讲解">
  <title>{title}</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/styles/atom-one-dark.min.css">
  <script src="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/highlight.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/marked@12.0.0/marked.min.js"></script>
  <style>
    :root {{ --bg: #0a0e27; --text: #e2e8f0; --accent: #38bdf8; --bg-card: #1e293b; --border: #1e293b; --green: #34d399; --amber: #f59e0b; --red: #ef4444; }}
    * {{ margin: 0; padding: 0; box-sizing: border-box; }}
    body {{ background: var(--bg); color: var(--text); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 860px; margin: 0 auto; padding: 40px 20px; line-height: 1.8; }}
    h1 {{ font-size: 28px; margin-bottom: 8px; color: var(--accent); }}
    h2 {{ font-size: 22px; margin: 32px 0 12px; color: var(--accent); border-bottom: 1px solid var(--border); padding-bottom: 6px; }}
    h3 {{ font-size: 17px; margin: 24px 0 8px; color: #cbd5e1; }}
    h4 {{ font-size: 15px; margin: 16px 0 6px; color: #94a3b8; }}
    p {{ margin: 8px 0; }}
    pre {{ background: #020617; padding: 16px; border-radius: 8px; overflow-x: auto; margin: 12px 0; border: 1px solid var(--border); }}
    code {{ font-family: 'JetBrains Mono', 'Cascadia Code', monospace; font-size: 13px; }}
    :not(pre) > code {{ background: #020617; padding: 2px 6px; border-radius: 3px; }}
    table {{ border-collapse: collapse; width: 100%; margin: 12px 0; }}
    th, td {{ border: 1px solid var(--border); padding: 8px 12px; text-align: left; }}
    th {{ background: var(--bg-card); font-weight: 600; }}
    .toc {{ background: #0f172a; padding: 20px; border-radius: 8px; margin: 20px 0; }}
    .toc a {{ color: var(--accent); text-decoration: none; }}
    .toc ul {{ padding-left: 20px; }}
    .tag-easy {{ color: var(--green); }}
    .tag-medium {{ color: var(--amber); }}
    .tag-hard {{ color: var(--red); }}
    hr {{ border: none; border-top: 1px solid var(--border); margin: 32px 0; }}
  </style>
</head>
<body>
  <h1>{title}</h1>
  <p style="color: #64748b;">{description}</p>
  <div class="toc"><h3>📑 目录</h3>{toc}</div>
  {body}
  <script>hljs.highlightAll();</script>
</body>
</html>'''

def build():
    chapters_data = json.loads((CONTENT / 'chapters.json').read_text(encoding='utf-8'))

    # --- Build MD output ---
    OUTPUT_MD.mkdir(parents=True, exist_ok=True)
    md_lines = [
        f"# {chapters_data['title']}",
        f"\n{chapters_data['description']}\n",
        "---\n"
    ]

    for ch in chapters_data['chapters']:
        ch_dir = CONTENT / ch['id']
        intro = ch_dir / 'intro.md'
        if intro.exists():
            text = intro.read_text(encoding='utf-8')
            md_lines.append(text + '\n---\n')

    (OUTPUT_MD / 'hot100-tutorial.md').write_text('\n'.join(md_lines), encoding='utf-8')
    print(f'✅ MD output: {OUTPUT_MD / "hot100-tutorial.md"}')

    # --- Build HTML output ---
    OUTPUT_HTML.mkdir(parents=True, exist_ok=True)

    toc_items = []
    html_body_parts = []

    for ch in chapters_data['chapters']:
        ch_dir = CONTENT / ch['id']
        intro = ch_dir / 'intro.md'
        if not intro.exists():
            continue

        text = intro.read_text(encoding='utf-8')
        toc_items.append(f'<li><a href="#{ch["id"]}">{ch["title"]} ({ch["count"]}题)</a></li>')

        html_body_parts.append(f'<section id="{ch["id"]}">')
        html_body_parts.append(markdown_to_html(text))
        html_body_parts.append('</section>')
        html_body_parts.append('<hr>')

    html = TEMPLATE.format(
        title=chapters_data['title'],
        description=chapters_data['description'],
        toc='<ul>' + '\n'.join(toc_items) + '</ul>',
        body='\n'.join(html_body_parts)
    )

    (OUTPUT_HTML / 'hot100-tutorial.html').write_text(html, encoding='utf-8')
    print(f'✅ HTML output: {OUTPUT_HTML / "hot100-tutorial.html"}')

    # --- Copy all MD files to output ---
    for ch in chapters_data['chapters']:
        ch_dir = CONTENT / ch['id']
        dest = OUTPUT_MD / ch['id']
        if ch_dir.exists():
            shutil.copytree(ch_dir, dest, dirs_exist_ok=True)

    print(f'✅ All MD chapters copied to {OUTPUT_MD}')
    print('🎉 Build complete!')

def markdown_to_html(text):
    """Simple Markdown to HTML conversion for the static output."""
    lines = text.split('\n')
    html = []
    in_code = False
    code_buf = []
    code_lang = ''

    for line in lines:
        if line.startswith('```'):
            if in_code:
                lang_attr = f' class="language-{code_lang}"' if code_lang else ''
                html.append(f'<pre><code{lang_attr}>{"".join(code_buf).rstrip()}</code></pre>')
                code_buf = []
                in_code = False
            else:
                in_code = True
                code_lang = line[3:].strip()
            continue

        if in_code:
            code_buf.append(line.replace('<', '&lt;').replace('>', '&gt;') + '\n')
            continue

        if line.startswith('### '):
            html.append(f'<h3>{line[4:]}</h3>')
        elif line.startswith('## '):
            html.append(f'<h2>{line[3:]}</h2>')
        elif line.startswith('# '):
            # Skip top-level title (it's the page title)
            pass
        elif line.startswith('|'):
            if '---' in line:
                continue
            cells = line.split('|')
            tag = 'th' if html and html[-1].startswith('<tr><th') else 'td'
            row = ''.join(f'<{tag}>{c.strip()}</{tag}>' for c in cells if c.strip())
            if tag == 'th':
                html.append(f'<table><tr>{row}</tr>')
            else:
                html.append(f'<tr>{row}</tr>')
        elif line.strip() == '':
            if html and not html[-1].startswith('<table'):
                continue
        else:
            processed = line
            processed = processed.replace('**', '', 1).replace('**', '', 1) if '**' in processed else processed
            processed = processed.replace('`', '', 1).replace('`', '', 1) if '`' in processed else processed
            html.append(f'<p>{processed}</p>')

    if html and '<table>' in html[-1]:
        html.append('</table>')

    return '\n'.join(html)

if __name__ == '__main__':
    build()

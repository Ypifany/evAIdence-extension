// Builds the one-file report the worker sends with a deliverable.
// It opens in any browser, needs no internet connection, and contains no scripts.
import { Deliverable, minutesText, PageSummary, summarize } from './store';

function esc(s: string): string {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function safeHref(url: string): string {
  return /^https?:\/\//i.test(url) ? esc(url) : '#';
}

function item(p: PageSummary): string {
  const time = new Date(p.firstSeen).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  return `<li><a href="${safeHref(p.url)}">${esc(p.title)}</a>
  <div class="url">${esc(p.url)}</div>
  <div class="meta">First opened ${esc(time)}. Time on page: ${minutesText(p.seconds)}.</div></li>`;
}

export function buildReportHtml(d: Deliverable): string {
  const pages = summarize(d);
  const sources = pages.filter(p => !p.ai);
  const ai = pages.filter(p => p.ai);
  const start = new Date(d.startedAt).toLocaleString();
  const end = d.stoppedAt ? new Date(d.stoppedAt).toLocaleString() : 'now (still recording)';
  const links = d.aiLinks.length
    ? `<ul>${d.aiLinks.map(l => `<li><a href="${safeHref(l)}">${esc(l)}</a></li>`).join('')}</ul>`
    : '<p class="meta">No AI chat links were added.</p>';
  const note = d.note.trim()
    ? `<p>${esc(d.note).replace(/\n/g, '<br>')}</p>`
    : '<p class="meta">No note was added.</p>';

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(d.name)} | evAIdence report</title>
<style>
body{font:17px/1.55 Georgia,'Times New Roman',serif;color:#1d1d1b;background:#fbfaf7;margin:0}
main{max-width:760px;margin:0 auto;padding:48px 24px 80px}
.overline{font:600 12px/1 system-ui,sans-serif;letter-spacing:.04em;color:#6b6760}
h1{font-size:34px;line-height:1.15;margin:.3em 0 .2em;font-weight:normal}
h2{font:600 14px/1.3 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;border-top:1px solid #1d1d1b;padding-top:14px;margin-top:40px}
ul{list-style:none;padding:0}li{padding:12px 0;border-bottom:1px solid #e4e1da}
a{color:#1d1d1b}.url{font:13px/1.4 ui-monospace,monospace;color:#6b6760;word-break:break-all}
.meta{font:14px/1.4 system-ui,sans-serif;color:#6b6760}
footer{margin-top:48px;font:13px/1.5 system-ui,sans-serif;color:#6b6760}
</style></head><body><main>
<p class="overline">evAIdence work record</p>
<h1>${esc(d.name)}</h1>
<p class="meta">Recorded from ${esc(start)} to ${esc(end)}. ${pages.length} pages are in this report.</p>
<h2>Sources and other pages</h2>
${sources.length ? `<ul>${sources.map(item).join('')}</ul>` : '<p class="meta">None.</p>'}
<h2>Time in AI tools</h2>
${ai.length ? `<ul>${ai.map(item).join('')}</ul>` : '<p class="meta">None.</p>'}
<h2>AI chat links</h2>
${links}
<h2>Note from the person who did the work</h2>
${note}
<footer>This report lists the pages that were open and in front of the person while this work was turned on. The person removed anything personal or unrelated before sharing. Time on a page shows where attention was. It does not show what was read or checked. Made with evAIdence by Ypifany.</footer>
</main></body></html>`;
}

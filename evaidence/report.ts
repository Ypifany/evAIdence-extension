import {
  Deliverable,
  getDeliverable,
  minutesText,
  PageSummary,
  summarize,
  updateDeliverable,
} from './store';
import { buildReportHtml } from './report-file';

const $ = (id: string) => document.getElementById(id)!;
const id = new URLSearchParams(location.search).get('id') || '';

function esc(s: string): string {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function row(p: PageSummary): string {
  return `<li>
    <label class="page">
      <input type="checkbox" value="${esc(p.url)}" />
      <span>
        <span class="page-title">${esc(p.title)}</span>
        <span class="page-url">${esc(p.url)}</span>
        <span class="small">${new Date(p.firstSeen).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}, ${minutesText(p.seconds)}</span>
      </span>
    </label>
  </li>`;
}

function render(d: Deliverable) {
  $('title').textContent = d.name;
  const started = `Started ${new Date(d.startedAt).toLocaleString()}.`;
  $('dates').textContent = d.stoppedAt
    ? `${started} Ended ${new Date(d.stoppedAt).toLocaleString()}.`
    : `${started} Still recording.`;

  const pages = summarize(d);
  const ai = pages.filter(p => p.ai);
  const sources = pages.filter(p => !p.ai);
  $('pages').innerHTML = `
    <h3>Sources and other pages (${sources.length})</h3>
    <ul class="pages">${sources.map(row).join('') || '<li class="small">None recorded.</li>'}</ul>
    <h3>AI tools (${ai.length})</h3>
    <ul class="pages">${ai.map(row).join('') || '<li class="small">None recorded.</li>'}</ul>`;

  ($('ai-links') as HTMLTextAreaElement).value = d.aiLinks.join('\n');
  ($('note') as HTMLTextAreaElement).value = d.note;
}

function download(name: string, text: string, type: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'work';
}

async function saveFields(): Promise<Deliverable | undefined> {
  const aiLinks = ($('ai-links') as HTMLTextAreaElement).value
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);
  const note = ($('note') as HTMLTextAreaElement).value;
  return updateDeliverable(id, d => {
    d.aiLinks = aiLinks;
    d.note = note;
  });
}

async function main() {
  const d = await getDeliverable(id);
  if (!d) {
    $('title').textContent = 'This work record was not found.';
    return;
  }
  render(d);

  $('remove').addEventListener('click', async () => {
    const checked = new Set(
      [...document.querySelectorAll<HTMLInputElement>('#pages input:checked')].map(i => i.value),
    );
    if (!checked.size) return;
    const updated = await updateDeliverable(id, x => {
      x.visits = x.visits.filter(v => !checked.has(v.url));
    });
    if (updated) render(updated);
  });

  for (const field of ['ai-links', 'note']) {
    $(field).addEventListener('change', async () => {
      await saveFields();
      $('saved').textContent = 'Saved.';
    });
  }

  $('download-report').addEventListener('click', async () => {
    const x = await saveFields();
    if (x) download(`${slug(x.name)}-evaidence-report.html`, buildReportHtml(x), 'text/html');
  });

  $('download-data').addEventListener('click', async () => {
    const x = await saveFields();
    if (x) download(`${slug(x.name)}-evaidence-data.json`, JSON.stringify(x, null, 2), 'application/json');
  });
}

main();

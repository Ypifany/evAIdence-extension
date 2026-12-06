import Browser from 'webextension-polyfill';
import {
  getActiveId,
  getDeliverables,
  startDeliverable,
  stopDeliverable,
  summarize,
} from './store';

const $ = (id: string) => document.getElementById(id)!;

function openReport(id: string) {
  Browser.tabs.create({ url: Browser.runtime.getURL(`evaidence/report.html?id=${id}`) });
  window.close();
}

async function render() {
  const activeId = await getActiveId();
  const list = await getDeliverables();
  const active = list.find(d => d.id === activeId);

  $('idle-view').hidden = Boolean(active);
  $('active-view').hidden = !active;

  if (active) {
    $('active-name').textContent = active.name;
    const pages = summarize(active).length;
    $('active-count').textContent =
      pages === 1 ? '1 page recorded so far.' : `${pages} pages recorded so far.`;
  }

  const past = list.filter(d => d.id !== activeId);
  const ul = $('past-list');
  ul.innerHTML = '';
  if (!past.length) {
    ul.innerHTML = '<li class="small">Nothing yet.</li>';
  }
  for (const d of past.slice(0, 8)) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '#';
    a.textContent = d.name;
    a.addEventListener('click', e => {
      e.preventDefault();
      openReport(d.id);
    });
    const when = document.createElement('span');
    when.className = 'small';
    when.textContent = ` ${new Date(d.startedAt).toLocaleDateString()}`;
    li.append(a, when);
    ul.append(li);
  }
}

$('start').addEventListener('click', async () => {
  const input = $('name') as HTMLInputElement;
  await startDeliverable(input.value);
  input.value = '';
  render();
});

$('stop').addEventListener('click', async () => {
  const id = await getActiveId();
  await stopDeliverable();
  if (id) openReport(id);
});

render();

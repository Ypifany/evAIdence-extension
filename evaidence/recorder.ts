// evAIdence layer: records the full address and title of the page in front of the person,
// but only while a deliverable is turned on, and only while they are at the computer.
import Browser from 'webextension-polyfill';
import { getActiveId, updateDeliverable } from './store';

const TICK_MS = 2000;
// If the same page is still open after a short gap, keep adding to the same visit.
const JOIN_GAP_MS = 6000;
// After this many seconds without keyboard or mouse use, stop counting time.
const IDLE_SECONDS = 60;

function recordable(url: string | undefined): url is string {
  if (!url) return false;
  return url.startsWith('http:') || url.startsWith('https:') || url.startsWith('file:');
}

async function tick() {
  const id = await getActiveId();
  if (!id) return;

  const state = await Browser.idle.queryState(IDLE_SECONDS);
  if (state !== 'active') return;

  const win = await Browser.windows.getLastFocused({ populate: true });
  if (!win.focused) return;
  const tab = win.tabs?.find(t => t.active);
  if (!tab || !recordable(tab.url)) return;

  const now = Date.now();
  await updateDeliverable(id, d => {
    const last = d.visits[d.visits.length - 1];
    if (last && last.url === tab.url && now - last.end <= JOIN_GAP_MS) {
      last.end = now;
      if (tab.title) last.title = tab.title;
    } else {
      d.visits.push({ url: tab.url!, title: tab.title || '', start: now, end: now });
    }
  });
}

setInterval(() => {
  tick().catch(err => console.error('evAIdence recorder:', err));
}, TICK_MS);

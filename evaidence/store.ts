// evAIdence layer: shared data and storage.
// Everything is saved only in this browser (chrome.storage.local). Nothing is sent anywhere.
import Browser from 'webextension-polyfill';

export const KEYS = {
  active: 'evaidence:active',
  deliverables: 'evaidence:deliverables',
} as const;

export interface Visit {
  url: string;
  title: string;
  start: number; // ms since 1970
  end: number;
}

export interface Deliverable {
  id: string;
  name: string;
  startedAt: number;
  stoppedAt?: number;
  visits: Visit[];
  aiLinks: string[];
  note: string;
}

export async function getDeliverables(): Promise<Deliverable[]> {
  const data = await Browser.storage.local.get(KEYS.deliverables);
  return (data[KEYS.deliverables] as Deliverable[]) || [];
}

export async function saveDeliverables(list: Deliverable[]): Promise<void> {
  await Browser.storage.local.set({ [KEYS.deliverables]: list });
}

export async function getActiveId(): Promise<string | null> {
  const data = await Browser.storage.local.get(KEYS.active);
  return (data[KEYS.active] as string) || null;
}

export async function getDeliverable(id: string): Promise<Deliverable | undefined> {
  return (await getDeliverables()).find(d => d.id === id);
}

export async function updateDeliverable(
  id: string,
  change: (d: Deliverable) => void,
): Promise<Deliverable | undefined> {
  const list = await getDeliverables();
  const d = list.find(x => x.id === id);
  if (!d) return undefined;
  change(d);
  await saveDeliverables(list);
  return d;
}

export async function startDeliverable(name: string): Promise<Deliverable> {
  const list = await getDeliverables();
  const d: Deliverable = {
    id: `d-${Date.now()}`,
    name: name.trim() || 'Untitled deliverable',
    startedAt: Date.now(),
    visits: [],
    aiLinks: [],
    note: '',
  };
  list.unshift(d);
  await saveDeliverables(list);
  await Browser.storage.local.set({ [KEYS.active]: d.id });
  return d;
}

export async function stopDeliverable(): Promise<void> {
  const id = await getActiveId();
  if (id) await updateDeliverable(id, d => (d.stoppedAt = Date.now()));
  await Browser.storage.local.remove(KEYS.active);
}

// Pages from AI tools are shown in their own group on the report.
const AI_HOSTS = [
  'chatgpt.com',
  'chat.openai.com',
  'claude.ai',
  'gemini.google.com',
  'copilot.microsoft.com',
  'perplexity.ai',
  'www.perplexity.ai',
  'chat.deepseek.com',
  'grok.com',
];

export function isAiPage(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return AI_HOSTS.some(h => host === h || host.endsWith('.' + h));
  } catch {
    return false;
  }
}

export interface PageSummary {
  url: string;
  title: string;
  firstSeen: number;
  seconds: number;
  ai: boolean;
}

// One row per page, in the order she first opened it.
export function summarize(d: Deliverable): PageSummary[] {
  const byUrl = new Map<string, PageSummary>();
  for (const v of d.visits) {
    const s = byUrl.get(v.url);
    const secs = Math.max(0, Math.round((v.end - v.start) / 1000));
    if (s) {
      s.seconds += secs;
      if (v.title) s.title = v.title;
    } else {
      byUrl.set(v.url, {
        url: v.url,
        title: v.title || v.url,
        firstSeen: v.start,
        seconds: secs,
        ai: isAiPage(v.url),
      });
    }
  }
  return [...byUrl.values()].sort((a, b) => a.firstSeen - b.firstSeen);
}

export function minutesText(seconds: number): string {
  if (seconds < 60) return 'under 1 minute';
  const m = Math.round(seconds / 60);
  return m === 1 ? 'about 1 minute' : `about ${m} minutes`;
}

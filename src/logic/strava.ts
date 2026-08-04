import { type DayOfWeek, type StravaActivityBlock } from '../types';
import { minutesToTime } from './time';

const CLIENT_ID = import.meta.env.VITE_STRAVA_CLIENT_ID as string | undefined;
const PROXY_URL = (import.meta.env.VITE_STRAVA_PROXY_URL as string | undefined) ?? 'http://localhost:5174';

export function isStravaConfigured(): boolean {
  return !!CLIENT_ID;
}

/** The Strava authorize page to redirect the browser to. Redirects back to this app's own origin. */
export function getStravaAuthorizeUrl(): string {
  const redirectUri = window.location.origin + '/';
  const params = new URLSearchParams({
    client_id: CLIENT_ID ?? '',
    redirect_uri: redirectUri,
    response_type: 'code',
    approval_prompt: 'auto',
    scope: 'activity:read_all',
  });
  return `https://www.strava.com/oauth/authorize?${params.toString()}`;
}

export interface StravaStatus {
  connected: boolean;
  athlete?: { firstname: string; lastname: string };
}

async function proxyFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${PROXY_URL}${path}`, init);
  } catch {
    throw new Error(`Couldn't reach the Strava proxy at ${PROXY_URL}. Is "npm run server" running?`);
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.error ?? `Strava proxy request failed (${response.status}).`);
  }
  return body as T;
}

export function fetchStravaStatus(): Promise<StravaStatus> {
  return proxyFetch<StravaStatus>('/api/strava/status');
}

export function exchangeStravaCode(code: string): Promise<StravaStatus> {
  return proxyFetch<StravaStatus>('/api/strava/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
}

export async function disconnectStrava(): Promise<void> {
  await proxyFetch('/api/strava/disconnect', { method: 'POST' });
}

interface RawStravaActivity {
  id: number;
  name: string;
  type: string;
  startDateLocal: string;
  elapsedSeconds: number;
}

export function fetchStravaActivities(days = 7): Promise<RawStravaActivity[]> {
  return proxyFetch<RawStravaActivity[]>(`/api/strava/activities?days=${days}`);
}

const JS_DAY_TO_DAY_OF_WEEK: DayOfWeek[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/**
 * Strava's start_date_local is a wall-clock local timestamp (its trailing
 * "Z" is a known quirk, not a real UTC marker) - parsed by hand here so the
 * result doesn't depend on the browser's own timezone.
 */
function parseStravaLocalStart(startDateLocal: string) {
  const [datePart, timePart] = startDateLocal.replace(/Z$/, '').split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute] = timePart.split(':').map(Number);
  const jsDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return { dayOfWeek: JS_DAY_TO_DAY_OF_WEEK[jsDay], startMinutes: hour * 60 + minute };
}

/** Buckets recent activities by the day of the week they fell on, for the recurring weekly template. */
export function groupActivitiesByDayOfWeek(activities: RawStravaActivity[]): Map<DayOfWeek, StravaActivityBlock[]> {
  const map = new Map<DayOfWeek, StravaActivityBlock[]>();
  for (const activity of activities) {
    const { dayOfWeek, startMinutes } = parseStravaLocalStart(activity.startDateLocal);
    const endMinutes = Math.min(startMinutes + Math.round(activity.elapsedSeconds / 60), 23 * 60 + 59);
    const block: StravaActivityBlock = {
      id: `strava-${activity.id}`,
      name: activity.name,
      start: minutesToTime(startMinutes),
      end: minutesToTime(Math.max(endMinutes, startMinutes + 1)),
    };
    map.set(dayOfWeek, [...(map.get(dayOfWeek) ?? []), block]);
  }
  return map;
}

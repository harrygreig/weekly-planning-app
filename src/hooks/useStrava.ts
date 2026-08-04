import { useCallback, useEffect, useState } from 'react';
import type { DayOfWeek, StravaActivityBlock } from '../types';
import {
  disconnectStrava,
  exchangeStravaCode,
  fetchStravaActivities,
  fetchStravaStatus,
  getStravaAuthorizeUrl,
  groupActivitiesByDayOfWeek,
  isStravaConfigured,
} from '../logic/strava';

export type StravaConnectionStatus = 'disconnected' | 'connecting' | 'connected';

export interface StravaAthlete {
  firstname: string;
  lastname: string;
}

/**
 * Owns the Strava connection lifecycle: picks up the `code` param on the
 * OAuth redirect back from Strava, restores connection status on load
 * (so a page refresh doesn't look disconnected), and exposes a fetch for
 * pulling recent activities on demand (called from "Regenerate week").
 */
export function useStrava() {
  const [status, setStatus] = useState<StravaConnectionStatus>('disconnected');
  const [athlete, setAthlete] = useState<StravaAthlete | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');

    if (code) {
      setStatus('connecting');
      window.history.replaceState({}, '', window.location.pathname);
      exchangeStravaCode(code)
        .then((result) => {
          setStatus(result.connected ? 'connected' : 'disconnected');
          setAthlete(result.athlete ?? null);
        })
        .catch((err: Error) => {
          setError(err.message);
          setStatus('disconnected');
        });
      return;
    }

    fetchStravaStatus()
      .then((result) => {
        setStatus(result.connected ? 'connected' : 'disconnected');
        setAthlete(result.athlete ?? null);
      })
      .catch(() => {
        // Proxy not running / nothing connected yet - stay disconnected quietly, no error on load.
      });
  }, []);

  const connect = useCallback(() => {
    setError(null);
    window.location.href = getStravaAuthorizeUrl();
  }, []);

  const disconnect = useCallback(async () => {
    try {
      await disconnectStrava();
    } catch (err) {
      setError((err as Error).message);
    }
    setStatus('disconnected');
    setAthlete(null);
  }, []);

  const fetchActivitiesByDay = useCallback(async (): Promise<Map<DayOfWeek, StravaActivityBlock[]>> => {
    if (status !== 'connected') return new Map();
    try {
      const activities = await fetchStravaActivities(7);
      setError(null);
      return groupActivitiesByDayOfWeek(activities);
    } catch (err) {
      setError((err as Error).message);
      throw err;
    }
  }, [status]);

  return {
    configured: isStravaConfigured(),
    status,
    athlete,
    error,
    connect,
    disconnect,
    fetchActivitiesByDay,
  };
}

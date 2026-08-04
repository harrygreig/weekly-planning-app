import type { StravaAthlete, StravaConnectionStatus } from '../hooks/useStrava';

interface StravaConnectProps {
  configured: boolean;
  status: StravaConnectionStatus;
  athlete: StravaAthlete | null;
  error: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function StravaConnect({ configured, status, athlete, error, onConnect, onDisconnect }: StravaConnectProps) {
  if (!configured) {
    return (
      <span className="strava-not-configured" title="Set VITE_STRAVA_CLIENT_ID in .env to enable Strava">
        Strava not configured
      </span>
    );
  }

  return (
    <div className="strava-connect">
      {status === 'connected' ? (
        <>
          <span className="strava-connected-badge">
            Strava: {athlete ? `${athlete.firstname} ${athlete.lastname}` : 'connected'}
          </span>
          <button type="button" onClick={onDisconnect}>
            Disconnect
          </button>
        </>
      ) : (
        <button
          type="button"
          className="strava-connect-button"
          onClick={onConnect}
          disabled={status === 'connecting'}
        >
          {status === 'connecting' ? 'Connecting…' : 'Connect Strava'}
        </button>
      )}
      {error && (
        <span className="strava-error" title={error}>
          Strava error
        </span>
      )}
    </div>
  );
}

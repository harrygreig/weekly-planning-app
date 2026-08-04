import express from 'express';
import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const PORT = process.env.PORT ?? 5174;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173';
const CLIENT_ID = process.env.STRAVA_CLIENT_ID;
const CLIENT_SECRET = process.env.STRAVA_CLIENT_SECRET;
// Overridable so this server can be pointed at a mock Strava during testing.
const AUTH_BASE = process.env.STRAVA_AUTH_BASE ?? 'https://www.strava.com/oauth';
const API_BASE = process.env.STRAVA_API_BASE ?? 'https://www.strava.com/api/v3';
const TOKENS_FILE = process.env.STRAVA_TOKENS_FILE ?? join(__dirname, '.strava-tokens.json');

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error(
    'Missing STRAVA_CLIENT_ID / STRAVA_CLIENT_SECRET. Copy server/.env.example to server/.env and fill them in.',
  );
  process.exit(1);
}

/** @type {{accessToken: string, refreshToken: string, expiresAt: number, athlete: {id: number, firstname: string, lastname: string}} | null} */
let tokens = null;
if (existsSync(TOKENS_FILE)) {
  try {
    tokens = JSON.parse(readFileSync(TOKENS_FILE, 'utf-8'));
  } catch {
    tokens = null;
  }
}

function saveTokens() {
  if (tokens) {
    writeFileSync(TOKENS_FILE, JSON.stringify(tokens, null, 2));
  } else if (existsSync(TOKENS_FILE)) {
    unlinkSync(TOKENS_FILE);
  }
}

/** Refreshes the access token if it's expired or about to be, using the refresh token. */
async function ensureFreshToken() {
  if (!tokens) {
    const err = new Error('Not connected to Strava.');
    err.status = 401;
    throw err;
  }

  const fiveMinutes = 5 * 60;
  if (tokens.expiresAt - Date.now() / 1000 > fiveMinutes) {
    return tokens;
  }

  const response = await fetch(`${AUTH_BASE}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: 'refresh_token',
      refresh_token: tokens.refreshToken,
    }),
  });

  if (!response.ok) {
    tokens = null;
    saveTokens();
    const err = new Error('Strava refresh token was rejected - reconnect required.');
    err.status = 401;
    throw err;
  }

  const body = await response.json();
  tokens = {
    ...tokens,
    accessToken: body.access_token,
    refreshToken: body.refresh_token,
    expiresAt: body.expires_at,
  };
  saveTokens();
  return tokens;
}

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', FRONTEND_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.get('/api/strava/status', (_req, res) => {
  res.json(tokens ? { connected: true, athlete: tokens.athlete } : { connected: false });
});

app.post('/api/strava/exchange', async (req, res) => {
  const { code } = req.body ?? {};
  if (!code) {
    res.status(400).json({ error: 'Missing authorization code.' });
    return;
  }

  try {
    const response = await fetch(`${AUTH_BASE}/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        code,
        grant_type: 'authorization_code',
      }),
    });

    if (!response.ok) {
      res.status(502).json({ error: `Strava rejected the authorization code (${response.status}).` });
      return;
    }

    const body = await response.json();
    tokens = {
      accessToken: body.access_token,
      refreshToken: body.refresh_token,
      expiresAt: body.expires_at,
      athlete: { id: body.athlete?.id, firstname: body.athlete?.firstname, lastname: body.athlete?.lastname },
    };
    saveTokens();
    res.json({ connected: true, athlete: tokens.athlete });
  } catch (error) {
    res.status(502).json({ error: `Could not reach Strava: ${error.message}` });
  }
});

app.post('/api/strava/disconnect', (_req, res) => {
  tokens = null;
  saveTokens();
  res.json({ connected: false });
});

app.get('/api/strava/activities', async (req, res) => {
  try {
    const fresh = await ensureFreshToken();
    const days = Number(req.query.days ?? 7);
    const after = Math.floor(Date.now() / 1000) - days * 24 * 60 * 60;

    const response = await fetch(`${API_BASE}/athlete/activities?after=${after}&per_page=50`, {
      headers: { Authorization: `Bearer ${fresh.accessToken}` },
    });

    if (!response.ok) {
      res.status(502).json({ error: `Strava activities request failed (${response.status}).` });
      return;
    }

    const activities = await response.json();
    res.json(
      activities.map((a) => ({
        id: a.id,
        name: a.name,
        type: a.sport_type ?? a.type,
        startDateLocal: a.start_date_local,
        elapsedSeconds: a.elapsed_time,
      })),
    );
  } catch (error) {
    res.status(error.status ?? 502).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Strava proxy listening on http://localhost:${PORT}`);
});

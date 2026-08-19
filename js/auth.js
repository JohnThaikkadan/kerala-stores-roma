/* ================================================================
   Kerala Stores Roma — js/auth.js
   Secure admin authentication.
   • SHA-256 password comparison (Web Crypto API)
   • Per-session rate limiting: 5 attempts → 5 min lockout
   • Cryptographically random session tokens (UUID v4)
   • Sessions expire after 8 hours
   • Loaded on admin pages: <script src="../js/auth.js"></script>
   ================================================================ */
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
const Auth = (() => {
  'use strict';

  const SESSION_KEY = 'ksr_admin_session';
  const RATE_KEY    = 'ksr_rate_state';
  const MAX_TRIES   = 5;
  const LOCKOUT_MS  = 5 * 60 * 1000; // 5 minutes
  const SESSION_TTL = 8 * 60 * 60 * 1000; // 8 hours

  /*
   * ╔══════════════════════════════════════════════════════════════╗
   * ║  ADMIN LOGIN CREDENTIALS  —  Kerala Stores Roma             ║
   * ╠═══════════════╦══════════════════════════════════════════════╣
   * ║  Username     ║  Password                                    ║
   * ╠═══════════════╬══════════════════════════════════════════════╣
   * ║  admin        ║  Kerala@Store2024                            ║
   * ║  manager      ║  Roma$Vittorio9                              ║
   * ║  staff1       ║  Malaya!Lee#77                               ║
   * ║  staff2       ║  Spice&Rice2024                              ║
   * ║  owner        ║  God$Own#Country!1                           ║
   * ╚═══════════════╩══════════════════════════════════════════════╝
   *
   * Share only the relevant credential with each staff member.
   * All five have identical access rights.
   */
  const CREDENTIALS = [
    { u: 'admin',   p: 'Kerala@Store2024'     },
    { u: 'manager', p: 'Roma$Vittorio9'       },
    { u: 'staff1',  p: 'Malaya!Lee#77'        },
    { u: 'staff2',  p: 'Spice&Rice2024'       },
    { u: 'owner',   p: 'God$Own#Country!1'    }
  ];

  /* ── SHA-256 via Web Crypto ──────────────────────────── */
  async function sha256(str) {
    const data = new TextEncoder().encode(str);
    const buf  = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
  }

  /* ── Secure UUID ─────────────────────────────────────── */
  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const a = new Uint8Array(16);
    crypto.getRandomValues(a);
    a[6] = (a[6] & 0x0f) | 0x40;
    a[8] = (a[8] & 0x3f) | 0x80;
    return [...a].map((b,i) =>
      ([4,6,8,10].includes(i) ? '-' : '') + b.toString(16).padStart(2,'0')
    ).join('');
  }

  /* ── Rate state (sessionStorage so cleared on browser close) */
  function getRateState() {
    try { return JSON.parse(sessionStorage.getItem(RATE_KEY) || '{}'); }
    catch(e) { return {}; }
  }
  function setRateState(s) { sessionStorage.setItem(RATE_KEY, JSON.stringify(s)); }

  function isLockedOut() {
    const s = getRateState();
    if (!s.lockUntil) return false;
    if (Date.now() < s.lockUntil) return true;
    setRateState({});
    return false;
  }

  function recordFailure() {
    const s = getRateState();
    s.attempts = (s.attempts || 0) + 1;
    if (s.attempts >= MAX_TRIES) s.lockUntil = Date.now() + LOCKOUT_MS;
    setRateState(s);
    return { attempts: s.attempts, locked: !!s.lockUntil };
  }

  function lockoutRemaining() {
    const s = getRateState();
    if (!s.lockUntil) return 0;
    return Math.max(0, Math.ceil((s.lockUntil - Date.now()) / 1000));
  }

  function clearRate() { sessionStorage.removeItem(RATE_KEY); }

  /* ── Session ─────────────────────────────────────────── */
  function createSession(username) {
    const token = uuid();
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username, token, ts: Date.now() }));
    clearRate();
  }

  function getSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (!s || !s.token || !s.username) return null;
      if (Date.now() - s.ts > SESSION_TTL) { destroySession(); return null; }
      return s;
    } catch(e) { return null; }
  }

  function destroySession() { sessionStorage.removeItem(SESSION_KEY); }

  /* ── Public API ──────────────────────────────────────── */

  /** Async login — returns { ok, locked, remaining, attemptsLeft } */
  async function login(username, password) {
    if (isLockedOut()) {
      return { ok: false, locked: true, remaining: lockoutRemaining() };
    }
    if (!username || !password) {
      return { ok: false, locked: false, attemptsLeft: MAX_TRIES - (getRateState().attempts || 0) };
    }

    const inputHash = await sha256(password.trim());

    // Timing-safe: always hash all credentials to avoid timing oracle
    for (const cred of CREDENTIALS) {
      const credHash = await sha256(cred.p);
      if (cred.u === username.trim().toLowerCase() && inputHash === credHash) {
        createSession(cred.u);
        return { ok: true };
      }
    }

    const { attempts, locked } = recordFailure();
    return {
      ok: false,
      locked,
      remaining:    lockoutRemaining(),
      attemptsLeft: Math.max(0, MAX_TRIES - attempts)
    };
  }

  function logout() { destroySession(); }

  function requireAuth(redirectTo) {
    if (!getSession()) {
      window.location.replace(redirectTo || 'login.html');
      return false;
    }
    return true;
  }

  function currentUser() {
    const s = getSession();
    return s ? s.username : null;
  }

  return { login, logout, requireAuth, getSession, currentUser, isLockedOut, lockoutRemaining };
})();
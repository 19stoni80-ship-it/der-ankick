// Der Ankick – Duell-Modus und Bestenliste
// Beide Spieler sind gleichzeitig online. Der Server führt die Lobby (wer ist da), die Herausforderungen,
// die Spieluhr und die Befehle (Wechsel, Taktik). Beide Browser rechnen dasselbe Spiel mit demselben
// Zufallswert. Ergebnisse gehen in die Bestenliste (Duell-Punkte nach Elo).
'use strict';
const crypto = require('node:crypto');

module.exports = function (db, { send, readBody }) {
  db.exec(`
  CREATE TABLE IF NOT EXISTS duel_rating(
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    elo INTEGER NOT NULL DEFAULT 1200, w INTEGER NOT NULL DEFAULT 0, d INTEGER NOT NULL DEFAULT 0, l INTEGER NOT NULL DEFAULT 0,
    gf INTEGER NOT NULL DEFAULT 0, ga INTEGER NOT NULL DEFAULT 0, streak INTEGER NOT NULL DEFAULT 0, club TEXT, updated INTEGER);
  CREATE TABLE IF NOT EXISTS duel_games(
    id TEXT PRIMARY KEY, a INTEGER NOT NULL, b INTEGER NOT NULL, club_a TEXT, club_b TEXT,
    ga INTEGER NOT NULL, gb INTEGER NOT NULL, elo_a INTEGER, elo_b INTEGER, delta INTEGER, created INTEGER NOT NULL);
  `);
  const now = () => Date.now();
  const MS = 1100, HT = 10000, LEAD = 6000; // Millisekunden je Spielminute, Halbzeitpause, Anpfiff-Countdown
  const ONLINE = 25000, CH_TTL = 30000;

  const pres = new Map();   // uid -> { t, name, club, str, busy }
  const chal = new Map();   // id -> { id, from, to, t, team, status, match }
  const games = new Map();  // id -> { id, side:[uidA,uidB], teams:[..], seed, t0, ev:[], res:null, done }

  const userName = uid => { const r = db.prepare('SELECT display, username FROM users WHERE id=?').get(uid); return r ? (r.display || r.username) : '?'; };
  const rating = uid => db.prepare('SELECT * FROM duel_rating WHERE user_id=?').get(uid) || { user_id: uid, elo: 1200, w: 0, d: 0, l: 0, gf: 0, ga: 0, streak: 0 };
  const clockMin = g => { const e = now() - g.t0; if (e < 0) return 0; if (e < 45 * MS) return Math.floor(e / MS); if (e < 45 * MS + HT) return 45; return Math.min(90, 45 + Math.floor((e - 45 * MS - HT) / MS)); };
  const cleanup = () => {
    const t = now();
    for (const [k, c] of chal) if (t - c.t > (c.status === 'open' ? CH_TTL : 120000)) chal.delete(k);
    for (const [k, g] of games) if (t - g.t0 > 15 * 60e3) games.delete(k);
    for (const [k, p] of pres) if (t - p.t > 10 * 60e3) pres.delete(k);
  };
  const activeGame = uid => { for (const g of games.values()) if (!g.done && g.side.includes(uid) && now() - g.t0 < 6 * 60e3) return g; return null; };
  const validTeam = t => t && typeof t === 'object' && t.club && typeof t.club === 'object' && Array.isArray(t.players) && t.players.length >= 11 && t.players.length <= 60 && JSON.stringify(t).length < 400000;

  function book(g) {
    const [a, b] = g.side, [x, y] = g.res;
    const ra = rating(a), rb = rating(b);
    const ea = 1 / (1 + Math.pow(10, (rb.elo - ra.elo) / 400));
    const sa = x > y ? 1 : x === y ? .5 : 0;
    const k = 32 + Math.min(16, Math.abs(x - y) * 4);
    const delta = Math.round(k * (sa - ea));
    const up = db.prepare(`INSERT INTO duel_rating(user_id,elo,w,d,l,gf,ga,streak,club,updated) VALUES(?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(user_id) DO UPDATE SET elo=excluded.elo,w=excluded.w,d=excluded.d,l=excluded.l,gf=excluded.gf,ga=excluded.ga,streak=excluded.streak,club=excluded.club,updated=excluded.updated`);
    const row = (r, d, s, f, ag, club) => [r.user_id, r.elo + d, r.w + (s === 1), r.d + (s === .5), r.l + (s === 0), r.gf + f, r.ga + ag,
      s === 1 ? Math.max(0, r.streak) + 1 : s === 0 ? Math.min(0, r.streak) - 1 : 0, club, now()];
    up.run(...row(ra, delta, sa, x, y, g.teams[0].club.name));
    up.run(...row(rb, -delta, 1 - sa, y, x, g.teams[1].club.name));
    db.prepare('INSERT OR IGNORE INTO duel_games(id,a,b,club_a,club_b,ga,gb,elo_a,elo_b,delta,created) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
      .run(g.id, a, b, String(g.teams[0].club.name || ''), String(g.teams[1].club.name || ''), x, y, ra.elo, rb.elo, delta, now());
    g.delta = delta;
  }

  async function handle(req, res, url, u) {
    const p = url.pathname, m = req.method;
    if (!p.startsWith('/api/duell/')) return false;
    cleanup();
    // Jugendschutz: Mehrspieler und Bestenliste für dieses Konto ausgeschaltet
    if (u.mp_off) return send(res, 403, { error: 'Duelle und Bestenliste sind für dein Konto ausgeschaltet.', mpOff: true }), true;
    // Anwesenheit melden, Lobby und eigene Herausforderungen abholen
    if (p === '/api/duell/ping' && m === 'POST') {
      const b = await readBody(req);
      pres.set(u.id, { t: now(), name: u.display || u.username, club: String(b.club || '').slice(0, 60), str: Math.round(+b.str || 0), busy: !!b.busy });
      const t = now(), me = rating(u.id);
      const online = [...pres].filter(([id, x]) => id !== u.id && t - x.t < ONLINE).map(([id, x]) => {
        const r = rating(id); const g = activeGame(id);
        return { id, name: x.name, club: x.club, str: x.str, elo: r.elo, state: g ? 'duel' : x.busy ? 'busy' : 'free' };
      }).sort((a, b) => b.elo - a.elo);
      const inc = [...chal.values()].filter(c => c.to === u.id && c.status === 'open').map(c => ({ id: c.id, from: c.from, name: userName(c.from), club: c.team.club.name, str: c.str, elo: rating(c.from).elo, left: Math.max(0, Math.round((CH_TTL - (t - c.t)) / 1000)) }));
      const out = [...chal.values()].filter(c => c.from === u.id && t - c.t < 60000).map(c => ({ id: c.id, to: c.to, name: userName(c.to), status: c.status, match: c.match || null, left: Math.max(0, Math.round((CH_TTL - (t - c.t)) / 1000)) }));
      const g = activeGame(u.id);
      return send(res, 200, { me: { elo: me.elo, w: me.w, d: me.d, l: me.l }, online, inc, out, match: g ? g.id : null }), true;
    }
    if (p === '/api/duell/challenge' && m === 'POST') {
      const b = await readBody(req); const to = +b.to;
      if (!validTeam(b.team)) return send(res, 400, { error: 'Keine gültige Mannschaft.' }), true;
      const x = pres.get(to);
      if (!x || now() - x.t > ONLINE) return send(res, 409, { error: 'Dieser Spieler ist nicht mehr online.' }), true;
      if (activeGame(to) || activeGame(u.id)) return send(res, 409, { error: 'Einer von euch spielt gerade ein Duell.' }), true;
      for (const c of chal.values()) if (c.from === u.id && c.status === 'open') c.status = 'zurückgezogen';
      const id = crypto.randomBytes(8).toString('hex');
      chal.set(id, { id, from: u.id, to, t: now(), team: b.team, str: Math.round(+b.str || 0), status: 'open' });
      return send(res, 200, { id }), true;
    }
    if (p === '/api/duell/answer' && m === 'POST') {
      const b = await readBody(req); const c = chal.get(String(b.id || ''));
      if (!c || c.to !== u.id || c.status !== 'open') return send(res, 404, { error: 'Diese Herausforderung gilt nicht mehr.' }), true;
      if (!b.accept) { c.status = 'abgelehnt'; return send(res, 200, { ok: true }), true; }
      if (!validTeam(b.team)) return send(res, 400, { error: 'Keine gültige Mannschaft.' }), true;
      if (activeGame(c.from) || activeGame(u.id)) { c.status = 'belegt'; return send(res, 409, { error: 'Einer von euch spielt gerade ein Duell.' }), true; }
      const gid = crypto.randomBytes(8).toString('hex');
      const g = { id: gid, side: [c.from, u.id], names: [userName(c.from), userName(u.id)], teams: [c.team, b.team], seed: crypto.randomBytes(4).readUInt32LE(0), t0: now() + LEAD, ev: [], res: null, done: false };
      games.set(gid, g); c.status = 'angenommen'; c.match = gid;
      return send(res, 200, { match: gid }), true;
    }
    if (p === '/api/duell/top' && m === 'GET') {
      const top = db.prepare(`SELECT r.user_id id, COALESCE(u.display,u.username) name, r.elo, r.w, r.d, r.l, r.gf, r.ga, r.streak, r.club
        FROM duel_rating r JOIN users u ON u.id=r.user_id WHERE r.w+r.d+r.l>0 AND COALESCE(u.mp_off,0)=0 ORDER BY r.elo DESC, r.w DESC LIMIT 50`).all();
      const last = db.prepare(`SELECT g.*, COALESCE(ua.display,ua.username) na, COALESCE(ub.display,ub.username) nb FROM duel_games g
        LEFT JOIN users ua ON ua.id=g.a LEFT JOIN users ub ON ub.id=g.b WHERE g.a=? OR g.b=? ORDER BY g.created DESC LIMIT 10`).all(u.id, u.id);
      return send(res, 200, { top, me: u.id, last }), true;
    }
    const mm = p.match(/^\/api\/duell\/m\/([0-9a-f]{16})(\/(cmd|result))?$/);
    if (mm) {
      const g = games.get(mm[1]);
      if (!g || !g.side.includes(u.id)) return send(res, 404, { error: 'Dieses Duell gibt es nicht (mehr).' }), true;
      const side = g.side.indexOf(u.id);
      if (!mm[2] && m === 'GET') {
        const since = +(url.searchParams.get('since') || 0);
        const out = { safe: clockMin(g), ev: g.ev.slice(since), n: g.ev.length, res: g.res, delta: g.delta ?? null, now: now() };
        if (url.searchParams.get('full')) Object.assign(out, { teams: g.teams, names: g.names, seed: g.seed, t0: g.t0, side, ms: MS, ht: HT });
        return send(res, 200, out), true;
      }
      if (mm[3] === 'cmd' && m === 'POST') {
        const b = await readBody(req);
        if (g.done || clockMin(g) >= 89) return send(res, 409, { error: 'Das Spiel ist schon vorbei.' }), true;
        const k = b.k === 'sub' ? 'sub' : b.k === 'tac' ? 'tac' : null; if (!k) return send(res, 400, { error: 'Unbekannter Befehl.' }), true;
        const d = k === 'sub' ? { o: +b.o, n: +b.n } : { f: String(b.f || '').slice(0, 12), v: typeof b.v === 'number' || typeof b.v === 'string' ? b.v : null };
        const ev = { k, side, min: Math.max(1, clockMin(g) + 2), d };
        g.ev.push(ev);
        return send(res, 200, { min: ev.min, n: g.ev.length }), true;
      }
      if (mm[3] === 'result' && m === 'POST') {
        const b = await readBody(req);
        const r = [Math.max(0, Math.min(30, +b.g0 | 0)), Math.max(0, Math.min(30, +b.g1 | 0))];
        if (clockMin(g) < 90) return send(res, 409, { error: 'Das Spiel läuft noch.' }), true;
        if (!g.res) { g.res = r; g.done = true; book(g); }
        else if (g.res[0] !== r[0] || g.res[1] !== r[1]) console.warn('Duell', g.id, 'abweichendes Ergebnis', g.res, r);
        return send(res, 200, { res: g.res, delta: side === 0 ? g.delta : -g.delta }), true;
      }
    }
    return send(res, 404, { error: 'Unbekannt' }), true;
  }
  return { handle };
};

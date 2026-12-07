// Der Ankick – gemeinsame Karriere (Hot-Seat über den Server)
// Ein Spielstand, mehrere Manager. Reihum ist immer genau einer am Zug und darf den Spielstand schreiben.
// Wer als Letzter seinen Zug beendet, berechnet im Browser den Spieltag. Der Server speichert nur, prüft
// die Reihenfolge und die Versionsnummer (damit nie zwei gleichzeitig schreiben).
'use strict';

module.exports = function (db, { send, readBody }) {
  db.exec(`
  CREATE TABLE IF NOT EXISTS mp_games(
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, owner INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'setup', data TEXT NOT NULL, meta TEXT NOT NULL DEFAULT '{}', ver INTEGER NOT NULL DEFAULT 1,
    turn INTEGER, turn_since INTEGER, created INTEGER NOT NULL, updated INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS mp_members(
    game_id INTEGER NOT NULL REFERENCES mp_games(id) ON DELETE CASCADE, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ord INTEGER NOT NULL, club INTEGER, club_name TEXT, joined INTEGER NOT NULL, PRIMARY KEY(game_id, user_id));
  `);
  const now = () => Date.now();
  const LIMIT = 48 * 3600e3; // Zeitlimit je Zug
  const MAXG = 4;            // höchstens 4 Manager
  const j = s => { try { return JSON.parse(s); } catch { return {}; } };
  const members = gid => db.prepare(`SELECT m.user_id uid, m.ord, m.club, m.club_name clubName, COALESCE(u.display,u.username) name, u.username
    FROM mp_members m JOIN users u ON u.id=m.user_id WHERE m.game_id=? ORDER BY m.ord`).all(gid);
  const game = id => db.prepare('SELECT id,name,owner,status,meta,ver,turn,turn_since,created,updated FROM mp_games WHERE id=?').get(id);
  const isMember = (gid, uid) => !!db.prepare('SELECT 1 FROM mp_members WHERE game_id=? AND user_id=?').get(gid, uid);
  const view = (g, uid) => {
    const ms = members(g.id); const t = ms.find(m => m.uid === g.turn);
    return { id: g.id, name: g.name, owner: g.owner, status: g.status, meta: j(g.meta), ver: g.ver, members: ms,
      turn: t ? { uid: t.uid, name: t.name, since: g.turn_since, overdue: now() - g.turn_since > LIMIT } : null,
      mine: g.turn === uid, me: uid, updated: g.updated };
  };
  const nextTurn = (gid, cur) => { const ms = members(gid).filter(m => m.club != null).sort((a, b) => a.ord - b.ord); if (!ms.length) return null; const i = ms.findIndex(m => m.uid === cur); return ms[(i + 1) % ms.length].uid; };
  const okData = d => typeof d === 'string' && d.length > 100 && d.length < 12 * 1024 * 1024;

  async function handle(req, res, url, u) {
    const p = url.pathname, m = req.method;
    if (p !== '/api/mp' && !p.startsWith('/api/mp/')) return false;
    if (u.mp_off) return send(res, 403, { error: 'Mehrspieler ist für dein Konto ausgeschaltet.', mpOff: true }), true;
    // Liste: meine Karrieren und Einladungen
    if (p === '/api/mp' && m === 'GET') {
      const gs = db.prepare('SELECT g.id FROM mp_games g JOIN mp_members m ON m.game_id=g.id WHERE m.user_id=? ORDER BY g.updated DESC').all(u.id);
      return send(res, 200, { games: gs.map(x => view(game(x.id), u.id)) }), true;
    }
    // neue Karriere anlegen (Spielstand mit Verein des Gründers)
    if (p === '/api/mp' && m === 'POST') {
      const b = await readBody(req);
      const name = String(b.name || '').trim().slice(0, 40) || 'Gemeinsame Karriere';
      if (!okData(b.data)) return send(res, 400, { error: 'Kein Spielstand.' }), true;
      const n = db.prepare("SELECT COUNT(*) c FROM mp_games WHERE owner=? AND status<>'ended'").get(u.id).c;
      if (n >= 5) return send(res, 409, { error: 'Du hast schon 5 gemeinsame Karrieren.' }), true;
      const t = now();
      const r = db.prepare('INSERT INTO mp_games(name,owner,status,data,meta,ver,turn,turn_since,created,updated) VALUES(?,?,?,?,?,1,?,?,?,?)')
        .run(name, u.id, 'setup', b.data, JSON.stringify(b.meta || {}).slice(0, 4000), u.id, t, t, t);
      const gid = Number(r.lastInsertRowid);
      db.prepare('INSERT INTO mp_members(game_id,user_id,ord,club,club_name,joined) VALUES(?,?,0,?,?,?)').run(gid, u.id, +b.club, String(b.clubName || '').slice(0, 60), t);
      return send(res, 200, { id: gid, game: view(game(gid), u.id) }), true;
    }
    const mm = p.match(/^\/api\/mp\/(\d+)(?:\/(invite|join|start|turn|save|leave|delete|skip))?$/);
    if (!mm) return send(res, 404, { error: 'Unbekannt' }), true;
    const g = game(+mm[1]); if (!g || !isMember(g.id, u.id)) return send(res, 404, { error: 'Diese Karriere gibt es nicht.' }), true;
    const act = mm[2];
    if (!act && m === 'GET') {
      const full = db.prepare('SELECT data FROM mp_games WHERE id=?').get(g.id);
      return send(res, 200, { game: view(g, u.id), data: full.data }), true;
    }
    if (m !== 'POST') return send(res, 405, { error: 'Nicht erlaubt' }), true;
    const b = await readBody(req);
    if (act === 'invite') {
      if (g.owner !== u.id) return send(res, 403, { error: 'Nur wer die Karriere angelegt hat, kann einladen.' }), true;
      if (g.status !== 'setup') return send(res, 409, { error: 'Die Karriere läuft schon – Einladen geht nur vor dem Start.' }), true;
      const who = db.prepare('SELECT id, disabled, COALESCE(mp_off,0) mp_off FROM users WHERE username=?').get(String(b.username || '').trim().toLowerCase());
      if (!who || who.disabled) return send(res, 404, { error: 'Diesen Benutzer gibt es nicht.' }), true;
      if (who.mp_off) return send(res, 409, { error: 'Für diesen Benutzer ist Mehrspieler ausgeschaltet.' }), true;
      if (isMember(g.id, who.id)) return send(res, 409, { error: 'Ist schon dabei.' }), true;
      const n = members(g.id).length; if (n >= MAXG) return send(res, 409, { error: `Höchstens ${MAXG} Manager.` }), true;
      db.prepare('INSERT INTO mp_members(game_id,user_id,ord,club,joined) VALUES(?,?,?,NULL,?)').run(g.id, who.id, n, now());
      db.prepare('UPDATE mp_games SET updated=? WHERE id=?').run(now(), g.id);
      return send(res, 200, { game: view(game(g.id), u.id) }), true;
    }
    if (act === 'join') { // eingeladener Manager wählt seinen Verein und schreibt den Spielstand mit seinem Slice
      if (g.status !== 'setup') return send(res, 409, { error: 'Die Karriere läuft schon.' }), true;
      const me = members(g.id).find(x => x.uid === u.id); if (me.club != null) return send(res, 409, { error: 'Du hast schon einen Verein.' }), true;
      if (members(g.id).some(x => x.club === +b.club)) return send(res, 409, { error: 'Diesen Verein hat schon ein Mitspieler.' }), true;
      if (+b.ver !== g.ver) return send(res, 409, { error: 'Der Spielstand hat sich gerade geändert – bitte noch einmal versuchen.', conflict: true }), true;
      if (!okData(b.data)) return send(res, 400, { error: 'Kein Spielstand.' }), true;
      const ord = db.prepare('SELECT COUNT(*) c FROM mp_members WHERE game_id=? AND club IS NOT NULL').get(g.id).c;
      db.prepare('UPDATE mp_members SET club=?, club_name=?, ord=? WHERE game_id=? AND user_id=?').run(+b.club, String(b.clubName || '').slice(0, 60), ord, g.id, u.id);
      db.prepare('UPDATE mp_games SET data=?, ver=ver+1, updated=? WHERE id=?').run(b.data, now(), g.id);
      return send(res, 200, { game: view(game(g.id), u.id) }), true;
    }
    if (act === 'start') {
      if (g.owner !== u.id) return send(res, 403, { error: 'Nur wer die Karriere angelegt hat, kann sie starten.' }), true;
      if (g.status !== 'setup') return send(res, 409, { error: 'Läuft schon.' }), true;
      if (members(g.id).filter(x => x.club != null).length < 2) return send(res, 409, { error: 'Es braucht mindestens zwei Manager mit Verein.' }), true;
      db.prepare('DELETE FROM mp_members WHERE game_id=? AND club IS NULL').run(g.id);
      db.prepare("UPDATE mp_games SET status='run', turn=?, turn_since=?, updated=? WHERE id=?").run(g.owner, now(), now(), g.id);
      return send(res, 200, { game: view(game(g.id), u.id) }), true;
    }
    if (act === 'save' || act === 'turn' || act === 'skip') { // Zwischenstand speichern bzw. Zug abgeben
      const skip = act === 'skip';
      if (g.status !== 'run') return send(res, 409, { error: 'Die Karriere läuft nicht.' }), true;
      if (!skip && g.turn !== u.id) return send(res, 409, { error: 'Du bist gerade nicht am Zug.' }), true;
      if (skip && !(now() - g.turn_since > LIMIT && g.turn !== u.id)) return send(res, 409, { error: 'Der Zug ist noch nicht überfällig.' }), true;
      if (+b.ver !== g.ver) return send(res, 409, { error: 'Der Spielstand wurde inzwischen verändert. Lade die Karriere neu.', conflict: true }), true;
      if (!okData(b.data)) return send(res, 400, { error: 'Kein Spielstand.' }), true;
      const meta = JSON.stringify(b.meta && typeof b.meta === 'object' ? b.meta : j(g.meta)).slice(0, 4000);
      if (act === 'save') db.prepare('UPDATE mp_games SET data=?, meta=?, ver=ver+1, updated=? WHERE id=?').run(b.data, meta, now(), g.id);
      else { const nx = nextTurn(g.id, g.turn); db.prepare('UPDATE mp_games SET data=?, meta=?, ver=ver+1, turn=?, turn_since=?, updated=? WHERE id=?').run(b.data, meta, nx, now(), now(), g.id); }
      return send(res, 200, { game: view(game(g.id), u.id) }), true;
    }
    if (act === 'leave') {
      if (g.owner === u.id) return send(res, 409, { error: 'Als Gründer kannst du die Karriere nur löschen.' }), true;
      if (g.status !== 'setup') return send(res, 409, { error: 'Aussteigen geht nur vor dem Start.' }), true;
      const me = members(g.id).find(x => x.uid === u.id); if (me.club != null) return send(res, 409, { error: 'Du hast schon einen Verein gewählt – bitte den Gründer, die Karriere neu anzulegen.' }), true;
      db.prepare('DELETE FROM mp_members WHERE game_id=? AND user_id=?').run(g.id, u.id);
      return send(res, 200, { ok: true }), true;
    }
    if (act === 'delete') {
      if (g.owner !== u.id) return send(res, 403, { error: 'Nur der Gründer kann die Karriere löschen.' }), true;
      db.prepare('DELETE FROM mp_games WHERE id=?').run(g.id);
      return send(res, 200, { ok: true }), true;
    }
    return send(res, 404, { error: 'Unbekannt' }), true;
  }
  return { handle };
};

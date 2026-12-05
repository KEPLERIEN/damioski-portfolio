// Disponibilités lues dans le calendrier Nextcloud, en CalDAV (côté serveur uniquement).
// Identifiants dans le .env : CALDAV_URL, CALDAV_USER, CALDAV_PASS (mot de passe d'application).
// CALDAV_URL peut être la racine du serveur (https://…/remote.php/dav) : tous les agendas
// d'événements du compte sont alors trouvés et additionnés. Ce peut aussi être l'adresse
// d'un agenda précis, ou de plusieurs séparées par des virgules. CALDAV_EXCLUDE (facultatif) :
// noms ou identifiants d'agendas à ignorer, séparés par des virgules.
// On ne renvoie au site que des plages occupées, avec le nom et la couleur de leur agenda,
// jamais le titre ni le détail d'un événement. Les événements « journée entière » et ceux
// de 24 h ou plus (congés, semaines d'école…) sont ignorés : ils rempliraient tout l'agenda.

const DAYS = 21; // fenêtre interrogée, à partir d'aujourd'hui
const TTL = 5 * 60 * 1000; // cache de 5 minutes
let cache = null;

const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); // 20261205T080000Z

// 20261205T080000Z, 20261205T080000 (heure flottante, lue en UTC) ou 20261205 (journée entière)
function parseDate(v) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})Z?)?$/.exec(v.trim());
  if (!m) return null;
  const [, y, mo, d, h = '00', mi = '00', s = '00'] = m;
  return new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +s));
}

// Durée iCalendar (PT1H30M, P1D…) en millisecondes
function parseDuration(v) {
  const m = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(v.trim());
  if (!m) return 0;
  const [, w = 0, d = 0, h = 0, mi = 0, s = 0] = m.map((x) => Number(x) || 0);
  return ((((w * 7 + d) * 24 + h) * 60 + mi) * 60 + s) * 1000;
}

// Lignes iCalendar dépliées (une ligne qui commence par un espace prolonge la précédente)
const unfold = (text) => text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);

// Réponse d'une requête free-busy-query : un VFREEBUSY avec des lignes FREEBUSY
function fromFreeBusy(text) {
  const busy = [];
  for (const line of unfold(text)) {
    const m = /^FREEBUSY(;[^:]*)?:(.+)$/i.exec(line);
    if (!m || /FBTYPE=FREE/i.test(m[1] || '')) continue;
    for (const period of m[2].split(',')) {
      const [a, b] = period.split('/');
      const start = parseDate(a);
      const end = b?.startsWith('P') ? new Date(start.getTime() + parseDuration(b)) : parseDate(b || '');
      if (start && end && end > start) busy.push([start, end]);
    }
  }
  return busy;
}

const LONG = 24 * 3600e3; // un événement de 24 h ou plus ne bloque pas de créneau

// Réponse d'une requête calendar-query : les VEVENT, développés en UTC par le serveur
function fromEvents(xml) {
  const busy = [];
  const decoded = xml.replace(/&#13;/g, '\r').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  for (const block of decoded.split('BEGIN:VEVENT').slice(1)) {
    const lines = unfold(block.split('END:VEVENT')[0]);
    const get = (k) => lines.find((l) => l.toUpperCase().startsWith(k));
    if (/TRANSPARENT/i.test(get('TRANSP') || '') || /CANCELLED/i.test(get('STATUS') || '')) continue;
    const dtStart = get('DTSTART');
    if (!dtStart) continue;
    const start = parseDate(dtStart.split(':').pop());
    const allDay = /VALUE=DATE(?!-)/i.test(dtStart);
    const dtEnd = get('DTEND');
    const dur = get('DURATION');
    let end = dtEnd ? parseDate(dtEnd.split(':').pop()) : null;
    if (!end && dur) end = new Date(start.getTime() + parseDuration(dur.split(':').pop()));
    if (!end) end = new Date(start.getTime() + (allDay ? 864e5 : 0));
    if (allDay || end - start >= LONG) continue;
    if (start && end > start) busy.push([start, end]);
  }
  return busy;
}

async function report(url, auth, body) {
  return fetch(url, {
    method: 'REPORT',
    headers: { Authorization: auth, Depth: '1', 'Content-Type': 'application/xml; charset=utf-8' },
    body,
    signal: AbortSignal.timeout(8000),
  });
}

async function propfind(url, auth, depth, props) {
  const r = await fetch(url, {
    method: 'PROPFIND',
    headers: { Authorization: auth, Depth: String(depth), 'Content-Type': 'application/xml; charset=utf-8' },
    body: `<?xml version="1.0" encoding="utf-8"?><d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav" xmlns:x="http://apple.com/ns/ical/"><d:prop>${props}</d:prop></d:propfind>`,
    signal: AbortSignal.timeout(8000),
  });
  if (r.status === 401 || r.status === 403) throw new Error(`CalDAV ${r.status}`);
  if (!r.ok) throw new Error(`CalDAV PROPFIND ${r.status}`);
  return r.text();
}

// Réponses d'un multistatus, préfixes d'espace de noms ignorés
const responses = (xml) => xml.split(/<(?:[\w-]+:)?response[\s>]/i).slice(1);
const hrefIn = (xml, tag) => {
  const block = new RegExp(String.raw`<(?:[\w-]+:)?${tag}[^>]*>([\s\S]*?)</(?:[\w-]+:)?${tag}>`, 'i').exec(xml)?.[1] || '';
  return /<(?:[\w-]+:)?href[^>]*>([^<]+)</i.exec(block)?.[1];
};
const isCalendar = (resp) => /<(?:[\w-]+:)?calendar\s*\/>/i.test(/resourcetype[^>]*>([\s\S]*?)<\/(?:[\w-]+:)?resourcetype/i.exec(resp)?.[1] || '');

const unescape = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
const displayName = (xml) => unescape(/<(?:[\w-]+:)?displayname[^>]*>([^<]*)</i.exec(xml)?.[1] || '').trim();
// Couleur Nextcloud (#RRGGBB ou #RRGGBBAA) ramenée à #rrggbb ; violet du site à défaut
const colorOf = (xml) => {
  const c = /<(?:[\w-]+:)?calendar-color[^>]*>\s*(#[0-9a-f]{6})/i.exec(xml)?.[1];
  return c ? c.toLowerCase() : '#b07cff';
};

// Agendas d'événements à partir d'une adresse : un agenda, sinon on suit
// current-user-principal → calendar-home-set et on liste ses agendas.
async function discover(url, auth) {
  const self = await propfind(url, auth, 0, '<d:resourcetype/><d:current-user-principal/><c:calendar-home-set/>');
  if (isCalendar(self)) {
    const one = await propfind(url, auth, 0, '<d:displayname/><x:calendar-color/>');
    return [{ url, id: decodeURIComponent(new URL(url).pathname).replace(/\/$/, '').split('/').pop(), name: displayName(one), color: colorOf(one) }];
  }
  let home = hrefIn(self, 'calendar-home-set');
  if (!home) {
    const principal = hrefIn(self, 'current-user-principal');
    if (!principal) throw new Error('CalDAV : ni agenda ni compte à cette adresse');
    home = hrefIn(await propfind(new URL(principal, url), auth, 0, '<c:calendar-home-set/>'), 'calendar-home-set');
  }
  if (!home) throw new Error('CalDAV : dossier des agendas introuvable');
  const homeUrl = new URL(home, url);
  const list = await propfind(homeUrl, auth, 1, '<d:resourcetype/><d:displayname/><x:calendar-color/><c:supported-calendar-component-set/>');
  return responses(list)
    .filter((r) => isCalendar(r) && (!/comp\s/i.test(r) || /comp\s+name="VEVENT"/i.test(r)))
    .map((r) => {
      const href = /<(?:[\w-]+:)?href[^>]*>([^<]+)</i.exec(r)[1];
      return {
        url: new URL(href, homeUrl).href,
        id: decodeURIComponent(href).replace(/\/$/, '').split('/').pop(),
        name: displayName(r),
        color: colorOf(r),
      };
    });
}

async function busyFor(url, auth, from, to) {
  const range = `<C:time-range start="${stamp(from)}" end="${stamp(to)}"/>`;
  // Les événements eux-mêmes, développés (récurrences comprises) : seule cette requête permet
  // de reconnaître et d'écarter les journées entières.
  const q = await report(url, auth, `<?xml version="1.0" encoding="utf-8"?>
<C:calendar-query xmlns:D="DAV:" xmlns:C="urn:ietf:params:xml:ns:caldav">
  <D:prop><C:calendar-data><C:expand start="${stamp(from)}" end="${stamp(to)}"/></C:calendar-data></D:prop>
  <C:filter><C:comp-filter name="VCALENDAR"><C:comp-filter name="VEVENT">${range}</C:comp-filter></C:comp-filter></C:filter>
</C:calendar-query>`);
  if (q.ok) return fromEvents(await q.text());
  if (q.status === 401 || q.status === 403) throw new Error(`CalDAV ${q.status}`);
  // Repli : free-busy-query (sans distinction des journées entières, plages de 24 h et plus écartées)
  const fb = await report(url, auth, `<?xml version="1.0" encoding="utf-8"?><C:free-busy-query xmlns:C="urn:ietf:params:xml:ns:caldav">${range}</C:free-busy-query>`);
  if (!fb.ok) throw new Error(`CalDAV ${fb.status}`);
  return fromFreeBusy(await fb.text()).filter(([a, b]) => b - a < LONG);
}

// Fusionne les plages qui se chevauchent ou se touchent
function merge(list) {
  const sorted = list.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [s, e] of sorted) {
    const last = out[out.length - 1];
    if (last && s <= last[1]) last[1] = new Date(Math.max(last[1], e));
    else out.push([s, e]);
  }
  return out;
}

export function availabilityConfigured() {
  return Boolean(process.env.CALDAV_URL && process.env.CALDAV_USER && process.env.CALDAV_PASS);
}

export async function getAvailability() {
  if (cache && Date.now() - cache.at < TTL) return cache.data;
  const auth = `Basic ${Buffer.from(`${process.env.CALDAV_USER}:${process.env.CALDAV_PASS}`).toString('base64')}`;
  const from = new Date();
  from.setUTCHours(0, 0, 0, 0);
  const to = new Date(from.getTime() + DAYS * 864e5);
  const urls = process.env.CALDAV_URL.split(',').map((u) => u.trim()).filter(Boolean);
  const exclude = (process.env.CALDAV_EXCLUDE || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const calendars = (await Promise.all(urls.map((u) => discover(u, auth)))).flat()
    .filter((c) => !exclude.includes(c.id.toLowerCase()) && !exclude.includes(c.name.toLowerCase()));
  if (!calendars.length) throw new Error("CalDAV : aucun agenda d'événements trouvé");
  const perCalendar = await Promise.all(calendars.map((c) => busyFor(c.url, auth, from, to)));
  // Seuls les agendas qui ont des plages dans la fenêtre sont transmis (nom et couleur)
  const used = [];
  const busy = [];
  perCalendar.forEach((list, i) => {
    if (!list.length) return;
    const k = used.push({ name: calendars[i].name || 'Agenda', color: calendars[i].color }) - 1;
    for (const [s, e] of merge(list)) busy.push([s.toISOString(), e.toISOString(), k]);
  });
  busy.sort((a, b) => a[0].localeCompare(b[0]));
  const data = {
    from: from.toISOString(),
    to: to.toISOString(),
    calendars: used,
    busy,
    updated: new Date().toISOString(),
  };
  cache = { at: Date.now(), data };
  return data;
}

export const _test = { fromFreeBusy, fromEvents, merge, parseDate };

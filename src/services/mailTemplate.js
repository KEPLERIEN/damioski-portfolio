// Gabarit du mail reçu via le formulaire de contact, aux couleurs du site (nuit violette,
// dégradé coucher de soleil). HTML « e-mail » : tableaux et styles en ligne, pour que
// Gmail, Outlook et les webmails le rendent pareil. Les dégradés ont une couleur de repli.

const SITE = 'https://portfolio.damioski.de';

const C = {
  page: '#0e0620',
  card: '#160a2e',
  panel: '#21123f',
  line: '#3a2566',
  fg: '#f7f1ff',
  muted: '#b9a9d6',
  dim: '#8d7bb0',
  accent: '#ff8a3d',
  pink: '#e23d9b',
  violet: '#9b5cff',
};
const SUNSET = 'linear-gradient(100deg, #9b5cff 0%, #e23d9b 42%, #ff8a3d 78%, #ffc36b 100%)';
const CTA = 'linear-gradient(100deg, #ff4d8d 0%, #ff8a3d 100%)';
const FONT = "'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', monospace";

export const escapeHtml = (v) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const when = (date) =>
  new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

export function contactMail({ name, email, message, date = new Date() }) {
  const n = escapeHtml(name);
  const e = escapeHtml(email);
  const body = escapeHtml(message).replace(/\r?\n/g, '<br>');
  const stamp = when(date);
  const preview = escapeHtml(message.replace(/\s+/g, ' ').slice(0, 110));
  const reply = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Re: votre message sur le portfolio')}`;
  const initial = escapeHtml((name.trim()[0] || '?').toUpperCase());

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>Nouveau message de ${n}</title>
</head>
<body style="margin:0;padding:0;background:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page};">${preview}&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background:${C.page};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">

    <!-- En-tête -->
    <tr><td style="padding:0 4px 18px;font-family:${FONT};">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="font-family:${FONT};font-size:15px;font-weight:800;letter-spacing:4px;color:${C.fg};">DAMIOSKI</td>
        <td align="right" style="font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${C.dim};">Portfolio · contact</td>
      </tr></table>
    </td></tr>

    <!-- Carte -->
    <tr><td bgcolor="${C.card}" style="background:${C.card};border:1px solid ${C.line};border-radius:20px;overflow:hidden;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td height="6" bgcolor="${C.pink}" style="height:6px;line-height:6px;font-size:0;background:${C.pink};background-image:${SUNSET};">&nbsp;</td></tr>

        <tr><td style="padding:36px 36px 8px;font-family:${FONT};">
          <p style="margin:0 0 10px;font-family:${MONO};font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${C.accent};">Nouveau message</p>
          <h1 style="margin:0;font-family:${FONT};font-size:30px;line-height:1.15;font-weight:800;color:${C.fg};">${n} vous a écrit.</h1>
          <p style="margin:10px 0 0;font-family:${FONT};font-size:14px;color:${C.muted};">Reçu le ${stamp}</p>
        </td></tr>

        <!-- Expéditeur -->
        <tr><td style="padding:24px 36px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.panel}" style="background:${C.panel};border-radius:14px;">
            <tr>
              <td width="64" valign="middle" style="padding:16px 0 16px 16px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                  <td width="44" height="44" align="center" valign="middle" bgcolor="${C.violet}" style="width:44px;height:44px;border-radius:22px;background:${C.violet};background-image:${SUNSET};font-family:${FONT};font-size:18px;font-weight:800;color:#ffffff;">${initial}</td>
                </tr></table>
              </td>
              <td valign="middle" style="padding:16px 16px 16px 4px;font-family:${FONT};">
                <p style="margin:0;font-size:16px;font-weight:700;color:${C.fg};">${n}</p>
                <p style="margin:3px 0 0;font-size:14px;"><a href="mailto:${e}" style="color:${C.accent};text-decoration:none;">${e}</a></p>
              </td>
            </tr>
          </table>
        </td></tr>

        <!-- Message -->
        <tr><td style="padding:28px 36px 0;font-family:${FONT};">
          <p style="margin:0 0 12px;font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${C.dim};">Message</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td width="3" bgcolor="${C.accent}" style="width:3px;background:${C.accent};background-image:linear-gradient(180deg,#c7a2ff,#ff5fa2,#ff8a3d);border-radius:2px;">&nbsp;</td>
            <td style="padding:2px 0 2px 18px;font-family:${FONT};font-size:16px;line-height:1.65;color:${C.fg};">${body}</td>
          </tr></table>
        </td></tr>

        <!-- Répondre -->
        <tr><td style="padding:32px 36px 38px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td bgcolor="${C.accent}" style="border-radius:999px;background:${C.accent};background-image:${CTA};">
              <a href="${reply}" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:15px;font-weight:700;color:#160a2e;text-decoration:none;border-radius:999px;">Répondre &rarr;</a>
            </td>
          </tr></table>
        </td></tr>
      </table>
    </td></tr>

    <!-- Pied -->
    <tr><td align="center" style="padding:22px 16px 0;font-family:${FONT};font-size:12px;line-height:1.6;color:${C.dim};">
      Envoyé depuis le formulaire de <a href="${SITE}" style="color:${C.muted};text-decoration:underline;">portfolio.damioski.de</a>.<br>
      « Répondre » écrit directement à l’expéditeur.
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    `Nouveau message du portfolio`,
    `Reçu le ${stamp}`,
    '',
    `De : ${name} <${email}>`,
    '',
    message,
    '',
    '—',
    `Répondre à ce mail écrit directement à ${name}.`,
    SITE,
  ].join('\n');

  return { html, text, subject: `${name} vous a écrit · Portfolio` };
}

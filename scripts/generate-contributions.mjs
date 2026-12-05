import { writeFile } from 'node:fs/promises';

const username = 'Sbastianbr';
const response = await fetch('https://github.com/users/' + username + '/contributions', {
  headers: { 'User-Agent': 'SEBNIX-public-profile-calendar' },
  signal: AbortSignal.timeout(30000)
});
if (!response.ok) throw new Error('Public calendar returned HTTP ' + response.status);
const html = await response.text();
const days = new Map();
for (const match of html.matchAll(/<td\b[^>]*>/gi)) {
  const date = match[0].match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/);
  const level = match[0].match(/\bdata-level="([0-4])"/);
  if (date && level) days.set(date[1], Number(level[1]));
}
if (days.size < 300 || days.size > 380) throw new Error('Unexpected public calendar format; preserving previous graphic.');
const ordered = [...days].sort(([a],[b]) => a.localeCompare(b));
const start = new Date(ordered[0][0] + 'T00:00:00Z');
start.setUTCDate(start.getUTCDate() - start.getUTCDay());
const palette = ['#241b35','#43256a','#7041a7','#a46be9','#d1acff'];
const rects = ordered.map(([date,level]) => {
  const delta = Math.round((Date.parse(date + 'T00:00:00Z') - start.getTime()) / 86400000);
  const x = 35 + Math.floor(delta / 7) * 21;
  const y = 81 + (delta % 7) * 21;
  return '<rect x="'+x+'" y="'+y+'" width="16" height="16" rx="3" fill="'+palette[level]+'"><title>'+date+' — contribution intensity '+level+'/4</title></rect>';
}).join('');
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="278" viewBox="0 0 1200 278" role="img" aria-label="Real public GitHub contribution calendar for Sbastianbr"><title>Public GitHub contribution activity</title><style>.ship{animation:orbit 14s linear infinite}@keyframes orbit{from{transform:translateX(0)}to{transform:translateX(1080px)}}@media(prefers-reduced-motion:reduce){.ship{animation:none}}</style><rect x="1" y="1" width="1198" height="276" rx="18" fill="#100b20" stroke="#6946a0"/><g font-family="Arial,Helvetica,sans-serif"><text x="35" y="34" fill="#c6a5ff" font-size="17" font-weight="bold">DEVELOPMENT ACTIVITY / PUBLIC CALENDAR</text><text x="35" y="57" fill="#d9caef" font-size="16">'+ordered[0][0]+' — '+ordered.at(-1)[0]+'</text>'+rects+'<path d="M35 236 H1165" stroke="#543777" stroke-dasharray="4 7"/><g class="ship"><path d="M39 236 L52 229 L48 236 L52 243 Z" fill="#e1caff"/></g><text x="35" y="259" fill="#ad9acb" font-size="15">GitHub public calendar • intensity levels 0–4 • no private repository data</text></g></svg>';
await writeFile('assets/activity.svg', svg + '\n');
console.log('Rendered ' + ordered.length + ' public calendar days.');

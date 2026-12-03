// What does console.error say, on boot and with the toy stood at each exhibit for a moment?   node errs.mjs [phone] [extra]
import { boot } from './boot.mjs';
import { sleep } from './play.mjs';
const phone = process.argv[2] === 'phone';
const { b, p, errs, pageErrs } = await boot({ phone, extra: process.argv[3] || '' });
const ids = await p.evaluate(async () => { const F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'); return F.list.map(E => [E.id, E.room.id, E.at(0, E.deep - 0.3)]); });
for (const [id, room, q] of ids) { await p.evaluate((room, q) => { const G = window.__ah; G.vehicle.place(q.x, q.z, 0, G.plan.byId[room].y + 0.05); }, room, q); await sleep(1500); }
console.log('exhibits:', ids.map(i => i[0]).join(', '));
console.log('console.error in the page:\n' + ((await pageErrs()).join('\n---\n') || 'none'));
console.log('page errors: ' + (errs.filter(e => e.startsWith('PAGE')).join('\n') || 'none'));
await b.close();

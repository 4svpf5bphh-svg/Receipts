import { TEMPER } from '../seats/temper.js';
import { writeName } from '../seats/court.js';
import { lifeAnswer } from '../seats/life.js';
import { answer } from '../seats/npc.js';
import { bedtime } from '../seats/mind.js';
import { roll, score, witnessed, rumour, chooseVote } from '../seats/worth.js';
import { T, AIMS, NAMED } from '../rules/table.js';
import { foeOf } from '../rules/state.js';
import { eligible } from '../rules/jobs.js';
import { lines } from '../rules/deals.js';
import { haul } from '../rules/cars.js';
export const habits = [
  'never rings',
  'rings the first time',
  'waits for what they came for',
  'the same, but never before night 6',
  'the same, but only on the last two nights',
  'the same, and a liar all the way',
  'never lies, never rings',
  'careful, and reads people right',
  'careful, and can not read anybody',
  'careful, and reads people wrong',
  'like an NPC'
];
export function player(kind, packed, checks) {
  const careful = kind.startsWith('careful'),
    never = kind.includes('never rings'),
    liar = kind.includes('liar');
  const read = !careful
    ? null
    : (x) => (kind.endsWith('right') ? Number(packed[x]) : kind.endsWith('wrong') ? Number(!packed[x]) : 0.5);
  const start = kind.includes('night 6') ? 6 : kind.includes('last two') ? 8 : T.phone;
  const t = {
    ...TEMPER.you,
    ...(careful
      ? { honest: 0.9, care: 0.9, nosy: 0.5 }
      : liar
        ? { honest: 0.15, care: 0.25, nerve: 0.6, plan: 0 }
        : kind.startsWith('never lies')
          ? { honest: 1, care: 1, nerve: 0, tight: 0, plan: 1 }
          : {})
  };
  function decide(q) {
    const pg = q.page,
      p = pg.me,
      b = pg.tonight,
      foe = foeOf(b, p.id);
    if (kind === 'like an NPC') return answer(q);
    if (q.ask === 'route')
      return (
        careful &&
        pg.day >= 3 &&
        Object.entries(b.cars).some(
          ([x, y]) => x !== 'you' && y !== 'you' && read(x) > 0.5 && haul(pg, x).value >= T.ask(pg.day, pg.seats.find((s) => s.id === x).over)
        ) &&
        !(p.packed && haul(pg, 'you').value >= T.ask(pg.day, p.over))
      );
    if (['mic', 'trouble', 'rib', 'boot', 'fire', 'scene', 'bar'].includes(q.ask)) return lifeAnswer(q, t);
    if (q.ask === 'road' && q.story != null && !('reply' in q)) return { reply: roll(pg, 'readStory') < 0.5 ? 'left' : 'right' };
    if (['dip', 'approach'].includes(q.ask)) return q.ask === 'approach' && { wait: true };
    const help = p.aim === 'shepherd' && p.gave < T.fund && p.cash >= T.now.at(-1);
    const rides = {},
      ride = (x) => (rides[x] ??= evaluate(x));
    function evaluate(x) {
      if (pg.day < T.cars || b.cars[x] || b.cars.you) return -Infinity;
      let v = score(pg, x) + roll(pg, 'car|' + x);
      const rich = haul(pg, 'you', x).value >= T.ask(pg.day, p.over);
      if (careful && pg.day >= T.phone) {
        const keep = ['shepherd', 'kingmaker'].includes(p.aim) && x === p.pick;
        const ready =
          p.packed &&
          !keep &&
          (p.aim !== 'receipt' || x === p.pick) &&
          (p.aim !== 'outlaw' || p.robs >= T.outlaw) &&
          (p.aim !== 'lastrun' || p.great) &&
          (p.aim !== 'climber' || [x, p.id].includes(pg.belt)) &&
          (p.aim !== 'kingmaker' || pg.belt === p.pick);
        v += (ready && rich ? 4 : 0) - (rich ? 6 : 2) * read(x);
      }
      if (p.aim === 'receipt' && x === p.pick && p.packed) v += 2;
      if (['kingmaker', 'shepherd'].includes(p.aim) && p.pick === x) v -= 4;
      if (pg.day >= T.phone && p.packed && rich) {
        const wants =
          p.aim === 'climber'
            ? [p.id, x].includes(pg.belt)
            : p.aim === 'outlaw'
              ? p.robs >= T.outlaw
              : p.aim === 'receipt'
                ? x === p.pick
                : p.aim === 'kingmaker'
                  ? pg.belt === p.pick
                  : p.aim === 'shepherd'
                    ? p.gave >= T.fund
                    : p.aim === 'lastrun'
                      ? p.great
                      : p.aim === 'draw' && p.over >= T.draw;
        v += kind === 'rings the first time' || wants ? 4 : -2;
      }
      if (careful && pg.day >= T.phone) {
        if (read(x) > 0.5) return -Infinity;
        v += 4;
      }
      return v;
    }
    if (q.ask === 'room') {
      const xs = q.available;
      const to =
        help && xs.includes(p.pick)
          ? p.pick
          : careful && xs.some((x) => ride(x) > 0)
            ? xs.slice().sort((a, b) => ride(b) - ride(a))[0]
            : xs.includes(foe)
              ? foe
              : xs.filter((x) => ride(x) > 0).sort((a, b) => ride(b) - ride(a))[0] ||
                q.visitors[0]?.from ||
                (careful && pg.day >= T.phone && xs[0]) ||
                xs.find((x) => ['silk', 'vic'].includes(x) && pg.day >= T.phone);
      return to ? { to } : null;
    }
    if (q.ask === 'talk') {
      const to = q.to,
        gift = help && to === p.pick,
        opponent = to === foe;
      if (!q.rounds) {
        const said = pg.log.filter((e) => e.day === pg.day && e.by === to && e.to === 'you' && ['claim', 'silent'].includes(e.k));
        if (opponent && !said.length) return { ask: { k: 'plan', who: to } };
        if (pg.day >= T.phone && !said.some((e) => e.k === 'silent' || e.c.k === 'case')) {
          const preferred = chooseVote(
            pg,
            eligible(pg, 'you').filter((x) => x !== to),
            [],
            false,
            read
          );
          const rival = pg.seats.find((x) => x.id === preferred);
          if (rival) return { ask: { k: 'case', who: rival.id } };
        }
        if (careful && pg.day >= T.phone && !pg.log.some((e) => e.day === pg.day && e.by === 'you' && e.k === 'claim')) {
          const risk = pg.seats
            .filter((x) => x.id !== 'you' && x.id !== to && read(x.id) > 0.5 && !x.caught)
            .sort((a, b) => b.word - a.word)[0];
          if (risk) return { tell: { k: 'case', who: risk.id, v: true, src: 'say' } };
        }
        if (liar && !pg.log.some((e) => e.day === pg.day && e.by === 'you' && e.to === to && e.k === 'claim'))
          return { tell: { k: 'case', who: 'you', v: !p.packed, src: 'saw' } };
        const give = [],
          want = [];
        if (gift) give.push('now' + T.now.at(-1));
        if (opponent) {
          give.push('care');
          want.push('care');
          if (!gift && !(careful && ride(to) > 0)) give.push(lines(pg, 'you', to)[0]);
          want.push(lines(pg, to, 'you')[0]);
        }
        if (ride(to) > 0 && give.length < T.terms) give.push('ride');
        if (careful && pg.day >= T.phone && read(to) && !b.cars.you) {
          const safe = pg.seats.some((x) => x.id !== 'you' && !b.cars[x.id] && !read(x.id));
          if (safe && give.includes('ride')) give.splice(give.indexOf('ride'), 1);
        }
        if (
          careful &&
          pg.day >= T.phone &&
          give.length < T.terms &&
          want.length < T.terms &&
          lines(pg, to, 'you').includes('vote') &&
          read(to) > 0.5
        ) {
          give.push('favour');
          want.push('vote');
        }
        if (give.length) return { offer: { give, want } };
      }
      if (q.offer?.give.concat(q.offer.want).includes('ride') && (ride(to) <= 0 || (careful && read(to) > 0.5)))
        return { no: 'trust' };
    }
    if (q.ask === 'card' && q.jury && p.aim === 'receipt' && b.trial === p.pick)
      return { ...answer(q, t), jury: witnessed(pg, p.pick) !== false };
    if (q.ask === 'card' && p.aim === 'kingmaker') {
      const a = answer(q, t);
      if (foe === p.pick) {
        a.treat = 'care';
        a.finish = b.matches.some((m) => m.w === 'you') ? 'light' : 'stay';
      }
      if (b.ref === 'you') for (const m of b.matches) if ([m.w, m.l].includes(p.pick)) a[m.w] = p.pick;
      return a;
    }
    if (q.ask === 'accuse') return { who: p.aim === 'receipt' && !pg.seats.find((x) => x.id === p.pick)?.caught ? p.pick : writeName(pg) };
    if (q.ask === 'night') {
      const a = bedtime(p.aim === 'kingmaker' ? { ...q, names: q.names.filter((x) => x !== p.pick) } : q, t, read);
      if (p.aim === 'kingmaker' && T.titles.includes(pg.day + 1)) {
        const rivals = pg.seats.filter((x) => q.names.includes(x.id) && x.id !== p.pick);
        a.vote = rivals.sort((x, y) => y.over - x.over)[0]?.id || a.vote;
      }
      a.pack = q.pack && !never && pg.day >= Math.max(T.cars, start - 2);
      a.office =
        careful && q.office && (!p.packed || pg.day >= 6 || p.aim === 'company')
          ? pg.seats.filter((x) => x.id !== 'you' && !x.caught && read(x.id) > 0.5).sort((x, y) => y.word - x.word)[0]?.id
          : null;
      if (p.aim === 'receipt') {
        if (a.pin == null) {
          const index = pg.receipts.filter((r) => r.by === p.id && r.open).findIndex((r) => r.on === p.pick && r.why === 'case');
          if (index >= 0) a.pin = index;
        }
        if (q.office && !pg.seats.find((x) => x.id === p.pick)?.caught && witnessed(pg, p.pick)) a.office = p.pick;
        if (rumour(pg, p.pick) && q.prices.half === 0) { a.look = true; a.bed = 'half'; }
      }
      if (careful && a.bed === 'half') a.look = true;
      return a;
    }
    if (q.ask === 'ring') {
      if (q.sit && careful && read(q.mate) > 0.5 && !(q.can && q.good)) return 'sit';
      if (q.bank && careful && (!p.packed || (!q.good && read(q.mate) > 0.5)) && pg.tin >= 200) return 'bank';
      return (
        q.can &&
        !never &&
        pg.day >= start &&
        q.clear &&
        (kind === 'rings the first time' || q.good || (careful && read(q.mate) > 0.7 && pg.day >= 8))
      );
    }
    return answer(q, t);
  }
  return (q) => {
    const a = decide(q);
    if (checks && !q.comparison && ['night', 'room', 'card'].includes(q.ask)) {
      for (const e of q.page.log)
        if (e.k === 'claim' && e.to === 'you' && e.day === q.page.day) {
          const alt = decide({ ...q, page: { ...q.page, log: q.page.log.filter((x) => x !== e) } });
          if (JSON.stringify(a) !== JSON.stringify(alt)) checks.add(e);
        }
    }
    return a;
  };
}
export function playTowards(aim, base) {
  return (q) => {
    const a = base(q);
    const pg = q.page, p = pg.me, t = pg.tonight;
    const m = t.matches.find((x) => [x.w, x.l].includes(p.id));
    if (q.ask === 'officeList' && aim === 'company' && p.office <= T.loyal + 1) return null;
    if (q.ask === 'officeList' && aim === 'kingmaker') return { who: p.pick, kind: 'push' };
    if (q.ask === 'officeList' && ['climber', 'draw'].includes(aim)) {
      const rival = pg.seats.filter((x) => x.id !== p.id).sort((a, b) => b.over - a.over)[0];
      return { who: rival.id, kind: 'bury' };
    }
    if (q.ask === 'card') {
      if (aim === 'climber' && m?.title) {
        if (q.allowed.finish.includes('up')) a.finish = 'up';
        if (q.allowed.finish.includes('hold')) a.finish = 'hold';
      }
      if (aim === 'outlaw' && m && p.robs < T.outlaw && q.allowed.finish?.includes('up')) a.finish = 'up';
      if (aim === 'receipt' && q.jury && t.trial === p.pick) a.jury = witnessed(pg, p.pick) !== false;
      if (aim === 'lastrun' && m && pg.day >= T.great && !p.great && q.allowed.neck?.includes('big')) {
        a.neck = 'big';
        a.finish = q.allowed.finish[0];
        a.treat = 'care';
      }
      if (aim === 'draw' && m && q.allowed.neck?.includes('big')) {
        a.neck = q.allowed.neck.at(-1);
        if (q.allowed.colour) a.colour = true;
      }
      if (aim === 'company') {
        if (q.allowed.take) a.take = 0;
        if (m && q.allowed.treat?.includes('care')) a.treat = 'care';
        if (m?.l === p.id && q.allowed.finish.includes('stay')) a.finish = 'stay';
      }
    }
    if (q.ask === 'cupboard' && ['draw', 'climber'].includes(aim)) {
      const item = ['tape', 'robe'].find((k) => q.shelf.includes(k) && !q.blocked[k] && p.cash >= 100);
      if (item) return { item, tape: 'slow' };
    }
    if (q.ask === 'hat' && aim === 'company') return q.amounts.at(-1);
    if (q.ask === 'help' && aim === 'shepherd' && q.who === p.pick) return q.can;
    return a;
  };
}
export const socialKinds = ['social: listen', 'social: never listen', 'social: change', 'social: carry'];
export function socialPlayer(kind, base) {
  if (!socialKinds.includes(kind)) return base;
  const listen = kind !== 'social: never listen';
  const relay = kind === 'social: carry' || kind === 'social: change';
  return (q) => {
    if (q.ask === 'boiler') return 'listen';
    if (q.ask === 'room' && ((q.boiler && listen) || (relay && q.carryTo))) return q.boiler && listen ? { boiler: true } : { to: q.carryTo };
    if (q.ask === 'relayResponse') return { ack: true };
    if (relay && q.ask === 'talk' && q.delivery) {
      const c = q.delivery.c;
      const changed = c.k === 'blame' ? { ...c, v: c.v === 'nobody' ? c.who : 'nobody' } :
        typeof c.v === 'boolean' ? { ...c, v: !c.v } : c.k === 'aim' ? { ...c, v: AIMS.find((x) => x !== c.v && !NAMED.includes(x)), pick: null } :
          c.k === 'plan' ? { ...c, v: ({ self: 'other', other: 'self', light: 'hold', hold: 'light', stay: 'up', up: 'stay',
            count: 'take', take: 'count', bend: 'straight', straight: 'bend' })[c.v] } : { ...c, v: 0 };
      return { deliver: kind === 'social: change' ? { change: changed } : { carry: true } };
    }
    if (relay && q.ask === 'talk' && q.pass) {
      const to = q.pass.find((id) => q.page.rows.some((r) => [r.a, r.b].includes(id) && [r.a, r.b].includes('you'))) || q.pass[0];
      return { pass: { to, c: { k: 'trust', who: to, v: true, src: 'say' } } };
    }
    return base(q);
  };
}

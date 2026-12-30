import { MT, tourLength } from '../../mates/table.js';
import { claimOf } from '../../mates/facts.js';
import { PART } from '../moves.js';
import { BURDENS, cap, claim, name } from './words.js';

export function youSummary(v) {
  const me = v.me;
  const bills = v.bills.map(b => {
    const label = b.who === 'burden' ? BURDENS[me.burden][3] : b.who === 'booker' ? 'The booker' : 'The man in the alley';
    const when = b.due > tourLength(v) ? 'outstanding when the tour closes'
      : b.due <= v.show ? 'due tonight' : `due after show ${b.due}`;
    return `$${b.n} to ${label.replace(/^The /, 'the ')} · ${when}`;
  });
  const money = v.money.map(m => m.from === v.seat ? `You owe ${name(v, m.to)} $${m.n}` : `${name(v, m.from)} owes you $${m.n}`);
  const favours = v.favours.map(f => f.from === v.seat ? `You owe ${name(v, f.to)} a favour` : `${name(v, f.from)} owes you a favour`);
  const receipts = v.receipts.map(r => r.by === v.seat ? `You’ve got a receipt for ${name(v, r.on)}` : `${name(v, r.by)} has a receipt for you`);
  const bag = [];
  if (me.items.watch) bag.push('A gold watch (85% to change a finish)');
  if (me.items.card) bag.push('A solicitor’s card (dismisses court once)');
  if (me.items.lesson) bag.push(`A lesson (+${MT.lessonPower} in every real fight)`);
  if (me.items.photo) bag.push(`A photograph of ${name(v, me.items.photo)} (one guaranteed yes)`);
  if (me.coach) {
    const when = me.coach === 'tonight' ? 'here tonight' : v.show < tourLength(v) ? 'next show' : 'unused';
    bag.push(`A coachload of fans (${when})`);
  }
  const hurt = Object.keys(me.hurt || {}).filter(k => me.hurt[k]).map(k => PART[k] || k);
  const facts = v.facts.map(f => {
    const c = claimOf(f);
    return c ? cap(claim(v, { ...f, ...c })) + '.' : '';
  }).filter(Boolean);
  return { bills, money, favours, receipts, bag, hurt, facts };
}

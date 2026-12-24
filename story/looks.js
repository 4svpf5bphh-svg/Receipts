// The look on somebody's face. It comes from how you have treated them, and from what you have shaken hands on, which you both know.
// It must never come from what they have said, or from what they are going to do. A liar looks like everybody else.
export function lookOf(pg, who) {
  const me = pg.me.id, mine = pg.log.filter(e => e.k === 'word' && e.from === me && e.to === who && ['kept', 'broken'].includes(e.fate)).at(-1);
  if (mine?.fate === 'broken' || pg.receipts.some(r => r.by === who && r.on === me && r.open)) return 'guarded';
  const deal = pg.deals.some(d => d.day === pg.day && [d.a, d.b].includes(who) && [d.a, d.b].includes(me));
  return deal || mine ? 'friendly' : '';
}

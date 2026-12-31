// A finish and ringside account as seen from the hall.
export function publicFinish(result) {
  const { how, gave, shooter, chairSeen, events } = result;
  if (gave && !events.some(e => e.k === 'lied' && e.spotted)) {
    return { how: 'pin', gave: false, shooter: null, chairSeen };
  }
  if (how === 'chairMiss') return { how: 'pin', gave: false, shooter: null, chairSeen };
  return { how, gave, shooter, chairSeen };
}

export function publicEvents(events) {
  return events.flatMap(e => {
    if (e.k === 'stiff' || e.k === 'stiffSettle') return [{ k: 'stiff', by: e.by, on: e.on }];
    if (e.k === 'dirty' || e.k === 'chair') return e.seen ? [{ ...e }] : [];
    if (e.k === 'lied') return e.spotted ? [{ ...e }] : [];
    if (e.k === 'cowbell') return [{ ...e }];
    if (e.k === 'friendEntrance') return [{ ...e }];
    if (e.k === 'ringside') return [{ k: 'ringside', by: e.by, on: e.on }];
    if (e.k === 'hitBack' || e.k === 'kick') return [{ ...e }];
    return [];
  });
}

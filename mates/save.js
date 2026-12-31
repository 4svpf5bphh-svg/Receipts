// The local player's draft and the same closed turns any other seat would receive.
import { fillVisit1, fillVisit2 } from './bots.js';
import { npcInstantAnswer, validateSheet } from './choices.js';
import { createPost, postOffice, sheetsFromClosed } from './post.js';
import { begin, close } from './tour.js';
import { view } from './view.js';
import { CLOSER_RULES, SHOW_COUNT } from './table.js';

export const TOUR_KEY = 'receipts-tour-1';
const VERSION = 1;
const SEAT = 'p1';

export const freshRoll = () => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(8)),
  byte => byte.toString(16).padStart(2, '0')).join('');

function read(storage) {
  try {
    const saved = JSON.parse(storage.getItem(TOUR_KEY));
    if (saved?.v !== VERSION) return null;
    if (!saved.setup || !saved.tour || !Array.isArray(saved.closed) || !saved.screen || !saved.draft) return null;
    if (saved.tour.seed !== saved.setup.seed || !saved.tour.humans?.includes(SEAT)) return null;
    const count = saved.tour.done ? saved.tour.turn : saved.tour.turn - 1;
    return saved.closed.length === count ? saved : null;
  } catch {
    return null;
  }
}

function draftFor(tour) {
  return tour.visit === 1 ? { visit: 1, things: [] } : { visit: 2, replies: {}, plan: {} };
}

function matchSnapshot({ me, money, favours, receipts, bills, facts, show }) {
  return { me, money, favours, receipts, bills, facts, show };
}

export function localTour(storage = globalThis.localStorage, drawRoll = freshRoll) {
  let save = read(storage);
  const page = save?.screen.prev?.page || save?.screen.page;
  if (page === 'replay' && save.beforeMatch === undefined) {
    // Older local saves have the closed sheets needed to rebuild the walk-in view.
    try {
      let previous = begin(save.setup);
      for (const record of save.closed.slice(0, -1)) {
        previous = close(previous, sheetsFromClosed(record), record.roll);
      }
      save.beforeMatch = matchSnapshot(view(previous, SEAT));
    } catch {
      save.beforeMatch = null;
    }
  }
  function keep(next) {
    const serialized = JSON.stringify(next);
    save = JSON.parse(serialized);
    try { storage.setItem(TOUR_KEY, serialized); } catch { /* Keep playing in memory. */ }
  }
  return {
    get hasTour() { return !!save; },
    get active() { return !!save?.active; },
    get current() {
      if (!save) return null;
      const visible = view(save.tour, SEAT);
      visible.tourNumber = save.tourNumber || 1;
      for (const a of save.draft.things || []) {
        if (a.do !== 'npc' || a.k !== 'hang') continue;
        const fact = npcInstantAnswer(save.tour, SEAT, a).fact;
        if (fact) visible.facts.push(fact);
      }
      if (save.beforeMatch) visible.beforeMatch = structuredClone(save.beforeMatch);
      return {
        view: visible,
        draft: structuredClone(save.draft),
        screen: structuredClone(save.screen)
      };
    },
    activate(active) {
      if (save) keep({ ...save, active });
    },
    start(setup) {
      const tourNumber = save ? (save.tourNumber || 1) + 1 : 1;
      const versioned = setup.rules >= CLOSER_RULES
        ? { ...setup, length: setup.length ?? SHOW_COUNT, shelf: (tourNumber - 1) % 2 } : setup;
      const tour = begin(versioned);
      keep({ v: VERSION, tourNumber, active: true, setup: structuredClone(versioned), tour, closed: [],
        draft: draftFor(tour), screen: { page: 'company' } });
    },
    update(screen, draft = save.draft) {
      keep({ ...save, screen: structuredClone(screen), draft: structuredClone(draft) });
    },
    showBumps(key, amounts) {
      if (save.shownStats?.[key]) return {};
      keep({ ...save, shownStats: { ...save.shownStats, [key]: true } });
      return amounts;
    },
    // A wrestler says one thing a visit, and never the same thing twice on a tour.
    hello(id, choose) {
      const key = `${save.tour.turn}:${id}`;
      const said = save.hello || {};
      if (said[key] === undefined) keep({ ...save, hello: { ...said, [key]: choose(Object.values(said)) } });
      return save.hello[key];
    },
    answer(action) {
      return npcInstantAnswer(save.tour, SEAT, action);
    },
    seal(sheet) {
      const { setup, tour, closed } = save;
      validateSheet(tour, SEAT, sheet);
      const room = createPost({ ...setup, players: setup.players.map((p, i) => ({ ...p, name: tour.people[tour.humans[i]].name })) });
      room.turn = tour.turn;
      room.closed = structuredClone(closed);
      const post = postOffice(room, drawRoll);
      let result = post.send(tour.turn, SEAT, sheet);
      for (const seat of tour.humans.slice(1)) {
        const visible = view(tour, seat);
        const options = { sort: tour.people[seat].sort };
        const fill = tour.visit === 1 ? fillVisit1 : fillVisit2;
        result = post.send(tour.turn, seat, fill(visible, 'mate', options));
      }
      const record = result.closed_turn;
      const next = close(tour, sheetsFromClosed(record), record.roll);
      const beforeMatch = tour.visit === 2 ? matchSnapshot(view(tour, SEAT)) : null;
      keep({ ...save, beforeMatch, tour: next, closed: [...closed, record], draft: draftFor(next),
        screen: { page: tour.visit === 1 ? 'changed' : 'replay', step: 0 } });
    }
  };
}

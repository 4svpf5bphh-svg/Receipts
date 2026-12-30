// Old page names are interpreted when drawn. The saved draft and tour stay intact.
const roomTwo = new Set(['work', 'rough', 'finish', 'cross', 'bed', 'ride', 'bill', 'review']);

export function screenFor(screen) {
  if (screen.page === 'you') return screen.prev ? { ...screen, prev: screenFor(screen.prev) } : screen;
  if (roomTwo.has(screen.page)) return { page: 'second' };
  if (screen.page === 'people' || screen.page === 'stir-target') return { page: 'first' };
  if (screen.page === 'ask' || screen.page === 'npc') return { ...screen, page: 'talk' };
  if (screen.page === 'value' || screen.page === 'give') return { ...screen, page: 'write' };
  if (screen.page === 'cash-offer') return { ...screen, page: 'write', give: null };
  if (screen.page === 'answer') return {
    ...screen, page: screen.action?.do === 'mic' ? 'mic' : 'person', who: screen.action?.who
  };
  return screen;
}

import assert from 'node:assert/strict';

export async function checkLayout(page, kind, count) {
  const layout = await page.evaluate(async ({ kind, count }) => {
    const pane = document.querySelector('#pane');
    const six = pane.querySelector('.six');
    const valid = [];
    const save = JSON.parse(localStorage.getItem('receipts-tour-1') || 'null');
    const { name } = await import('/story/mates/words.js');
    const roster = save ? Object.fromEntries(Object.entries(save.tour.people)
      .map(([id, wrestler]) => [id, { ...wrestler, human: save.tour.humans.includes(id) }])) : {};
    const wrestlers = Object.keys(roster).map(id => name({ roster }, id)).filter(label => label !== 'You');
    const main = pane.querySelectorAll('.tk');
    if (main.length > 1) valid.push('more than one ticket');
    if (main.length === 1 && main[0] !== (six || pane).lastElementChild) valid.push('ticket is not last');
    if (kind === 'card' && ![2, 3].includes(pane.querySelectorAll('.tags>p').length)) valid.push('wrong number of poster notes');
    if (pane.querySelector('.six-list')) valid.push('found a six-list');
    for (const button of pane.querySelectorAll('button')) {
      if (button.getBoundingClientRect().height < 44) valid.push('small: ' + button.innerText);
      const namesWrestler = wrestlers.some(label => button.innerText.includes(label));
      if ((namesWrestler || ['who', 'ride', 'about'].includes(button.dataset.a)) && !button.querySelector('.mug[aria-label]')) {
        valid.push('missing face: ' + button.innerText);
      }
    }
    if (document.documentElement.scrollWidth > innerWidth || pane.scrollWidth > pane.clientWidth) valid.push('horizontal scroll');
    if (innerWidth === 390 && count === 3 && ['first', 'second'].includes(kind) && pane.scrollHeight > pane.clientHeight) valid.push('room scrolls');
    if (pane.classList.contains('keep-action') && main.length === 1 && main[0].getBoundingClientRect().bottom > innerHeight + 1) {
      valid.push('ticket below viewport');
    }
    return valid;
  }, { kind, count });
  assert.deepEqual(layout, [], kind + ' layout');
}

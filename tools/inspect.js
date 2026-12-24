export function inspect() {
  const pane = document.querySelector('#pane'),
    screen = document.body.dataset.screen;
  const buttons = [...pane.querySelectorAll('button:not([disabled])')];
  if (!buttons.length) return null;
  const range = document.createRange();
  range.setStart(pane, 0);
  range.setEndBefore(buttons[0]);
  const walk = document.createTreeWalker(range.cloneContents(), NodeFilter.SHOW_TEXT);
  let words = 0;
  while (walk.nextNode())
    words += walk.currentNode.textContent
      .trim()
      .split(/\s+/)
      .filter((x) => /[A-Za-z0-9]/.test(x)).length;
  const problems = [];
  for (const el of [pane, ...pane.querySelectorAll('*')]) {
    const box = el.getBoundingClientRect();
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) problems.push('overflow ' + el.className);
    if (box.left < -1 || box.right > innerWidth + 1) problems.push('outside ' + el.className);
    if (parseFloat(getComputedStyle(el).fontSize) < 12.5) problems.push('small text ' + el.className);
  }
  for (const b of document.querySelectorAll('button')) {
    if (!b.getClientRects().length) continue;
    const box = b.getBoundingClientRect();
    if (box.width < 44 || box.height < 44) problems.push('small target ' + b.outerHTML);
    if (b.scrollHeight > b.clientHeight + 1) problems.push('clipped ' + b.outerHTML);
  }
  if (document.documentElement.scrollWidth > innerWidth) problems.push('page width');
  if (!pane.classList.contains('scroll') && pane.scrollHeight > pane.clientHeight + 1)
    problems.push('scroll ' + (pane.scrollHeight - pane.clientHeight));
  if ([...pane.querySelectorAll('h2,h3')].filter((e) => e.innerText.endsWith('?')).length > 1) problems.push('two questions');
  if (pane.querySelectorAll('.choice,.opt button').length > 4 || pane.querySelectorAll('.crew button').length > 6)
    problems.push('choices');
  if (
    ['night', 'ring'].includes(screen) &&
    pane.querySelector('.red') &&
    buttons.some((b) => !b.classList.contains('red') && b.dataset.a !== 'back')
  )
    problems.push('call not isolated');
  return {
    screen,
    words,
    problems,
    text: pane.innerText,
    outcome: document.body.dataset.outcome,
    buttons: buttons.map((x) => ({
      a: x.dataset.a,
      v: x.dataset.v,
      t: x.innerText,
      pressed: x.getAttribute('aria-pressed')
    }))
  };
}

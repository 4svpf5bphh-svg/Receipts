import assert from 'node:assert/strict';
export async function slips(browser, url, viewport, dir) {
  const p = await browser.newPage({ viewport });
  await p.goto(url);
  const failures = await p.evaluate(async () => {
    const { slip } = await import('/screens/notes.js'),
      { SEATS } = await import('/rules/table.js');
    const all = [];
    for (const by of SEATS)
      for (const on of SEATS) {
        for (const why of ['case', 'hurt', 'attempt', 'named', 'word']) {
          for (const term of why === 'word'
            ? ['open', 'shut', 'after20', 'after10', 'care', 'light', 'stay', 'quiet', 'bend', 'straight']
            : [null]) {
            all.push({ by, on, why, day: 2, proof: { term, day: 2 } });
          }
        }
      }
    const pane = document.querySelector('#pane');
    pane.innerHTML = all.map((r) => slip(r, 0, true)).join('');
    await document.fonts.ready;
    const errors = [];
    for (const n of pane.children) {
      const text = n.firstChild.innerText;
      const box = n.firstChild.getBoundingClientRect(),
        paper = n.getBoundingClientRect();
      if (
        /[{}]|undefined|NaN/.test(text) ||
        text.split(/\s+/).length >= 30 ||
        box.bottom > paper.top + 171 ||
        n.firstChild.scrollWidth > n.firstChild.clientWidth + 1 ||
        n.lastChild.scrollWidth > n.lastChild.clientWidth + 1 ||
        parseFloat(getComputedStyle(n).fontSize) < 18
      )
        errors.push([n.lastChild.innerText, text, Math.round(box.bottom - paper.top)]);
    }
    return errors;
  });
  if (failures.length)
    console.log(
      'Paper',
      failures.length,
      [...new Set(failures.map((x) => x[0]))].map((id) => failures.filter((x) => x[0] === id).sort((a, b) => b[2] - a[2])[0])
    );
  assert.equal(failures.length, 0);
  await p.close();
}

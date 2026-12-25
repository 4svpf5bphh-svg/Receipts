// Which screen comes next. The table asks a question, and this finds the screen for it.
import { Game, keep, load } from '../solo/game.js';
import { setSpring } from '../story/calendar.js';
import { app, save } from './app.js';
import { count, own, pair, sheet, when } from './after.js';
import { jury, plead, sentence, witness } from './court.js';
import { day, faces } from './day.js';
import { end } from './end.js';
import { play } from './feed.js';
import { motel } from './motel.js';
import { cars, garage } from './road.js';
import { aim, number, title } from './start.js';
import { $, always, snd, warm } from './ui.js';
import { where } from './wall.js';

const screens = { day, date: when, count, own, names: pair, sheet, cars, garage, motel, plead, witness, jury, sentence };
app.next = () => {
  const g = app.game;
  faces(g.page);
  return play(g.news(), () => {
    g.saw();
    save();
    // Whoever has come to see you is answered from the dressing room, so the day itself always comes first.
    const q = g.questions.find((x) => screens[x.ask]);
    return q ? screens[q.ask](q) : end(again);
  });
};
function begin(s) {
  app.game = new Game(s);
  save();
  return s.moves.length && !app.game.over ? where(app.next) : app.next();
}
// They'll have forgotten all about it, or it's the spring and they haven't.
function again(carried) {
  keep(null);
  if (!carried) return title(begin, null);
  setSpring(true);
  aim({ seed: number(), burden: carried.burden.you, cast: carried.cast, carry: carried }, begin);
}
always.sound = () => {
  snd.toggle();
  sound();
};
function sound() {
  $('#top').innerHTML = '<button data-a="sound" aria-label="Sound" aria-pressed="' + snd.state.on + '">' + (snd.state.on ? 'Sound on' : 'Muted') + '</button>';
}
sound();
title(begin, load());
warm();

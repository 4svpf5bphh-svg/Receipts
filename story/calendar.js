// Which of the two seasons it is. The first is December 1984. The second is the spring of 1985.
import { SHOWS, SPRING } from '../rules/table.js';
import { springWords } from './spring.js';

let spring = false;
export const setSpring = (on) => {
  spring = !!on;
};
export const isSpring = () => spring;
export const when = (winter, inSpring) => (spring ? inSpring : winter);
export const holidayName = () => when('Christmas', 'Easter');
export const lastNight = () => when('New Year’s Night', 'Easter Monday');
export const seasonName = () => when('December 1984', 'Spring 1985');
export const date = (d) =>
  new Date(spring ? Date.UTC(1985, 2, SPRING[d]) : Date.UTC(1984, 11, SHOWS[d].date)).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC'
  });
// Anything about snow or Christmas is written for December, and is changed here on its way to the page.
export const inSeason = (text) => (spring ? springWords.reduce((s, [from, to]) => s.replaceAll(from, to), text) : text);

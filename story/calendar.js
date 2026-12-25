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

const at = (d) => new Date(spring ? Date.UTC(1985, 2, SPRING[d]) : Date.UTC(1984, 11, SHOWS[d].date));
const said = (d, options) => at(d).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
export const weekday = (d) => said(d, { weekday: 'long' });
export const date = (d) => said(d, { weekday: 'short', day: 'numeric', month: 'short' });
export const longDate = (d) => said(d, { weekday: 'long', day: 'numeric', month: 'long' });
// How somebody says it out loud: the 18th.
export function the(d) {
  const n = at(d).getUTCDate();
  return 'the ' + n + ([, 'st', 'nd', 'rd'][n % 10 > 3 || Math.floor(n / 10) === 1 ? 0 : n % 10] || 'th');
}
const towns = { orrin: 'St Orrin', lakes: 'The Lakes', calder: 'Port Calder', halloway: 'Halloway', fork: 'Dry Fork' };
export const town = (d) => towns[SHOWS[d].town];
// Anything about snow or Christmas is written for December, and it's changed on its way to the screen.
export const inSeason = (text) => (spring ? springWords.reduce((s, [from, to]) => s.replaceAll(from, to), text) : text);

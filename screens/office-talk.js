import { T } from '../rules/table.js';

export function officeTopics(pg, asking) {
  const topics = {};
  if (pg.day > T.shop[0]) topics.slate = asking ? 'Are you on the slate?' : 'What I owe the office';
  if (pg.day > T.list[0]) topics.buried = asking ? 'Did you bury me?' : 'What I told the office';
  if (pg.nights.some((n) => n.results?.length)) topics.officeUp = asking ? 'Did the office ask you to get up?' : 'The office told me to';
  return topics;
}
export const officeReplies = {
  slate: ['The slate', 'I’m on the slate', 'I’ve paid up'],
  buried: ['The list', 'I asked him to bury you', 'I didn’t ask him to bury you'],
  officeUp: ['The finish', 'The office told me to get up', 'The office never asked']
};

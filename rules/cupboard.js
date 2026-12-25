export function use(p, item) {
  if (!p.bag[item]) return false;
  if (p.bag[item] > 1) p.bag[item]--;
  else delete p.bag[item];
  return true;
}

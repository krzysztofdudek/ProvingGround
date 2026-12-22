/** Whole numbers below a limit from a seed, the same ones every time. */
export function chanceOf(seed: number) {
  let state = seed % 2147483647 || 1;
  return (below: number) => { state = state * 48271 % 2147483647; return state % below; };
}

const kinds = new Set(['compile-error','prediction','test','transfer']);
export function assess(events, concept) {
  const relevant = (Array.isArray(events)?events:[]).filter(e => e && e.concept === concept && kinds.has(e.kind));
  const independent = new Set();
  for (const e of relevant) {
    if (e.kind !== 'compile-error' && e.passed === false) independent.clear();
    if (e.kind === 'transfer' && e.passed === true && e.assisted === false && typeof e.exercise === 'string' && e.exercise.trim()) independent.add(e.exercise.trim());
  }
  const latest = relevant.at(-1);
  const result = (status,next) => ({status,next,transferCount:independent.size});
  if (!latest) return result('unknown','diagnostic');
  if (latest.kind === 'compile-error') return result('syntax-observed','syntax-feedback');
  if (latest.kind === 'prediction' && latest.passed === false) return result('concept-to-check','counterexample');
  if (latest.passed === false) return result('difficulty-observed','targeted-exercise');
  if (independent.size >= 2 && latest.kind === 'transfer' && latest.assisted === false && latest.passed === true) return result('transfer-demonstrated','delayed-review');
  return result('practice','independent-transfer');
}

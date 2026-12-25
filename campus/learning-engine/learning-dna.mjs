const kinds = new Set(['compile-error','prediction','test','transfer']);
// Un exercice réussi sans aide : son nom, ou null. Le journal commun écrit « activity », les anciens appels « exercise ».
const autonomous = e => {
  if (!['test','transfer'].includes(e?.kind) || e.passed !== true || e.assisted !== false) return null;
  const name = [e.exercise, e.activity].find(x => typeof x === 'string' && x.trim());
  return name ? name.trim() : null;
};
export function assess(events, concept) {
  const relevant = (Array.isArray(events)?events:[]).filter(e => e && e.concept === concept && kinds.has(e.kind));
  const independent = new Set();
  for (const e of relevant) {
    if (e.kind !== 'compile-error' && e.passed === false) independent.clear();
    const exercise = autonomous(e);
    if (exercise) independent.add(exercise);
  }
  const latest = relevant.at(-1);
  const result = (status,next) => ({status,next,transferCount:independent.size});
  if (!latest) return result('unknown','diagnostic');
  if (latest.kind === 'compile-error') return result('syntax-observed','syntax-feedback');
  if (latest.kind === 'prediction' && latest.passed === false) return result('concept-to-check','counterexample');
  if (latest.passed === false) return result('difficulty-observed','targeted-exercise');
  if (independent.size >= 2 && autonomous(latest)) return result('transfer-demonstrated','delayed-review');
  return result('practice','independent-transfer');
}

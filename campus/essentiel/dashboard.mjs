// Derive the dashboard from the canonical activity directory and observed results.
export function summarizeLearning(rows, stateFor) {
 const result={total:rows.length,passed:0,retry:0,new:0,practised:0,previous:0,byLanguage:{}};
 for(const row of rows){
  const observed=stateFor(row.id);
  const status=["passed","retry","new","practised","previous"].includes(observed)?observed:"new";
  const group=result.byLanguage[row.language]??={total:0,passed:0,retry:0,new:0,practised:0,previous:0};
  result[status]++;group[status]++;group.total++;
 }
 result.attempted=result.total-result.new;
 return result;
}

import {activityOrder,prerequisitesFor} from "../learning-engine/activity-levels.mjs";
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

// A transparent recommendation, not a mastery score or a locked curriculum.
export function nextActivity(rows,stateFor){
 const items=rows.map(row=>({row,status:stateFor(row.id)}));
 const done=id=>["passed","practised"].includes(stateFor(id));
 for(const status of ["retry","previous","new"]){
  const match=items.find(item=>status==="new"?!["passed","retry","previous","practised"].includes(item.status):item.status===status);
  if(match){
   if(status!=="new")return {row:match.row,status};
   const available=items.filter(i=>!["passed","retry","previous","practised"].includes(i.status)&&prerequisitesFor(i.row.id).every(done)).sort((a,b)=>activityOrder(a.row,b.row));
   return {row:(available[0]||match).row,status};
  }
 }
 return null;
}

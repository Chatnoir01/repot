// A round reports observations only. A skipped or assisted quiz is not an independent success.
export function roundSummary(round,outcomes,transfer=new Map()){
 const items=round.map(q=>{
  const outcome=outcomes.get(q.id);
  const status=!outcome?"skipped":!outcome.correct?"incorrect":outcome.assisted?"assisted":"independent";
  return {id:q.id,title:q.title,href:q.href,status,transfer:transfer.get(q.id)??null};
 });
 const counts={independent:0,assisted:0,incorrect:0,skipped:0};
 for(const item of items)counts[item.status]++;
 return {items,...counts,total:items.length,correct:counts.independent+counts.assisted};
}

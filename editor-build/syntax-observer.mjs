// Observes actual Lezer syntax tree nodes. No semantic correctness inference.
export function summarizeTree(tree,doc){
 if(typeof doc!=="string"||doc.length>16000||!tree||typeof tree.cursor!=="function")throw Error("Invalid syntax input");
 const cursor=tree.cursor(),errors=[],outline=[],counts=new Map();let visited=0,errorCount=0,limited=false;
 const lines=[0];for(let i=0;i<doc.length;i++)if(doc.charCodeAt(i)===10)lines.push(i+1);
 const location=pos=>{let lo=0,hi=lines.length;while(lo+1<hi){const mid=(lo+hi)>>1;if(lines[mid]<=pos)lo=mid;else hi=mid;}return {line:lo+1,column:pos-lines[lo]+1};};
 do{
  if(++visited>20000){limited=true;visited--;break;}
  if(cursor.type.isError){errorCount++;if(errors.length<8)errors.push({...location(cursor.from),from:cursor.from,to:cursor.to,fragment:doc.slice(cursor.from,Math.min(cursor.to,cursor.from+80))});}
  else if(/Statement$|Definition$|Declaration$|Clause$/.test(cursor.name)){
   counts.set(cursor.name,(counts.get(cursor.name)||0)+1);
   if(outline.length<12)outline.push({kind:cursor.name,...location(cursor.from)});
  }
 }while(cursor.next());
 return {errorCount,errors,outline,visited,limited,counts:[...counts].map(([kind,count])=>({kind,count}))};
}

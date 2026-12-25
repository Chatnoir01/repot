import {lessons,casesFor} from "../academy-v4/curriculum.mjs";
import {compileRun} from "./moteur-c.mjs";
let total=0;
for(const l of lessons){
 const cases=casesFor(l,l.solution);
 for(const c of cases){
  let output;
  try{output=await compileRun(c.source,c.stdin);}catch(error){throw new Error(l.id+" "+c.name+": "+String(error.message||error)+"\nSource C :\n"+c.source);}
  if(output.stdout!==c.expected.trim()||output.code!==0)throw new Error(l.id+" "+c.name+": expected="+JSON.stringify(c.expected)+" actual="+JSON.stringify(output));
  total++;
 }
 console.log("PASS "+l.id+" ("+cases.length+" cases)");
}
const badSource="#include <stdio.h>\nint main(void) { printf(\"oops\" return 0; }\n";
try{await compileRun(badSource);throw new Error("Malformed code unexpectedly compiled.");}
catch(e){if(e.message==="Malformed code unexpectedly compiled.")throw e;console.log("PASS C compiler rejects syntactically invalid code");}
console.log("PASS real compiler integration: "+total+" verified C cases");

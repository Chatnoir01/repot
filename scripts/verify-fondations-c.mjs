import {lessons,makeCases} from "../campus/fondations/curriculum.mjs";
import {trainingLessons} from "../campus/fondations/training.mjs";
import {explainCompilationFailure} from "../campus/fondations/coaching.mjs";
import {diagnosticReminder} from "../campus/fondations/diagnostic-reminder.mjs";
import {compileRun} from "./moteur-c.mjs";
let total=0;
for(const l of lessons){
 const cases=makeCases(l,l.solution);
 for(const c of cases){
  let output;
  try{output=await compileRun(c.source,c.stdin);}catch(error){throw new Error(l.id+" "+c.name+": "+String(error.message||error)+"\nSource C :\n"+c.source);}
  if(output.stdout!==c.expected.trim()||output.code!==0)throw new Error(l.id+" "+c.name+": expected="+JSON.stringify(c.expected)+" actual="+JSON.stringify(output));
  total++;
 }
 console.log("PASS "+l.id+" ("+cases.length+" cases)");
}
const pointerProbes=[
 {label:"int pointer and initialized array",source:'int lire(int *v) { return v[1]; }\n#include <stdio.h>\nint main(void) { int v[2] = {2,7}; printf("%d\\n", lire(v)); return 0; }',expected:"7"},
 {label:"char pointer and nul terminator",source:'int lire(char *v) { if (v[1] == 0) return 1; return 0; }\n#include <stdio.h>\nint main(void) { char v[2] = {\'A\',0}; printf("%d\\n", lire(v)); return 0; }',expected:"1"}
];
for(const probe of pointerProbes){
 let out;try{out=await compileRun(probe.source);}catch(e){throw Error("Compiler compatibility probe "+probe.label+": "+e.message);}
 if(out.code!==0||out.stdout!==probe.expected)throw Error("Compiler compatibility probe "+probe.label+": "+JSON.stringify(out));
 console.log("PASS compatibility probe "+probe.label);
}
// Mandatory probes for the supported array-backed memory operations.
const memoryProbes=[
 {label:"array-backed dereference write",source:'int inc(int *p) { *p = *p + 2; return *p; }\n#include <stdio.h>\nint main(void) { int q[1] = {3}; int r; r = inc(q); printf("%d\\n", r); printf("%d\\n", q[0]); return 0; }',expected:"5\n5"}
];
for(const probe of memoryProbes){const out=await compileRun(probe.source);if(out.code!==0||out.stdout!==probe.expected)throw Error("Memory compatibility probe "+probe.label+": "+JSON.stringify(out));console.log("PASS compatibility probe "+probe.label);}
let challengeCases=0;
for(const l of trainingLessons){
 const initial=makeCases(l,l.starter),fixed=makeCases(l,l.solution);let failed=0;
 for(const [phase,cases] of [["starter",initial],["solution",fixed]])for(const c of cases){
  let out;try{out=await compileRun(c.source,c.stdin);}catch(e){throw Error(l.id+" "+phase+" "+c.name+": "+e.message+"\n"+c.source);}
  if(out.code!==0)throw Error(l.id+" "+phase+" "+c.name+" exited "+out.code+" "+out.stderr);
  if(phase==="starter"){if(out.stdout!==c.expected.trim())failed++;}
  else{if(out.stdout!==c.expected.trim())throw Error(l.id+" "+c.name+": expected "+JSON.stringify(c.expected)+", got "+JSON.stringify(out));challengeCases++;}
 }
 if(!failed)throw Error(l.id+" starter unexpectedly passed all cases");
 console.log("PASS "+l.id+" moteur C de Campus: "+failed+" starter mismatches and "+fixed.length+" solution cases");
}
for(const l of trainingLessons.filter(x=>["f31","f32","f33","f35","f36","f37","f38","f39"].includes(x.id))){const out=await compileRun(l.application.source);if(out.code!==0||out.stdout!==l.application.expected.trim())throw Error(l.id+" application WASM: "+JSON.stringify(out));console.log("PASS "+l.id+" application in moteur C de Campus");}
console.log("PASS optional challenges: "+trainingLessons.length+" red starters and "+challengeCases+" green cases in actual WASM compiler");
const badSource="#include <stdio.h>\nint main(void) { printf(\"oops\" return 0; }\n";
try{await compileRun(badSource);throw new Error("Malformed code unexpectedly compiled.");}
catch(e){
 const issue=explainCompilationFailure(e.message);
 if(issue.line!==2||!issue.evidence.includes("error:"))throw e;
 console.log("PASS C compiler reports the genuine diagnostic on line "+issue.line);
}
console.log("PASS Fondations C: "+lessons.length+" lessons and "+total+" true compiled C cases");

for(const [id,variables,expected] of [["f14","int i;","0\n1\n2"],["f15","int n = 4;","4\n2"]]){
 const example=diagnosticReminder({id}).methods.find(method=>method.code).code;
 const out=await compileRun("#include <stdio.h>\nint main(void) {\n"+variables+"\n"+example+"\nreturn 0;\n}");
 if(out.code!==0||out.stdout!==expected)throw new Error(id+" diagnostic reminder output: "+out.stdout);
}
console.log("PASS loop reminder examples compiled and produced the documented values");

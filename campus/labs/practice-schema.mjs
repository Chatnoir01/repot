// Validation of reviewed, local, declarative lab records. This does not grant publication to upstream inputs.
const topics=new Set(["diagnostics","calcul","stock","decision","interface"]);
const repositories={python:"https://github.com/exercism/python",js:"https://github.com/exercism/javascript"};
const kinds={python:"python-output",js:"js-output",sql:"sql-rows"};
const nonempty=(v,max)=>typeof v==="string"&&v.trim().length>0&&v.length<=max;
const cell=v=>v===null||typeof v==="string"&&v.length<=500||typeof v==="number"&&Number.isFinite(v);
function rows(v){return Array.isArray(v)&&v.length<=200&&v.every(r=>Array.isArray(r)&&r.length>0&&r.length<=40&&r.every(cell))&&v.every(r=>r.length===v[0]?.length);}
function expected(language,v){return language==="sql"?rows(v):typeof v==="string"&&v.length<=12000;}
function provenance(language,p){return p&&p.repository===repositories[language]&&typeof p.commit==="string"&&/^[a-f0-9]{40}$/.test(p.commit)&&typeof p.path==="string"&&/^exercises\/(practice|concept)\/[a-z0-9][a-z0-9-]{0,99}$/.test(p.path)&&p.license==="MIT"&&p.notice==="exercise-notices/exercism-MIT.txt"&&nonempty(p.adaptation,2000);}
export function validatePracticeRecord(r){
 const errors=[];
 if(!r||typeof r!=="object"||Array.isArray(r))return ["record"];
 if(r.version!==1)errors.push("version");
 if(!["python","sql","js"].includes(r.language)||typeof r.id!=="string"||! /^(python|sql|js)-[a-z0-9][a-z0-9-]{0,63}$/.test(r.id)||!r.id.startsWith(r.language+"-"))errors.push("identity");
 if(!nonempty(r.title,200)||!nonempty(r.concept,200)||!nonempty(r.mission,8000)||!nonempty(r.starter,16000)||!Array.isArray(r.hints)||r.hints.length<1||r.hints.length>8||r.hints.some(h=>!nonempty(h,2000)))errors.push("content");
 const c=r.check;
 if(!c||c.kind!==kinds[r.language]||!expected(r.language,c.expected)||(c.suffix!==undefined&&(!["python","js"].includes(r.language)||typeof c.suffix!=="string"||c.suffix.length>8000))||(typeof r.starter==="string"&&r.starter.length+(typeof c?.suffix==="string"?c.suffix.length:0)>16000))errors.push("check");
 if(r.source!==undefined&&(r.language==="sql"||!provenance(r.language,r.source)))errors.push("provenance");
 const l=r.learning,a=l?.application,e=l?.explanations;
 if(!l||typeof l.concept!=="string"||! /^[a-z][a-z0-9-]{0,63}$/.test(l.concept)||!e||!["trace","boundary","application"].every(k=>nonempty(e[k],2000))||!a||!topics.has(a.topic)||!nonempty(a.title,200)||!nonempty(a.description,2000)||!nonempty(a.source,16000)||!expected(r.language,a.expected))errors.push("learning");
 const lesson=l?.lesson;
 if(!lesson||!nonempty(lesson.summary,1200)||!Array.isArray(lesson.steps)||lesson.steps.length<2||lesson.steps.length>6||lesson.steps.some(s=>!nonempty(s,1200))||!nonempty(lesson.code,8000)||!expected(r.language,lesson.expected)||!nonempty(lesson.pitfall,1200))errors.push("lesson");
 return errors;
}
export function buildPracticeCatalog(records){
 if(!Array.isArray(records)||records.length>20000)throw new TypeError("Invalid practice catalog");
 const ids=new Set(),sources=new Set();
 return records.map(r=>{
  const errors=validatePracticeRecord(r);
  if(errors.length)throw new Error("Invalid practice "+String(r?.id)+": "+errors.join(", "));
  if(ids.has(r.id))throw new Error("Duplicate practice "+r.id);ids.add(r.id);
  if(r.source){const key=r.source.repository+"/"+r.source.commit+"/"+r.source.path;if(sources.has(key))throw new Error("Duplicate source "+key);sources.add(key);}
  return JSON.parse(JSON.stringify(r));
 });
}

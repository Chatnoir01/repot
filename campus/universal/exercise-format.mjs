import {language} from "./languages.mjs";
const identifier=/^[a-z0-9][a-z0-9-]{0,79}$/;
const sha=/^[a-f0-9]{40}$/;
const permitted=new Set(["MIT","BSD-2-Clause","BSD-3-Clause","Apache-2.0"]);
function plain(v,max){return typeof v==="string"&&v.trim().length>0&&v.length<=max;}
export function validateExercise(x){
 const errors=[];
 if(!x||typeof x!=="object"||Array.isArray(x))return {ok:false,errors:["record"]};
 if(x.version!==1)errors.push("version");
 if(typeof x.id!=="string"||!identifier.test(x.id))errors.push("id");
 if(!language(x.language))errors.push("language");
 if(!plain(x.title,200)||!plain(x.instructions,16000))errors.push("content");
 if(!plain(x.starter,24000))errors.push("starter");
 const p=x.provenance;
 if(!p||!plain(p.repository,200)||!/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(p.repository)||typeof p.commit!=="string"||!sha.test(p.commit)||!plain(p.path,512)||p.path.split("/").some(part=>!part||part==="."||part==="..")||p.path.includes("\\")||!permitted.has(p.license)||!plain(p.notice,16000))errors.push("provenance");
 if(!Array.isArray(x.tests)||x.tests.length<1||x.tests.length>50||x.tests.some(t=>!t||typeof t.stdin!=="string"||t.stdin.length>1024||typeof t.expected!=="string"||t.expected.length>8000))errors.push("tests");
 return {ok:errors.length===0,errors};
}
// Intake only; independent license review, runner compatibility and real tests
// are still required. An input record can never declare itself published.
export function intakeExercise(x){const v=validateExercise(x);return {status:v.ok?"quarantine":"rejected",errors:v.errors};}

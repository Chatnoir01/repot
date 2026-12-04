import {projectMap,getCCases} from "../catalog.mjs";
import {normalized} from "../runner.mjs";
import {checkSuite} from "../learning-engine/orchestrator.mjs";
export const project=projectMap["c-functions"], SESSION_KEY="devlab-play-adventure-c-v1";
export function readSession(storage){let raw;try{raw=JSON.parse(storage.getItem(SESSION_KEY));}catch{}return {step:Number.isInteger(raw?.step)&&raw.step>=0&&raw.step<=3?raw.step:0,source:typeof raw?.source==="string"&&raw.source.length<=12000?raw.source:project.files[project.entry]};}
export function saveSession(storage,s){try{storage.setItem(SESSION_KEY,JSON.stringify(s));return true;}catch{return false;}}
export function casesFor(source){return typeof source==="string"&&source.trim()&&source.length<=12000?getCCases(project,source):[];}
export function grade(source,result){const cases=casesFor(source),checks=cases.map((c,i)=>{const r=result?.results?.[i];return {label:c.name,ok:!!r?.ok&&r.exitCode===0&&normalized(r.stdout)===normalized(c.expected),expected:normalized(c.expected),got:normalized(r?.stdout)};});return {...checkSuite("c",result,checks,cases.length),checks,error:result?.error||result?.results?.find(r=>!r.ok)?.stderr||""};}

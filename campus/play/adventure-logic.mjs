import {projectMap,getCCases,jsChecks} from "../catalog.mjs";
import {normalized} from "../runner.mjs";
import {checkSuite} from "../learning-engine/orchestrator.mjs";
import {adventureById,adventures} from "./adventure-catalog.mjs";
export const project=projectMap["c-functions"], SESSION_KEY="devlab-play-adventure-c-v1";
const key=id=>id==="c-functions"?SESSION_KEY:"devlab-play-adventure-v1:"+id;
export function readSession(storage,id="c-functions"){const p=adventureById(id)&&projectMap[id];if(!p)return null;let raw;try{raw=JSON.parse(storage.getItem(key(id)));}catch{}return {step:Number.isInteger(raw?.step)&&raw.step>=0&&raw.step<=3?raw.step:0,source:typeof raw?.source==="string"&&raw.source.length<=12000?raw.source:p.files[p.entry],...(raw?.assisted===true?{assisted:true}:{})};}
export function saveSession(storage,s,id="c-functions"){if(!adventureById(id)||!s||!Number.isInteger(s.step)||s.step<0||s.step>3||typeof s.source!=="string"||s.source.length>12000)return false;try{storage.setItem(key(id),JSON.stringify(s));return true;}catch{return false;}}
export function casesFor(source,id="c-functions"){const a=adventureById(id);if(!a||typeof source!=="string"||!source.trim()||source.length>12000)return [];return a.language==="c"?getCCases(projectMap[id],source):jsChecks(projectMap[id]);}
export function grade(source,result,id="c-functions"){const a=adventureById(id),cases=casesFor(source,id);if(!a||!cases.length)return {status:"inconclusive",checks:[],error:""};const checks=a.language==="c"?cases.map((c,i)=>{const r=result?.results?.[i];return {label:c.name,ok:!!r?.ok&&r.exitCode===0&&normalized(r.stdout)===normalized(c.expected),expected:normalized(c.expected),got:normalized(r?.stdout)};}):result?.tests||[];return {...checkSuite(a.language,result,checks,cases.length),checks,error:result?.error||result?.results?.find(r=>!r.ok)?.stderr||""};}
export function journey(storage,solved){const wins=new Set(solved||[]);return adventures.map(a=>{const session=readSession(storage,a.id),count=[a.id,a.puzzle.id,a.code.id].filter(id=>wins.has(id)).length;return {id:a.id,language:a.language,title:a.title,step:session.step,earned:count,complete:session.step===3};});}

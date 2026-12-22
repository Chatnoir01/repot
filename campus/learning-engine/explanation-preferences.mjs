import {explanationFor} from "./explanation-engine.mjs";
export const PREFERENCES_KEY="devlab-explanation-preferences-v1";
const validKinds=["compile-error","prediction","test"];
function methods(kind){const first=explanationFor(kind);return first?Array.from({length:first.total},(_,i)=>explanationFor(kind,i)):[];}
export function cleanPreferences(raw){const result={};for(const kind of validKinds){for(const m of methods(kind)){const key=kind+":"+m.id,v=raw?.[key];if(v&&Number.isInteger(v.yes)&&Number.isInteger(v.no)&&v.yes>=0&&v.no>=0&&v.yes<=100&&v.no<=100)result[key]={yes:v.yes,no:v.no};}}return result;}
export function ratePreference(raw,kind,id,helpful){const result=cleanPreferences(raw);if(typeof helpful!=="boolean"||!methods(kind).some(m=>m.id===id))return result;const key=kind+":"+id,v=result[key]||{yes:0,no:0};v[helpful?"yes":"no"]=Math.min(100,v[helpful?"yes":"no"]+1);result[key]=v;return result;}
export function chooseExplanation(kind,raw,seen=[]){const prefs=cleanPreferences(raw),all=methods(kind);if(!all.length)return null;const fresh=all.filter(m=>!seen.includes(m.id));const candidates=fresh.length?fresh:all;const score=m=>{const v=prefs[kind+":"+m.id]||{yes:0,no:0};return (v.yes+1)/(v.yes+v.no+2);};return [...candidates].sort((a,b)=>score(b)-score(a))[0];}

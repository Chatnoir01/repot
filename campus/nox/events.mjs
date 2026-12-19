import {noxEvents} from "./model.mjs";
const allowed=new Set(noxEvents);
const last=new Map();
export const noxEventName="campus-nox-evidence";
export function emitNox(scope,type,message=null){
 if(!["mission","studio"].includes(scope)||!allowed.has(type))return;
 const detail=Object.freeze({scope,type,...(message?{message:Object.freeze({title:String(message.title),body:String(message.body)})}:{})});
 last.set(scope,detail);
 if(typeof window!=="undefined")window.dispatchEvent(new CustomEvent(noxEventName,{detail}));
}
export function lastNox(scope){return last.get(scope)?.type;}
export function lastNoxMessage(scope){return last.get(scope)?.message;}

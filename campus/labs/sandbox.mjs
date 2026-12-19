import {workerSource} from "./worker-source.mjs";
export const MAX_SOURCE=16000;
export function frameDocument(){
 const bridge=`let worker;addEventListener("message",e=>{if(e.source!==parent||e.data?.kind!=="start"||worker)return;const {token,language,code}=e.data;try{const url=URL.createObjectURL(new Blob([${JSON.stringify(workerSource)}],{type:"text/javascript"}));worker=new Worker(url);URL.revokeObjectURL(url);worker.onmessage=m=>{parent.postMessage({token,...m.data},"*");if(m.data.kind==="done")worker.terminate();};worker.onerror=()=>{parent.postMessage({token,kind:"done",ok:false,error:"Moteur indisponible.",output:""},"*");worker.terminate();};worker.postMessage({language,code});}catch(err){parent.postMessage({token,kind:"done",ok:false,error:String(err),output:""},"*");}});parent.postMessage({kind:"ready"},"*");`;
 return '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\' blob: https://cdn.jsdelivr.net; worker-src blob:; connect-src https://cdn.jsdelivr.net; object-src \'none\'; base-uri \'none\'; form-action \'none\'"><script>'+bridge.replace(/<\/script/gi,"<\\/script")+'</scr'+'ipt>';
}
export function runLab(frame,language,code,{signal,onPhase=()=>{},timeout=90000}={}){
 const fail=error=>({ok:false,error,output:""});
 if(!["python","python-tests","sql","javascript"].includes(language)||typeof code!=="string"||code.length>(language==="python-tests"?256000:MAX_SOURCE)||frame?.getAttribute("sandbox")!=="allow-scripts")return Promise.resolve(fail("Configuration invalide."));
 return new Promise(resolve=>{
  const token=Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join("-");
  let done=false,started=false,timer;
  const finish=result=>{if(done)return;done=true;clearTimeout(timer);window.removeEventListener("message",message);signal?.removeEventListener("abort",abort);frame.srcdoc="";resolve(result);};
  const abort=()=>finish(fail("Exécution interrompue."));
  const message=e=>{if(e.source!==frame.contentWindow)return;const m=e.data;if(m?.kind==="ready"&&!started){started=true;frame.contentWindow.postMessage({kind:"start",token,language,code},"*");}else if(m?.token===token&&m.kind==="running"){clearTimeout(timer);timer=setTimeout(()=>finish(fail("Temps d’exécution dépassé.")),8000);onPhase("running");}else if(m?.token===token&&m.kind==="done"&&typeof m.ok==="boolean"){finish({ok:m.ok,output:String(m.output||"").slice(0,12000),error:String(m.error||"").slice(0,4000),truncated:m.truncated===true,tables:Array.isArray(m.tables)?m.tables.slice(0,25):[]});}};
  window.addEventListener("message",message);if(signal?.aborted){abort();return;}signal?.addEventListener("abort",abort,{once:true});timer=setTimeout(()=>finish(fail("Chargement du moteur trop long.")),Math.min(120000,Math.max(1000,timeout)));frame.srcdoc=frameDocument();
 });
}

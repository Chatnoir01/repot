/* Reçoit des programmes C, les compile et les exécute dans ce Web Worker isolé.
 * La page parente arrête le worker quand le temps est écoulé.
 */
"use strict";
self.addEventListener("message",async event=>{
 const {requestId,cases}=event.data||{};
 if(!Number.isSafeInteger(requestId)||!Array.isArray(cases)||cases.length>5||cases.length<1){
  self.postMessage({requestId,kind:"error",message:"Requête de compilation invalide."});return;
 }
 const C=self.CampusC,results=[],court=(t,n)=>t.length>n?t.slice(0,n)+"\n…":t;
 try{
  let avant=null,programme=null;
  for(let i=0;i<cases.length;i++){
   const item=cases[i],sources=item.sources||item.source,longueur=typeof sources==="string"?sources.length:Object.values(sources||{}).reduce((n,s)=>n+String(s).length,0);
   if(!sources||longueur>60000||typeof item.stdin!=="string"||item.stdin.length>10000)throw new Error("Limites du code ou de l'entrée dépassées.");
   self.postMessage({requestId,kind:"progress",index:i+1,total:cases.length});
   const base={index:i,name:item.name},cle=JSON.stringify(sources);
   try{if(cle!==avant){programme=null;avant=null;programme=C.compiler(sources);avant=cle;}}
   catch(error){
    if(!(error instanceof C.ErreurC))throw error;
    results.push({...base,phase:error.limite?"limit":"compile",ok:false,stderr:court(error.limite?error.message.replace(/^.*?limite: /,""):error.message,7000),stdout:"",exitCode:null,ligne:error.ligne});continue;
   }
   const r=await C.executer(programme,{stdin:item.stdin,fichiers:item.fichiers||{}}),avis=programme.avertissements;
   results.push({...base,phase:r.ok?"run":"runtime",ok:r.ok,stdout:court(r.stdout,10000),stderr:court([r.erreur,r.stderr,r.ok?"":avis.join("\n")].filter(Boolean).join("\n"),7000),exitCode:r.exitCode,ligne:r.ligne,avertissements:avis,fichiers:r.fichiers,fuites:r.fuites});
  }
  self.postMessage({requestId,kind:"done",results});
 }catch(error){self.postMessage({requestId,kind:"error",message:String(error?.message||error).slice(0,7000)});}
});

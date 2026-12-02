import {runLab} from "./sandbox.mjs";
const $=id=>document.getElementById(id);
const examples={python:'stock = [12, 3, 0]\nfor quantite in stock:\n    if quantite < 5:\n        print("Alerte :", quantite)\n',sql:"SELECT nom, quantite FROM stock WHERE quantite < 5;"};
let language=new URLSearchParams(location.search).get("lang")==="sql"?"sql":"python",active=null,editor=null,analyzer=null;
function staleAnalysis(){$("syntax-result").replaceChildren();$("syntax-status").textContent=analyzer?"Code modifié ou changé. Lance une analyse.":"Analyse disponible avec l’éditeur avancé.";}
function syncEditor(){editor?.replace($("code").value,language);}
async function enhance(){try{const {createEditor,analyzeSource}=await import("./editor.bundle.mjs");const instance=createEditor($("editor-host"),{source:$("code").value,language,onChange(value){$("code").value=value;save();staleAnalysis();}});editor=instance;$("editor-host").hidden=false;$("code").hidden=true;$("editor-mode").textContent="CodeMirror 6";analyzer=analyzeSource;$("analyze").disabled=false;staleAnalysis();}catch(e){console.warn("CodeMirror initialization failed:",e);$("editor-host").hidden=true;$("code").hidden=false;$("editor-host").replaceChildren();$("editor-mode").textContent="Éditeur simple";$("editor-mode").dataset.error=String(e?.message||e).slice(0,400);analyzer=null;$("analyze").disabled=true;staleAnalysis();}}
function save(){try{localStorage.setItem("devlab-lab-"+language,$("code").value);}catch{}}
function select(next){if(active)return;language=next;let source=examples[next];try{source=localStorage.getItem("devlab-lab-"+next)??source;}catch{}$("code").value=source.slice(0,16000);$("filename").textContent=next==="python"?"main.py":"requete.sql";$("objective").textContent=next==="python"?"Repère les quantités faibles avec une boucle.":"Retrouve les produits dont le stock est inférieur à 5.";for(const id of ["python","sql"])$(id).setAttribute("aria-pressed",String(id===next));$("output").textContent="";$("tables").replaceChildren();$("status").textContent="Prêt.";syncEditor();staleAnalysis();}
function busy(value){for(const id of ["run","python","sql","reset"])$(id).disabled=value;$("stop").disabled=!value;}
function tables(rows){for(const t of rows){if(!Array.isArray(t?.columns)||!Array.isArray(t?.values))continue;const wrap=document.createElement("div");wrap.className="table-scroll";const table=document.createElement("table"),head=document.createElement("thead"),tr=document.createElement("tr");for(const col of t.columns.slice(0,40)){const th=document.createElement("th");th.textContent=String(col).slice(0,120);tr.append(th);}head.append(tr);table.append(head);const body=document.createElement("tbody");for(const row of t.values.slice(0,200)){if(!Array.isArray(row))continue;const line=document.createElement("tr");for(const cell of row.slice(0,40)){const td=document.createElement("td");td.textContent=cell===null?"NULL":String(cell).slice(0,500);line.append(td);}body.append(line);}table.append(body);wrap.append(table);$("tables").append(wrap);}}
$("code").addEventListener("input",()=>{save();staleAnalysis();});
for(const id of ["python","sql"])$(id).addEventListener("click",()=>select(id));
$("reset").addEventListener("click",()=>{if(confirm("Remplacer ton code par l’exemple initial ?")){$("code").value=examples[language];save();syncEditor();staleAnalysis();}});
$("stop").addEventListener("click",()=>active?.abort());
$("run").addEventListener("click",async()=>{if(active)return;active=new AbortController();busy(true);$("output").textContent="";$("tables").replaceChildren();$("status").textContent="Chargement du moteur…";try{const r=await runLab($("runtime"),language,$("code").value,{signal:active.signal,onPhase:()=>{$("status").textContent="Exécution…";}});$("status").textContent=r.ok?"Exécution terminée.":"Exécution non réussie.";$("output").textContent=[r.output,r.error,r.truncated?"Sortie limitée.":""].filter(Boolean).join("\n");if(r.ok)tables(r.tables||[]);}catch(e){$("status").textContent="Erreur technique.";$("output").textContent=String(e);}finally{active=null;busy(false);}});
$("analyze").addEventListener("click",()=>{
 if(!analyzer)return;const list=$("syntax-result");list.replaceChildren();
 try{const r=analyzer($("code").value,language);
 $("syntax-status").textContent=r.errorCount?r.errorCount+" zone(s) de récupération syntaxique détectée(s).":r.limited?"Analyse partielle : limite atteinte.":"Aucune erreur de syntaxe signalée par le parseur.";
 for(const error of r.errors){const li=document.createElement("li");li.textContent="Ligne "+error.line+", colonne "+error.column+" : vérifie la syntaxe à cet endroit.";list.append(li);}
 for(const entry of r.outline){const li=document.createElement("li");li.textContent="Ligne "+entry.line+" · "+entry.kind;list.append(li);}
 if(r.limited){const li=document.createElement("li");li.textContent="Analyse partielle : certaines structures ne sont pas affichées.";list.append(li);}
 }catch(e){$("syntax-status").textContent="Analyse indisponible."; }
});
window.addEventListener("pagehide",()=>active?.abort());select(language);enhance();

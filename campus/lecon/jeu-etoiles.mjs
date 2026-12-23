// Le jeu du projet « Attrape les étoiles ». L'écran est fourni, les règles viennent de l'élève.
// Son code tourne dans un worker, dans un cadre isolé : une boucle sans fin arrête la règle, pas la page.
const jouer=()=>{
 const $=s=>document.querySelector(s),grille=$("#grille"),voile=$("#voile"),go=$("#go"),bilan=$("#bilan"),alerte=$("#alerte"),cases=[];
 let ouvrier=null,n=0,enCours=false,etat=null,minuterie=0,horloge=0,cible=-1,derniere=-1;const attentes=new Map(),scores=[];
 const alerter=t=>{alerte.textContent=t;};
 function demarrer(){try{ouvrier=new Worker(URL.createObjectURL(new Blob([window.REGLES],{type:"text/javascript"})));ouvrier.onmessage=e=>{const [k,v,x]=e.data;const a=attentes.get(k);attentes.delete(k);a?.(v,x);};ouvrier.onerror=e=>{e.preventDefault();ouvrier?.terminate();ouvrier=null;for(const a of attentes.values())a(null,"erreur");attentes.clear();};}catch{ouvrier=null;}}
 // Une règle absente garde une valeur neutre ; une règle bloquée est nommée, puis remplacée.
 const demander=(nom,args,defaut)=>new Promise(fin=>{
  if(!ouvrier)return fin(defaut);const k=++n,garde=setTimeout(()=>{attentes.delete(k);ouvrier?.terminate();ouvrier=null;alerter("Ta règle « "+nom+" » ne répond pas : boucle sans fin ?");fin(defaut);},2500);
  attentes.set(k,(v,x)=>{clearTimeout(garde);if(x)alerter("Ta règle « "+nom+" » s’est arrêtée : "+String(x).slice(0,90));fin(typeof v==="number"&&Number.isFinite(v)?v:defaut);});ouvrier.postMessage([k,nom,args]);
 });
 const montrer=()=>{$("#points").textContent=etat.points;$("#vies").textContent=etat.vies;$("#temps").textContent=etat.temps;$("#niveau").textContent=etat.niveau;};
 const vider=()=>{if(cible>=0){delete cases[cible].dataset.etoile;cases[cible].setAttribute("aria-label","Case "+(cible+1));}cible=-1;};
 async function apparaitre(){
  if(!enCours)return;const partie=etat,duree=Math.max(150,Math.min(4000,await demander("duree",[etat.niveau],1100)));if(!enCours||partie!==etat)return;
  let k;do k=Math.floor(Math.random()*9);while(k===derniere);vider();cible=derniere=k;cases[k].dataset.etoile="true";cases[k].setAttribute("aria-label","Case "+(k+1)+", étoile");
  minuterie=setTimeout(()=>{vider();etat.serie=0;etat.vies--;montrer();etat.vies<=0?finir():apparaitre();},duree);
 }
 async function toucher(k){
  if(!enCours||k!==cible)return;const partie=etat;clearTimeout(minuterie);vider();etat.serie++;etat.prises++;etat.niveau=1+Math.floor(etat.prises/3);
  const p=await demander("gagner",[etat.points],etat.points),b=await demander("bonus",[etat.serie],0);if(!enCours||partie!==etat)return;etat.points=p+b;montrer();
  $("#serie").textContent=b>0?"Série de "+etat.serie+" : +"+b:"";setTimeout(apparaitre,160);
 }
 async function finir(){
  if(!enCours)return;enCours=false;clearTimeout(minuterie);clearInterval(horloge);vider();scores.unshift(etat.points);scores.length=Math.min(3,scores.length);
  const trois=[0,1,2].map(i=>scores[i]??0),r=await demander("record",[trois],NaN);bilan.textContent=etat.points+" points, "+etat.prises+" étoile"+(etat.prises>1?"s":"")+"."+(Number.isFinite(r)?" Record : "+r+".":"");go.textContent="Rejouer";voile.hidden=false;go.focus();
 }
 async function partir(){
  alerter("");$("#serie").textContent="";if(!ouvrier)demarrer();voile.hidden=true;
  etat={points:0,serie:0,prises:0,niveau:1,vies:Math.max(1,Math.min(9,await demander("vies",[],3))),temps:Math.max(5,Math.min(60,await demander("secondes",[],20)))};enCours=true;montrer();
  clearInterval(horloge);horloge=setInterval(()=>{if(document.hidden)return;etat.temps--;montrer();if(etat.temps<=0)finir();},1000);apparaitre();
 }
 for(let i=0;i<9;i++){const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Case "+(i+1));b.addEventListener("pointerdown",()=>toucher(i));b.addEventListener("click",()=>toucher(i));grille.append(b);cases.push(b);}
 document.addEventListener("keydown",e=>{const k=Number(e.key);if(k>=1&&k<=9)toucher(k-1);});go.addEventListener("click",partir);
};
const style="*{box-sizing:border-box}body{margin:0;font:600 15px 'Segoe UI',system-ui,sans-serif;background:#101814;color:#eef5f1;-webkit-user-select:none;user-select:none}dl{display:grid;grid-template-columns:repeat(4,1fr);margin:0;padding:8px 10px;text-align:center}dt{font-size:12px;color:#a3b5ac}dd{margin:0;font-size:20px;font-weight:800;font-variant-numeric:tabular-nums}.jeu{position:relative;padding:0 10px}#grille{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#grille button{height:58px;padding:0;border:0;border-radius:12px;background:#1c2822;touch-action:manipulation;cursor:pointer}#grille button[data-etoile]{background:#ffd84d}#grille button[data-etoile]::after{content:'';display:block;width:34px;height:34px;margin:auto;background:#14201b;clip-path:polygon(50% 0,62% 35%,98% 35%,69% 57%,79% 91%,50% 70%,21% 91%,31% 57%,2% 35%,38% 35%)}button:focus-visible{outline:3px solid #41e08c;outline-offset:2px}#voile{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:12px;padding:10px;text-align:center;background:rgb(16 24 20/.9)}#voile[hidden]{display:none}#bilan{margin:0;font-size:18px}#go{min-height:50px;padding:0 28px;border:0;border-radius:10px;background:#41e08c;color:#14201b;font:800 17px 'Segoe UI',system-ui,sans-serif;cursor:pointer}.pied{min-height:34px;padding:7px 12px;text-align:center}#serie{color:#ffd84d}#alerte{color:#ffb09d}";
export function reglesDuJeu(code){
 const noms=["gagner","bonus","duree","record"],variables=["vies","secondes"];
 return "const __dire=self.postMessage.bind(self);\n"+code+"\n;self.onmessage=e=>{const [k,nom,args]=e.data;try{const table={"+variables.map(v=>v+":()=>typeof "+v+"==='undefined'?null:"+v).join(",")+","+noms.map(f=>f+":(...a)=>typeof "+f+"==='function'?"+f+"(...a):null").join(",")+"};__dire([k,table[nom](...args)]);}catch(x){__dire([k,null,String(x)]);}};";
}
export function jeuDocument(code){
 const sur=t=>t.replace(/</g,"\\u003c").replace(/\u2028|\u2029/g," ");
 return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob:; worker-src blob:; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'"><title>Attrape les étoiles</title><style>'+style+'</style></head><body><dl><div><dt>Points</dt><dd id="points">0</dd></div><div><dt>Vies</dt><dd id="vies">–</dd></div><div><dt>Temps</dt><dd id="temps">–</dd></div><div><dt>Niveau</dt><dd id="niveau">1</dd></div></dl><div class="jeu"><div id="grille"></div><div id="voile"><p id="bilan" role="status">Touche les étoiles avant qu’elles disparaissent.</p><button id="go" type="button">Jouer</button></div></div><div class="pied"><span id="serie"></span> <span id="alerte" role="status"></span></div><script>window.REGLES='+sur(JSON.stringify(reglesDuJeu(code)))+';('+jouer.toString()+')();</script></body></html>';
}

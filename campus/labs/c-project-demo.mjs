// Bounded reference models, independent of submitted source and grading.
const validInt=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
export function stockOperation(stock,{type=2,from=0,to=1,quantity=1}={}){
 if(!Array.isArray(stock)||stock.length>100||!stock.every(n=>validInt(n,0,100))||![type,from,to,quantity].every(Number.isInteger))throw RangeError("Invalid stock example");
 const after=[...stock],reject=reason=>({accepted:false,status:0,reason,after});
 if(![1,2,3].includes(type))return reject("Type inconnu");
 if(from<0||from>=stock.length||(type===3&&(to<0||to>=stock.length||to===from)))return reject("Indice invalide ou identique");
 if(quantity<=0)return reject("Quantité non positive");
 if((type===2||type===3)&&quantity>stock[from])return reject("Stock insuffisant");
 if(type===1&&quantity>100-stock[from]||type===3&&quantity>100-stock[to])return reject("Capacité dépassée");
 if(type===1)after[from]+=quantity;else{after[from]-=quantity;if(type===3)after[to]+=quantity;}
 return {accepted:true,status:1,reason:"Accepté",after};
}
export function scanModel(values,mode="sum",threshold=5){
 if(!Array.isArray(values)||values.length>100||!values.every(v=>validInt(v,-100,100))||!["sum","max","count"].includes(mode)||!validInt(threshold,-100,100)||mode==="max"&&!values.length)throw RangeError("Invalid scan");
 let result=mode==="max"?values[0]:0;const frames=values.map((v,index)=>{const before=result;result=mode==="sum"?result+v:mode==="max"?Math.max(result,v):result+Number(v<threshold);return {index,value:v,before,after:result};});return {result,frames};
}
export function exerciseModel(id,{a=6,b=3,c=1}={}){
 if(![a,b,c].every(v=>validInt(v,-100,100)))throw RangeError("Invalid parameters");
 let result,steps=[];
 switch(id){
 case "f19":result=a+b;steps=[a+" + "+b+" = "+result];break;
 case "f20":if(b<=0||a<0)throw RangeError("Positive carton size and nonnegative quantity required");result=a%b;steps=[Math.trunc(a/b)+" carton(s) complet(s)",result+" objet(s) restant(s)"];break;
 case "f21":result=Number(a>=30);steps=[a+" >= 30 : "+Boolean(result)];break;
 case "f22":result=Number(a>0&&b===1);steps=["places > 0 : "+(a>0),"inscrit == 1 : "+(b===1)];break;
 case "f18":case "c-budget":result=Number(a>=b&&c>0);steps=["budget >= prix : "+(a>=b),"stock > 0 : "+(c>0)];break;
 case "f23":if(a<0)throw RangeError("Nonnegative n required");{let total=0;for(let i=1;i<=a;i++){steps.push(total+" + "+i+" = "+(total+i));total+=i;}result=total;}break;
 case "f24":if(a<0)throw RangeError("Nonnegative n required");{let n=a,tours=0;while(n>=2){steps.push(n+" - 2 = "+(n-2));n-=2;tours++;}result=tours;}break;
 default:throw RangeError("Unknown exercise");
 }return {result,steps};
}
const simple=["f19","f20","f21","f22","f18","c-budget","f23","f24"],scans={"f26":"max","f27":"count","c-arrays":"sum"},stocks={f35:2,f36:1,f37:3,f38:1,f39:1};
export function mountCProjectDemo(root,id){
 if(!simple.includes(id)&&!Object.hasOwn(scans,id)&&!Object.hasOwn(stocks,id))return false;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;},isStock=Object.hasOwn(stocks,id),isScan=Object.hasOwn(scans,id);
 root.className="course-loop-demo course-project-demo";root.append(el("summary","Laboratoire interactif : "+(isStock?"gestion du stock":isScan?"parcours du tableau":"résolution du problème")),el("p","Modèle de référence. Ne remplace pas tes fonctions ni leurs tests réels."));
 const controls=el("div");controls.className="loop-controls";const code=el("pre"),readout=el("div");readout.className="loop-state";readout.setAttribute("role","status");root.append(controls,code,readout);
 let a=id==="f21"?30:id==="f18"||id==="c-budget"?20:6,b=id==="f22"?1:id==="f18"||id==="c-budget"?20:3,c=1,values=[3,8,2],threshold=5,count=3,stock=[8,95,2],from=0,to=1,quantity=3,type=stocks[id]||1,journal=[];
 function range(key,label,min,max,value,change){const wrap=el("label",label+" "),out=el("output",String(value)),input=el("input");input.type="range";input.min=min;input.max=max;input.value=value;input.dataset.projectParameter=key;input.addEventListener("input",()=>{out.textContent=input.value;change(Number(input.value));draw();});wrap.append(out,input);controls.append(wrap);}
 function select(key,label,options,value,change){const wrap=el("label",label+" "),input=el("select");input.dataset.projectParameter=key;for(const [v,t] of options){const o=el("option",t);o.value=String(v);input.append(o);}input.value=String(value);input.addEventListener("change",()=>{change(Number(input.value));draw();});wrap.append(input);controls.append(wrap);}
 if(isStock){
  if(id==="f38"||id==="f39")select("type","Type d’opération",[[1,"Réception"],[2,"Retrait"],...(id==="f39"?[[3,"Transfert"]]:[]),[0,"Inconnu"]],type,v=>type=v);
  range("from","Indice source / produit",-1,3,from,v=>from=v);if(id==="f37"||id==="f39")range("to","Indice destination",-1,3,to,v=>to=v);range("quantity","Quantité",-2,100,quantity,v=>quantity=v);
  const apply=el("button","Appliquer au stock"),reset=el("button","Réinitialiser");for(const btn of [apply,reset]){btn.type="button";btn.className="tutor-play-button";controls.append(btn);}apply.addEventListener("click",()=>{const m=stockOperation(stock,{type,from,to,quantity});stock=m.after;journal.push({type,status:m.status,reason:m.reason,state:[...stock]});if(journal.length>8)journal.shift();draw();});reset.addEventListener("click",()=>{stock=[8,95,2];journal=[];draw();});
 }else if(isScan){range("count","Taille",scans[id]==="max"?1:0,3,count,v=>count=v);for(let i=0;i<3;i++)range("value"+i,"Case "+i,-20,20,values[i],v=>values[i]=v);if(scans[id]==="count")range("threshold","Seuil",-20,20,threshold,v=>threshold=v);}
 else{const budget=id==="f18"||id==="c-budget";range("a",budget?"Budget":id==="f21"?"Température":id==="f22"?"Places":id==="f23"||id==="f24"?"n":"Quantité A",["f20","f23","f24"].includes(id)?0:-20,id==="f21"?50:100,a,v=>a=v);if(!["f21","f23","f24"].includes(id))range("b",budget?"Prix":id==="f22"?"Inscrit (1 = oui)":id==="f20"?"Taille du carton":"Quantité B",id==="f20"?1:0,id==="f22"?2:100,b,v=>b=v);if(budget)range("c","Stock",0,20,c,v=>c=v);}
 function draw(){readout.replaceChildren();
 if(isStock){const m=stockOperation(stock,{type,from,to,quantity});const name=type===1?"recevoir":type===2?"retirer":type===3?"transferer":"operation";code.textContent="/* Stock actuel : "+stock.join(", ")+" */\n"+(id==="f39"?"operation(stock, 3, "+type+", "+from+", "+to+", "+quantity+");":id==="f38"?"mouvement(stock, 3, "+type+", "+from+", "+quantity+");":name+"(stock, 3, "+from+", "+(type===3?to+", ":"")+quantity+");");const cells=el("div");cells.className="array-cells";stock.forEach((v,i)=>{const cell=el("div");cell.dataset.active=String(v!==m.after[i]);cell.append(el("small","Case "+i),el("strong",v+" → "+m.after[i]));cells.append(cell);});readout.append(cells,el("strong","Prévision : "+m.status+" · "+m.reason),el("p","Total actuel : "+stock.reduce((a,b)=>a+b,0)));if(journal.length){const list=el("ol");for(const j of journal)list.append(el("li","Statut "+j.status+" · "+j.reason+" · ["+j.state.join(", ")+"]"));readout.append(el("small","Derniers mouvements appliqués"),list);}
 }else if(isScan){const mode=scans[id],m=scanModel(values.slice(0,count),mode,threshold);code.textContent=mode==="max"?"int meilleur = valeurs[0];\nfor (i = 1; i < n; i++) {\n  if (valeurs[i] > meilleur) meilleur = valeurs[i];\n}":mode==="count"?"int compte = 0;\nfor (i = 0; i < n; i++) {\n  if (stock[i] < "+threshold+") compte++;\n}":"int total = 0;\nfor (i = 0; i < n; i++) total += tableau[i];";const list=el("ol");for(const frame of m.frames)list.append(el("li","Indice "+frame.index+" : "+frame.value+" · "+frame.before+" → "+frame.after));readout.append(list,el("strong","Résultat : "+m.result));
 }else{const m=exerciseModel(id,{a,b,c}),expr=id==="f19"?"return a + b;":id==="f20"?"return n % taille;":id==="f21"?"return t >= 30;":id==="f22"?"return places > 0 && inscrit == 1;":id==="f23"?"for (i = 1; i <= n; i++) total += i;":id==="f24"?"while (n >= 2) { n -= 2; tours++; }":"return budget >= prix && stock > 0;";code.textContent=expr;const list=el("ol");for(const s of m.steps)list.append(el("li",s));readout.append(list,el("strong","Résultat : "+m.result));}
 }
 draw();return true;
}

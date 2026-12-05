// Small reference models, not a C interpreter.
export function decisionModel({value=5,limit=5,operator=">=",second=true,mode="if"}={}){
 if(![value,limit].every(x=>Number.isInteger(x)&&x>=0&&x<=10)||typeof second!=="boolean"||!["if","else","and","or"].includes(mode)||!["<","<=",">",">=","==","!="].includes(operator))throw RangeError("Invalid decision parameters");
 const first=operator==="<"?value<limit:operator==="<="?value<=limit:operator===">"?value>limit:operator===">="?value>=limit:operator==="=="?value===limit:value!==limit;
 const secondEvaluated=mode==="and"?first:mode==="or"?!first:false;
 const result=mode==="and"?first&&second:mode==="or"?first||second:first;
 return {first,secondEvaluated,result,branch:result?"if":mode==="if"?"none":"else"};
}
export function arrayModel(values,index){
 if(!Array.isArray(values)||values.length<1||values.length>8||!values.every(x=>Number.isInteger(x)&&x>=0&&x<=20)||!Number.isInteger(index))throw RangeError("Invalid array parameters");
 const valid=index>=0&&index<values.length;
 return {length:values.length,index,valid,value:valid?values[index]:null,total:values.reduce((a,b)=>a+b,0),prefix:valid?values.slice(0,index+1).reduce((a,b)=>a+b,0):null};
}
export function mountLogicDemo(root,id){
 const modes={f10:"if",f11:"else",f12:"and",f13:"or",f25:"array"};
 if(!Object.hasOwn(modes,id))return false;
 const mode=modes[id],isArray=mode==="array",el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 root.className="course-loop-demo course-logic-demo";root.append(el("summary",isArray?"Laboratoire interactif : les indices du tableau":"Laboratoire interactif : les conditions"),el("p","Modèle de référence calculé. Ce n’est pas l’exécution de ton programme."));
 const controls=el("div");controls.className="loop-controls";const code=el("pre"),readout=el("div");readout.className="loop-state";readout.setAttribute("role","status");root.append(controls,code,readout);
 function range(key,label,min,max,value,change){const wrap=el("label",label+" "),out=el("output",String(value)),input=el("input");input.type="range";input.min=min;input.max=max;input.value=value;input.dataset.logicParameter=key;input.addEventListener("input",()=>{out.textContent=input.value;change(Number(input.value));draw();});wrap.append(out,input);controls.append(wrap);}
 const values=[3,8,2,6];let index=0,value=5,limit=5,operator=">=",second=true;
 if(isArray){
  values.forEach((v,i)=>range("cell"+i,"stock["+i+"]",0,20,v,n=>values[i]=n));range("index","Indice à lire",-1,4,0,n=>index=n);
 }else{
  range("value","Valeur",0,10,value,n=>value=n);range("limit","Seuil",0,10,limit,n=>limit=n);
  const label=el("label","Comparaison "),select=el("select");select.dataset.logicParameter="operator";for(const op of ["<","<=",">",">=","==","!="]){const o=el("option",op);o.value=op;select.append(o);}select.value=operator;select.addEventListener("change",()=>{operator=select.value;draw();});label.append(select);controls.append(label);
  if(mode==="and"||mode==="or"){const label=el("label"),input=el("input");input.type="checkbox";input.checked=true;input.dataset.logicParameter="second";input.addEventListener("change",()=>{second=input.checked;draw();});label.append(input,document.createTextNode("Deuxième condition vraie"));controls.append(label);}
 }
 function draw(){
  readout.replaceChildren();
  if(isArray){const m=arrayModel(values,index);code.textContent="int stock[4] = {"+values.join(", ")+"};\n/* Indice choisi : "+index+" */\n"+(m.valid?"printf(\"%d\", stock["+index+"]);":"/* Accès hors limites : ne pas exécuter. */");const cells=el("div");cells.className="array-cells";values.forEach((v,i)=>{const cell=el("div");cell.dataset.active=String(index===i);cell.append(el("small","Indice "+i),el("strong",String(v)));cells.append(cell);});readout.append(cells,el("strong",m.valid?"stock["+index+"] = "+m.value:"Indice hors limites : accès interdit"),el("p","Total : "+m.total+(m.valid?" · Somme jusqu’à cet indice : "+m.prefix:"")));
  }else{const m=decisionModel({value,limit,operator,second,mode}),compound=mode==="and"||mode==="or",expr="valeur "+operator+" "+limit+(compound?(mode==="and"?" && ":" || ")+(second?"1":"0"):"");code.textContent="int valeur = "+value+";\nif ("+expr+") {\n    printf(\"Oui\");\n}"+(mode==="if"?"":" else {\n    printf(\"Non\");\n}");readout.append(el("code",value+" "+operator+" "+limit+" → "+(m.first?"vrai":"faux")));if(compound)readout.append(el("p",m.secondEvaluated?"Deuxième condition évaluée : "+(second?"vraie":"fausse"):"Deuxième condition non évaluée (court-circuit)."));readout.append(el("strong","Condition finale : "+(m.result?"vraie":"fausse")),el("p",m.branch==="if"?"Branche if : affiche Oui.":m.branch==="else"?"Branche else : affiche Non.":"Aucun affichage."));
  }
 }
 draw();return true;
}

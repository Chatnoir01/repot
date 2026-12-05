// Deliberately bounded reference models: not a debugger or a C interpreter.
const integer=n=>Number.isInteger(n)&&n>=-20&&n<=20;
export function callModel(value){
 if(!integer(value))throw RangeError("Invalid argument");
 return {argument:value,parameter:value,local:value*2,returned:value*2,callerAfter:value};
}
export function stringModel(text,needle="a"){
 if(typeof text!=="string"||!/^[A-Za-z0-9 ]{0,8}$/.test(text)||typeof needle!=="string"||!/^[A-Za-z0-9 ]$/.test(needle))throw RangeError("Invalid ASCII example");
 return {length:text.length,capacity:text.length+1,occurrences:[...text].filter(c=>c===needle).length,bytes:[...text].map(c=>c.charCodeAt(0)).concat(0)};
}
export function pointerModel({a=3,b=8,delta=2,target="a",mode="read",alias=false}={}){
 if(![a,b,delta].every(integer)||!["a","b"].includes(target)||!["read","add","swap"].includes(mode)||typeof alias!=="boolean")throw RangeError("Invalid pointer example");
 const before={a,b},after={a,b};let returned=null;
 if(mode==="read")returned=before[target];
 else if(mode==="add"){after[target]+=delta;returned=after[target];}
 else if(!alias){after.a=b;after.b=a;}
 return {before,after,target,alias,returned};
}
export function mountMemoryDemo(root,id){
 const modes={f16:"call","c-functions":"call",f28:"length",f29:"search",f31:"read",f32:"add",f33:"swap"};
 if(!Object.hasOwn(modes,id))return false;
 const mode=modes[id],isString=mode==="length"||mode==="search",isCall=mode==="call",el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 root.className="course-loop-demo course-memory-demo";root.append(el("summary","Laboratoire interactif : "+(isCall?"appel de fonction":isString?"chaînes et octets":"pointeurs et valeurs")),el("p","Modèle de référence calculé. Ce n’est pas une exécution réelle ni une adresse physique."));
 const controls=el("div");controls.className="loop-controls";const code=el("pre"),readout=el("div");readout.className="loop-state";readout.setAttribute("role","status");root.append(controls,code,readout);
 let a=3,b=8,delta=2,target="a",alias=false,text="banana",needle="a",phase=0;
 function range(key,label,value,change){const wrap=el("label",label+" "),out=el("output",String(value)),input=el("input");input.type="range";input.min=-20;input.max=20;input.value=value;input.dataset.memoryParameter=key;input.addEventListener("input",()=>{out.textContent=input.value;change(Number(input.value));phase=0;draw();});wrap.append(out,input);controls.append(wrap);}
 function select(key,label,values,initial,change){const wrap=el("label",label+" "),input=el("select");input.dataset.memoryParameter=key;for(const value of values){const o=el("option",value);o.value=value;input.append(o);}input.value=initial;input.addEventListener("change",()=>{change(input.value);phase=0;draw();});wrap.append(input);controls.append(wrap);}
 if(isString){const wrap=el("label","Texte ASCII (8 caractères maximum) "),input=el("input");input.type="text";input.maxLength=8;input.value=text;input.dataset.memoryParameter="text";input.addEventListener("input",()=>{text=input.value.replace(/[^A-Za-z0-9 ]/g,"").slice(0,8);input.value=text;draw();});wrap.append(input);controls.append(wrap);if(mode==="search")select("needle","Caractère recherché",["a","b","n","A","0"," "],needle,v=>needle=v);
 }else if(isCall){range("a","Argument",a,v=>a=v);const nav=el("div");nav.className="loop-nav";for(const [i,label] of ["Appel","Calcul","Retour"].entries()){const btn=el("button",label);btn.type="button";btn.className="tutor-play-button";btn.dataset.memoryPhase=String(i);btn.addEventListener("click",()=>{phase=i;draw();});nav.append(btn);}controls.append(nav);
 }else{range("a","Valeur a",a,v=>a=v);range("b","Valeur b",b,v=>b=v);if(mode==="add")range("delta","Quantité à ajouter",delta,v=>delta=v);if(mode!=="swap")select("target","Pointeur p vers",["a","b"],target,v=>target=v);else{const wrap=el("label"),input=el("input");input.type="checkbox";input.dataset.memoryParameter="alias";input.addEventListener("change",()=>{alias=input.checked;draw();});wrap.append(input,document.createTextNode("Les deux pointeurs visent a"));controls.append(wrap);}}
 function cellGrid(items){const grid=el("div");grid.className="array-cells memory-cells";for(const item of items){const cell=el("div");cell.dataset.active=String(Boolean(item.active));cell.append(el("small",item.label),el("strong",String(item.value)));grid.append(cell);}return grid;}
 function draw(){
  readout.replaceChildren();
  if(isCall){const m=callModel(a);code.textContent="int doubler(int n) {\n    n = n * 2;\n    return n;\n}\n/* Dans l’appelant */\nint x = "+a+";\nint resultat = doubler(x);";readout.append(el("strong",["Appel : copie de x vers n","Calcul : n devient "+m.local,"Retour : resultat = "+m.returned][phase]),cellGrid([{label:"x (appelant)",value:m.argument},{label:"n (fonction)",value:phase===0?m.parameter:phase===1?m.local:"—",active:phase===1},{label:"resultat",value:phase===2?m.returned:"—",active:phase===2}]),el("p","x reste égal à "+m.callerAfter+" : le paramètre n est une copie. Après le retour, le paramètre n n’est plus accessible."));for(const btn of controls.querySelectorAll("[data-memory-phase]"))btn.setAttribute("aria-pressed",String(Number(btn.dataset.memoryPhase)===phase));
  }else if(isString){const m=stringModel(text,needle);code.textContent='char texte[] = "'+text+'";\n/* '+(mode==="search"?"Recherche de '"+needle+"'":"Longueur sans terminateur")+' */';readout.append(cellGrid(m.bytes.map((byte,i)=>({label:"["+i+"] · "+(byte===0?"\\0":String.fromCharCode(byte)===" "?"espace":String.fromCharCode(byte)),value:byte,active:byte===0}))),el("strong","Longueur : "+m.length+" octet(s)"),el("p","Capacité de ce tableau : "+m.capacity+" octet(s), terminateur nul compris."));if(mode==="search")readout.append(el("strong","Occurrences : "+m.occurrences));
  }else{const m=pointerModel({a,b,delta,target,mode,alias});const prefix="int a = "+a+", b = "+b+";\n";code.textContent=prefix+(mode==="swap"?"int *p = &a, *q = &"+(alias?"a":"b")+";\nint tmp = *p;\n*p = *q;\n*q = tmp;":"int *p = &"+target+";\n"+(mode==="read"?"int resultat = *p;":"*p += "+delta+";\nint resultat = *p;"));readout.append(el("strong",mode==="swap"?"p → a · q → "+(alias?"a":"b"):"p → "+target+" · *p = "+m.before[target]),cellGrid([{label:"a avant",value:m.before.a},{label:"b avant",value:m.before.b},{label:"a après",value:m.after.a,active:m.before.a!==m.after.a},{label:"b après",value:m.after.b,active:m.before.b!==m.after.b}]));if(mode!=="swap")readout.append(el("strong","Valeur retournée : "+m.returned));else readout.append(el("p",alias?"Même emplacement : l’échange laisse les valeurs inchangées.":"La variable temporaire préserve la première valeur."));readout.append(el("p","Les flèches représentent des références symboliques, pas des adresses mesurées."));}
 }
 draw();return true;
}

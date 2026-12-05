// Constrained, original C reference models. No learner code execution.
const bounded=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
export function arithmeticModel(a,b,op){
 if(!bounded(a,-20,20)||!bounded(b,-20,20)||!["+","-","*","/","%","+="].includes(op))throw RangeError("Invalid arithmetic");
 if((op==="/"||op==="%")&&b===0)return {valid:false,result:null,quotient:null,remainder:null};
 const quotient=b===0?null:Math.trunc(a/b)||0,remainder=b===0?null:a-quotient*b;
 return {valid:true,result:op==="+"||op==="+="?a+b:op==="-"?a-b:op==="*"?a*b:op==="/"?quotient:remainder,quotient,remainder};
}
export function consoleModel({first="Alpha",second="Beta",newline=true,comment=false}={}){
 if(![first,second].every(v=>typeof v==="string"&&/^[A-Za-z0-9 ]{0,16}$/.test(v))||typeof newline!=="boolean"||typeof comment!=="boolean")throw RangeError("Invalid console example");
 const before=first+(newline?"\n":""),after=before+(comment?"":second+"\n");
 return {before,after,lines:after.split("\n")};
}
const ids={f01:"print",f02:"newline",f03:"variable",f04:"comment",f05:"+",f06:"*",f07:"/",f08:"+=",f09:"%","c-hello":"print",f17:"parity"};
export function mountCBasicsDemo(root,id){
 if(!Object.hasOwn(ids,id))return false;
 const mode=ids[id],consoleMode=["print","newline","comment"].includes(mode),variable=mode==="variable",parity=mode==="parity",el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 root.className="course-loop-demo course-c-basics-demo";root.append(el("summary","Laboratoire interactif : "+(consoleMode?"sortie du terminal":variable?"variable entière":parity?"pair ou impair":"calcul entier")),el("p","Modèle de référence calculé. Ce n’est pas l’exécution de ton programme."));
 const controls=el("div");controls.className="loop-controls";const code=el("pre"),readout=el("div");readout.className="loop-state";readout.setAttribute("role","status");root.append(controls,code,readout);
 let a=mode==="*" ?7:mode==="/" ?9:mode==="%"?10:variable?18:mode==="+="?5:4,b=mode==="+"?7:mode==="/" ?2:3,first=mode==="print"?"Bonjour DEVLAB":mode==="comment"?"Actif":"Alpha",second=mode==="comment"?"Inactif":"Beta",newline=true,comment=mode!=="newline";
 function range(key,label,min,max,value,change){const wrap=el("label",label+" "),out=el("output",String(value)),input=el("input");input.type="range";input.min=min;input.max=max;input.value=value;input.dataset.basicParameter=key;input.addEventListener("input",()=>{out.textContent=input.value;change(Number(input.value));draw();});wrap.append(out,input);controls.append(wrap);}
 function text(key,label,value,change){const wrap=el("label",label+" "),input=el("input");input.type="text";input.maxLength=16;input.value=value;input.dataset.basicParameter=key;input.addEventListener("input",()=>{input.value=input.value.replace(/[^A-Za-z0-9 ]/g,"").slice(0,16);change(input.value);draw();});wrap.append(input);controls.append(wrap);}
 function toggle(key,label,value,change){const wrap=el("label"),input=el("input");input.type="checkbox";input.checked=value;input.dataset.basicParameter=key;input.addEventListener("change",()=>{change(input.checked);draw();});wrap.append(input,document.createTextNode(label));controls.append(wrap);}
 if(consoleMode){text("first","Premier message",first,v=>first=v);if(mode!=="print")text("second","Deuxième message",second,v=>second=v);toggle("newline","Retour à la ligne après le premier message",newline,v=>newline=v);if(mode==="comment")toggle("comment","Deuxième instruction en commentaire",comment,v=>comment=v);}
 else{range("a",variable?"Valeur de age":parity?"Nombre entier":mode==="*"? "Prix unitaire":"Première valeur",-20,20,a,v=>a=v);if(!variable&&!parity)range("b",mode==="*"?"Quantité":"Deuxième valeur",mode==="*"?0:-20,20,b,v=>b=v);}
 function draw(){readout.replaceChildren();
 if(consoleMode){const m=consoleModel({first,second,newline,comment});code.textContent='#include <stdio.h>\nint main(void) {\n    printf("'+first+(newline?'\\n':'')+'");'+(mode==="print"?"":'\n    '+(comment?"/* ":"")+'printf("'+second+'\\n");'+(comment?" */":""))+'\n    return 0;\n}';const terminal=el("pre",m.after||"(vide)");terminal.className="basic-terminal";readout.append(el("small","Sortie illustrée"),terminal,el("p",newline?"Le premier appel termine sa ligne.":"Le premier appel ne crée pas de nouvelle ligne."));if(mode==="comment")readout.append(el("p",comment?"Le commentaire n’est pas une instruction exécutée.":"Les deux instructions produisent une sortie."));
 }else if(variable){code.textContent='int age = '+a+';\nprintf("Age : %d\\n", age);';readout.append(el("strong","age = "+a),el("code","Age : "+a),el("p","%d est remplacé par la valeur entière de age."));
 }else if(parity){const m=arithmeticModel(a,2,"%");code.textContent='int n = '+a+';\nif (n % 2 == 0) printf("Pair");\nelse printf("Impair");';readout.append(el("code",a+" % 2 = "+m.result),el("strong",m.result===0?"Pair":"Impair"));}
 else{const m=arithmeticModel(a,b,mode);code.textContent=mode==="+="?"int score = "+a+";\nscore += "+b+";":"int a = "+a+", b = "+b+";\nint resultat = a "+mode+" b;";if(!m.valid){readout.append(el("strong","Division par zéro : opération interdite"),el("p","Le comportement est indéfini en C. Aucun résultat n’est calculé."));return;}readout.append(el("strong",mode==="+="?"score : "+a+" → "+m.result:"Résultat : "+m.result));if(mode==="/"||mode==="%")readout.append(el("code",a+" = "+m.quotient+" × "+b+" + ("+m.remainder+")"),el("p","Quotient tronqué vers zéro : "+m.quotient+" · Reste : "+m.remainder));}
 }
 draw();return true;
}

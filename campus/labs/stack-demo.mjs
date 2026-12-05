// Explicit, bounded call-stack model; does not execute learner code.
export function stackModel({mode="invoice",price=4,quantity=3,shipping=2,n=4}={}){
 if(!["invoice","factorial"].includes(mode)||![price,quantity,shipping].every(x=>Number.isInteger(x)&&x>=0&&x<=10)||!Number.isInteger(n)||n<0||n>6)throw RangeError("Invalid stack example");
 const stack=[],frames=[];let result=null;
 const capture=(caption,returned=null)=>frames.push({caption,stack:stack.map(x=>({...x})),returned,result});
 const push=(name,locals)=>{stack.push({name,locals:{...locals}});capture("Appel de "+name);};
 const pop=value=>{const frame=stack.pop();capture("Retour de "+frame.name+" : "+value,value);return value;};
 push("main",{});
 if(mode==="invoice"){
  push("facture",{prix:price,quantite:quantity,livraison:shipping});push("montant",{prix:price,quantite:quantity});
  const subtotal=pop(price*quantity);stack.at(-1).locals={...stack.at(-1).locals,montant:subtotal};capture("Montant reçu par facture",subtotal);
  result=pop(subtotal+shipping);
 }else{
  function fact(k){push("factorielle",{n:k});if(k===0)return pop(1);const child=fact(k-1);stack.at(-1).locals={n:k,retourEnfant:child};capture("Multiplication dans factorielle");return pop(k*child);}
  result=fact(n);
 }
 stack.at(-1).locals={resultat:result};capture("Résultat reçu par main",result);
 return {frames,result};
}
export function mountStackDemo(root,id){
 if(id!=="f30")return false;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 root.className="course-loop-demo course-stack-demo";root.append(el("summary","Laboratoire interactif : pile d’appels"),el("p","Modèle de référence. La pile est symbolique, pas une mesure de la mémoire réelle. La récursivité est une extension facultative."));
 const controls=el("div");controls.className="loop-controls";const code=el("pre"),readout=el("div");readout.className="loop-state";readout.setAttribute("role","status");root.append(controls,code,readout);
 const state={mode:"invoice",price:4,quantity:3,shipping:2,n:4};let frame=0,model;
 const select=el("select"),label=el("label","Exemple ");select.dataset.stackParameter="mode";for(const [v,t] of [["invoice","Facture et montant"],["factorial","Factorielle (récursivité)"]]){const o=el("option",t);o.value=v;select.append(o);}label.append(select);controls.append(label);
 const inputs=[];for(const [key,title,max] of [["price","Prix",10],["quantity","Quantité",10],["shipping","Livraison",10],["n","Argument n",6]]){const wrap=el("label",title+" "),out=el("output",String(state[key])),input=el("input");input.type="range";input.min=0;input.max=max;input.value=state[key];input.dataset.stackParameter=key;input.addEventListener("input",()=>{state[key]=Number(input.value);out.textContent=input.value;rebuild();});wrap.append(out,input);controls.append(wrap);inputs.push({key,wrap});}
 const nav=el("div");nav.className="loop-nav";const button=(title,fn)=>{const btn=el("button",title);btn.type="button";btn.className="tutor-play-button";btn.addEventListener("click",fn);nav.append(btn);return btn;};
 const back=button("← Précédent",()=>{frame=Math.max(0,frame-1);draw();}),next=button("Suivant →",()=>{frame=Math.min(model.frames.length-1,frame+1);draw();}),reset=button("Recommencer",()=>{frame=0;draw();});
 function draw(){const s=model.frames[frame];readout.replaceChildren(el("small","Étape "+(frame+1)+" / "+model.frames.length),el("strong",s.caption));const list=el("ol");list.className="call-stack";for(const [i,item] of [...s.stack].reverse().entries()){const li=el("li");li.dataset.active=String(i===0);li.append(el("strong",item.name),el("small",Object.entries(item.locals).map(([k,v])=>k+" = "+v).join(" · ")||"Aucune variable affichée"));list.append(li);}readout.append(list);if(s.returned!==null)readout.append(el("p","Valeur retournée : "+s.returned));if(s.result!==null)readout.append(el("p","Résultat final : "+s.result));back.disabled=reset.disabled=frame===0;next.disabled=frame===model.frames.length-1;}
 function rebuild(){model=stackModel(state);frame=0;for(const {key,wrap} of inputs)wrap.hidden=state.mode==="factorial"?key!=="n":key==="n";code.textContent=state.mode==="invoice"?"int montant(int prix, int quantite) {\n    return prix * quantite;\n}\nint facture(int prix, int quantite, int livraison) {\n    return montant(prix, quantite) + livraison;\n}\n/* Appel : facture("+state.price+", "+state.quantity+", "+state.shipping+") */":"int factorielle(int n) {\n    if (n == 0) return 1;\n    return n * factorielle(n - 1);\n}\n/* Appel : factorielle("+state.n+") */";draw();}
 select.addEventListener("change",()=>{state.mode=select.value;rebuild();});root.append(nav);rebuild();return true;
}

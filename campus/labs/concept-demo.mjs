// Reference models, never a trace of learner code.
export function basketModel(price,quantity){
 if(!Number.isInteger(price)||price<0||price>100||!Number.isInteger(quantity)||quantity<0||quantity>20)throw RangeError("Invalid basket");
 return {price,quantity,total:price*quantity};
}
export function stockModel(threshold){
 if(!Number.isInteger(threshold)||threshold<0||threshold>15)throw RangeError("Invalid threshold");
 return [0,3,5,8,12].map(quantity=>({quantity,kept:quantity<threshold}));
}
export function mountDemo(root,id){
 root.replaceChildren();root.hidden=!["python-total","python-stock","sql-stock"].includes(id);if(root.hidden)return;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 root.append(el("h3","Manipule la notion"),el("p","Modèle de référence interactif — ce n’est pas l’exécution de ton code."));
 const result=el("div");result.className="demo-result";result.setAttribute("role","status");
 function range(label,min,max,value,update){const wrap=el("label",label+" ");const out=el("output",String(value)),input=el("input");input.type="range";input.min=min;input.max=max;input.value=value;input.addEventListener("input",()=>{out.textContent=input.value;update();});wrap.append(out,input);root.append(wrap);return input;}
 if(id==="python-total"){
  let price,quantity;const render=()=>{const m=basketModel(Number(price.value),Number(quantity.value));result.textContent=m.price+" € × "+m.quantity+" = "+m.total+" €";};
  price=range("Prix unitaire",0,100,4,render);quantity=range("Quantité",0,20,3,render);root.append(result);render();
 }else{
  let threshold;const render=()=>{const rows=stockModel(Number(threshold.value));result.replaceChildren();for(const r of rows){const row=el("div");row.className="demo-stock-row";const mark=el("span",String(r.quantity));mark.dataset.kept=String(r.kept);row.append(mark,el("span",r.kept?"Retenu":"Écarté"));result.append(row);}result.append(el("p",rows.filter(r=>r.kept).length+" quantité(s) retenue(s)"));};
  threshold=range("Seuil strict",0,15,5,render);root.append(result);render();
 }
}

// A bounded reference model of integer counters, not a C interpreter.
export function loopModel({kind="for",start=1,bound=5,step=1,inclusive=false,wrongDirection=false}={}){
 if(!["for","while"].includes(kind)||![start,bound].every(n=>Number.isInteger(n)&&n>=0&&n<=10)||!Number.isInteger(step)||step<1||step>3||typeof inclusive!=="boolean"||typeof wrongDirection!=="boolean")throw RangeError("Invalid loop parameters");
 const descending=kind==="while",operator=descending?(inclusive?">=":">"):(inclusive?"<=":"<"),delta=(descending?-1:1)*step*(wrongDirection?-1:1),frames=[],output=[];
 const condition=n=>descending?(inclusive?n>=bound:n>bound):(inclusive?n<=bound:n<bound);
 let counter=start,terminated=false;for(let check=0;check<16;check++){const passes=condition(counter);frames.push({counter,passes,printed:passes?counter:null});if(!passes){terminated=true;break;}output.push(counter);counter+=delta;}
 return {kind,operator,delta,frames,output,terminated};
}
export function mountLoopDemo(root,id){
 if(!["f14","f15"].includes(id))return false;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;},kind=id==="f14"?"for":"while",state={kind,start:kind==="for"?1:3,bound:kind==="for"?5:0,step:1,inclusive:false,wrongDirection:false};let frame=0,model;
 root.className="course-loop-demo";root.append(el("summary","Laboratoire interactif : manipuler la boucle"));const note=el("p","Modèle de référence calculé. Ce n’est pas l’exécution de ton programme.");root.append(note);
 const controls=el("div");controls.className="loop-controls";root.append(controls);const code=el("pre"),readout=el("div"),status=el("p"),output=el("p");readout.className="loop-state";status.setAttribute("role","status");
 function range(key,label,min,max){const wrap=el("label",label+" "),out=el("output",String(state[key])),input=el("input");input.type="range";input.min=min;input.max=max;input.value=state[key];input.dataset.loopParameter=key;input.addEventListener("input",()=>{state[key]=Number(input.value);out.textContent=input.value;rebuild();});wrap.append(out,input);controls.append(wrap);}
 range("start","Départ",0,10);range("bound","Limite",0,10);range("step","Pas",1,3);
 function toggle(key,label){const wrap=el("label"),input=el("input");input.type="checkbox";input.dataset.loopParameter=key;input.addEventListener("change",()=>{state[key]=input.checked;rebuild();});wrap.append(input,document.createTextNode(label));controls.append(wrap);}
 toggle("inclusive","Inclure la limite (=)");toggle("wrongDirection","Inverser le sens de mise à jour");
 const nav=el("div");nav.className="loop-nav";const button=(text,action)=>{const b=el("button",text);b.type="button";b.className="tutor-play-button";b.addEventListener("click",action);nav.append(b);return b;};
 const back=button("← Précédent",()=>{frame=Math.max(0,frame-1);draw();}),next=button("Suivant →",()=>{frame=Math.min(model.frames.length-1,frame+1);draw();}),reset=button("Recommencer",()=>{frame=0;draw();});
 function draw(){const item=model.frames[frame];readout.replaceChildren(el("strong","Compteur : "+item.counter),el("code",item.counter+" "+model.operator+" "+state.bound+" → "+(item.passes?"vrai":"faux")),el("p",item.passes?"Le corps s’exécute, puis le compteur change de "+model.delta+".":"La condition est fausse : sortie de la boucle."));status.textContent="Test "+(frame+1)+" / "+model.frames.length;output.textContent="Sortie jusqu’ici : "+(model.output.slice(0,frame+1).join(" ")||"aucun affichage");back.disabled=frame===0;next.disabled=frame===model.frames.length-1;reset.disabled=frame===0;if(!model.terminated&&frame===model.frames.length-1)status.textContent+=" · Limite de 16 tests atteinte : le compteur s’éloigne de la condition d’arrêt."};
 function rebuild(){model=loopModel(state);frame=0;const update=(kind==="for"?"i":"n")+(model.delta>0?" += ":" -= ")+Math.abs(model.delta),v=kind==="for"?"i":"n",condition=v+" "+model.operator+" "+state.bound;code.textContent=kind==="for"?"for ("+v+" = "+state.start+"; "+condition+"; "+update+") {\n    printf(\"%d \", "+v+");\n}":"n = "+state.start+";\nwhile ("+condition+") {\n    printf(\"%d \", n);\n    "+update+";\n}";draw();}
 root.append(code,status,readout,output,nav);rebuild();return true;
}

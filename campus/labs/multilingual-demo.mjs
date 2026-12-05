// Parameterized examples of course rules, never execution of submitted code.
const inRange=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
export function sumModel(values,{sql=false}={}){
 if(!Array.isArray(values)||values.length>8||values.some(v=>!(sql&&v===null)&&!inRange(v,-20,20)))throw RangeError("Invalid values");
 let total=0,count=0;const frames=values.map((value,index)=>{const before=total;if(value!==null){total+=value;count++;}return {index,value,before,after:total};});
 return {frames,result:sql&&count===0?null:total,count};
}
export function leapModel(year){
 if(!inRange(year,1,9999))throw RangeError("Invalid year");
 const r4=year%4,r100=year%100,r400=year%400;
 return {r4,r100,r400,result:r400===0||(r4===0&&r100!==0)};
}
export function jsRule(id,value){
 if(id==="js-first"&&inRange(value,-20,20))return {result:value*2,steps:["n = "+value,"n * 2 = "+value*2]};
 if(id==="js-access"&&inRange(value,0,100))return {result:value>=18?"autorisé":"refusé",steps:[value+" >= 18 : "+(value>=18?"vrai":"faux")]};
 if(id==="js-scores"&&inRange(value,0,20))return {result:value>=16?"excellent":value>=10?"réussi":"à revoir",steps:[value+" >= 16 : "+(value>=16?"vrai":"faux"),...(value<16?[value+" >= 10 : "+(value>=10?"vrai":"faux")]:["Deuxième condition non évaluée"])]};
 throw RangeError("Invalid rule input");
}
export function messageModel(id,choice){
 if(!["default","Alice","Bob","empty"].includes(choice))throw RangeError("Invalid message choice");
 if(id==="python-hello"&&["default","empty"].includes(choice))return {argument:null,result:choice==="empty"?"":"Hello, World!"};
 if(id==="python-two-fer"){const argument=choice==="default"?"you":choice==="empty"?"":choice;return {argument,result:"One for "+argument+", one for me."};}
 throw RangeError("Invalid message");
}
export function mountMultilingualDemo(root,id){
 const supported=["js-first","js-access","js-cart","js-scores","python-leap","python-hello","python-two-fer","sql-total"];if(!supported.includes(id))return false;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;},isSum=id==="js-cart"||id==="sql-total",sql=id==="sql-total",isMessage=id==="python-hello"||id==="python-two-fer";
 root.className="course-loop-demo course-multilingual-demo";root.append(el("summary","Laboratoire interactif : "+(isSum?"accumuler les valeurs":id==="python-leap"?"les années bissextiles":isMessage?"valeur retournée":"évaluer la règle")),el("p","Modèle de référence calculé. Ce n’est pas l’exécution de ton programme."));
 const controls=el("div");controls.className="loop-controls";const code=el("pre"),readout=el("div");readout.className="loop-state";readout.setAttribute("role","status");root.append(controls,code,readout);
 let value=id==="js-access"?18:id==="js-scores"?14:4,year=1900,choice="default",count=3,values=[5,10,3],missing=[false,false,false];
 function range(key,label,min,max,initial,change){const wrap=el("label",label+" "),out=el("output",String(initial)),input=el("input");input.type="range";input.min=min;input.max=max;input.value=initial;input.dataset.multiParameter=key;input.addEventListener("input",()=>{out.textContent=input.value;change(Number(input.value));draw();});wrap.append(out,input);controls.append(wrap);return wrap;}
 function select(key,label,options,initial,change){const wrap=el("label",label+" "),input=el("select");input.dataset.multiParameter=key;for(const [v,t] of options){const o=el("option",t);o.value=v;input.append(o);}input.value=initial;input.addEventListener("change",()=>{change(input.value);draw();});wrap.append(input);controls.append(wrap);}
 const rowControls=[];
 if(isSum){range("count","Nombre de lignes",0,3,count,v=>count=v);for(let i=0;i<3;i++){const wrap=range("value"+i,"Valeur "+(i+1),-20,20,values[i],v=>values[i]=v);let nullWrap=null;if(sql){nullWrap=el("label");const input=el("input");input.type="checkbox";input.dataset.multiParameter="null"+i;input.addEventListener("change",()=>{missing[i]=input.checked;draw();});nullWrap.append(input,document.createTextNode("Ligne "+(i+1)+" : NULL"));controls.append(nullWrap);}rowControls.push({wrap,nullWrap});}}
 else if(id==="python-leap"){select("year","Année",["1800","1900","1996","2000","2024","2100","2400"].map(y=>[y,y]),String(year),v=>year=Number(v));}
 else if(isMessage){select("choice",id==="python-hello"?"Exemple de retour":"Argument",id==="python-hello"?[["default","Message attendu"],["empty","Chaîne vide"]]:[["default","Aucun argument"],["Alice","Alice"],["Bob","Bob"],["empty","Chaîne vide"]],choice,v=>choice=v);}
 else range("value",id==="js-access"?"Âge":id==="js-scores"?"Score":"Argument",id==="js-first"?-20:0,id==="js-access"?100:20,value,v=>value=v);
 function draw(){readout.replaceChildren();
  if(isSum){rowControls.forEach(({wrap,nullWrap},i)=>{wrap.hidden=i>=count||(sql&&missing[i]);if(nullWrap)nullWrap.hidden=i>=count;});const data=values.slice(0,count).map((v,i)=>sql&&missing[i]?null:v),m=sumModel(data,{sql});code.textContent=sql?"SELECT SUM(quantite) AS total FROM stock;\n-- Quantités : "+(data.map(v=>v===null?"NULL":v).join(", ")||"(aucune ligne)"):"let total = 0;\nfor (const prix of ["+data.join(", ")+"]) {\n    total += prix;\n}";const list=el("ol","");for(const frame of m.frames){const li=el("li",frame.value===null?"NULL ignoré":frame.before+" + "+frame.value+" = "+frame.after);list.append(li);}readout.append(list,el("strong","Résultat : "+(m.result===null?"NULL":m.result)));if(sql)readout.append(el("p","SUM ignore NULL ; sans valeur non nulle, SUM retourne NULL."));
  }else if(id==="python-leap"){const m=leapModel(year);code.textContent="year = "+year+"\nleap = year % 400 == 0 or (year % 4 == 0 and year % 100 != 0)";for(const [d,r] of [[4,m.r4],[100,m.r100],[400,m.r400]])readout.append(el("code",year+" % "+d+" = "+r));readout.append(el("strong","Résultat : "+(m.result?"True":"False")));
  }else if(isMessage){const m=messageModel(id,choice);code.textContent=id==="python-hello"?"def hello():\n    return "+JSON.stringify(m.result)+"\n\nmessage = hello()":"def two_fer(name=\"you\"):\n    return f\"One for {name}, one for me.\"\n\nmessage = two_fer("+(choice==="default"?"":JSON.stringify(m.argument))+")";if(m.argument!==null)readout.append(el("p","Paramètre name : "+JSON.stringify(m.argument)));readout.append(el("strong","Valeur retournée : "+JSON.stringify(m.result)),el("p","return transmet une valeur ; print l’affiche."));
  }else{const m=jsRule(id,value);code.textContent=id==="js-first"?"function doubler(n) {\n  return n * 2;\n}\ndoubler("+value+");":id==="js-access"?"function acces(age) {\n  if (age >= 18) return \"autorisé\";\n  return \"refusé\";\n}\nacces("+value+");":"function mention(score) {\n  if (score >= 16) return \"excellent\";\n  if (score >= 10) return \"réussi\";\n  return \"à revoir\";\n}\nmention("+value+");";for(const s of m.steps)readout.append(el("code",s));readout.append(el("strong","Résultat : "+m.result));}
 }
 draw();return true;
}

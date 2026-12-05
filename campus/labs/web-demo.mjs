// Constrained HTML/CSS teaching examples. Never parse or execute learner HTML.
const bounded=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
export function layoutModel({width=800,columns=3,breakpoint=550,gap=14,count=3}={}){
 if(!bounded(width,280,1000)||!bounded(columns,1,4)||!bounded(breakpoint,320,800)||!bounded(gap,0,24)||!bounded(count,1,8))throw RangeError("Invalid layout");
 const active=width<=breakpoint?1:columns;
 return {columns:active,rows:Math.ceil(count/active),cellWidth:(width-(active-1)*gap)/active,mobile:width<=breakpoint};
}
export function boxModel({width=160,padding=16,border=2,margin=8,sizing="content-box"}={}){
 if(!bounded(width,100,240)||!bounded(padding,0,24)||!bounded(border,0,4)||!bounded(margin,0,16)||!["content-box","border-box"].includes(sizing))throw RangeError("Invalid box");
 const outer=sizing==="content-box"?width+2*(padding+border):width;
 return {content:outer-2*(padding+border),outer,occupied:outer+2*margin};
}
export function anchorModel(target){
 if(!["projets","contact","absent"].includes(target))throw RangeError("Invalid anchor");
 return {href:"#"+target,found:target!=="absent"};
}
export function mountWebDemo(root,id){
 if(!["web-hero","web-cards","web-profile","web-dashboard"].includes(id))return false;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;},hero=id==="web-hero",profile=id==="web-profile",dashboard=id==="web-dashboard";
 root.className="course-loop-demo course-web-demo";root.append(el("summary","Laboratoire interactif : "+(hero?"HTML et modèle de boîte":profile?"structure et ancres":"grille responsive")),el("p","Aperçu de référence : le navigateur applique les styles de cet exemple, pas le code de ton projet."));
 const controls=el("div");controls.className="loop-controls";const code=el("pre"),readout=el("div");readout.className="loop-state";const status=el("p");status.setAttribute("role","status");root.append(controls,code,readout,status);
 const state={width:800,columns:3,breakpoint:dashboard?600:550,gap:14,count:dashboard?4:3,padding:16,border:2,margin:8,boxWidth:160,sizing:"content-box",target:"projets",tag:"h1"};
 function range(key,label,min,max){const wrap=el("label",label+" "),out=el("output",String(state[key])),input=el("input");input.type="range";input.min=min;input.max=max;input.value=state[key];input.dataset.webParameter=key;input.addEventListener("input",()=>{state[key]=Number(input.value);out.textContent=input.value;draw();});wrap.append(out,input);controls.append(wrap);}
 function select(key,label,options){const wrap=el("label",label+" "),input=el("select");input.dataset.webParameter=key;for(const value of options){const o=el("option",value);o.value=value;input.append(o);}input.value=state[key];input.addEventListener("change",()=>{state[key]=input.value;draw();});wrap.append(input);controls.append(wrap);}
 if(hero){select("tag","Balise du titre",["h1","p"]);range("boxWidth","Largeur CSS",100,240);range("padding","Padding",0,24);range("border","Bordure",0,4);range("margin","Marge",0,16);select("sizing","box-sizing",["content-box","border-box"]);}
 else if(profile)select("target","Destination du lien",["projets","contact","absent"]);
 else{range("width","Largeur de référence",280,1000);range("columns","Colonnes sur grand écran",1,4);range("breakpoint","Seuil mobile",320,800);range("gap","Espacement",0,24);range("count","Nombre de cartes",1,8);}
 function draw(){readout.replaceChildren();
  if(hero){const m=boxModel({width:state.boxWidth,padding:state.padding,border:state.border,margin:state.margin,sizing:state.sizing});code.textContent="<"+state.tag+">Mon projet</"+state.tag+">\n\n"+state.tag+" {\n  width: "+state.boxWidth+"px;\n  padding: "+state.padding+"px;\n  border: "+state.border+"px solid;\n  margin: "+state.margin+"px;\n  box-sizing: "+state.sizing+";\n}";const area=el("div");area.className="web-box-area";const box=el(state.tag,"Mon projet");box.className="web-example-box";box.style.boxSizing=state.sizing;box.style.width=state.boxWidth+"px";box.style.padding=state.padding+"px";box.style.borderWidth=state.border+"px";box.style.margin=state.margin+"px";area.append(box);readout.append(area);status.textContent="Contenu : "+m.content+" px · Bordure extérieure : "+m.outer+" px · Avec marge : "+m.occupied+" px. "+(state.tag==="h1"?"Titre principal sémantique.":"Paragraphe, pas titre principal.");
  }else if(profile){const m=anchorModel(state.target);code.textContent='<header>\n  <nav><a href="'+m.href+'">Destination</a></nav>\n</header>\n<main>\n  <section id="projets">Projets</section>\n  <section id="contact">Contact</section>\n</main>';const tree=el("div");tree.className="web-dom-tree";for(const [depth,tag,label] of [[0,"header","En-tête"],[1,"nav","Navigation"],[2,"a",m.href],[0,"main","Contenu principal"],[1,"section","id=projets"],[1,"section","id=contact"]]){const row=el("div",tag+" · "+label);row.style.paddingInlineStart=8+depth*14+"px";if(tag==="section"&&label==="id="+state.target)row.dataset.target="true";tree.append(row);}readout.append(tree);status.textContent=m.found?"Destination trouvée : "+m.href:"Aucune section ne correspond à "+m.href+".";
  }else{const m=layoutModel(state);code.textContent=".grid {\n  display: grid;\n  grid-template-columns: repeat("+state.columns+", 1fr);\n  gap: "+state.gap+"px;\n}\n@media (max-width: "+state.breakpoint+"px) {\n  .grid { grid-template-columns: 1fr; }\n}";const grid=el("div");grid.className="web-grid-preview";grid.style.gridTemplateColumns="repeat("+m.columns+", minmax(0, 1fr))";grid.style.gap=state.gap+"px";grid.style.width=state.width+"px";for(let i=0;i<state.count;i++){const card=el("article");card.append(el("small",dashboard?"INDICATEUR":"PROJET"),el("strong",String(i+1)));grid.append(card);}const viewport=el("div");viewport.className="web-preview-scroll";viewport.append(grid);readout.append(viewport);status.textContent=m.columns+" colonne(s) · "+m.rows+" ligne(s) · largeur théorique : "+m.cellWidth.toFixed(1)+" px par carte. "+(m.mobile?"Règle mobile active.":"Règle grand écran active.");}
 }
 draw();return true;
}

// Entraînement HTML et CSS : assembler, corriger, puis écrire. Rien n'est jugé sur le texte du code seul :
// les critères lisent la page vraiment affichée. Le code n'est relu que pour ses fermetures, que le navigateur répare en silence.
const voides=new Set(["br","hr","img","input","link","meta"]);
export function balisesFermees(source){
 const pile=[];let reste=source.replace(/<(\/?)([a-z][\w-]*)([^<>]*)>/gi,(_,fin,nom)=>{const n=nom.toLowerCase();if(fin){if(pile.pop()!==n)pile.push("?");}else if(!voides.has(n))pile.push(n);return "";});
 return !pile.length&&!/[<>]/.test(reste);
}
export const accoladesFermees=source=>{let n=0;for(const c of source){if(c==="{")n++;if(c==="}"&&--n<0)return false;if(n>1)return false;}return n===0&&source.includes("{");};
// Au clavier d'un téléphone, une majuscule, un accent ou une apostrophe droite ne sont pas des erreurs de HTML.
export const simple=t=>String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’']/g,"'").replace(/\s+/g," ").trim().toLowerCase();
const tous=(d,s)=>[...d.querySelectorAll(s)],contient=(d,s,t)=>tous(d,s).filter(e=>simple(e.textContent)===simple(t));
const style=(w,e,p)=>e?w.getComputedStyle(e)[p]:"",px=(w,e,p)=>parseFloat(style(w,e,p));

/* ---------- Critères ---------- */
export const fermees={texte:"Chaque balise ouverte est refermée",ok:(d,w,source)=>balisesFermees(source),aide:"Une balise de fin contient une barre : </p>. Elle porte le même nom que la balise ouverte."};
export const reglee={texte:"La règle s’ouvre et se ferme",ok:(d,w,source)=>accoladesFermees(source),aide:"Après le sélecteur, ouvre une accolade {. Ferme-la avec } à la fin de la règle."};
const noms={h1:"titre h1",p:"paragraphe p",button:"bouton"};
export const element=(b,t)=>({texte:`Un ${noms[b]} : ${t}`,ok:d=>contient(d,b,t).length===1,aide:`Le texte « ${t} » doit être entre <${b}> et </${b}>.`});
export const listeDe=l=>({texte:"Une liste ul : "+l.join(", "),ok:d=>tous(d,"ul").length===1&&[...tous(d,"ul")[0].children].map(e=>e.localName+simple(e.textContent)).join("|")===l.map(x=>"li"+simple(x)).join("|"),aide:"La liste s’ouvre avec <ul> et se ferme avec </ul>. Entre les deux, chaque élément a ses propres <li> et </li>."});
export const suit=(a,b,texte)=>({texte,ok:d=>{const x=d.querySelector(a),y=d.querySelector(b);return Boolean(x&&y&&!x.contains(y)&&!y.contains(x)&&x.compareDocumentPosition(y)&4);},aide:"L’ordre du code est l’ordre de la page. Ferme le premier élément avant d’ouvrir le suivant."});
const classeSur=(cl,t)=>({texte:`La classe ${cl} sur « ${t} »`,ok:d=>{const l=tous(d,"."+cl);return l.length===1&&simple(l[0].textContent)===simple(t);},aide:`La classe s’écrit dans la balise d’ouverture : class="${cl}". La balise de fin ne change pas.`});
export const vaut=(sel,p,v,texte,aide)=>({texte,ok:(d,w)=>tous(d,sel).length>0&&tous(d,sel).every(e=>style(w,e,p)===v),aide});
export const intact=(sel,qui,p,v)=>({texte:qui+" ne change pas",ok:(d,w)=>tous(d,sel).length>0&&tous(d,sel).every(e=>style(w,e,p)===v),aide:"La règle touche trop d’éléments. Choisis un sélecteur plus précis : avec un point, on vise une classe."});

/* ---------- Matière ---------- */
const sujets=[["Menu du jour","Soupe, plat et dessert.","Réserver"],["Mon groupe","Un concert chaque samedi.","Écouter"],["Club de judo","Cours le mardi et le jeudi.","S’inscrire"],["Ma ville","Un port et deux marchés.","Voir la carte"],["Chez Mimi","Ouvert tous les jours.","Commander"]];
const listes=[["Thé","Café","Jus"],["Pain","Lait","Miel"],["Guitare","Basse","Chant"],["Train","Vélo","Bus"]];
const produits=[["Thé","3 euros"],["Lampe","12 euros"],["Vélo","90 euros"],["Pizza","9 euros"]];
const couleurs=[["vert","green","rgb(0, 128, 0)"],["bleu","blue","rgb(0, 0, 255)"],["rouge","red","rgb(255, 0, 0)"],["violet","purple","rgb(128, 0, 128)"]];
const noir="rgb(0, 0, 0)",ecrit=(titre,texte,partie,x)=>({type:"page",langue:"web",titre,texte,partie,depart:"",symboles:partie==="css"?[".","{","}",":",";","-"]:["<",">","/","=",'"'],...x,exemple:()=>x.solution});
const assemble=(h,texte,partie,{solution,leurres,...x})=>{const lien=partie==="css"?" ":"";return {type:"assembler",langue:"web",titre:partie==="css"?"Assemble la règle":"Assemble le HTML",texte,partie,lien,pieces:solution,jetons:h.melange([...solution,...leurres]),...x,solution:solution.join(lien),presque:x.presque.join(lien),presquePieces:x.presque,exemple:()=>solution.join(lien)};};

export const competencesWeb={
 "ecrire-html":{lecon:"web",nom:"Écrire du HTML",creer(h,p){
  const [titre,phrase,action]=h.un(sujets),l=h.un(listes),[nom,prix]=h.un(produits),cl=h.un(["prix","promo"]);
  if(p===1)return h.un([
   ()=>{const [b,quoi,t]=h.un([["h1","le titre principal",titre],["p","un paragraphe",phrase],["button","un bouton",action]]),autre=b==="p"?"h1":"p";return assemble(h,`Écris ${quoi} : ${t}`,"html",{solution:[`<${b}>`,t,`</${b}>`],leurres:[`<${autre}>`,`</${autre}>`],presque:[`<${b}>`,t,`</${autre}>`],criteres:[element(b,t),fermees]});},
   ()=>ecrit("Répare la page","Une seule ligne est mal fermée, et tout devient énorme. Corrige-la.","html",{depart:`<h1>${titre}<h1>\n<p>${phrase}</p>`,criteres:[element("h1",titre),element("p",phrase),fermees],solution:`<h1>${titre}</h1>\n<p>${phrase}</p>`,presque:`<h1>${titre}\n<p>${phrase}</p>`}),
   ()=>ecrit("Change une balise","La première ligne doit devenir le titre principal de la page.","html",{depart:`<p>${titre}</p>\n<p>${phrase}</p>`,criteres:[element("h1",titre),element("p",phrase),fermees],solution:`<h1>${titre}</h1>\n<p>${phrase}</p>`,presque:`<h1>${titre}</p>\n<p>${phrase}</p>`})
  ])();
  if(p===2)return h.un([
   ()=>assemble(h,`Écris une liste avec deux éléments : ${l[0]}, puis ${l[1]}.`,"html",{solution:["<ul>","<li>",l[0],"</li>","<li>",l[1],"</li>","</ul>"],leurres:["<p>","</p>"],presque:["<li>",l[0],"</li>","<li>",l[1],"</li>"],criteres:[listeDe(l.slice(0,2)),fermees]}),
   ()=>ecrit("Ajoute une classe",`Donne la classe ${cl} au deuxième paragraphe, sans changer les textes.`,"html",{depart:`<p>${nom}</p>\n<p>${prix}</p>`,criteres:[classeSur(cl,prix),element("p",nom),fermees],solution:`<p>${nom}</p>\n<p class="${cl}">${prix}</p>`,presque:`<p class="${cl}">${nom}</p>\n<p>${prix}</p>`}),
   ()=>ecrit("Ajoute un bouton",`Sous le paragraphe, ajoute un bouton : ${action}`,"html",{depart:`<h1>${titre}</h1>\n<p>${phrase}</p>\n`,criteres:[element("button",action),suit("p","button","Le bouton vient après le paragraphe"),element("h1",titre),fermees],solution:`<h1>${titre}</h1>\n<p>${phrase}</p>\n<button>${action}</button>`,presque:`<h1>${titre}</h1>\n<p>${phrase}\n<button>${action}</button></p>`})
  ])();
  return h.un([
   ()=>ecrit("Écris le HTML",`Un titre principal : ${titre}\nPuis une liste : ${l.join(", ")}.`,"html",{criteres:[element("h1",titre),listeDe(l),suit("h1","ul","La liste vient après le titre"),fermees],solution:`<h1>${titre}</h1>\n<ul>\n  <li>${l.join("</li>\n  <li>")}</li>\n</ul>`,presque:`<h1>${titre}</h1>\n<ul>\n  ${l.join("\n  ")}\n</ul>`}),
   ()=>ecrit("Écris le HTML",`Un paragraphe : ${phrase}\nPuis un bouton : ${action}`,"html",{criteres:[element("p",phrase),element("button",action),suit("p","button","Le bouton vient après le paragraphe"),fermees],solution:`<p>${phrase}</p>\n<button>${action}</button>`,presque:`<button>${action}</button>\n<p>${phrase}</p>`}),
   ()=>ecrit("Écris le HTML",`Deux paragraphes : ${nom}, puis ${prix}. Le deuxième porte la classe ${cl}.`,"html",{criteres:[element("p",nom),element("p",prix),classeSur(cl,prix),fermees],solution:`<p>${nom}</p>\n<p class="${cl}">${prix}</p>`,presque:`<p>${nom}</p>\n<p>${prix}</p class="${cl}">`})
  ])();
 }},
 "ecrire-css":{lecon:"web",nom:"Écrire du CSS",creer(h,p){
  const [titre,,action]=h.un(sujets),[nom,prix]=h.un(produits),cl=h.un(["prix","promo"]),[mot,anglais,rgb]=h.un(couleurs),deux=`<p>${nom}</p>\n<p class="${cl}">${prix}</p>`,trois=`<h1>${titre}</h1>\n${deux}`,bouton=`<button>${action}</button>`,autres="p:not(."+cl+")";
  const enCouleur=(sel,qui)=>vaut(sel,"color",rgb,`${qui} en ${mot}`,`La couleur s’écrit color: ${anglais};`),propre=[`« ${prix} »`,`« ${nom} »`];
  const gros=vaut("."+cl,"fontSize","24px",propre[0]+" en 24px","La taille s’écrit font-size: 24px;"),gras=vaut("."+cl,"fontWeight","700",propre[0]+" en gras","Le gras s’écrit font-weight: bold;");
  if(p===1)return h.un([
   ()=>assemble(h,`Mets en ${mot} seulement « ${prix} ».`,"css",{html:deux,solution:["."+cl,"{","color:",anglais+";","}"],leurres:[cl,"p"],presque:["p","{","color:",anglais+";","}"],criteres:[enCouleur("."+cl,propre[0]),intact(autres,propre[1],"color",noir),reglee]}),
   ()=>assemble(h,`Mets en ${mot} tous les paragraphes, mais pas le titre.`,"css",{html:trois,solution:["p","{","color:",anglais+";","}"],leurres:[".p","h1"],presque:[".p","{","color:",anglais+";","}"],criteres:[enCouleur("p","Les deux paragraphes"),intact("h1","Le titre","color",noir),reglee]}),
   ()=>ecrit("Répare la règle",`Cette règle devrait mettre « ${prix} » en ${mot}. Elle ne fait rien : corrige-la.`,"css",{html:deux,depart:`${cl} {\n  color: ${anglais};\n}`,criteres:[enCouleur("."+cl,propre[0]),intact(autres,propre[1],"color",noir),reglee],solution:`.${cl} {\n  color: ${anglais};\n}`,presque:`p {\n  color: ${anglais};\n}`}),
   ()=>{const n=h.un([12,16,20]);return ecrit("Change une valeur",`Le bouton est trop serré. Passe son espace intérieur à ${n}px.`,"css",{html:bouton,depart:"button {\n  padding: 2px;\n}",criteres:[vaut("button","paddingTop",n+"px",`Un espace intérieur de ${n}px`,`Remplace seulement la valeur : padding: ${n}px;`),reglee],solution:`button {\n  padding: ${n}px;\n}`,presque:`button {\n  padding: ${n};\n}`});}
  ])();
  if(p===2)return h.un([
   ()=>assemble(h,`Mets « ${prix} » en 24px et en gras. L’autre texte ne change pas.`,"css",{html:deux,solution:["."+cl,"{","font-size:","24px;","font-weight:","bold;","}"],leurres:["p","color:"],presque:["p","{","font-size:","24px;","font-weight:","bold;","}"],criteres:[gros,gras,intact(autres,propre[1],"fontWeight","400"),reglee]}),
   ()=>ecrit("Écris la règle",`Mets « ${prix} » en ${mot} (${anglais}). L’autre texte ne change pas.`,"css",{html:deux,criteres:[enCouleur("."+cl,propre[0]),intact(autres,propre[1],"color",noir),reglee],solution:`.${cl} {\n  color: ${anglais};\n}`,presque:`.${cl} {\n  color = ${anglais};\n}`}),
   ()=>{const n=h.un([8,12,16]);return ecrit("Écris la règle",`Arrondis les coins du bouton : ${n}px.`,"css",{html:bouton,criteres:[vaut("button","borderTopLeftRadius",n+"px",`Des coins arrondis de ${n}px`,`Les coins s’arrondissent avec border-radius: ${n}px;`),reglee],solution:`button {\n  border-radius: ${n}px;\n}`,presque:`.button {\n  border-radius: ${n}px;\n}`});}
  ])();
  return h.un([
   ()=>ecrit("Écris deux règles",`Le titre en ${mot} (${anglais}). « ${prix} » en gras. Le reste ne change pas.`,"css",{html:trois,criteres:[enCouleur("h1","Le titre"),gras,intact("p","La couleur des paragraphes","color",noir),intact(autres,propre[1],"fontWeight","400"),reglee],solution:`h1 {\n  color: ${anglais};\n}\n.${cl} {\n  font-weight: bold;\n}`,presque:`h1 {\n  color: ${anglais};\n  .${cl} {\n    font-weight: bold;\n  }\n}`}),
   ()=>ecrit("Écris la règle",`Mets « ${prix} » en 24px, en gras et en ${mot} (${anglais}). L’autre texte ne change pas.`,"css",{html:deux,criteres:[gros,gras,enCouleur("."+cl,propre[0]),intact(autres,propre[1],"color",noir),reglee],solution:`.${cl} {\n  font-size: 24px;\n  font-weight: bold;\n  color: ${anglais};\n}`,presque:`.${cl} {\n  font-size: 24px\n  font-weight: bold;\n  color: ${anglais};\n}`}),
   ()=>ecrit("Écris la règle","Donne au bouton 12px d’espace intérieur, et des coins arrondis de 8px.","css",{html:bouton,criteres:[vaut("button","paddingTop","12px","Un espace intérieur de 12px","L’espace intérieur s’écrit padding: 12px;"),vaut("button","borderTopLeftRadius","8px","Des coins arrondis de 8px","Les coins s’arrondissent avec border-radius: 8px;"),reglee],solution:"button {\n  padding: 12px;\n  border-radius: 8px;\n}",presque:"button {\n  padding: 12px;\n}"})
  ])();
 }}
};
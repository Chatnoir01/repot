/* Garde-fou commun à toutes les pages qui lancent du C.
 * Le compilateur embarqué avance un pointeur d'un seul octet, quel que soit son type : p + 1, p++ ou *(t + 1)
 * lisent alors une mauvaise valeur sans prévenir. Seuls les pointeurs simples vers char sont justes.
 * pointeurDecale(source) rend le nom du premier pointeur avancé ainsi, ou null.
 */
"use strict";
function pointeurDecale(source){
 const net=String(source).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g,m=>m[0]==='"'?'""':m[0]==="'"?"0":" ").replace(/^[ \t]*#.*$/gm,"");
 const t=net.match(/[A-Za-z_]\w*|\d[\w.]*|\+\+|--|\+=|-=|->|[^\s\w]/g)||[];
 const types=new Set(["int","short","long","unsigned","signed","float","double","char","void","struct","const"]),estNom=x=>/^[A-Za-z_]/.test(x||"");
 const instructions=new Set(["return","else","do","case","sizeof"]);
 for(let i=0;i<t.length;i++)if(t[i]==="typedef"){let j=i+1;while(j<t.length&&t[j]!==";")j++;if(estNom(t[j-1]))types.add(t[j-1]);}
 const operande=x=>x===")"||x==="]"||/^\d/.test(x||"")||estNom(x)&&!types.has(x)&&!instructions.has(x);
 const fermer=(i,a,b)=>{let n=0;for(;i<t.length;i++){if(t[i]===a)n++;else if(t[i]===b&&--n===0)return i;}return t.length;};
 // Note chaque nom déclaré entre deux positions : true si l'avancer donnerait un résultat faux.
 const declarer=(debut,fin,noms)=>{
  for(let i=debut;i<fin;i++){
   if(!types.has(t[i])||t[i-1]==="typedef")continue;
   let octet=false;while(i<fin&&types.has(t[i])){if(t[i]==="char"||t[i]==="void")octet=true;if(t[i]==="struct")i++;i++;}
   for(;;){
    let niveaux=0;while(t[i]==="*"||t[i]==="const"){if(t[i]==="*")niveaux++;i++;}
    const nom=t[i];if(!estNom(nom)||types.has(nom)||t[i+1]==="("){i--;break;}
    i++;while(t[i]==="["){niveaux++;i=fermer(i,"[","]")+1;}
    noms.set(nom,niveaux>(octet?1:0));
    if(t[i]==="="){let n=0;for(;i<fin;i++){if("([{".includes(t[i]))n++;else if(")]}".includes(t[i]))n--;if(n<0||n===0&&(t[i]===","||t[i]===";"))break;}}
    if(t[i]!==","){break;}i++;
   }
  }
 };
 const chercher=(debut,fin,noms)=>{
  for(let i=debut;i<fin;i++){
   if(!noms.get(t[i])||t[i-1]==="."||t[i-1]==="->"||t[i+1]==="[")continue;
   let a=i-1,b=i+1;while(t[a]==="("&&t[b]===")"&&!operande(t[a-1])&&t[a-1]!=="sizeof"){a--;b++;}
   const avant=t[a],apres=t[b],vise=avant==="*"&&!operande(t[a-1]);
   if(apres==="++"||apres==="--")return t[i];
   if(vise||avant===")"&&types.has(t[a-1]))continue;
   if(["++","--","+"].includes(avant)||["+","-","+=","-="].includes(apres))return t[i];
  }
  return null;
 };
 const globaux=new Map();let debut=0;
 for(let i=0;i<t.length;i++){
  if(t[i]===";"){declarer(debut,i,t.slice(debut,i).includes("(")?new Map():globaux);debut=i+1;}
  else if(t[i]==="{"){
   const fin=fermer(i,"{","}");
   if(t[i-1]===")"){
    const noms=new Map(globaux);declarer(t.indexOf("(",debut)+1,i,noms);declarer(i+1,fin,noms);
    const nom=chercher(i+1,fin,noms);if(nom)return nom;debut=fin+1;
   }
   i=fin;
  }
 }
 return null;
}
const limitePointeur=nom=>"Limite de Campus : ce petit compilateur C ne sait pas avancer un pointeur ("+nom+" + 1). Il donnerait un résultat faux. En C, ton idée peut être juste. Ici, utilise une case numérotée, comme "+nom+"[1] ou "+nom+"[i].";

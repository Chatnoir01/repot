/* Campus C, première partie : préprocesseur, types et analyse du langage.
 * Transforme du C en arbre typé. La génération WebAssembly est dans generation.js.
 * Modèle de données identique à GCC sur un PC 64 bits : int 4 octets, long 8, pointeur 8, petit-boutiste.
 * Script classique : se charge par importScripts dans un Worker et par import dans Node.
 */
(function(racine){
"use strict";
const C=racine.CampusC=racine.CampusC||{};

class ErreurC extends Error{
 constructor(message,t,type="error"){super((t?.f&&t.f!=="programme.c"?t.f+":":"")+(t?.l||1)+":"+(t?.c||1)+": "+type+": "+message);this.name="ErreurC";this.ligne=t?.l||1;this.colonne=t?.c||1;this.limite=type==="limite";}
}
// Du C juste que ce compilateur ne sait pas traduire : à ne jamais présenter comme une erreur de l'élève.
const limite=(quoi,t)=>new ErreurC("Limite de Campus : "+quoi,t,"limite");
C.ErreurC=ErreurC;

/* ---------- Découpage en mots ---------- */
const encodeur=new TextEncoder(),PONCT=["...","<<=",">>=","->","++","--","<<",">>","<=",">=","==","!=","&&","||","+=","-=","*=","/=","%=","&=","|=","^=","##"];
const ECHAP={n:10,t:9,r:13,"0":0,a:7,b:8,f:12,v:11,e:27,"\\":92,"'":39,'"':34,"?":63};
function decouper(source,f){
 const s=String(source).replace(/\r\n?/g,"\n").replace(/\\\n/g,"\u0001"),r=[];let i=0,l=1,debut=0,espace=false,bol=true;
 const ici=()=>({l,c:i-debut+1,f}),octets=fin=>{
  const b=[],depart=ici();i++;
  for(;;){
   const x=s[i];if(x===undefined||x==="\n")throw new ErreurC(fin==='"'?"missing terminating \" character — il manque le guillemet \" qui ferme le texte":"missing terminating ' character — il manque l’apostrophe ' qui ferme le caractère",depart);
   if(x===fin){i++;return b;}
   if(x==="\u0001"){i++;l++;debut=i;continue;}
   if(x!=="\\"){const p=String.fromCodePoint(s.codePointAt(i));b.push(...encodeur.encode(p));i+=p.length;continue;}
   i++;const e=s[i];
   if(e==="x"){const m=/^[0-9a-fA-F]+/.exec(s.slice(i+1,i+9));if(!m)throw new ErreurC("\\x used with no following hex digits",ici());b.push(parseInt(m[0],16)&255);i+=1+m[0].length;}
   else if(/[0-7]/.test(e)){const m=/^[0-7]{1,3}/.exec(s.slice(i,i+3));b.push(parseInt(m[0],8)&255);i+=m[0].length;}
   else if(Object.hasOwn(ECHAP,e)){b.push(ECHAP[e]);i++;}
   else throw new ErreurC("unknown escape sequence: '\\"+e+"' — ce signe après \\ n’existe pas en C",ici());
  }
 };
 while(i<s.length){
  const x=s[i];
  if(x==="\n"){i++;l++;debut=i;bol=true;espace=true;continue;}
  if(x==="\u0001"){i++;l++;debut=i;espace=true;continue;}
  if(x===" "||x==="\t"||x==="\f"||x==="\v"||x==="\u00a0"||x==="\ufeff"){i++;espace=true;continue;}
  if(x==="/"&&s[i+1]==="/"){while(i<s.length&&s[i]!=="\n"){if(s[i]==="\u0001")l++;i++;}espace=true;continue;}
  if(x==="/"&&s[i+1]==="*"){const d=ici(),fin=s.indexOf("*/",i+2);if(fin<0)throw new ErreurC("unterminated comment — ce commentaire /* n’est jamais fermé par */",d);for(let k=i;k<fin;k++)if(s[k]==="\n"||s[k]==="\u0001"){l++;debut=k+1;}i=fin+2;espace=true;continue;}
  const t={...ici(),sp:espace,bol};espace=false;bol=false;let m;
  if(/[A-Za-z_]/.test(x)){m=/^\w+/.exec(s.slice(i,i+256));t.k="id";t.v=m[0];i+=m[0].length;}
  else if(/\d/.test(x)||x==="."&&/\d/.test(s[i+1]||"")){m=/^\.?\d(?:[eEpP][+-]|[\w.])*/.exec(s.slice(i,i+256));t.k="num";t.v=m[0];i+=m[0].length;}
  else if(x==='"'){const d=i;t.k="str";t.b=octets('"');t.v=s.slice(d,i);}
  else if(x==="'"){const d=i;t.k="chr";t.b=octets("'");t.v=s.slice(d,i);if(!t.b.length)throw new ErreurC("empty character constant — il n’y a rien entre les apostrophes",t);}
  else{
   const p=PONCT.find(p=>s.startsWith(p,i))||x;
   if(p.length===1&&!"{}()[];,<>=+-*/%&|^~!?:.#".includes(p)){const g="«»“”‘’".includes(p)?" — utilise les guillemets droits du clavier":"";throw new ErreurC("stray '"+String.fromCodePoint(s.codePointAt(i))+"' in program — ce signe n’existe pas en C"+g,t);}
   t.k="p";t.v=p;i+=p.length;
  }
  r.push(t);
 }
 return r;
}

/* ---------- Préprocesseur ---------- */
class Preprocesseur{
 constructor(fichiers,entetes){this.fichiers=fichiers;this.entetes=entetes;this.macros=new Map();this.vus=new Set();this.sortie=[];this.inclus=new Set();}
 lancer(nom){this.traiter(nom,this.fichiers[nom],0);const d=this.sortie.at(-1);this.sortie.push({k:"eof",v:"la fin du fichier",l:d?.l||1,c:(d?.c||0)+(d?.v?.length||1),f:nom});return this.sortie;}
 traiter(nom,source,prof){
  if(prof>12)throw new ErreurC("#include nested too deeply — ces fichiers s’incluent en boucle",{f:nom});
  const t=decouper(source,nom),pile=[];let i=0;const actif=()=>pile.every(x=>x.actif);
  while(i<t.length){
   if(!(t[i].bol&&t[i].v==="#"&&t[i].k==="p")){
    const d=i;i++;while(i<t.length&&!(t[i].bol&&t[i].v==="#"&&t[i].k==="p"))i++;
    if(actif())for(const x of this.etendre(t.slice(d,i)))this.sortie.push(x);
    continue;
   }
   const diese=t[i++],l=[];while(i<t.length&&!t[i].bol)l.push(t[i++]);
   const d=l.shift();if(!d)continue;
   if(d.v==="ifdef"||d.v==="ifndef"){const v=actif()&&this.macros.has(l[0]?.v)===(d.v==="ifdef");pile.push({actif:v,pris:v||!actif(),t:d});continue;}
   if(d.v==="if"){const v=actif()&&this.condition(l,d);pile.push({actif:v,pris:v||!actif(),t:d});continue;}
   if(d.v==="elif"||d.v==="else"){const x=pile.at(-1);if(!x)throw new ErreurC("#"+d.v+" without #if",d);if(x.pris)x.actif=false;else{x.actif=d.v==="else"||this.condition(l,d);x.pris=x.actif;}continue;}
   if(d.v==="endif"){if(!pile.pop())throw new ErreurC("#endif without #if",d);continue;}
   if(!actif())continue;
   if(d.v==="include")this.inclure(l,d,nom,prof);
   else if(d.v==="define")this.definir(l,d);
   else if(d.v==="undef")this.macros.delete(l[0]?.v);
   else if(d.v==="error")throw new ErreurC("#error "+l.map(x=>x.v).join(" "),d);
   else if(d.v!=="pragma"&&d.v!=="line"&&d.v!=="warning")throw new ErreurC("invalid preprocessing directive #"+d.v+(/^incl?u/.test(d.v)?" — le mot exact est #include":""),diese);
  }
  if(pile.length)throw new ErreurC("unterminated #"+pile.at(-1).t.v,pile.at(-1).t);
 }
 inclure(l,d,nom,prof){
  let cible,sys=false;if(l[0]?.k==="str")cible=l[0].v.slice(1,-1);
  else if(l[0]?.v==="<"){sys=true;cible=l.slice(1,l.findIndex(x=>x.v===">")).map(x=>x.v).join("");if(!l.some(x=>x.v===">"))throw new ErreurC("missing terminating > character — la ligne s’écrit #include <stdio.h>",d);}
  else throw new ErreurC("#include expects \"FILENAME\" or <FILENAME> — la ligne s’écrit #include <stdio.h>",d);
  if(!sys&&Object.hasOwn(this.fichiers,cible)){this.traiter(cible,this.fichiers[cible],prof+1);return;}
  if(!Object.hasOwn(this.entetes,cible)){
   if(/^(windows|conio|unistd|pthread|sys\/.*|signal|setjmp|graphics|curses|ncurses|SDL.*)(\.h)?$/.test(cible))throw limite("l’en-tête <"+cible+"> n’est pas disponible ici.",l[0]);
   throw new ErreurC(cible+": No such file or directory — vérifie le nom du fichier à inclure",l[0]);
  }
  if(this.vus.has(cible))return;this.vus.add(cible);this.inclus.add(cible);this.traiter("<"+cible+">",this.entetes[cible],prof+1);
 }
 definir(l,d){
  const n=l.shift();if(n?.k!=="id")throw new ErreurC("macro names must be identifiers",n||d);
  const m={corps:l,params:null,va:false};
  if(l[0]?.v==="("&&!l[0].sp){m.params=[];l.shift();while(l.length&&l[0].v!==")"){const p=l.shift();if(p.v==="..."){m.va=true;m.params.push("__VA_ARGS__");}else if(p.v!==",")m.params.push(p.v);}if(!l.length)throw new ErreurC("missing ')' in macro parameter list",n);l.shift();}
  if(m.corps[0])m.corps[0]={...m.corps[0],sp:false};
  this.macros.set(n.v,m);
 }
 etendre(liste){
  const sortie=[],pile=liste.slice().reverse();let tours=0;
  while(pile.length){
   const t=pile.pop();
   if(t.k!=="id"){sortie.push(t);continue;}
   if(t.v==="__LINE__"){sortie.push({...t,k:"num",v:String(t.l)});continue;}
   if(t.v==="__FILE__"){sortie.push({...t,k:"str",v:'"'+t.f+'"',b:[...encodeur.encode(t.f)]});continue;}
   const m=this.macros.get(t.v);if(!m||t.cache?.has(t.v)){sortie.push(t);continue;}
   if(++tours>200000)throw new ErreurC("macro trop longue à développer",t);
   const cache=new Set(t.cache||[]);cache.add(t.v);let corps;
   if(m.params){
    if(pile.at(-1)?.v!=="("){sortie.push(t);continue;}
    pile.pop();const args=[[]];let n=0;
    for(;;){const x=pile.pop();if(!x)throw new ErreurC("unterminated argument list invoking macro \""+t.v+"\"",t);if(x.v===")"&&x.k==="p"&&n===0)break;if(x.k==="p"&&"([{".includes(x.v))n++;if(x.k==="p"&&")]}".includes(x.v))n--;if(x.v===","&&x.k==="p"&&n===0&&!(m.va&&args.length===m.params.length))args.push([]);else args.at(-1).push(x);}
    if(m.params.length===0&&args.length===1&&!args[0].length)args.pop();if(m.va&&args.length===m.params.length-1)args.push([]);
    if(args.length!==m.params.length)throw new ErreurC("macro \""+t.v+"\" requires "+m.params.length+" arguments, but "+args.length+" given",t);
    corps=this.remplacer(m,args,t);
   }else corps=this.remplacer(m,[],t);
   for(let k=corps.length-1;k>=0;k--)pile.push({...corps[k],l:t.l,c:t.c,f:t.f,bol:false,cache:corps[k].cache?new Set([...corps[k].cache,...cache]):cache});
  }
  return sortie;
 }
 remplacer(m,args,t){
  const r=[],arg=x=>x?.k==="id"&&m.params?m.params.indexOf(x.v):-1;
  for(let i=0;i<m.corps.length;i++){
   const x=m.corps[i];
   if(x.v==="#"&&m.params&&arg(m.corps[i+1])>=0){const a=args[arg(m.corps[++i])],v=a.map((y,k)=>(k&&y.sp?" ":"")+y.v).join("");r.push({...x,k:"str",v:JSON.stringify(v),b:[...encodeur.encode(v)]});continue;}
   if(m.corps[i+1]?.v==="##"||x.v==="##"){
    if(x.v!=="##"){const k=arg(x);r.push(...(k>=0?args[k]:[x]));continue;}
    const s=m.corps[++i],k=arg(s),d=k>=0?args[k]:[s],g=r.pop();
    if(!g||!d.length){if(g)r.push(g);r.push(...d);continue;}
    const colle=decouper(g.v+d[0].v,t.f);r.push(...colle.map(y=>({...y,bol:false})),...d.slice(1));continue;
   }
   const k=arg(x);if(k>=0)r.push(...this.etendre(args[k]));else r.push(x);
  }
  return r;
 }
 condition(l,d){
  const p=[];for(let i=0;i<l.length;i++){if(l[i].v==="defined"){const par=l[i+1]?.v==="(",n=l[i+(par?2:1)];p.push({...l[i],k:"num",v:this.macros.has(n?.v)?"1":"0"});i+=par?3:1;}else p.push(l[i]);}
  const t=this.etendre(p);let i=0;const prio={"||":1,"&&":2,"|":3,"^":4,"&":5,"==":6,"!=":6,"<":7,">":7,"<=":7,">=":7,"<<":8,">>":8,"+":9,"-":9,"*":10,"/":10,"%":10};
  const mauvais=()=>new ErreurC("#"+d.v+" with invalid expression",d);
  const un=()=>{const x=t[i++];if(!x)throw mauvais();if(x.v==="!")return un()?0n:1n;if(x.v==="-")return -un();if(x.v==="+")return un();if(x.v==="~")return ~un();if(x.v==="("){const v=tern();if(t[i++]?.v!==")")throw mauvais();return v;}if(x.k==="num")return BigInt(x.v.replace(/[uUlL]+$/,""));if(x.k==="chr")return BigInt(x.b[0]);if(x.k==="id")return 0n;throw mauvais();};
  const bin=min=>{let a=un();while(t[i]&&prio[t[i].v]>=min){const o=t[i++].v,b=bin(prio[o]+1);if((o==="/"||o==="%")&&b===0n)throw new ErreurC("division by zero in #if",d);const f={"||":()=>a||b?1n:0n,"&&":()=>a&&b?1n:0n,"|":()=>a|b,"^":()=>a^b,"&":()=>a&b,"==":()=>a===b?1n:0n,"!=":()=>a!==b?1n:0n,"<":()=>a<b?1n:0n,">":()=>a>b?1n:0n,"<=":()=>a<=b?1n:0n,">=":()=>a>=b?1n:0n,"<<":()=>a<<b,">>":()=>a>>b,"+":()=>a+b,"-":()=>a-b,"*":()=>a*b,"/":()=>a/b,"%":()=>a%b};a=f[o]();}return a;};
  const tern=()=>{const a=bin(1);if(t[i]?.v!=="?")return a;i++;const b=tern();if(t[i++]?.v!==":")throw mauvais();const c=tern();return a?b:c;};
  const v=tern();if(i<t.length)throw mauvais();return v!==0n;
 }
}

/* ---------- Types ---------- */
const ent=(nom,taille,signe,rang)=>Object.freeze({k:"int",nom,taille,signe,rang});
const T={vide:Object.freeze({k:"void",nom:"void",taille:1}),bool:ent("_Bool",1,false,0),char:ent("char",1,true,1),schar:ent("signed char",1,true,1),uchar:ent("unsigned char",1,false,1),short:ent("short",2,true,2),ushort:ent("unsigned short",2,false,2),int:ent("int",4,true,3),uint:ent("unsigned int",4,false,3),long:ent("long",8,true,4),ulong:ent("unsigned long",8,false,4),llong:ent("long long",8,true,5),ullong:ent("unsigned long long",8,false,5),
 float:Object.freeze({k:"flt",nom:"float",taille:4,rang:1}),double:Object.freeze({k:"flt",nom:"double",taille:8,rang:2}),ldouble:Object.freeze({k:"flt",nom:"long double",taille:16,rang:3})};
const ptr=to=>({k:"ptr",to,taille:8}),tab=(of,len,vla)=>({k:"arr",of,len,vla}),estEnt=t=>t.k==="int",estNum=t=>t.k==="int"||t.k==="flt",estPtr=t=>t.k==="ptr",scalaire=t=>estNum(t)||estPtr(t),agregat=t=>t.k==="struct"||t.k==="arr";
const estCar=t=>t.k==="int"&&t.taille===1&&t.rang===1;
function taille(t,ici){
 if(t.k==="arr"){if(t.len===null||t.len===undefined)throw new ErreurC("array size missing — il manque la taille du tableau",ici);return t.len*taille(t.of,ici);}
 if(t.k==="struct"){if(!t.def.complet)throw new ErreurC("storage size isn't known — la structure « "+(t.def.nom||"?")+" » n’est pas encore décrite ici",ici);return t.def.taille;}
 if(t.k==="fn")return 1;return t.taille;
}
const alignement=t=>t.k==="arr"?alignement(t.of):t.k==="struct"?t.def.align:t.taille;
function nomType(t){
 const q=t.cst?"const ":"";
 if(t.k==="ptr"){if(t.to.k==="fn")return nomType(t.to.ret)+" (*)("+t.to.params.map(p=>nomType(p.t)).join(", ")+")";return nomType(t.to)+(t.to.k==="ptr"?"*":" *");}
 if(t.k==="arr"){let n="",x=t;while(x.k==="arr"){n+="["+(x.len??"")+"]";x=x.of;}return nomType(x)+n;}
 if(t.k==="struct")return q+(t.def.union?"union ":"struct ")+(t.def.nom||"(sans nom)");
 if(t.k==="fn")return nomType(t.ret)+" ("+t.params.map(p=>nomType(p.t)).join(", ")+")";
 return q+(t.enum?"enum":t.nom);
}
function memes(a,b){
 if(a===b)return true;if(a.k!==b.k)return false;
 if(a.k==="ptr")return memes(a.to,b.to);
 if(a.k==="arr")return memes(a.of,b.of)&&(a.len==null||b.len==null||a.len===b.len);
 if(a.k==="struct")return a.def===b.def;
 if(a.k==="fn")return memes(a.ret,b.ret)&&(a.libre||b.libre||a.params.length===b.params.length&&a.va===b.va&&a.params.every((p,i)=>memes(p.t,b.params[i].t)));
 if(a.k==="void")return true;return a.taille===b.taille&&a.signe===b.signe&&a.rang===b.rang;
}
const promu=t=>t.k==="int"&&t.rang<3?T.int:t.k==="int"&&t.enum?T.int:t;
function commun(a,b){
 if(a.k==="flt"||b.k==="flt"){const x=a.k==="flt"?a:b,y=a.k==="flt"&&b.k==="flt"?b:x;return x.rang>=y.rang?T[{1:"float",2:"double",3:"ldouble"}[x.rang]]:T[{1:"float",2:"double",3:"ldouble"}[y.rang]];}
 a=promu(a);b=promu(b);if(a.signe===b.signe)return a.rang>=b.rang?a:b;
 const u=a.signe?b:a,s=a.signe?a:b;if(u.rang>=s.rang)return u;if(s.taille>u.taille)return s;return s.rang===4?T.ulong:T.ullong;
}
const ajuster=(v,t)=>t.rang===0?(v?1n:0n):t.signe?BigInt.asIntN(t.taille*8,v):BigInt.asUintN(t.taille*8,v);

/* ---------- Constantes calculées avant l'exécution ---------- */
function plier(e){
 if(!e)return null;if(e.o==="num")return e;const nb=(t,v)=>({o:"num",t,v,l:e.l});
 if(e.o==="conv"){const a=plier(e.e);if(!a)return null;return convNum(a,e.t,nb);}
 if(e.o==="un"){const a=plier(e.e);if(!a)return null;if(e.p==="!")return nb(T.int,Number(a.v)===0?1n:0n);if(e.t.k==="flt")return e.p==="-"?nb(e.t,-a.v):null;return nb(e.t,ajuster(e.p==="-"?-a.v:~a.v,e.t));}
 if(e.o==="et"||e.o==="ou"){const a=plier(e.a);if(!a)return null;const va=Number(a.v)!==0;if(e.o==="et"&&!va)return nb(T.int,0n);if(e.o==="ou"&&va)return nb(T.int,1n);const b=plier(e.b);return b&&nb(T.int,Number(b.v)!==0?1n:0n);}
 if(e.o==="cond"){const c=plier(e.c);if(!c)return null;return plier(Number(c.v)!==0?e.a:e.b);}
 if(e.o==="bin"){
  const a=plier(e.a),b=a&&plier(e.b);if(!b)return null;const x=a.v,y=b.v;
  switch(e.p){case"==":return nb(T.int,x===y?1n:0n);case"!=":return nb(T.int,x!==y?1n:0n);case"<":return nb(T.int,x<y?1n:0n);case">":return nb(T.int,x>y?1n:0n);case"<=":return nb(T.int,x<=y?1n:0n);case">=":return nb(T.int,x>=y?1n:0n);}
  if(e.t.k==="flt"){const v={"+":x+y,"-":x-y,"*":x*y,"/":x/y}[e.p];return nb(e.t,e.t.rang===1?Math.fround(v):v);}
  if((e.p==="/"||e.p==="%")&&y===0n)return null;const n=BigInt(e.t.taille*8);
  const f={"+":()=>x+y,"-":()=>x-y,"*":()=>x*y,"/":()=>x/y,"%":()=>x%y,"&":()=>x&y,"|":()=>x|y,"^":()=>x^y,"<<":()=>x<<((y%n+n)%n),">>":()=>x>>((y%n+n)%n)}[e.p];
  return nb(e.t,ajuster(f(),e.t));
 }
 return null;
}
function convNum(a,t,nb){
 if(estEnt(t)){if(a.t.k==="flt"){if(!Number.isFinite(a.v))return null;return nb(t,t.rang===0?(a.v?1n:0n):ajuster(BigInt(Math.trunc(a.v)),t));}return nb(t,ajuster(a.v,t));}
 if(t.k==="flt"){const v=Number(a.v);return nb(t,t.rang===1?Math.fround(v):v);}
 if(estPtr(t)&&a.t.k!=="flt")return nb(t,BigInt.asUintN(32,a.v));return null;
}

/* ---------- Analyse ---------- */
const MOTS_TYPE=new Set(["void","char","short","int","long","float","double","signed","unsigned","_Bool","struct","union","enum"]),QUALIFS=new Set(["const","volatile","restrict","register","auto","extern","static","typedef","inline","_Noreturn","__inline"]);
const RESERVES=new Set([...MOTS_TYPE,...QUALIFS,"if","else","while","do","for","switch","case","default","break","continue","return","goto","sizeof"]);
const PRIO={"||":1,"&&":2,"|":3,"^":4,"&":5,"==":6,"!=":6,"<":7,">":7,"<=":7,">=":7,"<<":8,">>":8,"+":9,"-":9,"*":10,"/":10,"%":10};
class Unite{
 constructor(jetons,prog){this.t=jetons;this.i=0;this.prog=prog;this.portees=[{s:new Map(),e:new Map()}];this.fonction=null;this.boucles=0;this.choix=null;this.prof=0;}
 get j(){return this.t[this.i];}
 est(v){const j=this.t[this.i];return j.v===v&&(j.k==="p"||j.k==="id");}
 si(v){if(this.est(v)){this.i++;return true;}return false;}
 err(m,t=this.j){return new ErreurC(m,t);}
 avertir(m,t=this.j){const f=t.f&&t.f!=="programme.c"?t.f+":":"",a=f+t.l+":"+t.c+": warning: "+m;if(!String(t.f||"").startsWith("<")&&!this.prog.avertissements.includes(a))this.prog.avertissements.push(a);}
 veut(v,quoi){
  if(this.si(v))return this.t[this.i-1];const j=this.j,avant=this.t[this.i-1],mot=j.k==="eof"?"end of input":"'"+j.v+"'";
  const aide={";":"il manque un point-virgule ; à la fin de l’instruction",")":"il manque une parenthèse )","}":"il manque une accolade }","]":"il manque un crochet ]","(":"il manque une parenthèse (","{":"il manque une accolade {",",":"il manque une virgule"}[v]||"il manque "+v;
  // Le point-virgule oublié se corrige sur la ligne d'avant : c'est elle qu'on montre.
  throw this.err("expected '"+v+"' before "+mot+" — "+(quoi||aide),v===";"&&avant&&avant.l<j.l?{...avant,c:avant.c+avant.v.length}:j);
 }
 chercher(n){for(let i=this.portees.length-1;i>=0;i--){const s=this.portees[i].s.get(n);if(s)return s;}return null;}
 etiquette(n,toutes=true){for(let i=this.portees.length-1;i>=0;i--){const s=this.portees[i].e.get(n);if(s)return s;if(!toutes)break;}return null;}
 entrer(){this.portees.push({s:new Map(),e:new Map()});this.prof++;}
 sortir(){this.portees.pop();this.prof--;}
 debutType(j=this.j){return j.k==="id"&&(MOTS_TYPE.has(j.v)||QUALIFS.has(j.v)||this.chercher(j.v)?.k==="typedef");}

 specificateurs(){
  const s={stock:null,cst:false},c={},d=this.j;let t=null,n=0;
  for(;;){
   const j=this.j;if(j.k!=="id")break;
   if(QUALIFS.has(j.v)){if(j.v==="const")s.cst=true;else if(["typedef","extern","static"].includes(j.v))s.stock=j.v;this.i++;continue;}
   if(j.v==="struct"||j.v==="union"){this.i++;t=this.structure(j.v==="union");n++;continue;}
   if(j.v==="enum"){this.i++;t=this.enumeration();n++;continue;}
   if(MOTS_TYPE.has(j.v)){c[j.v]=(c[j.v]||0)+1;n++;this.i++;continue;}
   if(!n){const x=this.chercher(j.v);if(x?.k==="typedef"){t=x.t;n++;this.i++;continue;}}
   break;
  }
  if(!t){
   if(!n)throw this.inconnu(d);const u=c.unsigned,sg=c.signed;
   if(c.void)t=T.vide;else if(c._Bool)t=T.bool;else if(c.char)t=u?T.uchar:sg?T.schar:T.char;else if(c.short)t=u?T.ushort:T.short;
   else if(c.float)t=T.float;else if(c.double)t=c.long?T.ldouble:T.double;else if(c.long>1)t=u?T.ullong:T.llong;else if(c.long)t=u?T.ulong:T.long;else t=u?T.uint:T.int;
  }
  if(s.cst)t={...t,cst:true};s.t=t;return s;
 }
 inconnu(j){
  if(j.k==="id"&&!RESERVES.has(j.v)){const p=proche(j.v,["int","char","float","double","void","return","printf","scanf","while","for","if","else","struct","long",...this.noms()]);return this.err("'"+j.v+"' undeclared or unknown type name — le nom « "+j.v+" » n’est pas connu ici"+(p?". Voulais-tu écrire « "+p+" » ?":""),j);}
  return this.err("expected a type before "+(j.k==="eof"?"end of input":"'"+j.v+"'")+(j.v==="}"?" — il y a une accolade } de trop":""),j);
 }
 noms(){const r=[];for(const p of this.portees)for(const [n,s] of p.s)if(!s.interne)r.push(n);return r;}
 structure(union){
  const nom=this.j.k==="id"?this.t[this.i++].v:null,ici=this.t[this.i-1];let x=nom?this.etiquette(nom,!this.est("{")&&!this.est(";")):null;
  if(!x){x={k:"struct",def:{nom,union,complet:false,champs:[],taille:0,align:1}};if(nom)this.portees.at(-1).e.set(nom,x);}
  if(!this.si("{")){if(!nom)throw this.err("expected '{' — une structure sans nom doit avoir ses champs");return x;}
  const d=x.def;if(d.complet)throw this.err("redefinition of 'struct "+nom+"' — cette structure est déjà décrite",ici);
  let off=0,fin=0;
  while(!this.est("}")){
   if(this.j.k==="eof")this.veut("}");
   const s=this.specificateurs();
   if(this.est(";")&&s.t.k==="struct"){const a=alignement(s.t);off=union?0:Math.ceil(off/a)*a;d.champs.push({nom:null,t:s.t,off});d.align=Math.max(d.align,a);const n=taille(s.t,this.j);fin=Math.max(fin,off+n);if(!union)off+=n;this.i++;continue;}
   do{
    const r=this.declarateur(s.t);if(!r.nom)throw this.err("expected a field name — il manque le nom du champ");
    if(this.est(":"))throw limite("les champs de bits (nom : nombre) ne sont pas encore pris en charge.",this.j);
    if(d.champs.some(c=>c.nom===r.nom))throw this.err("duplicate member '"+r.nom+"' — ce champ existe déjà",r.j);
    const souple=r.t.k==="arr"&&r.t.len===null&&!r.t.vla;if(r.t.vla)throw this.err("a field cannot have a variable size — la taille d’un champ doit être un nombre fixe",r.j);
    const a=alignement(r.t),n=souple?0:taille(r.t,r.j);if(r.t.k==="fn")throw this.err("field '"+r.nom+"' declared as a function",r.j);
    off=union?0:Math.ceil(off/a)*a;d.champs.push({nom:r.nom,t:r.t,off});d.align=Math.max(d.align,a);fin=Math.max(fin,off+n);if(!union)off+=n;
   }while(this.si(","));
   this.veut(";");
  }
  this.veut("}");d.taille=Math.ceil(fin/d.align)*d.align;d.complet=true;return x;
 }
 enumeration(){
  const nom=this.j.k==="id"?this.t[this.i++].v:null,t={...T.uint,signe:true,nom:"int",enum:true};
  if(!this.si("{")){const x=this.etiquette(nom);if(!x)throw this.err("unknown enum '"+nom+"' — cette énumération n’est pas décrite avant");return x;}
  let v=0n;while(!this.est("}")){const j=this.j;if(j.k!=="id")throw this.err("expected identifier before '"+j.v+"'");this.i++;if(this.si("="))v=this.constante("enum").v;this.poser(j.v,{k:"const",nom:j.v,t:T.int,v,j});v++;if(!this.si(","))break;}
  this.veut("}");if(nom)this.portees.at(-1).e.set(nom,t);return t;
 }
 constante(quoi){const j=this.j,e=plier(this.rv(this.conditionnelle()));if(!e||typeof e.v!=="bigint")throw this.err("expression is not a constant integer — il faut ici un nombre entier fixe ("+quoi+")",j);return e;}
 poser(n,s){
  const p=this.portees.at(-1),a=p.s.get(n);
  if(a&&!(a.k==="var"&&s.k==="var"&&(a.glob&&s.glob)&&(a.extern||s.extern||!a.init||!s.init)&&memes(a.t,s.t))&&!(a.k==="fn"&&s.k==="fn"&&memes(a.t,s.t))&&!(a.k==="typedef"&&s.k==="typedef"&&memes(a.t,s.t)))throw this.err(a.k==="fn"&&s.k==="fn"?"conflicting types for '"+n+"' — cette fonction a déjà été annoncée autrement, ligne "+a.j?.l:"redeclaration of '"+n+"' — le nom « "+n+" » existe déjà ici. Pour changer sa valeur, n’écris pas son type une deuxième fois",s.j);
  p.s.set(n,s);return s;
 }
 declarateur(base){
  while(this.si("*")){base=ptr(base);while(this.j.k==="id"&&["const","volatile","restrict"].includes(this.j.v)){if(this.j.v==="const")base={...base,cst:true};this.i++;}}
  if(this.est("(")){
   const s=this.t[this.i+1];
   if(s.v==="*"||s.v==="("||s.k==="id"&&!this.debutType(s)){
    this.i++;const d=this.i;let n=1;while(n){const j=this.t[this.i++];if(!j||j.k==="eof")throw this.err("expected ')'",s);if(j.k==="p"&&j.v==="(")n++;if(j.k==="p"&&j.v===")")n--;}
    const t=this.suffixes(base),fin=this.i;this.i=d;const r=this.declarateur(t);this.veut(")");this.i=fin;return r;
   }
  }
  let nom=null,j=this.j;if(j.k==="id"&&!RESERVES.has(j.v)){nom=j.v;this.i++;}
  return {nom,j,t:this.suffixes(base)};
 }
 suffixes(base){
  if(this.si("[")){
   const j=this.j;while(this.est("static")||this.est("const"))this.i++;let len=null,vla=null;
   if(!this.est("]")){const e=this.rv(this.conditionnelle()),c=plier(e);if(!estEnt(e.t))throw this.err("size of array has non-integer type — la taille d’un tableau est un nombre entier",j);if(c){if(c.v<0n)throw this.err("size of array is negative",j);if(c.v>100000000n)throw limite("ce tableau est trop grand pour la mémoire disponible ici.",j);len=Number(c.v);}else vla=e;}
   this.veut("]");const of=this.suffixes(base);if(of.k==="fn")throw this.err("array of functions",j);if(of.k==="void")throw this.err("declaration of array of voids",j);
   if(of.vla)throw limite("seule la première dimension d’un tableau peut dépendre d’une variable. Utilise un nombre fixe pour les autres.",j);
   if(of.k==="arr"&&of.len===null)throw this.err("array type has incomplete element type — seule la première taille peut rester vide",j);
   return tab(of,len,vla);
  }
  if(this.si("(")){
   const params=[];let va=false,libre=false;this.entrer();
   if(this.est(")"))libre=true;else if(this.est("void")&&this.t[this.i+1].v===")")this.i++;
   else for(;;){
    if(this.si("...")){va=true;break;}
    if(!this.debutType())throw this.inconnu(this.j);
    const s=this.specificateurs(),r=this.declarateur(s.t);let t=r.t;if(t.k==="arr")t=ptr(t.of);else if(t.k==="fn")t=ptr(t);
    if(t.k==="void")throw this.err("parameter has void type",r.j);
    if(r.nom)this.poser(r.nom,{k:"var",nom:r.nom,t,param:true,j:r.j});params.push({nom:r.nom,t,j:r.j});if(!this.si(","))break;
   }
   this.sortir();this.veut(")");const ret=this.suffixes(base);if(ret.k==="arr"||ret.k==="fn")throw this.err("function returning an array — une fonction C ne peut pas rendre un tableau");
   return {k:"fn",ret,params,va,libre};
  }
  return base;
 }
 nomDeType(){const s=this.specificateurs(),r=this.declarateur(s.t);if(r.nom)throw this.err("expected ')' before '"+r.nom+"'",r.j);return r.t;}

 /* --- Déclarations --- */
 externe(){
  if(this.si(";"))return;const d=this.j;
  if(!this.debutType()){
   if(d.k==="id"&&this.t[this.i+1]?.v==="("){let k=this.i+1,n=0;do{const v=this.t[k].k==="p"?this.t[k].v:"";if(v==="(")n++;if(v===")")n--;k++;}while(n&&this.t[k]);if(this.t[k]?.v==="{")throw this.err("return type missing before '"+d.v+"' — écris le type rendu avant le nom, par exemple int "+d.v,d);throw this.err("expected a function body around '"+d.v+"' — cette instruction est en dehors de toute fonction. Vérifie les accolades au-dessus",d);}
   throw this.inconnu(d);
  }
  const s=this.specificateurs();if(this.si(";"))return;
  for(let premier=true;;premier=false){
   const r=this.declarateur(s.t);if(!r.nom)throw this.err("expected identifier before '"+this.j.v+"'");
   if(r.t.k==="fn"&&s.stock!=="typedef"){
    const deja=this.portees[0].s.get(r.nom),f=this.poser(r.nom,{k:"fn",nom:r.nom,t:deja&&!deja.t.libre&&r.t.libre&&!this.est("{")?deja.t:r.t,j:r.j,statique:s.stock==="static",unite:this,interne:String(r.j.f).startsWith("<"),bib:deja?.bib});
    if(deja){f.corps=deja.corps;f.premier=deja;if(deja.interne&&!f.interne&&this.est("{"))f.interne=false;else if(deja.interne){f.interne=true;}}
    this.prog.fonctionsVues.push(f);
    if(premier&&this.est("{")){if(deja?.corps)throw this.err("redefinition of '"+r.nom+"' — cette fonction est écrite deux fois",r.j);this.corps(f,r);return;}
   }else if(s.stock==="typedef")this.poser(r.nom,{k:"typedef",t:r.t,j:r.j});
   else this.globale(r,s);
   if(!this.si(","))break;
  }
  if(this.est("{"))throw this.err("expected ';' before '{'");this.veut(";");
 }
 globale(r,s){
  if(r.t.k==="void")throw this.err("variable '"+r.nom+"' declared void",r.j);if(r.t.vla)throw this.err("variably modified '"+r.nom+"' at file scope — hors d’une fonction, la taille doit être un nombre fixe",r.j);
  const a=this.portees[0].s.get(r.nom),v={k:"var",nom:r.nom,t:r.t,glob:true,extern:s.stock==="extern",statique:s.stock==="static",j:r.j,unite:this};
  if(this.est("="))v.init=true;
  this.poser(r.nom,v);if(a){v.cible=a.cible||a;if(v.t.len==null&&a.t.len!=null)v.t=a.t;}
  if(this.si("=")){v.extern=false;v.inits=this.initialiseur(v);}
  const c=v.cible||v;if(v.inits){c.inits=v.inits;c.t=v.t;}if(!v.extern)c.extern=false;c.t=c.t.len==null&&v.t.len!=null?v.t:c.t;
  if(!a)this.prog.globales.push(v);
 }
 corps(f,r){
  if(r.t.params.some(p=>!p.nom))throw this.err("parameter name omitted — il manque le nom d’un paramètre",r.j);
  const F={f,nom:f.nom,t:r.t,params:[],locales:[],ligne:r.j.l};this.fonction=F;f.corps=F;(f.premier||f).corps=F;this.entrer();
  for(const p of r.t.params){const v={k:"var",nom:p.nom,t:p.t,param:true,local:true,j:p.j};this.poser(p.nom,v);F.params.push(v);F.locales.push(v);}
  this.veut("{");F.bloc=this.bloc(true);this.sortir();this.fonction=null;F.fin=this.t[this.i-1].l;this.prog.fonctions.push(F);
  if(r.t.ret.k!=="void"&&f.nom!=="main"&&!rend(F.bloc))this.avertir("control reaches end of non-void function '"+f.nom+"' — cette fonction doit rendre une valeur dans tous les cas",this.t[this.i-1]);
 }
 // Range un initialiseur en une liste plate {off,t,e} ou {off,octets,n}.
 initialiseur(v){
  const lire=()=>{if(!this.est("{")){const j=this.j;return {e:this.affectation(),j};}const j=this.j;this.i++;const l=[];while(!this.est("}")){const des=[];while(this.est(".")||this.est("[")){if(this.si("."))des.push({champ:this.t[this.i++].v,j:this.t[this.i-1]});else{this.i++;des.push({rang:Number(this.constante("rang").v),j:this.j});this.veut("]");}}if(des.length)this.veut("=");l.push({des,v:lire()});if(!this.si(","))break;}this.veut("}");return {l,j};};
  const ini=lire(),out=[];
  if(v.t.vla)throw this.err("variable-sized object may not be initialized — un tableau de taille variable se remplit avec une boucle",ini.j);
  const max=this.initObjet(v.t,ini,0,out);if(v.t.k==="arr"&&v.t.len===null)v.t={...v.t,len:max};
  out.complet=!agregat(v.t)||!ini.l&&v.t.k==="struct";return out;
 }
 initObjet(t,ini,off,out){
  const texte=x=>x&&!x.l&&x.e.o==="str"&&t.k==="arr"&&estCar(t.of)?x.e:null,s=texte(ini)||ini.l?.length===1&&!ini.l[0].des.length&&texte(ini.l[0].v);
  if(s){const n=t.len??s.b.length;if(s.b.length-1>n)this.avertir("initializer-string is too long — le texte est plus long que le tableau",ini.j);const octets=s.b.slice(0,n);out.push({off,octets,s:this.prog.texte(octets)});return s.b.length;}
  if(!ini.l){
   if(t.k==="arr")throw this.err("invalid initializer — un tableau se remplit avec des accolades { }",ini.j);
   out.push({off,t,e:this.versType(this.rv(ini.e),t,ini.j,"l’initialisation")});return 1;
  }
  if(!agregat(t)){if(!ini.l.length)throw this.err("empty scalar initializer",ini.j);return this.initObjet(t,ini.l[0].v,off,out);}
  const cur={l:ini.l,i:0},max=this.remplir(t,cur,off,out,true);if(cur.i<cur.l.length)throw this.err("excess elements in initializer — il y a plus de valeurs que de places",cur.l[cur.i].v.j);return max;
 }
 remplir(t,cur,off,out,haut){
  let k=0,max=0;const champs=t.k==="struct"?t.def.champs:null;
  if(champs&&!t.def.complet)taille(t,this.j);
  while(cur.i<cur.l.length){
   const it=cur.l[cur.i];let des=it.des;
   if(des.length){
    if(!haut)return max;const d=des[0];
    if(champs){k=champs.findIndex(c=>c.nom===d.champ);if(k<0){const c=trouverChamp(t,d.champ);if(!c)throw this.err("unknown field '"+(d.champ??"?")+"' in initializer — ce champ n’existe pas",d.j);cur.i++;this.initObjet(c.t,it.v,off+c.off,out);k=champs.length;continue;}}
    else{if(d.rang===undefined)throw this.err("field name not in record initializer",d.j);k=d.rang;}
    des=des.slice(1);
   }else if(champs?k>=(t.def.union?1:champs.length):t.len!==null&&k>=t.len)return max;
   if(!champs&&t.len!==null&&k>=t.len)throw this.err("array index in initializer exceeds array bounds",it.v.j);
   let et=champs?champs[k].t:t.of,eo=off+(champs?champs[k].off:k*taille(t.of,it.v.j));
   if(des.length){for(const d of des){if(d.champ!==undefined){const c=et.k==="struct"&&trouverChamp(et,d.champ);if(!c)throw this.err("unknown field '"+d.champ+"'",d.j);et=c.t;eo+=c.off;}else{if(et.k!=="arr")throw this.err("array index in non-array initializer",d.j);et=et.of;eo+=d.rang*taille(et,d.j);}}cur.i++;this.initObjet(et,it.v,eo,out);}
   else{const v=it.v,direct=v.l||!agregat(et)||v.e.o==="str"&&et.k==="arr"&&estCar(et.of)||et.k==="struct"&&v.e.t.k==="struct";if(direct){cur.i++;this.initObjet(et,v,eo,out);}else this.remplir(et,cur,eo,out,false);}
   k++;max=Math.max(max,k);
  }
  return max;
 }
 locale(){
  const s=this.specificateurs(),r=[],l=this.j.l;if(this.si(";"))return {o:"suite",liste:[],l};
  do{
   const d=this.declarateur(s.t);if(!d.nom){if(this.j.k==="id"&&RESERVES.has(this.j.v))throw this.err("expected identifier before '"+this.j.v+"' — « "+this.j.v+" » est un mot réservé du C, choisis un autre nom");throw this.err("expected identifier before '"+this.j.v+"' — il manque le nom de la variable");}
   if(s.stock==="typedef"){this.poser(d.nom,{k:"typedef",t:d.t,j:d.j});continue;}
   if(d.t.k==="fn"){const g=this.portees[0].s.get(d.nom)||{k:"fn",nom:d.nom,t:d.t,j:d.j,unite:this};this.prog.fonctionsVues.push(g);this.portees.at(-1).s.set(d.nom,g);continue;}
   if(d.t.k==="void")throw this.err("variable '"+d.nom+"' declared void — une variable a besoin d’un vrai type, comme int",d.j);
   const v={k:"var",nom:d.nom,t:d.t,j:d.j,local:true};
   if(s.stock==="extern"){const g=this.portees[0].s.get(d.nom)||{...v,local:false,glob:true,extern:true,unite:this};if(!g.connu){g.connu=true;this.prog.globales.push(g);}this.portees.at(-1).s.set(d.nom,g);continue;}
   if(s.stock==="static"){Object.assign(v,{local:false,glob:true,statique:true,unite:this,interne:false});this.poser(d.nom,v);if(this.si("="))v.inits=this.initialiseur(v);taille(v.t,d.j);this.prog.globales.push(v);continue;}
   this.poser(d.nom,v);this.fonction.locales.push(v);v.debut=this.i;
   if(d.t.vla){this.fonction.vla=true;v.vla=true;r.push({o:"vla",v,n:this.conv(d.t.vla,T.long),l:d.j.l});}
   if(this.est("=")){this.i++;v.inits=this.initialiseur(v);if(agregat(v.t))taille(v.t,d.j);r.push({o:"init",v,inits:v.inits,l:d.j.l});}
   else if(!d.t.vla)taille(d.t,d.j);
   v.ligne=d.j.l;
  }while(this.si(","));
  this.veut(";");return {o:"suite",liste:r,l};
 }

 /* --- Instructions --- */
 bloc(sansPortee){
  const l=[],d=this.t[this.i-1];if(!sansPortee)this.entrer();
  while(!this.est("}")){if(this.j.k==="eof")throw this.err("expected '}' at end of input — il manque une accolade }. Celle ouverte ligne "+d.l+" n’est jamais fermée");l.push(this.debutType()&&this.t[this.i+1].v!==":"?this.locale():this.instruction());}
  this.i++;if(!sansPortee)this.sortir();return {o:"bloc",liste:l,l:d.l,fin:this.t[this.i-1].l};
 }
 test(){const j=this.veut("("),e=this.expression();if(e.o==="aff"&&!e.par)this.avertir("suggest parentheses around assignment used as truth value — un seul = change la valeur. Pour comparer, écris ==",j);this.veut(")");return this.verite(e,j);}
 verite(e,j=this.j){e=this.rv(e);if(!scalaire(e.t))throw this.err("used a "+nomType(e.t)+" where a condition is required — une condition doit être un nombre ou un pointeur",j);return e;}
 corpsBoucle(){this.boucles++;const a=this.choixSeul;this.choixSeul=false;const c=this.sous();this.choixSeul=a;this.boucles--;return c;}
 sous(){if(this.debutType())throw this.err("expected expression before '"+this.j.v+"' — ajoute des accolades { } pour déclarer une variable ici");this.entrer();const r=this.instruction();this.sortir();return r;}
 instruction(){
  const j=this.j,l=j.l;
  if(j.k==="p"){
   if(this.si("{"))return this.bloc();
   if(this.si(";"))return {o:"suite",liste:[],l};
   if(j.v==="}")throw this.err("expected expression before '}'");
  }
  if(j.k==="id")switch(j.v){
   case"if":{this.i++;const c=this.test();if(this.est(";")&&this.t[this.i+1].l>this.j.l&&this.t[this.i+1].v==="{")this.avertir("suggest braces around empty body in an 'if' statement — ce point-virgule termine le if avant l’accolade");const a=this.sous();let b=null;if(this.si("else"))b=this.sous();return {o:"si",c,a,b,l};}
   case"else":throw this.err("'else' without a previous 'if' — ce else n’a pas de if juste avant. Vérifie les accolades et les points-virgules");
   case"while":{this.i++;const c=this.test();if(this.est(";")&&this.t[this.i+1].v==="{")this.avertir("this 'while' clause does not guard — ce point-virgule termine la boucle avant l’accolade");return {o:"tantque",c,corps:this.corpsBoucle(),l};}
   case"do":{this.i++;const corps=this.corpsBoucle();if(!this.si("while"))throw this.err("expected 'while' before '"+this.j.v+"' — une boucle do se termine par while (condition);");const lc=this.j.l,c=this.test();this.veut(";");return {o:"faire",c,corps,l,lc};}
   case"for":{
    this.i++;this.veut("(");this.entrer();let ini=null,c=null,pas=null;
    if(this.debutType())ini=this.locale();else{if(!this.est(";"))ini={o:"expr",e:this.expression(),l};this.veut(";","les trois parties du for sont séparées par des points-virgules");}
    if(!this.est(";"))c=this.verite(this.expression());this.veut(";","les trois parties du for sont séparées par des points-virgules");
    if(!this.est(")"))pas={o:"expr",e:this.expression(),l};this.veut(")");
    if(this.est(";")&&this.t[this.i+1].v==="{")this.avertir("this 'for' clause does not guard — ce point-virgule termine la boucle avant l’accolade");
    const corps=this.corpsBoucle();this.sortir();return {o:"pour",ini,c,pas,corps,l};
   }
   case"switch":{
    this.i++;this.veut("(");const e=this.rv(this.expression());if(!estEnt(e.t))throw this.err("switch quantity not an integer — switch compare des nombres entiers ou des caractères",j);this.veut(")");
    const a=this.choix,s=this.choixSeul,x={cas:[],def:false,prof:this.prof+1,t:promu(e.t)};this.choix=x;this.choixSeul=true;if(!this.si("{"))throw this.err("expected '{' before '"+this.j.v+"' — le corps d’un switch s’écrit entre accolades");
    const corps=this.bloc();this.choix=a;this.choixSeul=s;return {o:"choix",e:this.conv(e,x.t),corps,x,l};
   }
   case"case":case"default":{
    const x=this.choix;if(!x)throw this.err("'"+j.v+"' label not within a switch statement — case et default s’écrivent dans un switch");if(this.prof!==x.prof)throw limite("un case caché dans un autre bloc que son switch.",j);
    this.i++;let v=null;if(j.v==="case"){v=ajuster(this.constante("valeur du case").v,x.t);if(x.cas.includes(v))throw this.err("duplicate case value — cette valeur est déjà traitée plus haut",j);x.cas.push(v);}else{if(x.def)throw this.err("multiple default labels in one switch",j);x.def=true;}
    this.veut(":","écris deux points : après la valeur");return {o:"cas",v,l};
   }
   case"break":this.i++;if(!this.boucles&&!this.choix)throw this.err("break statement not within loop or switch — break s’utilise dans une boucle ou un switch",j);this.veut(";");return {o:"sortir",l};
   case"continue":this.i++;if(!this.boucles)throw this.err("continue statement not within a loop — continue s’utilise dans une boucle",j);this.veut(";");return {o:"continuer",l};
   case"return":{
    this.i++;const t=this.fonction.t.ret;if(this.si(";")){if(t.k!=="void")this.avertir("'return' with no value — cette fonction doit rendre une valeur",j);return {o:"rendre",e:null,l};}
    const k=this.j,e=this.rv(this.expression());this.veut(";");if(t.k==="void"){if(e.t.k==="void")return {o:"suite",liste:[{o:"expr",e,l},{o:"rendre",e:null,l}],l};throw this.err("'return' with a value, in function returning void — cette fonction est de type void : elle ne rend rien",k);}
    if(e.o==="dec"&&e.e.o==="var"&&e.e.s.local&&!e.e.s.param||e.o==="adr"&&e.e.o==="var"&&e.e.s.local)this.avertir("function returns address of local variable — cette variable disparaît à la fin de la fonction",k);
    return {o:"rendre",e:this.versType(e,t,k,"la valeur rendue"),l};
   }
   case"goto":throw limite("l’instruction goto n’est pas prise en charge. Une boucle ou une fonction fait le même travail plus clairement.",j);
  }
  if(j.k==="id"&&this.t[this.i+1].v===":"&&!RESERVES.has(j.v))throw limite("les étiquettes et goto ne sont pas pris en charge.",j);
  const e=this.expression();
  if(["bin","un","var","num","idx","deref","membre","ptradd"].includes(e.o)&&!e.par)this.avertir(e.p==="=="?"statement with no effect — == compare. Pour changer la valeur, écris un seul =":"statement with no effect — ce calcul n’est utilisé nulle part",j);
  this.veut(";");return {o:"expr",e,l};
 }

 /* --- Expressions --- */
 expression(){let e=this.affectation();while(this.est(",")){const l=this.j.l;this.i++;const b=this.rv(this.affectation());e={o:"virg",a:e,b,t:b.t,l};}return e;}
 affectation(){
  const d=this.j,g=this.conditionnelle(),j=this.j;if(j.k!=="p")return g;
  if(j.v==="="){
   this.i++;const e=this.rv(this.affectation());this.modifiable(g,j);
   return {o:"aff",g,d:this.versType(e,g.t,j,"l’affectation"),t:sans(g.t),l:j.l};
  }
  const m=/^(<<|>>|[-+*/%&|^])=$/.exec(j.v);if(!m)return g;
  this.i++;const e=this.rv(this.affectation()),p=m[1];this.modifiable(g,j);
  if(estPtr(g.t)){if(p!=="+"&&p!=="-"||!estEnt(e.t))throw this.err("invalid operands to binary "+p,j);return {o:"ptrop",g,p,i:this.conv(e,T.long),n:this.pas(g.t,j),t:sans(g.t),l:j.l};}
  if(!estNum(g.t)||!estNum(e.t)||"%&|^<<>>".includes(p)&&(!estEnt(g.t)||!estEnt(e.t)))throw this.err("invalid operands to binary "+p+" (have '"+nomType(g.t)+"' and '"+nomType(e.t)+"') — "+(p==="%"?"% ne marche qu’avec des entiers":"ces deux types ne se combinent pas ainsi"),j);
  const ct=p==="<<"||p===">>"?promu(g.t):commun(g.t,e.t);return {o:"affop",g,p,d:this.conv(e,ct),ct,t:sans(g.t),l:j.l};
 }
 modifiable(g,j){
  const noyau=x=>x.o==="membre"?x.b.t.cst||noyau(x.b):false;
  if(!lieu(g))throw this.err("lvalue required as left operand of assignment — à gauche du =, il faut une variable ou une case, pas un calcul",j);
  if(g.t.k==="arr")throw this.err("assignment to expression with array type — un tableau ne se change pas d’un coup. "+(estCar(g.t.of)?"Pour un texte, utilise strcpy":"Change ses cases une par une"),j);
  if(g.t.k==="fn")throw this.err("assignment to a function",j);if(g.t.cst||noyau(g))throw this.err("assignment of read-only "+(g.o==="var"?"variable '"+g.s.nom+"'":"location")+" — const interdit de changer cette valeur",j);if(g.t.k==="void")throw this.err("assignment to void",j);if(g.o==="var")g.s.ecrit=true;
 }
 conditionnelle(){
  const c=this.binaire(1);if(!this.est("?"))return c;const j=this.j;this.i++;this.verite(c,j);let a=this.rv(this.expression());this.veut(":","écris deux points : entre les deux valeurs");let b=this.rv(this.conditionnelle()),t;
  if(estNum(a.t)&&estNum(b.t)){t=commun(a.t,b.t);a=this.conv(a,t);b=this.conv(b,t);}
  else if(a.t.k==="void"&&b.t.k==="void")t=T.vide;else if(a.t.k==="struct"&&memes(a.t,b.t))t=a.t;
  else if(estPtr(a.t)&&(estPtr(b.t)||nul(b))){t=estPtr(b.t)&&a.t.to.k==="void"&&!nul(a)?a.t:nul(a)&&estPtr(b.t)?b.t:a.t;a=this.conv(a,t);b=this.conv(b,t);}
  else if(estPtr(b.t)&&nul(a)){t=b.t;a=this.conv(a,t);}
  else throw this.err("type mismatch in conditional expression — les deux valeurs du ? : doivent avoir le même genre",j);
  return {o:"cond",c:this.rv(c),a,b,t,l:j.l};
 }
 binaire(min){
  let a=this.unaire();
  while(this.j.k==="p"&&PRIO[this.j.v]>=min){const j=this.j,p=j.v;this.i++;const b=this.binaire(PRIO[p]+1);a=this.operation(p,this.rv(a),this.rv(b),j);}
  return a;
 }
 operation(p,a,b,j){
  const mal=(m="ces deux types ne se combinent pas ainsi")=>this.err("invalid operands to binary "+p+" (have '"+nomType(a.t)+"' and '"+nomType(b.t)+"') — "+m,j);
  if(p==="&&"||p==="||"){this.verite(a,j);this.verite(b,j);return {o:p==="&&"?"et":"ou",a,b,t:T.int,l:j.l};}
  const cmp=PRIO[p]===6||PRIO[p]===7;
  if(cmp&&(estPtr(a.t)||estPtr(b.t))){
   if(!(estPtr(a.t)&&estPtr(b.t))){const x=estPtr(a.t)?b:a;if(!estEnt(x.t))throw mal();if(!nul(x))throw this.err("comparison between pointer and integer — tu compares une adresse et un nombre. Il manque peut-être une étoile * ou des crochets",j);}
   if([a,b].some(x=>x.o==="dec"&&x.e.o==="str"))this.avertir("comparison with string literal — == compare des adresses, pas les lettres. Utilise strcmp",j);
   return {o:"bin",p,a:this.conv(a,T.uint),b:this.conv(b,T.uint),t:T.int,l:j.l};
  }
  if((p==="+"||p==="-")&&(estPtr(a.t)||estPtr(b.t))){
   if(p==="-"&&estPtr(a.t)&&estPtr(b.t)){if(!memes(a.t.to,b.t.to))throw mal();return {o:"ptrdif",a,b,n:this.pas(a.t,j),t:T.long,l:j.l};}
   let x=a,i=b;if(!estPtr(x.t)){if(p==="-")throw mal();x=b;i=a;}if(!estEnt(i.t))throw mal("on avance un pointeur d’un nombre entier de cases");
   return {o:"ptradd",e:x,i:this.conv(i,T.long),neg:p==="-",n:this.pas(x.t,j),t:x.t,l:j.l};
  }
  if(!estNum(a.t)||!estNum(b.t))throw mal(a.t.k==="struct"||b.t.k==="struct"?"une structure ne se compare pas et ne s’additionne pas d’un coup : travaille champ par champ":undefined);
  if("%&|^<<>>".includes(p)&&!cmp&&(!estEnt(a.t)||!estEnt(b.t)))throw mal(p==="%"?"% ne marche qu’avec des entiers":undefined);
  if(p==="<<"||p===">>"){const t=promu(a.t);return {o:"bin",p,a:this.conv(a,t),b:this.conv(b,t),t,l:j.l};}
  const t=commun(a.t,b.t);if((p==="/"||p==="%")&&estEnt(t)){const z=plier(b);if(z&&z.v===0n)this.avertir("division by zero — diviser par zéro arrête le programme",j);}
  return {o:"bin",p,a:this.conv(a,t),b:this.conv(b,t),t:cmp?T.int:t,ct:t,l:j.l};
 }
 pas(t,j){if(t.to.k==="fn")return 1;return t.to.k==="void"?1:taille(t.to,j);}
 unaire(){
  const j=this.j,l=j.l;
  if(j.k==="p")switch(j.v){
   case"(":if(this.debutType(this.t[this.i+1])){
     this.i++;const t=this.nomDeType();this.veut(")");
     if(this.est("{"))return this.suffixe(this.litteral(t,j));
     const e=this.rv(this.unaire());if(t.k==="void")return {o:"conv",t:T.vide,e,l};
     if(!scalaire(t)||!scalaire(e.t))throw this.err("conversion to non-scalar type requested — on ne convertit pas ce type ainsi",j);if(estPtr(t)&&e.t.k==="flt"||estPtr(e.t)&&t.k==="flt")throw this.err("cannot convert between pointer and floating-point value",j);
     return this.conv(e,sans(t),true);
    }break;
   case"-":case"+":case"~":{this.i++;const e=this.rv(this.unaire());if(!estNum(e.t)||j.v==="~"&&!estEnt(e.t))throw this.err("wrong type argument to unary "+j.v,j);const t=promu(e.t),x=this.conv(e,t);return j.v==="+"?{...x,par:true}:{o:"un",p:j.v,e:x,t,l};}
   case"!":{this.i++;const e=this.verite(this.unaire(),j);return {o:"un",p:"!",e,t:T.int,l};}
   case"*":{this.i++;const e=this.rv(this.unaire());if(!estPtr(e.t))throw this.err("invalid type argument of unary '*' (have '"+nomType(e.t)+"') — l’étoile * suit une adresse, et ceci n’en est pas une",j);if(e.t.to.k==="void")throw this.err("dereferencing 'void *' pointer — convertis d’abord ce pointeur, par exemple (int *)p",j);return {o:"deref",e,t:e.t.to,l};}
   case"&":{this.i++;const e=this.unaire();if(e.t.k==="fn")return this.rv(e);if(!lieu(e))throw this.err("lvalue required as unary '&' operand — & donne l’adresse d’une variable, pas d’un calcul",j);if(e.o==="var")e.s.adresse=true;return {o:"adr",e,t:ptr(e.t),l};}
   case"++":case"--":{this.i++;return this.pasUn(this.unaire(),j.v,false,j);}
  }
  if(j.k==="id"&&j.v==="sizeof"){
   this.i++;let t,e=null;if(this.est("(")&&this.debutType(this.t[this.i+1])){this.i++;t=this.nomDeType();this.veut(")");if(t.vla)throw limite("sizeof d’un type de taille variable.",j);}else{e=this.unaire();t=e.t;}
   if(e?.o==="var"&&e.s.vla)return {o:"taillevla",s:e.s,t:T.ulong,l};
   if(t.k==="void"||t.k==="fn")throw this.err("invalid application of 'sizeof' to a "+(t.k==="void"?"void type":"function type"),j);
   if(e?.o==="var"&&e.s.param&&estPtr(t)&&false)this.avertir("");
   return {o:"num",t:T.ulong,v:BigInt(taille(t,j)),l};
  }
  return this.suffixe(this.primaire());
 }
 litteral(t,j){
  const v={k:"var",nom:"(valeur)",t,j,cache:true};if(this.fonction){v.local=true;v.adresse=true;v.inits=this.initialiseur(v);this.fonction.locales.push(v);return {o:"bloclit",s:v,t:v.t,l:j.l};}
  Object.assign(v,{glob:true,statique:true,unite:this});v.inits=this.initialiseur(v);this.prog.globales.push(v);return {o:"var",s:v,t:v.t,l:j.l};
 }
 pasUn(e,p,post,j){
  if(!lieu(e))throw this.err("lvalue required as "+(p==="++"?"increment":"decrement")+" operand — "+p+" s’applique à une variable",j);this.modifiable(e,j);if(!scalaire(e.t))throw this.err("wrong type argument to "+p,j);
  return {o:"inc",e,d:p==="++"?1:-1,post,n:estPtr(e.t)?this.pas(e.t,j):1,t:sans(e.t),l:j.l};
 }
 suffixe(e){
  for(;;){
   const j=this.j;if(j.k!=="p")return e;
   if(j.v==="["){
    this.i++;const i=this.rv(this.expression());this.veut("]");let b=e,k=i;if(estPtr(i.t)&&estEnt(e.t)){b=i;k=this.rv(e);}
    if(!estEnt(k.t))throw this.err("array subscript is not an integer — le numéro d’une case est un nombre entier",j);
    if(b.t.k==="arr"){const n=b.t.len,c=plier(k);if(c&&n!=null&&(c.v<0n||c.v>=BigInt(n))&&!(b.o==="membre"&&n<=1))this.avertir("array subscript "+c.v+" is outside array bounds — ce tableau a "+n+" case"+(n>1?"s, numérotées de 0 à "+(n-1):", numérotée 0"),j);e={o:"idx",b,i:this.conv(k,T.long),n:taille(b.t.of,j),len:b.o==="membre"&&!(n>1)?null:n,t:b.t.of,l:j.l};}
    else{b=this.rv(b);if(!estPtr(b.t))throw this.err("subscripted value is neither array nor pointer nor vector — les crochets suivent un tableau ou un pointeur",j);if(b.t.to.k==="void")throw this.err("dereferencing 'void *' pointer",j);e={o:"deref",e:{o:"ptradd",e:b,i:this.conv(k,T.long),neg:false,n:this.pas(b.t,j),t:b.t,l:j.l},t:b.t.to,l:j.l};}
   }else if(j.v==="("){this.i++;e=this.appel(e,j);}
   else if(j.v==="."||j.v==="->"){
    this.i++;const n=this.t[this.i++];let b=e;
    if(j.v==="->"){b=this.rv(e);if(!estPtr(b.t)||b.t.to.k!=="struct")throw this.err("invalid type argument of '->' (have '"+nomType(b.t)+"') — la flèche -> suit un pointeur vers une structure"+(b.t.k==="struct"?". Ici, utilise un point":""),j);b={o:"deref",e:b,t:b.t.to,l:j.l};}
    else if(b.t.k!=="struct")throw this.err(estPtr(b.t)&&b.t.to.k==="struct"?"'"+nomType(b.t)+"' is a pointer; did you mean to use '->'? — c’est un pointeur : écris -> au lieu du point":"request for member '"+n.v+"' in something not a structure or union — le point suit une structure",j);
    taille(b.t,j);const c=trouverChamp(b.t,n.v);if(!c){const p=proche(n.v,b.t.def.champs.map(x=>x.nom).filter(Boolean));throw this.err("'"+nomType(b.t)+"' has no member named '"+n.v+"' (unknown struct field) — le champ « "+n.v+" » n’existe pas"+(p?". Voulais-tu écrire « "+p+" » ?":""),n);}
    e={o:"membre",b,off:c.off,t:b.t.cst?{...c.t,cst:true}:c.t,l:j.l};
   }else if(j.v==="++"||j.v==="--"){this.i++;e=this.pasUn(e,j.v,true,j);}
   else return e;
  }
 }
 appel(f,j){
  const args=[],pos=[];if(!this.est(")"))do{if(this.j.k==="eof")break;pos.push(this.j);args.push(this.rv(this.affectation()));}while(this.si(","));this.veut(")");
  const nom=f.o==="var"&&f.s.k==="fn"?f.s.nom:null,ft=f.t.k==="fn"?f.t:estPtr(f.t)&&f.t.to.k==="fn"?f.t.to:null;
  if(!ft)throw this.err("called object is not a function or function pointer — « "+(f.o==="var"?f.s.nom:"ceci")+" » n’est pas une fonction",j);
  const n=ft.params.length,quoi="to function '"+(nom||"?")+"'";
  if(args.length<n)throw this.err("too few arguments "+quoi+" — il faut "+n+" valeur"+(n>1?"s":"")+", tu en donnes "+args.length,j);
  if(args.length>n&&!ft.va&&!ft.libre)throw this.err("too many arguments "+quoi+" — il faut "+(n||"aucune")+" valeur"+(n>1?"s":"")+", tu en donnes "+args.length,j);
  if(args.length>n&&ft.libre)throw this.err("too many arguments "+quoi+" — cette fonction n’attend aucune valeur",j);
  const a=args.map((e,i)=>i<n?this.versType(e,ft.params[i].t,pos[i],"la valeur numéro "+(i+1)):e.t.k==="flt"?this.conv(e,e.t.rang===3?T.ldouble:T.double):estNum(e.t)?this.conv(e,promu(e.t)):e);
  if(nom&&f.s.interne)this.verifierFormat(nom,args,pos);
  for(const [i,e] of a.entries())if(e.t.k==="void")throw this.err("invalid use of void expression — cette fonction ne rend aucune valeur",pos[i]);else if(i>=n&&e.t.k==="struct")throw this.err("cannot pass a structure to '"+(nom||"?")+"' — donne ses champs un par un",pos[i]);
  return {o:"appel",f:f.t.k==="fn"?f:this.rv(f),args:a,fixes:n,ft,t:sans(ft.ret),l:j.l};
 }
 // Les erreurs classiques de printf et scanf : le compilateur les signale, le programme tourne quand même.
 verifierFormat(nom,args,pos){
  const rang={printf:0,scanf:0,fprintf:1,fscanf:1,sprintf:1,sscanf:1,snprintf:2}[nom];if(rang===undefined)return;const f=args[rang];
  if(!(f?.o==="dec"&&f.e.o==="str"))return;const lit=nom.endsWith("scanf"),s=String.fromCharCode(...f.e.b),re=lit?/%(\*?)\d*(hh|h|ll|l|L|z)?(\[\^?\]?[^\]]*\]|[a-zA-Z%])/g:/%[-+ #0]*(\*|\d+)?(?:\.(\*|\d+)?)?(hh|h|ll|l|L|z|t|j)?([a-zA-Z%])/g;let k=rang+1,m,vus=0;
  while((m=re.exec(s))){
   const conv=lit?m[3]:m[4],long=lit?m[2]:m[3];if(conv==="%")continue;if(lit&&m[1])continue;if(!lit){if(m[1]==="*")k++;if(m[2]==="*")k++;}
   const e=args[k],p=pos[k];k++;vus++;if(!e){this.avertir("format '%"+conv+"' expects a matching argument — il manque une valeur pour chaque % du texte",pos[rang]);return;}
   const signaler=(attendu)=>this.avertir("format '%"+(long||"")+conv+"' expects argument of type '"+attendu+"', but the argument has type '"+nomType(e.t)+"' — "+(lit&&!estPtr(e.t)?"scanf a besoin de l’adresse : ajoute & devant la variable":"le signe après % ne correspond pas au type de la valeur"),p);
   const c=conv[0];
   if(lit){
    if(!estPtr(e.t)){signaler("adresse");continue;}const v=e.t.to,n=long==="l"||long==="ll"||long==="z"?8:long==="h"?2:long==="hh"?1:4;
    if("diuxXo".includes(c)){if(!estEnt(v)||v.taille!==n)signaler((n===8?"long":"int")+" *");}else if("feEgG".includes(c)){if(v.k!=="flt"||v.taille!==(long==="l"?8:long==="L"?16:4))signaler(long==="l"?"double *":"float *");}else if("sc[".includes(c)&&!(estCar(v)))signaler("char *");
   }else if("diuxXoc".includes(c)){const n=["l","ll","z","t","j"].includes(long)?8:4;if(!estEnt(e.t)||promu(e.t).taille!==n)signaler(n===8?"long":"int");}
   else if("feEgGaF".includes(c)){if(e.t.k!=="flt")signaler("double");}
   else if(c==="s"){if(!estPtr(e.t)||!(estCar(e.t.to)))signaler("char *");}
   else if(c==="p"&&!estPtr(e.t))signaler("void *");
  }
  if(args.length>k)this.avertir("too many arguments for format — il y a plus de valeurs que de % dans le texte",pos[k]);
 }
 primaire(){
  const j=this.j,l=j.l;this.i++;
  if(j.k==="num")return this.nombre(j);
  if(j.k==="chr"){let v=0;for(const b of j.b)v=(v<<8|b)|0;if(j.b.length>1)this.avertir("multi-character character constant — entre apostrophes, mets un seul caractère sans accent. Pour un texte, utilise des guillemets",j);else v=v<<24>>24;return {o:"num",t:T.int,v:BigInt(v),l};}
  if(j.k==="str"){let b=[...j.b];while(this.j.k==="str")b.push(...this.t[this.i++].b);b.push(0);const s=this.prog.texte(b);return {o:"str",b,s,t:tab(T.char,b.length),l};}
  if(j.k==="p"&&j.v==="("){const e=this.expression();this.veut(")");return {...e,par:true};}
  if(j.k==="id"){
   const s=this.chercher(j.v);
   if(j.v==="va_start"&&this.prog.va){this.veut("(");const ap=this.unaire();this.veut(",");this.primaire();this.veut(")");if(!this.fonction?.t.va)throw this.err("'va_start' used in function with fixed arguments",j);return {o:"aff",g:ap,d:{o:"vadeb",t:ap.t,l},t:ap.t,l,par:true};}
   if(j.v==="va_end"&&this.prog.va){this.veut("(");this.affectation();this.veut(")");return {o:"conv",t:T.vide,e:{o:"num",t:T.int,v:0n,l},l};}
   if(j.v==="va_copy"&&this.prog.va){this.veut("(");const a=this.unaire();this.veut(",");const b=this.rv(this.affectation());this.veut(")");return {o:"aff",g:a,d:b,t:a.t,l,par:true};}
   if(j.v==="va_arg"&&this.prog.va){this.veut("(");const ap=this.unaire();this.veut(",");const t=this.nomDeType();this.veut(")");if(!scalaire(t))throw limite("va_arg avec une structure.",j);if(promu(t)!==t&&!t.enum&&t.rang<3||t===T.float)this.avertir("'"+nomType(t)+"' is promoted when passed through '...' — lis plutôt un "+(t.k==="flt"?"double":"int"),j);return {o:"vaarg",ap,t:sans(t),l};}
   if(s?.k==="const")return {o:"num",t:T.int,v:s.v,l};
   if(s?.k==="var"){if(s.glob)s.utilise=true;return {o:"var",s:s.cible||s,t:(s.cible||s).t,l};}
   if(s?.k==="fn"){this.prog.appels.push({s,j});return {o:"var",s,t:s.t,l};}
   if(s?.k==="typedef"||RESERVES.has(j.v))throw this.err("expected expression before '"+j.v+"'"+(j.v==="else"?" — ce else n’a pas de if juste avant":MOTS_TYPE.has(j.v)?" — un type ne s’écrit pas ici":""),j);
   if(this.est("(")){const h=this.prog.ou(j.v);throw this.err("implicit declaration of function '"+j.v+"' ("+"'"+j.v+"' undeclared) — "+(h?"ajoute #include <"+h+"> tout en haut":autre(j.v,this.noms(),"cette fonction n’existe pas ici. Écris-la, ou annonce-la, avant de l’utiliser")),j);}
   const h=this.prog.ou(j.v);throw this.err("'"+j.v+"' undeclared — "+(h?"ajoute #include <"+h+"> tout en haut":autre(j.v,this.noms(),"le nom « "+j.v+" » n’existe pas ici")),j);
  }
  throw this.err("expected expression before "+(j.k==="eof"?"end of input":"'"+j.v+"'")+" — il manque une valeur",j);
 }
 nombre(j){
  let v=j.v,m;
  if((m=/^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d+)([uUlL]*)$/.exec(v))){
   let x;const suf=m[2].toLowerCase(),b=m[1],dec=/^[1-9]/.test(b)||b==="0";if(/^0\d/.test(b)){if(/[89]/.test(b))throw this.err("invalid digit in octal constant — un nombre qui commence par 0 est lu en base 8. Retire le 0",j);x=BigInt("0o"+b.slice(1));}else x=BigInt(b);
   if(!/^(u?l{0,2}|l{1,2}u)$/.test(suf))throw this.err("invalid suffix \""+m[2]+"\" on integer constant",j);
   const u=suf.includes("u"),n=suf.replace("u","").length,l=n===2?[["llong","ullong"]]:n===1?[["long","ulong"]]:[["int","uint"],["long","ulong"]];
   for(const [s,us] of l){if(!u&&x<=ajusteMax(T[s]))return {o:"num",t:T[s],v:x,l:j.l};if((u||!dec)&&x<=ajusteMax(T[us]))return {o:"num",t:T[us],v:x,l:j.l};}
   if(x>ajusteMax(T.ullong))throw this.err("integer constant is too large — ce nombre dépasse ce que le C sait garder",j);return {o:"num",t:T.ullong,v:x,l:j.l};
  }
  if((m=/^((?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)([fFlL]?)$/.exec(v))){const x=Number(m[1]),f=m[2].toLowerCase();return {o:"num",t:f==="f"?T.float:f==="l"?T.ldouble:T.double,v:f==="f"?Math.fround(x):x,l:j.l};}
  throw this.err("invalid number '"+v+"' — "+(/^\d+[a-zA-Z_]/.test(v)?"un nom ne peut pas commencer par un chiffre":"ce nombre est mal écrit"),j);
 }
 rv(e){
  if(e.t.k==="arr"){if(e.o==="var")e.s.adresse=true;return {o:"dec",e,t:ptr(e.t.of),l:e.l};}
  if(e.t.k==="fn")return e.o==="deref"?this.rv(e.e):{o:"fnadr",s:e.s,t:ptr(e.t),l:e.l};
  return e;
 }
 conv(e,t,force){if(!force&&(e.t===t||memes(e.t,t)&&e.t.k!=="flt"))return e;return {o:"conv",e,t:sans(t),l:e.l,par:e.par};}
 versType(e,t,j,quoi){
  const a=e.t;if(a.k==="void")throw this.err("void value not ignored as it ought to be — cette fonction ne rend aucune valeur",j);
  if(estNum(t)&&estNum(a))return this.conv(e,t);
  if(t.k==="struct"||a.k==="struct"){if(!memes(t,a))throw this.err("incompatible types when assigning to type '"+nomType(t)+"' from type '"+nomType(a)+"' — "+quoi+" n’a pas le bon type",j);return e;}
  if(estPtr(t)&&estPtr(a)){
   if(t.to.k==="void"||a.to.k==="void"||memes(t.to,a.to)){if(a.to.cst&&!t.to.cst&&!(e.o==="dec"&&e.e.o==="str"))this.avertir("initialization discards 'const' qualifier — cette valeur est protégée par const",j);return this.conv(e,t);}
   if(estEnt(t.to)&&estEnt(a.to)&&t.to.taille===a.to.taille)return this.conv(e,t);
   throw this.err("incompatible pointer types: expected '"+nomType(t)+"' but got '"+nomType(a)+"' — "+quoi+" ne vise pas le bon type",j);
  }
  if(estPtr(t)&&estEnt(a)){if(nul(e))return this.conv(e,t);throw this.err("incompatible integer to pointer conversion: expected '"+nomType(t)+"' but got '"+nomType(a)+"' — une adresse est attendue. Il manque peut-être & devant la variable",j);}
  if(estEnt(t)&&estPtr(a)){if(t.rang===0)return this.conv(e,t);throw this.err("incompatible pointer to integer conversion: expected '"+nomType(t)+"' but got '"+nomType(a)+"' — "+(estCar(a.to)&&estCar(t)?"un seul caractère s’écrit entre apostrophes, comme 'A'":"un nombre est attendu, et ceci est une adresse. Il manque peut-être * ou des crochets"),j);}
  throw this.err("incompatible types: expected '"+nomType(t)+"' but got '"+nomType(a)+"'",j);
 }
 lire(){while(this.j.k!=="eof")this.externe();}
}
const ajusteMax=t=>t.signe?(1n<<BigInt(t.taille*8-1))-1n:(1n<<BigInt(t.taille*8))-1n;
const sans=t=>{if(!t.cst)return t;const {cst,...r}=t;if(r.k==="int"||r.k==="flt"){for(const x of Object.values(T))if(x.nom===r.nom&&!r.enum)return x;}return r;};
const nul=e=>{if(e.o==="conv"&&estPtr(e.t)&&e.t.to.k==="void")e=e.e;const c=e.t.k==="int"?plier(e):null;return Boolean(c&&c.v===0n);};
const lieu=e=>["deref","idx","str","bloclit"].includes(e.o)||e.o==="var"&&e.s.k==="var"||e.o==="membre"&&lieu(e.b);
function trouverChamp(t,n){for(const c of t.def.champs){if(c.nom===n)return c;if(!c.nom){const s=trouverChamp(c.t,n);if(s)return {...s,off:s.off+c.off};}}return null;}
function rend(s){
 if(!s)return false;
 if(s.o==="rendre")return true;if(s.o==="bloc"||s.o==="suite")return s.liste.some(rend);if(s.o==="si")return Boolean(s.b)&&rend(s.a)&&rend(s.b);
 if(s.o==="tantque"||s.o==="pour"||s.o==="faire"){const c=s.c?plier(s.c):{v:1n};return Boolean(c)&&Number(c.v)!==0&&!sortDe(s.corps);}
 if(s.o==="choix")return s.x.def&&!sortDe(s.corps)&&rend(s.corps.liste.at(-1));
 if(s.o==="expr")return s.e.o==="appel"&&s.e.f.o==="var"&&["exit","abort"].includes(s.e.f.s.nom);return false;
}
const sortDe=s=>!!s&&(s.o==="sortir"||(s.o==="bloc"||s.o==="suite")&&s.liste.some(sortDe)||s.o==="si"&&(sortDe(s.a)||sortDe(s.b)));
function proche(n,noms){
 const d=(a,b)=>{let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q;}return p[b.length];};
 let m=null,best=n.length>3?3:2;for(const x of noms){if(x===n)continue;const v=x.toLowerCase()===n.toLowerCase()?0:d(n,x);if(v<best){best=v;m=x;}}return m;
}
const autre=(n,noms,defaut)=>{const p=proche(n,[...noms,"printf","scanf","return","while"]);return p?"voulais-tu écrire « "+p+" » ?":defaut;};

Object.assign(C,{T,ptr,tab,taille,alignement,nomType,memes,plier,ajuster,promu,estEnt,estPtr,estNum,scalaire,agregat,limite,Preprocesseur,Unite,lieu});
})(globalThis);

/* Campus C, deuxième partie : traduit l'arbre typé en un module WebAssembly.
 * Le programme produit accède à une vraie mémoire d'octets : &x, *p, p + 1 et les champs de structure sont de vraies adresses.
 * Quelques contrôles sont ajoutés (adresse nulle, case hors du tableau, division par zéro, pile pleine) : en C, ces cas
 * rendent un résultat imprévisible ou arrêtent le programme. Ici, ils l'arrêtent toujours, avec la ligne.
 */
(function(racine){
"use strict";
const C=racine.CampusC,{T,taille,alignement,plier,estEnt,estPtr,agregat,scalaire,nomType,limite,ErreurC}=C;
const DEBUT=1024,PILE=8<<20,PAGES_MAX=2048;
const I32=0x7f,I64=0x7e,F32=0x7d,F64=0x7c,VIDE=0x40;
const wt=t=>t.k==="int"?t.taille===8?I64:I32:t.k==="flt"?t.rang===1?F32:F64:I32;
const uleb=(n,o)=>{n=Number(n);do{let b=n%128;n=Math.floor(n/128);o.push(n?b|128:b);}while(n);},sleb=(v,o)=>{v=BigInt(v);for(;;){const b=Number(v&127n);v>>=7n;if(v===0n&&!(b&64)||v===-1n&&b&64){o.push(b);return;}o.push(b|128);}};
const vec=l=>{const o=[];uleb(l.length,o);for(const x of l)for(const b of x)o.push(b);return o;},texte=s=>{const b=[...new TextEncoder().encode(s)],o=[];uleb(b.length,o);return o.concat(b);};
const CMP={"==":[0x46,0x46,0x51,0x51,0x5b,0x61],"!=":[0x47,0x47,0x52,0x52,0x5c,0x62],"<":[0x48,0x49,0x53,0x54,0x5d,0x63],">":[0x4a,0x4b,0x55,0x56,0x5e,0x64],"<=":[0x4c,0x4d,0x57,0x58,0x5f,0x65],">=":[0x4e,0x4f,0x59,0x5a,0x60,0x66]};
const ARI={"+":[0x6a,0x6a,0x7c,0x7c,0x92,0xa0],"-":[0x6b,0x6b,0x7d,0x7d,0x93,0xa1],"*":[0x6c,0x6c,0x7e,0x7e,0x94,0xa2],"/":[0x6d,0x6e,0x7f,0x80,0x95,0xa3],"%":[0x6f,0x70,0x81,0x82],"&":[0x71,0x71,0x83,0x83],"|":[0x72,0x72,0x84,0x84],"^":[0x73,0x73,0x85,0x85],"<<":[0x74,0x74,0x86,0x86],">>":[0x75,0x76,0x87,0x88]};
const col=t=>{const w=wt(t);return w===F32?4:w===F64?5:(w===I64?2:0)+(t.k==="int"&&t.signe?0:1);};
const PIEGES={1:"adresse",2:"lecture seule",3:"case",4:"zero",5:"pile",6:"taille"};

class Programme{
 constructor(){this.avertissements=[];this.fonctions=[];this.fonctionsVues=[];this.globales=[];this.appels=[];this.va=false;this.textes=new Map();this.fin=DEBUT;}
 texte(b){const k=String.fromCharCode(...b.slice(0,60000));let s=this.textes.get(k);if(!s){s={b:[...b],adr:this.fin};this.fin+=b.length;this.textes.set(k,s);}return s;}
 ou(n){return C.ouDeclare(n);}
}

class Fonction{
 constructor(m,F){
  this.m=m;this.F=F;this.c=[];this.prof=0;this.locaux=[];this.cadre=0;this.trace=m.trace;const f=F.t;
  this.sret=f.ret.k==="struct";let n=this.sret?1:0;
  for(const p of F.params)p.arg=n++;if(f.va)this.argVa=n++;this.nb=n;this.fp=this.tmp(I32);
  if(f.ret.k!=="void"&&!this.sret)this.ret=this.tmp(wt(f.ret));
  for(const v of F.locales){
   if(v.param){
    if(v.t.k==="struct"&&!this.trace)v.indirect=v.arg;else if(scalaire(v.t)&&!v.adresse&&!this.trace)v.reg=v.arg;else v.off=this.place(taille(v.t),alignement(v.t));
   }else if(v.vla){v.off=this.place(8,8);v.nOff=this.place(8,8);}
   else if(scalaire(v.t)&&!v.adresse&&!this.trace)v.reg=this.tmp(wt(v.t));
   else v.off=this.place(taille(v.t,v.j),alignement(v.t));
  }
  const avant=this.c;this.c=[];
  for(const p of F.params)if(p.off!==undefined){this.get(this.fp);if(p.t.k==="struct"){this.i32(p.off);this.o(0x6a);this.get(p.arg);this.copier(taille(p.t));}else{this.get(p.arg);this.ranger(p.t,p.off);}}
  this.ouvrir(0x02,VIDE);this.fin=this.prof;this.inst(F.bloc);if(this.trace)this.marque(F.fin);this.fermer();
  const corps=this.c;this.c=avant;this.cadre=Math.ceil(this.cadre/16)*16;const cadre=this.cadre||F.vla||this.trace;
  if(cadre){this.o(0x23,0);this.i32(this.cadre);this.o(0x6b);this.o(0x22);this.u(this.fp);this.i32(m.limitePile);this.o(0x49,0x04,VIDE);this.piege(5,F.ligne);this.o(0x0b);
   // Un cadre plus grand que toute la pile repasserait au-dessus : on compare aussi au sommet.
   this.get(this.fp);this.o(0x23,0,0x4b,0x04,VIDE);this.piege(5,F.ligne);this.o(0x0b);this.get(this.fp);this.o(0x24,0);}
  for(const b of corps)this.c.push(b);
  if(cadre){this.get(this.fp);this.i32(this.cadre);this.o(0x6a,0x24,0);}
  if(this.ret!==undefined)this.get(this.ret);this.o(0x0b);
 }
 o(...b){for(const x of b)this.c.push(x);}u(n){uleb(n,this.c);}
 i32(n){this.o(0x41);sleb(n|0,this.c);}i64(n){this.o(0x42);sleb(n,this.c);}
 tmp(w){this.locaux.push(w);return this.nb+this.locaux.length-1;}
 get(n){this.o(0x20);this.u(n);}set(n){this.o(0x21);this.u(n);}tee(n){this.o(0x22);this.u(n);}
 place(n,a=8){this.cadre=Math.ceil(this.cadre/a)*a;const r=this.cadre;this.cadre+=n;return r;}
 ouvrir(op,t){this.o(op,t);return ++this.prof;}fermer(){this.o(0x0b);this.prof--;}
 br(l,op=0x0c){this.o(op);this.u(this.prof-l);}
 appeler(i){this.o(0x10);this.u(i);}
 piege(code,l){this.i32(code);this.i32(l);this.appeler(this.m.f.piege);this.o(0x00);}
 copier(n){this.i32(n);this.o(0xfc,0x0a,0,0);}
 lire(t,k=0){const op=t.k==="int"?t.taille===1?t.signe?0x2c:0x2d:t.taille===2?t.signe?0x2e:0x2f:t.taille===8?0x29:0x28:t.k==="flt"?t.rang===1?0x2a:0x2b:0x28;this.o(op,0);this.u(k);}
 ranger(t,k=0){if(estPtr(t)){this.o(0xad,0x37,0);this.u(k);return;}const op=t.k==="int"?t.taille===1?0x3a:t.taille===2?0x3b:t.taille===8?0x37:0x36:t.rang===1?0x38:0x39;this.o(op,0);this.u(k);}
 marque(l){if(!this.trace)return;this.i32(l);this.get(this.fp);this.i32(this.F.rang);this.appeler(this.m.f.pas);}

 /* --- Adresses : empile une base et rend le décalage fixe à ajouter --- */
 lieu(e,mode){
  switch(e.o){
   case"var":{const s=e.s;if(s.glob){this.i32(0);return this.m.adresseGlobale(s);}if(s.indirect!==undefined){this.get(s.indirect);return 0;}this.get(this.fp);if(s.vla){this.lire(T.ptr0,s.off);return 0;}return s.off;}
   case"bloclit":this.init(e.s,e.s.inits);this.get(this.fp);return e.s.off;
   case"str":this.i32(0);return e.s.adr;
   case"membre":return this.lieu(e.b,mode)+e.off;
   case"deref":this.val(e.e);if(mode){this.i32(e.l);this.appeler(mode==="e"?this.m.f.ecrire:this.m.f.lire);}return 0;
   case"idx":{
    const k=this.lieu(e.b,mode),c=plier(e.i),n=e.len;
    if(c&&n!=null&&c.v>=0n&&c.v<BigInt(n))return k+Number(c.v)*e.n;
    this.val(e.i);
    if(n!=null){this.i64(mode?n:n+1);this.i32(e.l);this.appeler(this.m.f.borne);}
    else if(e.b.o==="var"&&e.b.s.vla){this.get(this.fp);this.lire(T.long,e.b.s.nOff);if(!mode){this.i64(1);this.o(0x7c);}this.i32(e.l);this.appeler(this.m.f.borne);}
    else this.o(0xa7);
    if(e.n!==1){this.i32(e.n);this.o(0x6c);}this.o(0x6a);return k;
   }
   default:this.val(e);return 0;
  }
 }
 adresse(e,mode){const k=this.lieu(e,mode);if(k){this.i32(k);this.o(0x6a);}}

 /* --- Valeurs --- */
 num(t,v){const w=wt(t);if(w===I32)this.i32(Number(BigInt.asIntN(32,BigInt(v))));else if(w===I64)this.i64(BigInt.asIntN(64,v));else{const d=new DataView(new ArrayBuffer(8));if(w===F32){this.o(0x43);d.setFloat32(0,v,true);for(let i=0;i<4;i++)this.o(d.getUint8(i));}else{this.o(0x44);d.setFloat64(0,v,true);for(let i=0;i<8;i++)this.o(d.getUint8(i));}}}
 val(e){
  switch(e.o){
   case"num":this.num(e.t,e.v);return;
   case"dec":this.adresse(e.e,null);return;
   case"adr":this.adresse(e.e,null);return;
   case"fnadr":this.i32(this.m.dansTable(e.s));return;
   case"var":if(e.s.reg!==undefined){this.get(e.s.reg);return;}
   case"deref":case"idx":case"membre":case"bloclit":case"str":if(e.t.k==="fn"){this.val(e.e);return;}if(agregat(e.t)){this.adresse(e,"l");return;}{const k=this.lieu(e,"l");this.lire(e.t,k);}return;
   case"conv":{const c=plier(e);if(c&&e.t.k!=="void"){this.num(e.t,c.v);return;}this.val(e.e);if(e.t.k==="void"){if(e.e.t.k!=="void")this.o(0x1a);return;}this.convertir(e.e.t,e.t);return;}
   case"un":{const c=plier(e);if(c){this.num(e.t,c.v);return;}
    if(e.p==="!"){this.verite(e.e);this.o(0x45);return;}
    const w=wt(e.t);if(w===F32||w===F64){this.val(e.e);this.o(w===F32?0x8c:0x9a);return;}
    if(e.p==="-"){w===I64?this.i64(0):this.i32(0);this.val(e.e);this.o(w===I64?0x7d:0x6b);}else{this.val(e.e);w===I64?this.i64(-1):this.i32(-1);this.o(w===I64?0x85:0x73);}return;}
   case"bin":{const c=plier(e);if(c){this.num(e.t,c.v);return;}this.val(e.a);this.val(e.b);this.operer(e.p,e.a.t,e.l);return;}
   case"et":case"ou":{this.verite(e.a);this.ouvrir(0x04,I32);if(e.o==="ou")this.i32(1);else this.bool(e.b);this.o(0x05);if(e.o==="ou")this.bool(e.b);else this.i32(0);this.fermer();return;}
   case"cond":{this.verite(e.c);this.ouvrir(0x04,e.t.k==="void"?VIDE:wt(e.t));this.val(e.a);this.o(0x05);this.val(e.b);this.fermer();return;}
   case"virg":this.effet(e.a);this.val(e.b);return;
   case"ptradd":{const c=plier(e.i);this.val(e.e);if(c){const d=Number(BigInt.asIntN(32,c.v*BigInt(e.n)*(e.neg?-1n:1n)));if(d){this.i32(d);this.o(0x6a);}return;}this.val(e.i);this.o(0xa7);if(e.n!==1){this.i32(e.n);this.o(0x6c);}this.o(e.neg?0x6b:0x6a);return;}
   case"ptrdif":this.val(e.a);this.val(e.b);this.o(0x6b,0xac);if(e.n!==1){this.i64(e.n);this.o(0x7f);}return;
   case"aff":this.affecter(e,true);return;
   case"affop":case"ptrop":this.combiner(e,true);return;
   case"inc":this.incrementer(e,true);return;
   case"appel":this.appel(e);return;
   case"taillevla":this.get(this.fp);this.lire(T.long,e.s.nOff);this.i64(taille(e.s.t.of));this.o(0x7e);return;
   case"vadeb":this.get(this.argVa);return;
   case"vaarg":{const p=this.tmp(I32),r=e.ap.o==="var"&&e.ap.s.reg!==undefined?e.ap.s.reg:null,a=r===null?this.tmp(I32):0;let k=0;if(r===null){k=this.lieu(e.ap,"l");this.tee(a);this.lire(e.ap.t,k);}else this.get(r);this.set(p);if(r===null)this.get(a);this.get(p);this.i32(8);this.o(0x6a);if(r===null)this.ranger(e.ap.t,k);else this.set(r);this.get(p);if(e.t===T.float){this.lire(T.double);this.o(0xb6);}else this.lire(e.t);return;}
  }
  throw Error("nœud inconnu "+e.o);
 }
 // Une valeur calculée seulement pour son effet.
 effet(e){
  switch(e.o){case"aff":this.affecter(e,false);return;case"affop":case"ptrop":this.combiner(e,false);return;case"inc":this.incrementer(e,false);return;case"virg":this.effet(e.a);this.effet(e.b);return;case"conv":if(e.t.k==="void"){this.effet(e.e);return;}}
  this.val(e);if(e.t.k!=="void")this.o(0x1a);
 }
 verite(e){const w=wt(e.t);this.val(e);if(w===I64)this.o(0x50,0x45);else if(w===F32||w===F64){this.num(e.t,0);this.o(w===F32?0x5c:0x62);}}
 bool(e){this.verite(e);const w=wt(e.t);if(w===I32&&!(["et","ou"].includes(e.o)||e.o==="un"&&e.p==="!"||e.o==="bin"&&CMP[e.p]))this.o(0x45,0x45);}
 operer(p,t,l){
  if(CMP[p]){this.o(CMP[p][col(t)]);return;}
  if((p==="/"||p==="%")&&estEnt(t)){this.i32(l);this.appeler(wt(t)===I64?this.m.f.nz64:this.m.f.nz32);}
  this.o(ARI[p][col(t)]);
 }
 convertir(a,b){
  if(estPtr(b)){if(wt(a)===I64)this.o(0xa7);return;}
  const x=wt(a),y=wt(b),s=a.k==="int"&&a.signe;
  if(b.k==="int"){
   if(b.rang===0){if(x===I32)this.o(0x45,0x45);else if(x===I64)this.o(0x50,0x45);else{this.num(a,0);this.o(x===F32?0x5c:0x62);}return;}
   if(x===F32||x===F64){const i=(b.taille===8?4:0)+(x===F64?2:0)+(b.signe||b.taille<4?0:1);this.o(0xfc,i);}
   else if(x===I32&&y===I64)this.o(s?0xac:0xad);else if(x===I64&&y===I32)this.o(0xa7);
   if(b.taille<4&&!(a.k==="int"&&a.taille<=b.taille&&a.signe===b.signe)){if(b.signe)this.o(b.taille===1?0xc0:0xc1);else{this.i32(b.taille===1?255:65535);this.o(0x71);}}
   return;
  }
  if(x===y)return;if(x===F32)this.o(0xbb);else if(x===F64)this.o(0xb6);
  else this.o(y===F32?x===I64?s?0xb4:0xb5:s?0xb2:0xb3:x===I64?s?0xb9:0xba:s?0xb7:0xb8);
 }
 affecter(e,garder){
  const g=e.g,t=g.t;
  if(g.o==="var"&&g.s.reg!==undefined){this.val(e.d);garder?this.tee(g.s.reg):this.set(g.s.reg);return;}
  if(t.k==="struct"){this.adresse(g,"e");let a;if(garder){a=this.tmp(I32);this.tee(a);}this.val(e.d);this.copier(taille(t));if(garder)this.get(a);return;}
  const k=this.lieu(g,"e");this.val(e.d);let v;if(garder){v=this.tmp(wt(t));this.tee(v);}this.ranger(t,k);if(garder)this.get(v);
 }
 modifier(g,garder,calcul,apres){
  const t=g.t,r=g.o==="var"?g.s.reg:undefined;
  if(r!==undefined){this.get(r);if(garder&&apres){this.get(r);}calcul();if(garder&&!apres)this.tee(r);else this.set(r);return;}
  const a=this.tmp(I32),k=this.lieu(g,"e"),v=garder?this.tmp(wt(t)):0;this.tee(a);this.get(a);this.lire(t,k);if(garder&&apres)this.tee(v);calcul();if(garder&&!apres)this.tee(v);this.ranger(t,k);if(garder)this.get(v);
 }
 combiner(e,garder){
  const x=e.o==="ptrop"?e.i:e.d,c=plier(x),d=c?null:this.tmp(wt(x.t));if(!c){this.val(x);this.set(d);}const droite=()=>c?this.num(x.t,c.v):this.get(d);
  this.modifier(e.g,garder,()=>{if(e.o==="ptrop"){droite();this.o(0xa7);if(e.n!==1){this.i32(e.n);this.o(0x6c);}this.o(e.p==="-"?0x6b:0x6a);return;}this.convertir(e.g.t,e.ct);droite();this.operer(e.p,e.ct,e.l);this.convertir(e.ct,e.g.t);},false);
 }
 incrementer(e,garder){
  const t=e.e.t;this.modifier(e.e,garder,()=>{const w=wt(t);if(w===F32||w===F64){this.num(t,1);this.o(ARI[e.d>0?"+":"-"][col(t)]);}else if(w===I64){this.i64(e.d);this.o(0x7c);}else{this.i32(e.d*(estPtr(t)?e.n:1));this.o(0x6a);if(t.k==="int"&&t.taille<4){if(t.rang===0)this.o(0x45,0x45);else this.convertir(T.int,t);}}},e.post);
 }
 appel(e){
  const f=e.ft;let ret;if(f.ret.k==="struct"){ret=this.place(taille(f.ret),alignement(f.ret));this.get(this.fp);this.i32(ret);this.o(0x6a);}
  for(const a of e.args.slice(0,e.fixes)){if(a.t.k==="struct"){const s=this.place(taille(a.t),alignement(a.t)),ad=()=>{this.get(this.fp);this.i32(s);this.o(0x6a);};ad();this.val(a);this.copier(taille(a.t));ad();}else this.val(a);}
  if(f.va){const x=e.args.slice(e.fixes),s=this.place(Math.max(1,x.length)*8,8);x.forEach((a,i)=>{this.get(this.fp);this.val(a);const w=wt(a.t);if(w===F64)this.ranger(T.double,s+i*8);else{if(w===I32&&!estPtr(a.t))this.o(a.t.signe?0xac:0xad,0x37,0),this.u(s+i*8);else this.ranger(a.t,s+i*8);}});this.get(this.fp);this.i32(s);this.o(0x6a);}
  if(e.f.o==="var"&&e.f.s.k==="fn"){if(this.trace)this.m.ligneAppel=e.l;this.appeler(this.m.rangFonction(e.f.s));}
  else{this.val(e.f);this.o(0x11);this.u(this.m.signature(f));this.o(0);}
  if(ret!==undefined){this.get(this.fp);this.i32(ret);this.o(0x6a);}
 }
 init(v,inits){
  if(v.reg!==undefined){this.val(inits[0].e);this.set(v.reg);return;}
  if(agregat(v.t)&&!inits.complet){this.get(this.fp);this.i32(v.off);this.o(0x6a);this.i32(0);this.i32(taille(v.t));this.o(0xfc,0x0b,0);}
  for(const x of inits){
   if(x.octets){this.get(this.fp);this.i32(v.off+x.off);this.o(0x6a);this.i32(x.s.adr);this.copier(x.octets.length);}
   else if(x.t.k==="struct"){this.get(this.fp);this.i32(v.off+x.off);this.o(0x6a);this.val(x.e);this.copier(taille(x.t));}
   else{this.get(this.fp);this.val(x.e);this.ranger(x.t,v.off+x.off);}
  }
 }

 /* --- Instructions --- */
 inst(s){
  if(!s)return;
  switch(s.o){
   case"bloc":{const sp=this.F.vla&&s.liste.some(x=>x.o==="suite"&&x.liste.some(y=>y.o==="vla"))?this.sauverPile():null;for(const x of s.liste)this.inst(x);if(sp!==null)this.rendrePile(sp);return;}
   case"suite":for(const x of s.liste)this.inst(x);return;
   case"expr":this.marque(s.l);this.effet(s.e);return;
   case"init":this.marque(s.l);this.init(s.v,s.inits);return;
   case"vla":{
    this.marque(s.l);const n=this.tmp(I64),v=s.v;this.val(s.n);this.tee(n);this.i64(1);this.o(0x53);this.get(n);this.i64(PILE);this.o(0x55,0x72,0x04,VIDE);this.piege(6,s.l);this.o(0x0b);
    this.get(this.fp);this.get(n);this.ranger(T.long,v.nOff);
    this.get(this.fp);this.o(0x23,0);this.get(n);this.o(0xa7);this.i32(taille(v.t.of));this.o(0x6c);this.i32(15);this.o(0x6a);this.i32(-16);this.o(0x71,0x6b);const a=this.tmp(I32);this.tee(a);this.ranger(T.ptr0,v.off);
    this.get(a);this.i32(this.m.limitePile);this.o(0x48,0x04,VIDE);this.piege(5,s.l);this.o(0x0b);this.get(a);this.o(0x24,0);return;
   }
   case"si":this.marque(s.l);this.verite(s.c);this.ouvrir(0x04,VIDE);this.inst(s.a);if(s.b){this.o(0x05);this.inst(s.b);}this.fermer();return;
   case"tantque":{const sp=this.F.vla?this.sauverPile():null,b=this.ouvrir(0x02,VIDE),d=this.ouvrir(0x03,VIDE);if(sp!==null)this.rendrePile(sp);this.marque(s.l);this.verite(s.c);this.o(0x45);this.br(b,0x0d);this.boucle(s.corps,b,d);this.br(d);this.fermer();this.fermer();if(sp!==null)this.rendrePile(sp);return;}
   case"faire":{const sp=this.F.vla?this.sauverPile():null,b=this.ouvrir(0x02,VIDE),d=this.ouvrir(0x03,VIDE),c=this.ouvrir(0x02,VIDE);this.boucle(s.corps,b,c);this.fermer();if(sp!==null)this.rendrePile(sp);this.marque(s.lc);this.verite(s.c);this.br(d,0x0d);this.fermer();this.fermer();if(sp!==null)this.rendrePile(sp);return;}
   case"pour":{this.inst(s.ini);const sp=this.F.vla?this.sauverPile():null,b=this.ouvrir(0x02,VIDE),d=this.ouvrir(0x03,VIDE);if(s.c){this.marque(s.l);this.verite(s.c);this.o(0x45);this.br(b,0x0d);}const c=this.ouvrir(0x02,VIDE);this.boucle(s.corps,b,c);this.fermer();if(sp!==null)this.rendrePile(sp);this.inst(s.pas);this.br(d);this.fermer();this.fermer();if(sp!==null)this.rendrePile(sp);return;}
   case"choix":{
    this.marque(s.l);const t=s.e.t,v=this.tmp(wt(t)),cas=s.corps.liste.filter(x=>x.o==="cas");this.val(s.e);this.set(v);
    const b=this.ouvrir(0x02,VIDE),etiq=[];for(let i=cas.length-1;i>=0;i--)etiq[i]=this.ouvrir(0x02,VIDE);let def=b;
    cas.forEach((c,i)=>{if(c.v===null){def=etiq[i];return;}this.get(v);this.num(t,c.v);this.o(wt(t)===I64?0x51:0x46);this.br(etiq[i],0x0d);});this.br(def);
    const a=this.sortie;this.sortie=b;let mort=true;for(const x of s.corps.liste){if(x.o==="cas"){this.fermer();mort=false;}else if(!mort)this.inst(x);}this.sortie=a;this.fermer();return;
   }
   case"cas":return;
   case"sortir":this.marque(s.l);this.br(this.sortie);return;
   case"continuer":this.marque(s.l);this.br(this.suite);return;
   case"rendre":this.marque(s.l);if(s.e){if(this.sret){this.get(0);this.val(s.e);this.copier(taille(s.e.t));}else{this.val(s.e);this.set(this.ret);}}this.br(this.fin);return;
  }
  throw Error("instruction inconnue "+s.o);
 }
 boucle(corps,b,c){const x=this.sortie,y=this.suite;this.sortie=b;this.suite=c;this.inst(corps);this.sortie=x;this.suite=y;}
 sauverPile(){const t=this.tmp(I32);this.o(0x23,0);this.set(t);return t;}rendrePile(t){this.get(t);this.o(0x24,0);}
}
T.ptr0={k:"ptr",to:T.vide,taille:8};

class Module{
 constructor(p,options){
  this.p=p;this.trace=Boolean(options.trace);this.types=[];this.cles=new Map();this.table=[];this.dansT=new Map();
  // Édition de liens : chaque nom doit avoir une seule définition.
  this.defs=new Map();const statiques=new Map(),cle=(u,n)=>{let m=statiques.get(u);if(!m)statiques.set(u,m=new Map());return m;};
  for(const F of p.fonctions){const f=F.f;if(f.statique){cle(f.unite).set(f.nom,F);continue;}if(this.defs.has(f.nom))throw new ErreurC("multiple definition of '"+f.nom+"' — cette fonction est écrite dans deux fichiers",f.j);this.defs.set(f.nom,F);}
  this.trouver=s=>statiques.get(s.unite)?.get(s.nom)||this.defs.get(s.nom)||null;
  const main=this.defs.get("main");if(!main)throw new ErreurC("undefined reference to 'main' — tout programme C commence par int main(void)",{l:1,c:1});this.main=main;
  if(main.t.ret!==T.int||main.t.params.length>2)throw new ErreurC("return type of 'main' is not 'int' — écris int main(void)",main.f.j);
  this.f={};let n=0;this.imports=[];const importer=(nom,t)=>{this.imports.push({nom,type:t});return n++;};
  this.f.piege=importer("#piege",this.type([I32,I32],[]));if(this.trace)this.f.pas=importer("#pas",this.type([I32,I32,I32],[]));
  this.hote=new Map();
  for(const {s,j} of p.appels){if(this.trouver(s)||this.hote.has(s.nom))continue;if(!s.interne&&!s.premier?.interne)throw new ErreurC("undefined reference to '"+s.nom+"' — cette fonction est annoncée, mais elle n’est écrite nulle part",j);this.hote.set(s.nom,importer(s.nom,this.signature(s.t)));this.imports.at(-1).t=s.t;}
  for(const x of ["lire","ecrire","borne","nz32","nz64"])this.f[x]=n++;
  p.fonctions.forEach((F,i)=>{F.idx=n++;F.rang=i;});
  // Mémoire : textes en lecture seule, variables globales, pile, puis tas.
  this.finTextes=p.fin;let a=Math.ceil(p.fin/16)*16;const noms=new Map();
  for(const v of p.globales){if(v.cible||v.extern)continue;if(!v.statique){if(noms.has(v.nom)){const w=noms.get(v.nom);if(w.inits&&v.inits)throw new ErreurC("multiple definition of '"+v.nom+"' — cette variable globale est créée dans deux fichiers",v.j);v.alias=w;if(v.inits){w.inits=v.inits;w.t=v.t;}continue;}noms.set(v.nom,v);}}
  for(const v of p.globales){if(v.cible||v.extern||v.alias)continue;let t=v.t;if(t.k==="arr"&&t.len===null)t=v.t={...t,len:1};a=Math.ceil(a/16)*16;v.adr=a;a+=taille(t,v.j);}
  this.noms=noms;this.finDonnees=Math.ceil(a/16)*16;if(this.finDonnees>64<<20)throw limite("les variables globales dépassent la mémoire disponible ici.",{l:1,c:1});this.limitePile=this.finDonnees;this.sommet=this.finDonnees+PILE;
 }
 type(p,r){const k=p.join()+">"+r.join();if(!this.cles.has(k)){this.cles.set(k,this.types.length);this.types.push([0x60,...vec(p.map(x=>[x])),...vec(r.map(x=>[x]))]);}return this.cles.get(k);}
 signature(t){const p=t.params.map(x=>wt(x.t)),r=t.ret;if(r.k==="struct")p.unshift(I32);if(t.va)p.push(I32);return this.type(p,r.k==="void"||r.k==="struct"?[]:[wt(r)]);}
 rangFonction(s){const F=this.trouver(s);return F?F.idx:this.hote.get(s.nom);}
 dansTable(s){const i=this.rangFonction(s);if(!this.dansT.has(i)){this.table.push(i);this.dansT.set(i,this.table.length);}return this.dansT.get(i);}
 adresseGlobale(v){v=v.cible||v;if(v.extern){const d=this.noms.get(v.nom);if(d)return d.adr;const h=C.variablesHote?.[v.nom];if(h)return h;throw new ErreurC("undefined reference to '"+v.nom+"' — cette variable est annoncée (extern), mais jamais créée",v.j);}return (v.alias||v).adr;}
 // Adresse connue avant l'exécution, pour remplir les variables globales.
 fixe(e){
  const n=plier(e);if(n)return n;const rend=v=>({t:e.t,v:BigInt(v)});
  const lieu=x=>{if(x.o==="str")return x.s.adr;if(x.o==="var"&&x.s.glob)return this.adresseGlobale(x.s);if(x.o==="membre"){const b=lieu(x.b);return b===null?null:b+x.off;}if(x.o==="idx"){const b=lieu(x.b),i=plier(x.i);return b===null||!i?null:b+Number(i.v)*x.n;}if(x.o==="deref"){const a=this.fixe(x.e);return a?Number(a.v):null;}return null;};
  if(e.o==="fnadr")return rend(this.dansTable(e.s));if(e.o==="dec"||e.o==="adr"){const a=lieu(e.e);return a===null?null:rend(a);}
  if(e.o==="conv"){const a=this.fixe(e.e);return a&&(estPtr(e.t)||estEnt(e.t)&&e.t.taille===8)?rend(a.v):null;}
  if(e.o==="ptradd"){const a=this.fixe(e.e),i=plier(e.i);return a&&i?rend(a.v+i.v*BigInt(e.n)*(e.neg?-1n:1n)):null;}
  if(e.o==="var"&&e.s.glob&&e.s.t.cst&&e.s.inits?.length===1&&e.s.inits[0].e)return this.fixe(e.s.inits[0].e);
  return null;
 }
 donnees(){
  const b=new Uint8Array(this.finDonnees-DEBUT),d=new DataView(b.buffer);for(const s of this.p.textes.values())b.set(s.b,s.adr-DEBUT);
  for(const v of this.p.globales){
   if(v.adr===undefined||!v.inits)continue;
   for(const x of v.inits){const a=v.adr-DEBUT+x.off;if(x.octets){b.set(x.octets,a);continue;}const c=x.t.k==="struct"?null:this.fixe(x.e);if(!c)throw new ErreurC("initializer element is not constant — hors d’une fonction, la valeur de départ doit être fixe",v.j);
    if(x.t.k==="flt")x.t.rang===1?d.setFloat32(a,Number(c.v),true):d.setFloat64(a,Number(c.v),true);else{const n=x.t.taille;for(let i=0;i<n;i++)b[a+i]=Number((BigInt(c.v)>>BigInt(8*i))&255n);}}
  }
  let n=b.length;while(n&&!b[n-1])n--;return b.subarray(0,n);
 }
 aide(){
  const c=(p,r,corps)=>({type:this.type(p,r),corps:[0,...corps,0x0b]}),k=n=>{const o=[0x41];sleb(n,o);return o;},piege=(n,l)=>[...k(n),0x20,l,0x10,this.f.piege,0x00];
  const adr=[...k(DEBUT),0x49,0x04,VIDE,...piege(1,1),0x0b];
  return [c([I32,I32],[I32],[0x20,0,...adr,0x20,0]),
   c([I32,I32],[I32],[0x20,0,...adr,0x20,0,...k(this.finTextes),0x49,0x04,VIDE,...piege(2,1),0x0b,0x20,0]),
   // borne(i, taille, ligne) : le rang et la taille voyagent dans deux globales pour le message.
   c([I64,I64,I32],[I32],[0x20,0,0x20,1,0x5a,0x04,VIDE,0x20,0,0x24,1,0x20,1,0x24,2,...piege(3,2),0x0b,0x20,0,0xa7]),
   c([I32,I32],[I32],[0x20,0,0x45,0x04,VIDE,...piege(4,1),0x0b,0x20,0]),
   c([I64,I32],[I64],[0x20,0,0x50,0x04,VIDE,...piege(4,1),0x0b,0x20,0])];
 }
 octets(){
  const corps=[];for(const x of this.aide())corps.push(x);
  for(const F of this.p.fonctions){const f=new Fonction(this,F),l=[];for(const w of f.locaux){const d=l.at(-1);if(d&&d[1]===w)d[0]++;else l.push([1,w]);}corps.push({type:this.signature(F.t),corps:[...vec(l.map(([n,w])=>{const o=[];uleb(n,o);return [...o,w];}))],suite:f.c});}
  const donnees=this.donnees(),sorties=[[...texte("memory"),2,0],[...texte("table"),1,0],[...texte("indice"),3,1],[...texte("bornes"),3,2],[...texte("pile"),3,0]];{const o=[...texte("main"),0];uleb(this.main.idx,o);sorties.push(o);}
  const r=[0,0x61,0x73,0x6d,1,0,0,0],sec=(id,c)=>{r.push(id);uleb(c.length,r);for(const b of c)r.push(b);},n=(x)=>{const o=[];uleb(x,o);return o;},cst=(v)=>{const o=[0x41];sleb(v,o);o.push(0x0b);return o;};
  const table=vec(this.table.map(n)),pages=Math.ceil((this.sommet+65536)/65536);
  sec(1,vec(this.types));sec(2,vec(this.imports.map(i=>[...texte("c"),...texte(i.nom),0,...n(i.type)])));sec(3,vec(corps.map(c=>n(c.type))));
  sec(4,[1,0x70,0,...n(this.table.length+1)]);sec(5,[1,1,...n(pages),...n(PAGES_MAX)]);
  sec(6,[3,I32,1,...cst(this.sommet),I64,1,0x42,0,0x0b,I64,1,0x42,0,0x0b]);sec(7,vec(sorties));if(this.table.length)sec(9,[1,0,...cst(1),...table]);
  sec(10,(()=>{const o=[];uleb(corps.length,o);for(const c of corps){uleb(c.corps.length+(c.suite?.length||0),o);for(const b of c.corps)o.push(b);if(c.suite)for(const b of c.suite)o.push(b);}return o;})());
  if(donnees.length){const o=[1,0,...cst(DEBUT),...n(donnees.length)];for(const b of donnees)o.push(b);sec(11,o);}
  return new Uint8Array(r);
 }
}

const MAX_SOURCE=200000;
/* compiler(source ou {nom: texte}, {trace}) → {octets, imports, tas, avertissements, …}. Lève ErreurC si le code est refusé. */
C.compiler=function(entree,options={}){
 const fichiers=typeof entree==="string"?{"programme.c":entree}:{...entree};let total=0;for(const v of Object.values(fichiers))total+=String(v).length;
 if(total>MAX_SOURCE)throw limite("ce programme est trop long pour Campus.",{l:1,c:1});
 const p=new Programme(),sources=Object.keys(fichiers).filter(n=>/\.c$/i.test(n));if(!sources.length)throw new ErreurC("no input files — il faut au moins un fichier .c",{l:1,c:1});
 for(const n of sources){const pre=new C.Preprocesseur(fichiers,C.entetes),j=pre.lancer(n);p.va=pre.inclus.has("stdarg.h")||pre.inclus.has("stdio.h");const u=new C.Unite(j,p);u.lire();}
 const m=new Module(p,options),octets=m.octets();
 const decrire=v=>({nom:v.nom,type:nomType(v.t),t:v.t,ligne:v.j?.l,...(v.adr!==undefined?{adresse:v.adr}:{decalage:v.off,vla:Boolean(v.vla),param:Boolean(v.param)})});
 return {octets,imports:m.imports.map(i=>({nom:i.nom,t:i.t})),tas:m.sommet,finTextes:m.finTextes,finDonnees:m.finDonnees,args:m.main.t.params.length,avertissements:p.avertissements,
  fonctions:m.trace?p.fonctions.map(F=>({nom:F.nom,ligne:F.ligne,cadre:F.locales.filter(v=>!v.cache).map(decrire)})):[],globales:m.trace?p.globales.filter(v=>v.adr!==undefined&&!v.cache).map(decrire):[]};
};
C.PIEGES=PIEGES;
})(globalThis);

/* Campus C, troisième partie : en-têtes, bibliothèque standard et exécution.
 * Le programme compilé appelle ces fonctions comme il appellerait la libc. Les fichiers vivent en mémoire, le temps d'une exécution.
 */
(function(racine){
"use strict";
const C=racine.CampusC,{T,estPtr}=C;
const NUL="#define NULL ((void*)0)\n",TAILLE="typedef unsigned long size_t;\n";
const m1="sin cos tan asin acos atan sinh cosh tanh exp exp2 log log10 log2 sqrt cbrt fabs floor ceil round trunc".split(" "),m2="pow fmod atan2 hypot fmin fmax".split(" ");
C.entetes={
"stdio.h":NUL+TAILLE+`typedef struct __campus_FILE FILE; typedef char *va_list;
extern FILE *stdin; extern FILE *stdout; extern FILE *stderr;
#define EOF (-1)
#define SEEK_SET 0
#define SEEK_CUR 1
#define SEEK_END 2
#define BUFSIZ 8192
#define FILENAME_MAX 4096
int printf(const char *f, ...); int fprintf(FILE *s, const char *f, ...); int sprintf(char *d, const char *f, ...); int snprintf(char *d, size_t n, const char *f, ...);
int vprintf(const char *f, va_list a); int vfprintf(FILE *s, const char *f, va_list a); int vsprintf(char *d, const char *f, va_list a); int vsnprintf(char *d, size_t n, const char *f, va_list a);
int scanf(const char *f, ...); int fscanf(FILE *s, const char *f, ...); int sscanf(const char *t, const char *f, ...);
int puts(const char *s); int putchar(int c); int getchar(void); int fputs(const char *s, FILE *f); int fputc(int c, FILE *f); int putc(int c, FILE *f); int fgetc(FILE *f); int getc(FILE *f); int ungetc(int c, FILE *f);
char *fgets(char *d, int n, FILE *f); FILE *fopen(const char *nom, const char *mode); int fclose(FILE *f); int fflush(FILE *f);
size_t fread(void *d, size_t t, size_t n, FILE *f); size_t fwrite(const void *d, size_t t, size_t n, FILE *f); int fseek(FILE *f, long d, int o); long ftell(FILE *f); void rewind(FILE *f);
int feof(FILE *f); int ferror(FILE *f); void clearerr(FILE *f); int remove(const char *n); int rename(const char *a, const char *b); void perror(const char *s);
`,
"stdlib.h":NUL+TAILLE+`#define RAND_MAX 2147483647
#define EXIT_SUCCESS 0
#define EXIT_FAILURE 1
typedef struct { int quot; int rem; } div_t; typedef struct { long quot; long rem; } ldiv_t;
void *malloc(size_t n); void *calloc(size_t n, size_t t); void *realloc(void *p, size_t n); void free(void *p);
void exit(int c); void abort(void); int abs(int n); long labs(long n); long long llabs(long long n); int atoi(const char *s); long atol(const char *s); long long atoll(const char *s); double atof(const char *s);
long strtol(const char *s, char **f, int b); unsigned long strtoul(const char *s, char **f, int b); long long strtoll(const char *s, char **f, int b); double strtod(const char *s, char **f); float strtof(const char *s, char **f);
int rand(void); void srand(unsigned int g); void qsort(void *t, size_t n, size_t l, int (*c)(const void *, const void *)); void *bsearch(const void *k, const void *t, size_t n, size_t l, int (*c)(const void *, const void *)); char *getenv(const char *n);
div_t div(int a, int b); ldiv_t ldiv(long a, long b);
`,
"string.h":NUL+TAILLE+`size_t strlen(const char *s); char *strcpy(char *d, const char *s); char *strncpy(char *d, const char *s, size_t n); char *strcat(char *d, const char *s); char *strncat(char *d, const char *s, size_t n);
int strcmp(const char *a, const char *b); int strncmp(const char *a, const char *b, size_t n); int strcasecmp(const char *a, const char *b); char *strchr(const char *s, int c); char *strrchr(const char *s, int c); char *strstr(const char *a, const char *b); char *strtok(char *s, const char *d); char *strpbrk(const char *s, const char *a);
size_t strspn(const char *s, const char *a); size_t strcspn(const char *s, const char *a); char *strdup(const char *s); char *strerror(int n);
void *memcpy(void *d, const void *s, size_t n); void *memmove(void *d, const void *s, size_t n); void *memset(void *d, int c, size_t n); int memcmp(const void *a, const void *b, size_t n); void *memchr(const void *s, int c, size_t n);
`,
"ctype.h":"isalpha isdigit isalnum isspace isupper islower ispunct isprint isgraph iscntrl isxdigit isblank toupper tolower".split(" ").map(n=>"int "+n+"(int c);").join(" ")+"\n",
"math.h":"#define M_PI 3.14159265358979323846\n#define M_E 2.7182818284590452354\n#define M_SQRT2 1.41421356237309504880\n#define HUGE_VAL (1.0/0.0)\n#define INFINITY ((float)(1.0/0.0))\n#define NAN ((float)(0.0/0.0))\n#define isnan(x) ((x)!=(x))\n#define isinf(x) ((x)-(x)!=0 && (x)==(x))\n#define isfinite(x) ((x)-(x)==0)\n"+m1.map(n=>`double ${n}(double x); float ${n}f(float x);`).join(" ")+m2.map(n=>`double ${n}(double x, double y); float ${n}f(float x, float y);`).join(" ")+" long lround(double x); double modf(double x, double *e); double frexp(double x, int *e); double ldexp(double x, int e);\n",
"stdbool.h":"#define bool _Bool\n#define true 1\n#define false 0\n",
"stddef.h":NUL+TAILLE+"typedef long ptrdiff_t;\n#define offsetof(t,m) ((size_t)&((t*)0)->m)\n",
"stdint.h":"typedef signed char int8_t; typedef short int16_t; typedef int int32_t; typedef long int64_t; typedef unsigned char uint8_t; typedef unsigned short uint16_t; typedef unsigned int uint32_t; typedef unsigned long uint64_t; typedef long intptr_t; typedef unsigned long uintptr_t; typedef long intmax_t; typedef unsigned long uintmax_t;\n#define INT8_MAX 127\n#define INT8_MIN (-128)\n#define UINT8_MAX 255\n#define INT16_MAX 32767\n#define INT16_MIN (-32768)\n#define UINT16_MAX 65535\n#define INT32_MAX 2147483647\n#define INT32_MIN (-2147483647-1)\n#define UINT32_MAX 4294967295U\n#define INT64_MAX 9223372036854775807L\n#define INT64_MIN (-9223372036854775807L-1)\n#define UINT64_MAX 18446744073709551615UL\n#define SIZE_MAX 18446744073709551615UL\n",
"limits.h":"#define CHAR_BIT 8\n#define CHAR_MIN (-128)\n#define CHAR_MAX 127\n#define SCHAR_MIN (-128)\n#define SCHAR_MAX 127\n#define UCHAR_MAX 255\n#define SHRT_MIN (-32768)\n#define SHRT_MAX 32767\n#define USHRT_MAX 65535\n#define INT_MIN (-2147483647-1)\n#define INT_MAX 2147483647\n#define UINT_MAX 4294967295U\n#define LONG_MIN (-9223372036854775807L-1L)\n#define LONG_MAX 9223372036854775807L\n#define ULONG_MAX 18446744073709551615UL\n#define LLONG_MIN (-9223372036854775807LL-1LL)\n#define LLONG_MAX 9223372036854775807LL\n#define ULLONG_MAX 18446744073709551615ULL\n",
"float.h":"#define FLT_MAX 3.40282346638528859812e+38F\n#define FLT_MIN 1.17549435082228750797e-38F\n#define FLT_EPSILON 1.1920928955078125e-7F\n#define DBL_MAX 1.79769313486231570815e+308\n#define DBL_MIN 2.22507385850720138309e-308\n#define DBL_EPSILON 2.2204460492503130808e-16\n#define FLT_DIG 6\n#define DBL_DIG 15\n",
"assert.h":"void __campus_assert(const char *e, int l);\n#ifdef NDEBUG\n#define assert(e) ((void)0)\n#else\n#define assert(e) ((e) ? (void)0 : __campus_assert(#e, __LINE__))\n#endif\n",
"errno.h":"extern int errno;\n#define ENOENT 2\n#define EBADF 9\n#define ENOMEM 12\n#define EACCES 13\n#define EINVAL 22\n#define EDOM 33\n#define ERANGE 34\n",
"stdarg.h":"typedef char *va_list;\n",
"time.h":NUL+TAILLE+"typedef long time_t; typedef long clock_t;\n#define CLOCKS_PER_SEC 1000000L\nstruct tm { int tm_sec; int tm_min; int tm_hour; int tm_mday; int tm_mon; int tm_year; int tm_wday; int tm_yday; int tm_isdst; };\ntime_t time(time_t *t); clock_t clock(void); double difftime(time_t a, time_t b); struct tm *localtime(const time_t *t); size_t strftime(char *d, size_t n, const char *f, const struct tm *t);\n",
"inttypes.h":"#include <stdint.h>\n#define PRId32 \"d\"\n#define PRIu32 \"u\"\n#define PRIx32 \"x\"\n#define PRId64 \"ld\"\n#define PRIu64 \"lu\"\n#define PRIx64 \"lx\"\n",
"locale.h":"#define LC_ALL 6\n#define LC_NUMERIC 4\nchar *setlocale(int c, const char *l);\n",
"iso646.h":"#define and &&\n#define or ||\n#define not !\n"
};
C.ouDeclare=n=>{for(const [h,s] of Object.entries(C.entetes))if(new RegExp("(?:[ *]"+n+"\\(|#define "+n+"\\b|[* ]"+n+";)").test(s)&&!(n==="FILE"&&h!=="stdio.h"))return h;return null;};
C.variablesHote={stdin:8,stdout:16,stderr:24,errno:32};

class Fin extends Error{constructor(code){super("fin");this.code=code;}}
class Arret extends Error{constructor(message,ligne,type){super(message);this.ligne=ligne;this.type=type;}}

/* ---------- Écriture exacte des nombres à virgule, comme la libc ---------- */
function decomposer(x){const d=new DataView(new ArrayBuffer(8));d.setFloat64(0,x);const b=d.getBigUint64(0),e=Number(b>>52n&2047n),f=b&((1n<<52n)-1n);return e?{m:f|1n<<52n,e:e-1075}:{m:f,e:-1074};}
const arrondi=(n,d)=>{const q=n/d,r=n%d*2n;return r>d||r===d&&q&1n?q+1n:q;};
function fixeDe(x,p){const {m,e}=decomposer(x),k=10n**BigInt(p);const n=e>=0?(m<<BigInt(e))*k:arrondi(m*k,1n<<BigInt(-e));const s=n.toString().padStart(p+1,"0");return p?s.slice(0,-p)+"."+s.slice(-p):s;}
function expDe(x,p){
 if(x===0)return {c:"0".repeat(p+1),e:0};const {m,e}=decomposer(x);let k=Math.floor(Math.log10(x));
 for(;;){const n=p-k;let a=m,b=1n;if(e>=0)a<<=BigInt(e);else b<<=BigInt(-e);if(n>=0)a*=10n**BigInt(n);else b*=10n**BigInt(-n);const q=arrondi(a,b).toString();if(q.length>p+1){k++;continue;}if(q.length<p+1){k--;continue;}return {c:q,e:k};}
}
const ecrireExp=(c,e)=>(c.length>1?c[0]+"."+c.slice(1):c)+"e"+(e<0?"-":"+")+String(Math.abs(e)).padStart(2,"0");
function flottant(x,c,p,diese){
 const k=c.toLowerCase();if(Number.isNaN(x))return "nan";if(!Number.isFinite(x))return "inf";if(p<0)p=6;
 if(k==="f")return fixeDe(x,p)+(diese&&!p?".":"");if(k==="e"){const r=expDe(x,p);return ecrireExp(r.c,r.e);}
 if(k==="a"){if(x===0)return "0x0p+0";const {m,e}=decomposer(x);let h=m.toString(16).padStart(14,"0");const u=h[0],r=h.slice(1).replace(/0+$/,"");const y=e+52;return "0x"+u+(r?"."+r:"")+"p"+(y<0?"-":"+")+Math.abs(y);}
 if(!p)p=1;const r=expDe(x,p-1);let s;if(r.e<-4||r.e>=p){let q=r.c;if(!diese)q=q.replace(/0+$/,"")||q[0];s=ecrireExp(q,r.e);}else{s=fixeDe(x,p-1-r.e);if(!diese&&s.includes("."))s=s.replace(/\.?0+$/,"");}return s;
}

const encodeur=new TextEncoder(),octetsDe=s=>encodeur.encode(s);
const ERREURS={2:"No such file or directory",9:"Bad file descriptor",12:"Cannot allocate memory",13:"Permission denied",22:"Invalid argument",33:"Numerical argument out of domain",34:"Numerical result out of range"};
const MAX_SORTIE=1<<20;

function creerHote(prog,entree,fichiers,pas){
 let mem,vue,o8,table,inst;const rafraichir=()=>{if(!o8||o8.buffer!==mem.buffer){o8=new Uint8Array(mem.buffer);vue=new DataView(mem.buffer);}return o8;};
 const sorties={1:[],2:[]};let ecrits=0,ligne=0;
 const lireTexte=a=>{const m=rafraichir();if(a<1024)throw new Arret("NULL",0,"adresse");let f=a;while(f<m.length&&m[f])f++;return m.subarray(a,f);},chaine=a=>new TextDecoder().decode(lireTexte(a).slice());
 const verif=(a,n=1)=>{rafraichir();if(n<=0)return a;if(a<1024||a+n>o8.length)throw new Arret("hors mémoire",0,"adresse");return a;},verifE=(a,n=1)=>{verif(a,n);if(n>0&&a<prog.finTextes)throw new Arret("lecture seule",0,"lecture seule");return a;};
 const poser=(a,b)=>{verifE(a,b.length);o8.set(b,a);return a;},errno=n=>{rafraichir();vue.setInt32(32,n,true);};
 /* --- Tas --- */
 const blocs=new Map(),liberes=new Set();let libres=[],haut=Math.ceil(prog.tas/16)*16,interne=0;
 const allouer=n=>{
  n=Number(n);if(n>=1<<27)return 0;const t=Math.max(16,Math.ceil(n/16)*16+16);let a=-1;
  for(let i=0;i<libres.length;i++)if(libres[i][1]>=t){a=libres[i][0];if(libres[i][1]===t)libres.splice(i,1);else{libres[i][0]+=t;libres[i][1]-=t;}break;}
  if(a<0){a=haut;const fin=a+t;if(fin>mem.buffer.byteLength){const p=Math.ceil((fin-mem.buffer.byteLength)/65536);try{mem.grow(Math.max(p,Math.min(16,2048-mem.buffer.byteLength/65536)));}catch{return 0;}rafraichir();}haut=fin;}
  blocs.set(a,{n,t});liberes.delete(a);return a;
 };
 const liberer=(p,nom)=>{
  if(!p)return;const b=blocs.get(p);if(!b)throw new Arret(nom,0,liberes.has(p)?"double free":"free");blocs.delete(p);liberes.add(p);
  let g=0,d=libres.length;while(g<d){const m=g+d>>1;libres[m][0]<p?g=m+1:d=m;}libres.splice(g,0,[p,b.t]);if(libres[g+1]&&p+b.t===libres[g+1][0]){libres[g][1]+=libres[g+1][1];libres.splice(g+1,1);}if(g&&libres[g-1][0]+libres[g-1][1]===p){libres[g-1][1]+=libres[g][1];libres.splice(g,1);}
 };
 const statique=n=>{const a=allouer(n);blocs.get(a).interne=true;return a;};
 /* --- Flux --- */
 const flux=new Map([[64,{lit:true,d:octetsDe(entree),n:0,p:0,nom:"stdin"}],[72,{ecrit:true,sortie:1}],[80,{ecrit:true,sortie:2}]]),disque=new Map(Object.entries(fichiers||{}).map(([n,d])=>[n,typeof d==="string"?octetsDe(d):new Uint8Array(d)]));flux.get(64).n=flux.get(64).d.length;let prochain=88;
 const F=a=>{const f=flux.get(a);if(!f)throw new Arret("flux",0,a?"fichier ferme":"fichier nul");return f;};
 const ecrire=(f,b)=>{
  if(!f.ecrit){f.err=true;errno(9);return 0;}
  if(f.sortie){ecrits+=b.length;if(ecrits>MAX_SORTIE)throw new Arret("sortie",0,"sortie");sorties[f.sortie].push(b.slice());return b.length;}
  if(f.ajout)f.p=f.x.n;const fin=f.p+b.length;if(fin>16<<20)throw new Arret("fichier",0,"sortie");if(fin>f.x.d.length){const d=new Uint8Array(Math.max(64,fin*2));d.set(f.x.d.subarray(0,f.x.n));f.x.d=d;}f.x.d.set(b,f.p);f.p=fin;f.x.n=Math.max(f.x.n,fin);return b.length;
 };
 const contenu=f=>f.x||f,suivant=f=>{if(!f.lit){f.err=true;errno(9);return -1;}if(f.rendu?.length)return f.rendu.pop();const c=contenu(f);if(f.p>=c.n){f.fini=true;return -1;}return c.d[f.p++];},rendre=(f,c)=>{if(c<0)return;(f.rendu||=[]).push(c);f.fini=false;};
 // Un fichier du disque : {d, n} partagé par ceux qui l'ouvrent.
 const inodes=new Map();for(const [n,d] of disque)inodes.set(n,{d,n:d.length});
 /* --- printf --- */
 const SIGNE=new Set(["d","i"]);
 function formater(fa,ap){
  const f=lireTexte(fa).slice(),out=[],pousser=b=>{for(const x of b)out.push(x);};let i=0;const arg=()=>{const a=ap;ap+=8;return a;};
  while(i<f.length){
   const d=f.indexOf(37,i);if(d<0){pousser(f.subarray(i));break;}pousser(f.subarray(i,d));i=d+1;
   const s=String.fromCharCode(...f.subarray(i,i+40)),m=/^([-+ #0]*)(\*|\d+)?(?:\.(\*|\d+)?)?(hh|h|ll|l|L|z|t|j|q)?([a-zA-Z%])/.exec(s);if(!m){out.push(37);continue;}
   i+=m[0].length;let drap=m[1],larg=0,prec=-1;const point=/\./.test(m[0].slice(m[1].length+(m[2]||"").length,-1));
   if(m[2]==="*"){larg=vue.getInt32(arg(),true);if(larg<0){drap+="-";larg=-larg;}}else if(m[2])larg=Number(m[2]);if(point){prec=m[3]==="*"?vue.getInt32(arg(),true):Number(m[3]||0);}if(larg>100000||prec>100000)throw new Arret("sortie",0,"sortie");
   const c=m[5],l=m[4],l8=["l","ll","z","t","j","q"].includes(l);if(c==="%"){out.push(37);continue;}
   rafraichir();let signe="",corps,num=true,oct=null;
   if("diuoxX".includes(c)){
    let v=vue.getBigInt64(arg(),true);const bits=l8?64:l==="h"?16:l==="hh"?8:32;v=SIGNE.has(c)?BigInt.asIntN(bits,v):BigInt.asUintN(bits,v);if(v<0n){signe="-";v=-v;}else if(SIGNE.has(c))signe=drap.includes("+")?"+":drap.includes(" ")?" ":"";
    corps=c==="o"?v.toString(8):c==="x"?v.toString(16):c==="X"?v.toString(16).toUpperCase():v.toString();if(prec===0&&v===0n)corps="";if(corps.length<prec)corps=corps.padStart(prec,"0");
    if(drap.includes("#")&&v){if(c==="o")corps="0"+corps;else if(c==="x"||c==="X")signe="0"+c;}
   }else if("fFeEgGaA".includes(c)){let x=vue.getFloat64(arg(),true);if(x<0||Object.is(x,-0)){signe="-";x=-x;}else signe=drap.includes("+")?"+":drap.includes(" ")?" ":"";corps=flottant(x,c,prec,drap.includes("#"));if(!Number.isFinite(x))drap=drap.replaceAll("0","");if(c<"a")corps=corps.toUpperCase();prec=-1;}
   else if(c==="c"){oct=[vue.getUint8(arg())];num=false;}
   else if(c==="s"){const a=Number(BigInt.asUintN(32,vue.getBigInt64(arg(),true)));num=false;if(!a)oct=[...octetsDe("(null)")];else if(prec>=0){oct=[];for(let k=0;k<prec&&o8[a+k];k++)oct.push(o8[a+k]);if(a<1024)throw new Arret("NULL",0,"adresse");}else oct=lireTexte(a);if(ecrits+out.length+oct.length>MAX_SORTIE)throw new Arret("sortie",0,"sortie");}
   else if(c==="p"){const a=vue.getUint32(arg(),true);corps=a?"0x"+a.toString(16):"(nil)";drap=drap.replaceAll("0","");}
   else if(c==="n"){vue.setInt32(verifE(vue.getUint32(arg(),true),4),out.length,true);continue;}
   else{pousser(octetsDe("%"+m[0]));continue;}
   if(num){const t=signe.length+corps.length;if(t<larg){if(drap.includes("-"))corps=corps+" ".repeat(larg-t);else if(drap.includes("0")&&prec<0)corps="0".repeat(larg-t)+corps;else signe=" ".repeat(larg-t)+signe;}pousser(octetsDe(signe+corps));}
   else{const v=larg-oct.length;if(v>0&&!drap.includes("-"))pousser(new Uint8Array(v).fill(32));pousser(oct);if(v>0&&drap.includes("-"))pousser(new Uint8Array(v).fill(32));}
  }
  return Uint8Array.from(out);
 }
 /* --- scanf --- */
 const blanc=c=>c===32||c>=9&&c<=13;
 function analyser(lire,rendreC,fa,ap){
  const f=lireTexte(fa).slice();let i=0,n=0,lus=0;const L=()=>{const c=lire();if(c>=0)lus++;return c;},R=c=>{if(c>=0){lus--;rendreC(c);}},cible=()=>{const a=vue.getUint32(ap,true);ap+=8;return a;};
  const sauter=()=>{let c;do c=L();while(c>=0&&blanc(c));R(c);return c;};let echec=false;
  while(i<f.length){
   if(blanc(f[i])){sauter();i++;continue;}
   if(f[i]!==37){const c=L();if(c!==f[i]){R(c);echec=c<0;break;}i++;continue;}
   i++;if(f[i]===37){sauter();const c=L();if(c!==37){R(c);break;}i++;continue;}
   const muet=f[i]===42;if(muet)i++;let larg=0;while(f[i]>=48&&f[i]<=57)larg=larg*10+f[i++]-48;let l="";while([104,108,76,122,106,116].includes(f[i]))l+=String.fromCharCode(f[i++]);const k=String.fromCharCode(f[i++]);
   if(k==="n"){if(!muet)vue.setInt32(verifE(cible(),4),lus,true);continue;}
   if(k!=="c"&&k!=="[")if(sauter()<0){echec=true;break;}
   const max=larg||Infinity,b=[];let c;
   if(k==="c"){for(let q=0;q<(larg||1);q++){c=L();if(c<0)break;b.push(c);}if(b.length<(larg||1)){echec=true;break;}if(!muet)poser(cible(),b);}
   else if(k==="s"||k==="["){
    let dedans=x=>!blanc(x);if(k==="["){const non=f[i]===94;if(non)i++;const ens=new Set();let premier=true;while(i<f.length&&(f[i]!==93||premier)){premier=false;if(f[i+1]===45&&f[i+2]!==93&&f[i+2]!==undefined){for(let q=f[i];q<=f[i+2];q++)ens.add(q);i+=3;}else ens.add(f[i++]);}i++;dedans=x=>ens.has(x)!==non;}
    while(b.length<max){c=L();if(c<0)break;if(!dedans(c)){R(c);break;}b.push(c);}if(!b.length){echec=c<0;break;}if(!muet)poser(cible(),[...b,0]);
   }else if("diuxXop".includes(k)){
    let s="",base=k==="x"||k==="X"||k==="p"?16:k==="o"?8:10;c=L();if((c===43||c===45)&&max>1){s=c===45?"-":"";b.push(c);c=L();}let ch="";
    if((k==="i"||base===16)&&c===48){ch="0";const e=L();if((e===120||e===88)){base=16;ch="";c=L();}else{if(k==="i")base=8;c=e;}}
    const chiffre=x=>{const v=x>=48&&x<=57?x-48:x>=97&&x<=102?x-87:x>=65&&x<=70?x-55:99;return v<base;};while(c>=0&&chiffre(c)&&b.length+ch.length<max){ch+=String.fromCharCode(c);c=L();}R(c);if(!ch){echec=c<0;break;}
    let v=BigInt((base===16?"0x":base===8?"0o":"")+ch);if(s)v=-v;if(!muet){const a=cible(),t=l==="hh"?1:l==="h"?2:l||k==="p"?8:4;verifE(a,t);for(let q=0;q<t;q++)o8[a+q]=Number(v>>BigInt(8*q)&255n);}
   }else if("feEgGaF".includes(k)){
    let s="";c=L();const num=/^[-+]?(\d+\.?\d*|\.\d*)?([eE][-+]?\d*)?$/;while(c>=0&&s.length<max&&num.test(s+String.fromCharCode(c))){s+=String.fromCharCode(c);c=L();}R(c);const v=parseFloat(s);if(Number.isNaN(v)){echec=c<0&&!s;break;}
    if(!muet){const a=cible();if(l==="l"||l==="L"){verifE(a,8);vue.setFloat64(a,v,true);}else{verifE(a,4);vue.setFloat32(a,v,true);}}
   }else break;
   if(!muet)n++;
  }
  return n===0&&echec?-1:n;
 }
 const lecteur=f=>[()=>suivant(f),c=>rendre(f,c)],lecteurTexte=a=>{const b=lireTexte(a).slice();let p=0;return [()=>p<b.length?b[p++]:-1,()=>{p--;}];};
 /* --- rand : la même suite que la glibc, pour comparer avec un vrai PC --- */
 let alea=null;const srand=g=>{g=g>>>0||1;const r=[g|0];for(let i=1;i<31;i++){const h=Math.trunc(r[i-1]/127773),l=r[i-1]%127773;let w=16807*l-2836*h;if(w<0)w+=2147483647;r[i]=w;}for(let i=31;i<34;i++)r[i]=r[i-31];for(let i=34;i<344;i++)r[i]=(r[i-31]+r[i-3])|0;alea=r.slice(-31);};
 const rand=()=>{if(!alea)srand(1);const v=(alea[0]+alea[28])|0;alea.shift();alea.push(v);return v>>>1;};
 const cmpM=(a,b,n)=>{verif(a,n);verif(b,n);for(let i=0;i<n;i++)if(o8[a+i]!==o8[b+i])return o8[a+i]<o8[b+i]?-1:1;return 0;},cmpS=(a,b,n=Infinity,k=x=>x)=>{verif(a);verif(b);for(let i=0;i<n;i++){const x=k(o8[a+i]),y=k(o8[b+i]);if(x!==y)return x<y?-1:1;if(!x)return 0;}return 0;};
 const chercher=(s,c)=>{const t=lireTexte(s),i=(c&=255)?t.indexOf(c):t.length;return i<0?0:s+i;},bas=x=>x>=65&&x<=90?x+32:x;
 const entier=(s,fin,base)=>{const b=lireTexte(s);let i=0;while(blanc(b[i]))i++;let n=false;if(b[i]===43||b[i]===45)n=b[i++]===45;if((base===0||base===16)&&b[i]===48&&(b[i+1]|32)===120){i+=2;base=16;}else if(base===0)base=b[i]===48?8:10;let v=0n,ok=false;for(;;i++){const x=b[i],d=x>=48&&x<=57?x-48:(x|32)>=97&&(x|32)<=122?(x|32)-87:99;if(!(d<base))break;v=v*BigInt(base)+BigInt(d);ok=true;}if(fin){verifE(fin,8);vue.setBigUint64(fin,BigInt(ok?s+i:s),true);}return n?-v:v;};
 const borne64=v=>{const M=(1n<<63n)-1n;if(v>M){errno(34);return M;}if(v<-M-1n){errno(34);return -M-1n;}return v;};
 const reel=(s,fin)=>{const t=String.fromCharCode(...lireTexte(s)),m=/^\s*[-+]?(?:\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?|inf(?:inity)?|nan)/i.exec(t);if(fin){verifE(fin,8);vue.setBigUint64(fin,BigInt(s+(m?m[0].length:0)),true);}if(!m)return 0;const x=m[0].trim();return /inf/i.test(x)?(x[0]==="-"?-Infinity:Infinity):Number(x);};
 let jeton=0,tm=0,texteErreur=0;
 const demi=x=>{const r=Math.trunc(x);return Math.abs(x-r)>=.5?r+Math.sign(x):r;};
 const MATH={exp2:x=>2**x,round:demi,fabs:Math.abs,pow:(x,y)=>x===1?1:Math.pow(x,y),fmod:(x,y)=>x%y,fmin:(x,y)=>Number.isNaN(x)?y:Number.isNaN(y)?x:Math.min(x,y),fmax:(x,y)=>Number.isNaN(x)?y:Number.isNaN(y)?x:Math.max(x,y)};
 const comparer=c=>table.get(c),classe=re=>c=>c>=0&&c<128&&re.test(String.fromCharCode(c))?1:0;
 const lib={
  "#piege":(code,l)=>{throw new Arret(C.PIEGES[code],l,C.PIEGES[code]);},"#pas":(l,fp,f)=>{ligne=l;pas?.({ligne:l,fp,f,mem:rafraichir(),vue,blocs,sorties});},
  printf:(f,a)=>ecrire(F(72),formater(f,a)),fprintf:(s,f,a)=>ecrire(F(s),formater(f,a)),sprintf:(d,f,a)=>{const b=formater(f,a);poser(d,[...b,0]);return b.length;},snprintf:(d,n,f,a)=>{const b=formater(f,a);if(n>0)poser(d,[...b.subarray(0,n-1),0]);return b.length;},
  scanf:(f,a)=>analyser(...lecteur(F(64)),f,a),fscanf:(s,f,a)=>analyser(...lecteur(F(s)),f,a),sscanf:(t,f,a)=>analyser(...lecteurTexte(t),f,a),
  puts:s=>{ecrire(F(72),lireTexte(s));ecrire(F(72),Uint8Array.of(10));return 1;},putchar:c=>{ecrire(F(72),Uint8Array.of(c));return c&255;},fputs:(s,f)=>ecrire(F(f),lireTexte(s))>=0?1:-1,fputc:(c,f)=>ecrire(F(f),Uint8Array.of(c))?c&255:-1,
  getchar:()=>suivant(F(64)),fgetc:f=>suivant(F(f)),ungetc:(c,f)=>{rendre(F(f),c);return c;},
  fgets:(d,n,s)=>{const f=F(s),b=[];while(b.length<n-1){const c=suivant(f);if(c<0)break;b.push(c);if(c===10)break;}if(!b.length)return 0;poser(d,[...b,0]);return d;},
  fopen:(n,m)=>{
   const nom=chaine(n),mode=chaine(m).replace(/[bt]/g,"");if(!/^[rwa]\+?$/.test(mode)){errno(22);return 0;}let x=inodes.get(nom);
   if(!nom||/[/\\]$/.test(nom)){errno(2);return 0;}if(mode[0]==="r"&&!x){errno(2);return 0;}if(!x||mode[0]==="w"){if(!x)inodes.set(nom,x={d:new Uint8Array(0),n:0});else x.n=0;}
   if(prochain>1016){errno(12);return 0;}const f={x,lit:mode[0]==="r"||mode[1]==="+",ecrit:mode[0]!=="r"||mode[1]==="+",ajout:mode[0]==="a",p:0,nom};flux.set(prochain,f);prochain+=8;return prochain-8;
  },
  fclose:s=>{F(s);if(s>80)flux.delete(s);return 0;},fflush:()=>0,
  fread:(d,t,n,s)=>{const f=F(s);if(!t||!n)return 0;verifE(d,t*n);let k=0;for(;k<t*n;k++){const c=suivant(f);if(c<0)break;o8[d+k]=c;}return Math.floor(k/t);},
  fwrite:(d,t,n,s)=>{const f=F(s);if(!t||!n)return 0;verif(d,t*n);return Math.floor(ecrire(f,o8.subarray(d,d+t*n))/t);},
  fseek:(s,d,o)=>{const f=F(s);if(f.sortie)return -1;const b=o===0?0:o===1?f.p-(f.rendu?.length||0):contenu(f).n;if(o<0||o>2||b+d<0){errno(22);return -1;}f.p=b+d;f.rendu=null;f.fini=false;return 0;},ftell:s=>{const f=F(s);return f.sortie?-1:f.ajout&&!f.lit&&!f.p?f.x.n:f.p-(f.rendu?.length||0);},rewind:s=>{lib.fseek(s,0,0);F(s).err=false;},
  feof:s=>F(s).fini?1:0,ferror:s=>F(s).err?1:0,clearerr:s=>{const f=F(s);f.fini=f.err=false;},remove:n=>{if(inodes.delete(chaine(n)))return 0;errno(2);return -1;},rename:(a,b)=>{const x=inodes.get(chaine(a));if(!x){errno(2);return -1;}inodes.delete(chaine(a));inodes.set(chaine(b),x);return 0;},
  perror:s=>{rafraichir();const n=vue.getInt32(32,true),p=s&&o8[s]?chaine(s)+": ":"";ecrire(F(80),octetsDe(p+(n?ERREURS[n]||"Unknown error "+n:"Success")+"\n"));},
  malloc:n=>allouer(n),calloc:(n,t)=>{const a=allouer(n*t);if(a)o8.fill(0,a,a+n*t);return a;},free:p=>liberer(p,"free"),
  realloc:(p,n)=>{if(!p)return allouer(n);const b=blocs.get(p);if(!b)throw new Arret("realloc",0,liberes.has(p)?"double free":"free");if(n<=b.t-16&&n){b.n=n;return p;}const a=allouer(n);if(!a)return 0;o8.copyWithin(a,p,p+Math.min(b.n,n));liberer(p,"realloc");return a;},
  exit:c=>{throw new Fin(c&255);},abort:()=>{throw new Arret("abort",0,"abort");},__campus_assert:(e,l)=>{throw new Arret(chaine(e),l,"assert");},abs:n=>Math.abs(n)|0,labs:n=>n<0n?-n:n,atoi:s=>Number(BigInt.asIntN(32,borne64(entier(s,0,10)))),atol:s=>borne64(entier(s,0,10)),atof:s=>reel(s,0),strtol:(s,f,b)=>borne64(entier(s,f,b)),strtoul:(s,f,b)=>BigInt.asUintN(64,entier(s,f,b)),strtod:reel,
  rand,srand,getenv:()=>0,div:(r,a,b)=>{if(!b)throw new Arret("zero",0,"zero");vue.setInt32(r,Math.trunc(a/b),true);vue.setInt32(r+4,a%b,true);},ldiv:(r,a,b)=>{if(!b)throw new Arret("zero",0,"zero");vue.setBigInt64(r,a/b,true);vue.setBigInt64(r+8,a%b,true);},
  // Tri par fusion, stable comme celui de la glibc. Les éléments comparés sont toujours de vraies adresses.
  qsort:(t,n,l,c)=>{if(n<2||!l)return;verifE(t,n*l);const f=comparer(c),x=allouer(n*l);if(!x)throw new Arret("mémoire",0,"abort");o8.copyWithin(x,t,t+n*l);let r=Array.from({length:n},(_,i)=>x+i*l);const tri=(g,d)=>{if(d-g<2)return r.slice(g,d);const m=g+d>>1,a=tri(g,m),b=tri(m,d),s=[];let i=0,j=0;while(i<a.length&&j<b.length)s.push(f(a[i],b[j])<=0?a[i++]:b[j++]);while(i<a.length)s.push(a[i++]);while(j<b.length)s.push(b[j++]);return s;};r=tri(0,n);rafraichir();r.forEach((a,i)=>o8.copyWithin(t+i*l,a,a+l));liberer(x,"qsort");},
  bsearch:(k,t,n,l,c)=>{const f=comparer(c);let g=0,d=n;while(g<d){const m=g+d>>1,r=f(k,t+m*l);if(!r)return t+m*l;if(r<0)d=m;else g=m+1;}return 0;},
  strlen:s=>lireTexte(s).length,strcpy:(d,s)=>poser(d,[...lireTexte(s),0]),strncpy:(d,s,n)=>{const b=new Uint8Array(n);b.set(lireTexte(s).subarray(0,n));return poser(d,b);},strcat:(d,s)=>{poser(d+lireTexte(d).length,[...lireTexte(s),0]);return d;},strncat:(d,s,n)=>{poser(d+lireTexte(d).length,[...lireTexte(s).subarray(0,n),0]);return d;},
  strcmp:(a,b)=>cmpS(a,b),strncmp:(a,b,n)=>cmpS(a,b,n),strcasecmp:(a,b)=>cmpS(a,b,Infinity,bas),strchr:chercher,strrchr:(s,c)=>{const t=lireTexte(s),i=(c&=255)?t.lastIndexOf(c):t.length;return i<0?0:s+i;},
  strstr:(a,b)=>{const x=lireTexte(a),y=lireTexte(b);for(let i=0;i+y.length<=x.length;i++){let k=0;while(k<y.length&&x[i+k]===y[k])k++;if(k===y.length)return a+i;}return 0;},
  strspn:(s,a)=>{const x=lireTexte(s),y=lireTexte(a);let i=0;while(i<x.length&&y.includes(x[i]))i++;return i;},strcspn:(s,a)=>{const x=lireTexte(s),y=lireTexte(a);let i=0;while(i<x.length&&!y.includes(x[i]))i++;return i;},strpbrk:(s,a)=>{const i=lib.strcspn(s,a);return o8[s+i]?s+i:0;},
  strtok:(s,d)=>{if(!s)s=jeton;if(!s)return 0;s+=lib.strspn(s,d);if(!o8[s]){jeton=0;return 0;}const f=s+lib.strcspn(s,d);if(o8[f]){verifE(f);o8[f]=0;jeton=f+1;}else jeton=0;return s;},
  strdup:s=>{const b=lireTexte(s).slice(),a=allouer(b.length+1);return a?poser(a,[...b,0]):0;},strerror:n=>{texteErreur||=statique(64);return poser(texteErreur,[...octetsDe(n?ERREURS[n]||"Unknown error "+n:"Success"),0]);},
  memcpy:(d,s,n)=>{verif(s,n);verifE(d,n);o8.copyWithin(d,s,s+n);return d;},memset:(d,c,n)=>{verifE(d,n);o8.fill(c,d,d+n);return d;},memcmp:cmpM,memchr:(s,c,n)=>{verif(s,n);for(let i=0;i<n;i++)if(o8[s+i]===(c&255))return s+i;return 0;},
  isalpha:classe(/[A-Za-z]/),isdigit:classe(/\d/),isalnum:classe(/[A-Za-z0-9]/),isspace:classe(/[ \t-\r]/),isupper:classe(/[A-Z]/),islower:classe(/[a-z]/),ispunct:classe(/[!-/:-@[-`{-~]/),isprint:classe(/[ -~]/),isgraph:classe(/[!-~]/),iscntrl:classe(/[\x00-\x1f\x7f]/),isxdigit:classe(/[0-9a-fA-F]/),isblank:classe(/[ \t]/),toupper:c=>c>=97&&c<=122?c-32:c,tolower:bas,
  lround:x=>demi(x),modf:(x,p)=>{const e=Math.trunc(x);vue.setFloat64(verifE(p,8),e,true);return Number.isFinite(x)?x-e:0;},frexp:(x,p)=>{let e=0;if(x&&Number.isFinite(x)){e=Math.max(-1023,Math.floor(Math.log2(Math.abs(x)))+1);x*=2**-e;while(Math.abs(x)<.5){x*=2;e--;}while(Math.abs(x)>=1){x/=2;e++;}}vue.setInt32(verifE(p,4),e,true);return x;},ldexp:(x,e)=>x*2**e,
  time:p=>{const t=Math.floor(Date.now()/1000);if(p)vue.setBigInt64(verifE(p,8),BigInt(t),true);return t;},clock:()=>Math.round((racine.performance?.now?.()||0)*1000),difftime:(a,b)=>a-b,
  localtime:p=>{const d=new Date(Number(vue.getBigInt64(verif(p,8),true))*1000);tm||=statique(36);const j=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(d.getFullYear(),0,1))/864e5);[d.getSeconds(),d.getMinutes(),d.getHours(),d.getDate(),d.getMonth(),d.getFullYear()-1900,d.getDay(),j,0].forEach((v,i)=>vue.setInt32(tm+4*i,v,true));return tm;},
  strftime:(d,n,f,t)=>{verif(t,36);const v=i=>vue.getInt32(t+4*i,true),z=x=>String(x).padStart(2,"0"),J=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],M=["January","February","March","April","May","June","July","August","September","October","November","December"],r=chaine(f).replace(/%([a-zA-Z%])/g,(x,c)=>({Y:v(5)+1900,m:z(v(4)+1),d:z(v(3)),H:z(v(2)),M:z(v(1)),S:z(v(0)),y:z(v(5)%100),A:J[v(6)],a:J[v(6)].slice(0,3),B:M[v(4)],b:M[v(4)].slice(0,3),F:v(5)+1900+"-"+z(v(4)+1)+"-"+z(v(3)),T:z(v(2))+":"+z(v(1))+":"+z(v(0)),"%":"%"})[c]??x),b=octetsDe(r);if(b.length+1>n)return 0;poser(d,[...b,0]);return b.length;},
  setlocale:()=>0
 };
 Object.assign(lib,{vprintf:lib.printf,vfprintf:lib.fprintf,vsprintf:lib.sprintf,vsnprintf:lib.snprintf,putc:lib.fputc,getc:lib.fgetc,memmove:lib.memcpy,llabs:lib.labs,atoll:lib.atol,strtoll:lib.strtol,strtof:lib.strtod});
 for(const n of [...m1,...m2]){const f=MATH[n]||Math[n];lib[n]=f;lib[n+"f"]=(x,y)=>Math.fround(f(x,y));}
 // Les grands entiers restent exacts là où la valeur elle-même compte ; ailleurs un nombre ordinaire suffit.
 const exacts=new Set(["labs","llabs","ldiv"]);
 const importer=i=>{const f=lib[i.nom];if(!f)throw Error("fonction absente de la bibliothèque : "+i.nom);if(!i.t)return f;const r=i.t.ret,r8=r.k==="int"&&r.taille===8,a8=i.t.params.some(p=>p.t.k==="int"&&p.t.taille===8);return (...a)=>{if(mem)rafraichir();if(a8&&!exacts.has(i.nom))a=a.map(x=>typeof x==="bigint"?Number(x):x);const v=f(...a.map(x=>typeof x==="number"&&Object.is(x,x|0)&&x<0&&i.t.k?x:x));return r8&&typeof v!=="bigint"?BigInt(Math.trunc(v)):v;};};
 // Les adresses arrivent signées depuis WebAssembly ; sous 128 Mo elles restent positives.
 return {
  imports:{c:Object.fromEntries(prog.imports.map(i=>[i.nom,importer(i)]))},
  brancher(x){inst=x;mem=x.exports.memory;table=x.exports.table;rafraichir();vue.setUint32(8,64,true);vue.setUint32(16,72,true);vue.setUint32(24,80,true);},
  args(){const a=statique(16),n=statique(16);poser(n,[...octetsDe("programme"),0]);vue.setBigUint64(a,BigInt(n),true);return a;},
  sortie(k){const l=sorties[k];let n=0;for(const b of l)n+=b.length;const t=new Uint8Array(n);n=0;for(const b of l){t.set(b,n);n+=b.length;}return new TextDecoder().decode(t);},
  bornes(){return [inst.exports.indice.value,inst.exports.bornes.value];},ligne:()=>ligne,
  fichiers(){return Object.fromEntries([...inodes].map(([n,x])=>[n,x.d.slice(0,x.n)]));},
  fuites(){let b=0,o=0;for(const x of blocs.values())if(!x.interne){b++;o+=x.n;}return {blocs:b,octets:o};},ouverts(){return [...flux].filter(([a])=>a>80).map(([,f])=>f.nom);}
 };
}
function expliquerArret(e,h){
 if(e instanceof Arret){
  const ou=e.ligne?"Ligne "+e.ligne+" : ":"";
  switch(e.type){
   case"adresse":return ou+"erreur de segmentation (segmentation fault). Le programme utilise une adresse qui ne mène à rien, souvent NULL ou un pointeur jamais rempli.";
   case"lecture seule":return ou+"erreur de segmentation (segmentation fault). Un texte écrit entre guillemets ne se modifie pas. Range-le dans un tableau : char mot[] = \"…\";";
   case"case":{const [i,n]=h.bornes(),d=n-1n;return ou+"case hors du tableau (index out of bounds). Tu demandes la case "+i+", mais ce tableau a "+n+" case"+(n>1n?"s, numérotées de 0 à "+d:", numérotée 0")+". En C, le résultat serait imprévisible.";}
   case"zero":return ou+"division par zéro (floating point exception).";
   case"pile":return ou+"pile pleine (stack overflow). Une fonction s’appelle sans jamais s’arrêter, ou un tableau est trop grand.";
   case"taille":return ou+"taille de tableau impossible. Elle doit être un nombre positif.";
   case"double free":return "Ce bloc est déjà rendu (free(): double free detected). Un bloc de malloc se libère une seule fois.";
   case"free":return "free(): invalid pointer. On ne libère qu’une adresse rendue par malloc, calloc ou realloc.";
   case"fichier nul":return "Ce fichier n’est pas ouvert (segmentation fault). fopen a rendu NULL : teste son résultat avant de t’en servir.";
   case"fichier ferme":return "Ce fichier est déjà fermé, ou son pointeur n’est pas valable.";
   case"sortie":return "Le programme écrit beaucoup trop de texte. Une boucle ne s’arrête peut-être jamais.";
   case"assert":return ou+"Assertion `"+e.message+"' failed. La condition vérifiée par assert est fausse.";
   case"abort":return "Le programme a appelé abort (Aborted).";
  }
 }
 const m=String(e?.message||e);
 if(e instanceof RangeError||/call stack|stack overflow/i.test(m))return "Pile pleine (stack overflow). Une fonction s’appelle elle-même sans jamais s’arrêter.";
 if(/out of bounds memory|memory access out of bounds/i.test(m))return "Erreur de segmentation (segmentation fault). Le programme lit ou écrit en dehors de sa mémoire.";
 if(/divide result|integer overflow/i.test(m))return "Le résultat de cette division ne tient pas dans un int (floating point exception).";
 if(/null function|indirect call|signature mismatch|table index|undefined element|uninitialized element/i.test(m))return "Ce pointeur de fonction ne mène pas à une fonction du bon type (segmentation fault).";
 return null;
}
/* Exécute un programme compilé. Rend toujours {ok, stdout, stderr, exitCode, ligne, …} ; une erreur interne remonte telle quelle. */
C.executer=async function(prog,{stdin="",fichiers={},pas=null}={}){
 const h=creerHote(prog,stdin,fichiers,pas),{instance}=await WebAssembly.instantiate(prog.octets,h.imports);h.brancher(instance);
 let code=0,erreur=null,ligne=null;
 try{code=(prog.args?instance.exports.main(...[1,h.args()].slice(0,prog.args)):instance.exports.main())&255;}
 catch(e){if(e instanceof Fin)code=e.code;else{erreur=expliquerArret(e,h);if(erreur===null)throw e;ligne=e.ligne||(h.ligne()||null);code=null;}}
 return {ok:erreur===null,stdout:h.sortie(1),stderr:h.sortie(2),erreur,ligne,exitCode:code,fichiers:h.fichiers(),fuites:h.fuites(),ouverts:h.ouverts()};
};
})(globalThis);

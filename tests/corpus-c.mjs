// Programmes de référence du moteur C. Les attendus sont écrits à la main, puis comparés à GCC par scripts/compare-gcc.mjs.
// Chaque programme doit être défini par la norme (ou par x86-64 Linux) : aucun comportement imprévisible ici.
// En particulier, l'ordre d'évaluation des arguments d'un appel est libre : une donnée modifiée par un argument n'est pas relue dans un autre.
const P=(nom,corps,attendu,options={})=>({nom,source:"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n"+(options.entetes||"")+corps,attendu,stdin:options.stdin||"",code:options.code||0});
export const corpus=[
P("adresse d'une variable",`int main(void) {
  int x = 5; int *p = &x; int **q = &p;
  *p = *p + 2; **q *= 3;
  printf("%d %d %d\\n", x, *p == x, p == &x);
  return 0;
}`,"21 1 1"),
P("échanger par adresse",`void echanger(int *a, int *b) { int t = *a; *a = *b; *b = t; }
int main(void) { int a = 1, b = 2, t[2] = {8, 9}; echanger(&a, &b); echanger(&t[0], &t[1]); printf("%d %d %d %d\\n", a, b, t[0], t[1]); return 0; }`,"2 1 9 8"),
P("avancer un pointeur",`int main(void) {
  int t[5] = {10, 20, 30, 40, 50}; double d[3] = {1.5, 2.5, 3.5}; short s[3] = {7, 8, 9}; char c[] = "abc";
  int *p = t; double *q = d + 1; short *r = s; char *m = c;
  printf("%d %d ", *(p + 1), p[2]); printf("%d ", *p++); printf("%d ", *p); p += 2; printf("%d ", *--p); printf("%ld\\n", (long)(p - t));
  printf("%.1f %.1f %d %c ", *q, *(q + 1), *(r + 2), *++m); printf("%c\\n", m[1]);
  for (p = t; p < t + 5; p++) printf("%d;", *p);
  printf("\\n%d %d\\n", 2[t], *(&t[4] - 1));
  return 0;
}`,"20 30 10 20 30 2\n2.5 3.5 9 b c\n10;20;30;40;50;\n30 40"),
P("structures",`struct Date { int jour, mois; };
struct Eleve { char nom[12]; struct Date ne; double moyenne; int notes[3]; struct Eleve *voisin; };
struct Eleve vieillir(struct Eleve e) { e.ne.mois++; e.notes[1] = 0; return e; }
void noter(struct Eleve *e, int i, int n) { e->notes[i] = n; (*e).moyenne = n / 2.0; }
int main(void) {
  struct Eleve a = {"Lea", {3, 4}, 12.5, {1, 2, 3}, NULL}, b, classe[2];
  b = vieillir(a); b.voisin = &a; noter(&a, 2, 15); classe[0] = a; classe[1] = b; classe[1].voisin = &classe[0];
  printf("%s %d/%d %.2f %d %d %d\\n", a.nom, a.ne.jour, a.ne.mois, a.moyenne, a.notes[0], a.notes[1], a.notes[2]);
  printf("%d %d %d %s\\n", b.ne.mois, b.notes[1], b.notes[2], b.voisin->nom);
  printf("%d %d\\n", classe[1].voisin->notes[2], vieillir(b).ne.mois);
  printf("%zu %zu\\n", sizeof(struct Date), sizeof(struct Eleve));
  return 0;
}`,"Lea 3/4 7.50 1 2 15\n5 0 3 Lea\n15 6\n8 56"),
P("liste chaînée",`typedef struct Noeud { int v; struct Noeud *suivant; } Noeud;
Noeud *ajouter(Noeud *tete, int v) { Noeud *n = malloc(sizeof *n); if (!n) exit(1); n->v = v; n->suivant = tete; return n; }
Noeud *inverser(Noeud *t) { Noeud *r = NULL; while (t) { Noeud *s = t->suivant; t->suivant = r; r = t; t = s; } return r; }
int main(void) {
  Noeud *l = NULL, *n; int i;
  for (i = 1; i <= 5; i++) l = ajouter(l, i * i);
  for (n = l; n != NULL; n = n->suivant) printf("%d ", n->v);
  l = inverser(l); printf("| "); for (n = l; n; n = n->suivant) printf("%d ", n->v); printf("\\n");
  while (l) { n = l->suivant; free(l); l = n; }
  return 0;
}`,"25 16 9 4 1 | 1 4 9 16 25"),
P("arbre binaire",`struct N { int v; struct N *g, *d; };
struct N *ins(struct N *n, int v) { if (!n) { n = calloc(1, sizeof *n); n->v = v; return n; } if (v < n->v) n->g = ins(n->g, v); else n->d = ins(n->d, v); return n; }
int haut(struct N *n) { int a, b; if (!n) return 0; a = haut(n->g); b = haut(n->d); return 1 + (a > b ? a : b); }
void lire(struct N *n) { if (n) { lire(n->g); printf("%d ", n->v); lire(n->d); } }
void vider(struct N *n) { if (n) { vider(n->g); vider(n->d); free(n); } }
int main(void) { int t[] = {5, 2, 8, 1, 9, 3}; struct N *r = NULL; size_t i; for (i = 0; i < sizeof t / sizeof t[0]; i++) r = ins(r, t[i]); lire(r); printf("h=%d\\n", haut(r)); vider(r); return 0; }`,"1 2 3 5 8 9 h=3"),
P("tableaux à deux dimensions",`#define L 3
#define C 4
int somme(int m[][C], int l) { int i, j, s = 0; for (i = 0; i < l; i++) for (j = 0; j < C; j++) s += m[i][j]; return s; }
void doubler(int (*m)[C]) { m[1][1] *= 2; }
int main(void) {
  int m[L][C] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9}}; char mots[3][8] = {"un", "deux", "trois"}; int c[2][2][2] = {1, 2, 3, 4, 5, 6, 7, 8};
  const char *t[] = {"rouge", "vert"};
  doubler(m); printf("%d %d %d %zu %zu\\n", somme(m, L), m[1][1], *(*(m + 1) + 2), sizeof m, sizeof m[0]);
  printf("%s %c %s %c %d %d\\n", mots[2], mots[1][3], t[1], *(t[0] + 2), c[1][0][1], c[1][1][1]);
  return 0;
}`,"51 12 7 48 16\ntrois x vert u 6 8"),
P("allocation dynamique",`int main(void) {
  int n = 4, i, *t = malloc(n * sizeof(int)), *z = calloc(5, sizeof *z), **g; char *s = malloc(6);
  if (!t || !z || !s) return 1;
  for (i = 0; i < n; i++) t[i] = i * 10;
  t = realloc(t, 200 * sizeof *t); t[199] = 7; strcpy(s, "salut");
  printf("%d %d %d %d %s\\n", t[0], t[3], t[199], z[4], s);
  g = malloc(3 * sizeof *g); for (i = 0; i < 3; i++) { g[i] = malloc(3 * sizeof **g); g[i][i] = i + 1; }
  printf("%d %d %d\\n", g[0][0], g[1][1], g[2][2]); for (i = 0; i < 3; i++) free(g[i]);
  free(g); free(t); free(z); free(s); free(NULL); return 0;
}`,"0 30 7 0 salut\n1 2 3"),
P("fichier texte",`int main(void) {
  FILE *f = fopen("notes.txt", "w"); char l[50], nom[20]; int n, s = 0, k = 0, c;
  if (f == NULL) { perror("notes.txt"); return 1; }
  fprintf(f, "Lea %d\\nTom %d\\n", 12, 15); fputs("Nox 18\\n", f); fputc('#', f); fclose(f);
  f = fopen("notes.txt", "r"); while (fscanf(f, "%19s %d", nom, &n) == 2) { s += n; k++; } printf("%d %d %s\\n", k, s, nom); rewind(f);
  while (fgets(l, sizeof l, f)) { l[strcspn(l, "\\n")] = 0; printf("[%s]", l); } printf(" %d\\n", feof(f) != 0); fclose(f);
  f = fopen("notes.txt", "a"); fputs("fin", f); fclose(f); f = fopen("notes.txt", "r"); k = 0; while ((c = fgetc(f)) != EOF) k++; printf("%d\\n", k); fclose(f);
  f = fopen("absent.txt", "r"); printf("%d\\n", f == NULL); remove("notes.txt"); printf("%d\\n", fopen("notes.txt", "r") == NULL);
  return 0;
}`,"3 45 #\n[Lea 12][Tom 15][Nox 18][#] 1\n25\n1\n1"),
P("fichier binaire",`typedef struct { int id; double prix; char nom[8]; } Article;
int main(void) {
  Article a[3] = {{1, 2.5, "stylo"}, {2, 10.0, "sac"}, {3, 0.75, "gomme"}}, b; FILE *f = fopen("stock.bin", "wb+"); long t; int v = 0x01020304; unsigned char o[4];
  printf("%zu ", fwrite(a, sizeof(Article), 3, f)); fseek(f, 0, SEEK_END); t = ftell(f); printf("%ld\\n", t);
  fseek(f, (long)sizeof(Article), SEEK_SET); fread(&b, sizeof b, 1, f); printf("%d %.2f %s\\n", b.id, b.prix, b.nom);
  b.prix = 11; fseek(f, -(long)sizeof b, SEEK_CUR); fwrite(&b, sizeof b, 1, f); rewind(f); while (fread(&b, sizeof b, 1, f) == 1) printf("%.2f ", b.prix); printf("\\n"); fclose(f);
  memcpy(o, &v, 4); printf("%d %d %d %d\\n", o[0], o[1], o[2], o[3]); remove("stock.bin"); return 0;
}`,"3 72\n2 10.00 sac\n2.50 11.00 0.75\n4 3 2 1"),
P("pointeurs de fonctions et tri",`int croissant(const void *a, const void *b) { int x = *(const int *)a, y = *(const int *)b; return (x > y) - (x < y); }
int texte(const void *a, const void *b) { return strcmp(*(char *const *)a, *(char *const *)b); }
int add(int a, int b) { return a + b; } int mul(int a, int b) { return a * b; }
int appliquer(int (*f)(int, int), int a, int b) { return f(a, b); }
typedef int (*Op)(int, int);
int main(void) {
  int t[] = {5, -2, 9, 1, 5}, i, k = 9, *r; const char *m[] = {"poire", "ananas", "kiwi"}; Op ops[2] = {add, &mul};
  qsort(t, 5, sizeof t[0], croissant); for (i = 0; i < 5; i++) printf("%d ", t[i]); qsort(m, 3, sizeof *m, texte); printf("%s %s %s\\n", m[0], m[1], m[2]);
  r = bsearch(&k, t, 5, sizeof(int), croissant); printf("%d %d %d %d\\n", (int)(r - t), appliquer(add, 2, 3), ops[1](4, 5), (*ops[0])(1, 1)); return 0;
}`,"-2 1 5 5 9 ananas kiwi poire\n4 5 20 2"),
P("entiers et conversions",`int main(void) {
  unsigned char c = 250; signed char s = 127; short h = 32767; unsigned int u = 0; long long g = 1LL << 40; int n = -7;
  c += 10; s++; h += 2; u--; printf("%d %d %d %u\\n", c, s, h, u);
  printf("%d %d %d %d %u\\n", n / 2, n % 2, n >> 1, 7 & ~2 | 8 ^ 3, (unsigned)n / 2u); printf("%lld %lu %d\\n", g, (unsigned long)-1, (int)g);
  printf("%d %d %d\\n", -1 < 1u, (char)200, (int)3.99); printf("%d %d %d\\n", 'a', 'a' + 1 == 'b', '\\n'); printf("%.3f %.3f %d\\n", 7 / 2 * 1.0, 7 / 2.0, (int)-2.7);
  printf("%x %o %#x %d\\n", 255, 8, 255, 0x1F + 010); printf("%d %d\\n", 1 ? 2 : 3, (1, 2, 3)); return 0;
}`,"4 -128 -32767 4294967295\n-3 -1 -4 15 2147483644\n1099511627776 18446744073709551615 0\n0 -56 3\n97 1 10\n3.000 3.500 -2\nff 10 0xff 39\n2 3"),
P("formats de printf",`int main(void) {
  printf("[%5d][%-5d][%05d][%+d][% d]\\n", 42, 42, 42, 42, 42); printf("[%8.3f][%-8.2f][%08.2f][%.0f][%.0f]\\n", 3.14159, 2.5, -1.5, 2.5, 3.5);
  printf("[%e][%.2E][%g][%g][%g][%G]\\n", 12345.678, 0.00012, 100000.0, 1000000.0, 0.0001, 1e-10); printf("[%s][%10s][%-10s][%.3s][%c][%%]\\n", "abc", "abc", "abc", "abcdef", 'x');
  printf("[%*d][%.*f][%3d%%][%ld][%lld]\\n", 6, 7, 2, 1.005, 50, 123456789012L, -5LL); printf("%.20f %.15g %.17g\\n", 0.1, 0.1, 0.1); printf("%d %s\\n", printf("abc\\n"), "x"); return 0;
}`,"[   42][42   ][00042][+42][ 42]\n[   3.142][2.50    ][-0001.50][2][4]\n[1.234568e+04][1.20E-04][100000][1e+06][0.0001][1E-10]\n[abc][       abc][abc       ][abc][x][%]\n[     7][1.00][ 50%][123456789012][-5]\n0.10000000000000000555 0.1 0.10000000000000001\nabc\n4 x"),
P("lecture au clavier",`int main(void) {
  int a, b, r; float f; double d; char mot[10], c, ligne[30]; unsigned h;
  r = scanf("%d,%d", &a, &b); printf("%d %d %d\\n", r, a, b); r = scanf("%f %lf %9s", &f, &d, mot); printf("%d %.2f %.3f %s\\n", r, f, d, mot);
  scanf(" %c", &c); scanf("%x", &h); printf("%c %u\\n", c, h); scanf(" %29[^\\n]", ligne); printf("<%s>\\n", ligne); r = scanf("%d", &a); printf("%d %d\\n", r, a); scanf("%*s"); r = scanf("%d", &a); printf("%d\\n", r); return 0;
}`,"2 12 34\n3 1.50 2.250 bonjour\nZ 255\n<une ligne entiere>\n0 12\n-1",{stdin:"12,34\n1.5 2.25 bonjour\nZ ff\nune ligne entiere\nabc\n"}),
P("chaînes de caractères",`int main(void) {
  char a[20] = "Bon", b[] = {'x', 'y', 0}, *p, t[] = "un,deux;trois", c[6] = "abc"; char *s = "texte";
  strcat(a, "jour"); printf("%s %zu %zu %zu\\n", a, strlen(a), sizeof a, sizeof b); printf("%d %d %d\\n", strcmp("a", "b") < 0, strcmp("b", "a") > 0, strncmp("abc", "abd", 2));
  p = strchr(a, 'j'); printf("%s %d %s\\n", p, strstr(a, "zz") == NULL, strrchr("a/b/c", '/')); for (p = strtok(t, ",;"); p; p = strtok(NULL, ",;")) printf("(%s)", p); printf("\\n");
  while (*s) putchar(*s++ - 32); putchar('\\n'); memset(c, '-', 3); printf("%s %d %d\\n", c, c[4], memcmp("ab", "ac", 2) < 0); sprintf(a, "%d-%s", 7, "z"); puts(a); printf("%d %.2f %ld\\n", atoi(" 42abc"), atof("3.14"), strtol("ff", &p, 16)); return 0;
}`,"Bonjour 7 20 3\n1 1 0\njour 1 /c\n(un)(deux)(trois)\nTEXTE\n--- 0 1\n7-z\n42 3.14 255"),
P("switch, boucles et sauts",`int classe(int n) { switch (n) { case 0: return 0; case 1: case 2: n += 10; break; case -1: { int k = 5; n = k; } default: n *= 2; } return n; }
int main(void) {
  int i, j, s = 0; printf("%d %d %d %d\\n", classe(0), classe(2), classe(-1), classe(7));
  for (i = 0; i < 10; i++) { if (i % 2) continue; if (i > 6) break; s += i; } printf("%d %d\\n", s, i); i = 10; do { i--; if (i == 5) continue; if (i < 3) break; } while (i); printf("%d\\n", i);
  for (i = 0, j = 5; i < j; i++, j--) ; printf("%d %d\\n", i, j); for (i = 0; i < 3; i++) { switch (i) { case 1: continue; } printf("%d", i); } printf("\\n"); return 0;
}`,"0 12 10 14\n12 8\n2\n3 2\n02"),
P("préprocesseur",`#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define NOM(x) #x
#define COLLE(a, b) a##b
#define DEBUG 1
#if DEBUG && !defined(ABSENT)
#define MODE "debug"
#else
#define MODE "normal"
#endif
#define TROIS(x) do { x; x; x; } while (0)
#define JOURNAL(f, ...) printf("<" f ">\\n", __VA_ARGS__)
int main(void) { int COLLE(va, r) = 4, n = 0; TROIS(n++); printf("%d %s %s %d %d\\n", MAX(3 + 1, 2), NOM(a + b), MODE, var, n); JOURNAL("%d/%d", 1, 2);
#ifdef ABSENT
  erreur ici
#elif DEBUG == 1
  puts("oui");
#endif
  printf("%d\\n", __LINE__ > 10); return 0; }`,"4 a + b debug 4 3\n<1/2>\noui\n1"),
P("énumérations, unions, typedef",`enum Jour { LUN, MAR = 5, MER, JEU = MER + 10 }; typedef unsigned char Octet; typedef struct { int x, y; } Point; typedef int Grille[2][2];
union Mot { int i; Octet o[4]; float f; }; struct Forme { enum { ROND, CARRE } genre; union { double rayon; Point coin; } u; };
int main(void) { union Mot m; struct Forme f = {CARRE, {0}}; Grille g = {{1, 2}, {3, 4}}; Point p = {.y = 3, .x = 1}, q = (Point){7, 8}; int t[6] = {[2] = 5, 6, [0] = 1}; enum Jour j = MER;
  m.i = 0x41424344; f.u.coin = q; printf("%d %d %d\\n", LUN, j, JEU); printf("%c %zu %d %d\\n", m.o[0], sizeof(union Mot), f.genre, f.u.coin.y); printf("%d %d %d %d %d %d %d\\n", p.x, p.y, g[1][0], t[0], t[1], t[2], t[3]); m.f = 1.0f; printf("%x\\n", m.i); return 0; }`,"0 6 16\nD 4 1 8\n1 3 3 1 0 5 6\n3f800000"),
P("récursion et statique",`int compteur(void) { static int n = 10; return n++; } static int total; int g[3] = {1, 2}; const char *nom = "global"; int *pg = &g[1];
long fact(int n) { return n < 2 ? 1 : n * fact(n - 1); } int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); } int pair(int n); int impair(int n) { return n ? pair(n - 1) : 0; } int pair(int n) { return n ? impair(n - 1) : 1; }
void hanoi(int n, char a, char b, char c) { if (n) { hanoi(n - 1, a, c, b); total++; hanoi(n - 1, c, b, a); } }
int main(void) { compteur(); compteur(); hanoi(5, 'A', 'B', 'C'); printf("%d %ld %d %d %d\\n", compteur(), fact(15), fib(20), pair(9), total); printf("%s %d %d\\n", nom, *pg, g[2]); { int total = 3; printf("%d\\n", total); } return 0; }`,"12 1307674368000 6765 0 31\nglobal 2 0\n3"),
P("nombres à virgule",`int main(void) { float a = 0.1f, b = a * 3; double d = 0.1 + 0.2; printf("%d %d\\n", d == 0.3, b > 0.3); printf("%.10f %.10f\\n", a, d); printf("%.4f %.4f %.1f %.1f %.1f\\n", sqrt(2), pow(2, 0.5), floor(-1.5), ceil(1.2), fabs(-3.0)); printf("%.4f %.4f %.4f\\n", sin(M_PI / 6), log(M_E), exp(1)); printf("%d %.2f %.0f\\n", (int)round(2.5), fmod(7.5, 2), hypot(3, 4)); printf("%f %f\\n", INFINITY, -INFINITY); return 0; }`,"0 1\n0.1000000015 0.3000000000\n1.4142 1.4142 -2.0 2.0 3.0\n0.5000 1.0000 2.7183\n3 1.50 5\ninf -inf",{entetes:"#define _GNU_SOURCE\n#include <math.h>\n"}),
P("tableau de taille variable",`int somme(int n, int t[]) { int i, s = 0; for (i = 0; i < n; i++) s += t[i]; return s; }
int main(void) { int n = 6, k; for (k = 1; k < 4; k++) { int v[k * 2]; int i; for (i = 0; i < k * 2; i++) v[i] = i + k; printf("%d %zu\\n", somme(k * 2, v), sizeof v); } { char nom[n]; strcpy(nom, "Campus" + 1); puts(nom); } return 0; }`,"3 8\n14 16\n33 24\nampus"),
P("arguments variables",`int somme(int n, ...) { va_list a; int s = 0; va_start(a, n); while (n--) s += va_arg(a, int); va_end(a); return s; }
void dire(const char *f, ...) { char t[60]; va_list a; va_start(a, f); vsnprintf(t, sizeof t, f, a); va_end(a); printf("[%s]\\n", t); }
double melange(int n, ...) { va_list a; double d; char *s; va_start(a, n); d = va_arg(a, double); s = va_arg(a, char *); va_end(a); return d + strlen(s); }
int main(void) { printf("%d %d\\n", somme(3, 1, 2, 3), somme(0)); dire("%s=%d %.1f", "x", 5, 2.5); printf("%.1f\\n", melange(2, 1.5, "abc")); return 0; }`,"6 0\n[x=5 2.5]\n4.5",{entetes:"#include <stdarg.h>\n"}),
P("types à taille fixe",`int main(void) { uint8_t a = 255; int64_t b = INT64_MAX; bool v = 5; uint32_t h = 2166136261u; const char *s = "nox"; a++; while (*s) { h ^= (uint8_t)*s++; h *= 16777619u; } printf("%d %lld %d %u\\n", a, (long long)b, v, h & 0xffu); printf("%d %d %u\\n", INT_MAX, INT_MIN, UINT_MAX); printf("%zu %zu %zu %zu %zu\\n", sizeof(char), sizeof(short), sizeof(long), sizeof(int *), sizeof(float)); printf("%d%d%d %c\\n", isalpha('a') != 0, isdigit('a') != 0, isspace(' ') != 0, toupper('q')); return 0; }`,"0 9223372036854775807 1 166\n2147483647 -2147483648 4294967295\n1 2 8 8 4\n101 Q",{entetes:"#include <stdint.h>\n#include <stdbool.h>\n#include <limits.h>\n#include <ctype.h>\n"}),
P("nombres au hasard, comme sur un PC",`int main(void) { int i; srand(42); for (i = 0; i < 4; i++) printf("%d ", rand() % 100); srand(1); printf("%d ", rand()); printf("%d\\n", rand() % 6 + 1); return 0; }`,"66 40 81 41 1804289383 5"),
P("code de sortie",`void fin(int c) { printf("avant\\n"); exit(c); } int main(void) { fin(3); printf("jamais\\n"); return 0; }`,"avant",{code:3}),
P("pile et file",`#define N 8
typedef struct { int t[N]; int haut; } Pile; typedef struct { int t[N]; int d, n; } File;
void empiler(Pile *p, int v) { if (p->haut < N) p->t[p->haut++] = v; } int depiler(Pile *p) { return p->haut ? p->t[--p->haut] : -1; }
void enfiler(File *f, int v) { if (f->n < N) { f->t[(f->d + f->n) % N] = v; f->n++; } } int defiler(File *f) { int v = f->t[f->d]; f->d = (f->d + 1) % N; f->n--; return v; }
int main(void) { Pile p = {{0}, 0}; File f = {0}; int i; for (i = 1; i <= 3; i++) { empiler(&p, i); enfiler(&f, i); } printf("%d %d ", depiler(&p), defiler(&f)); empiler(&p, 9); for (i = 0; i < 4; i++) printf("%d ", depiler(&p)); printf("\\n"); return 0; }`,"3 1 9 2 1 -1"),
P("priorités et effets",`int f(int *n) { return ++*n; } int main(void) { int a = 5, b = 3, c, t[3] = {1, 2, 3}, *p = t, n = 0; c = a > b && b > 0 || f(&n); printf("%d %d\\n", c, n); c = a < b && f(&n); printf("%d %d\\n", c, n); a = b = 7; a -= b -= 2; printf("%d %d\\n", a, b); (*p)++; *p++ += 10; ++*p; printf("%d %d %d\\n", t[0], t[1], *p); printf("%d %d %d\\n", 2 + 3 * 4 % 5, 10 - 4 - 3, 1 << 2 + 1); printf("%d %d %d\\n", !5, !!5, -(-3)); a = 6; a ^= 3; a <<= 2; a |= 1; a %= 8; printf("%d\\n", a); return 0; }`,"1 0\n0 0\n2 5\n12 3 3\n4 3 8\n0 1 3\n5")
];
export const plusieursFichiers={sources:{"main.c":`#include <stdio.h>\n#include "calcul.h"\nstatic int secret = 1;\nint main(void) { compter(); compter(); printf("%d %d %d %d\\n", ajouter(2, 3), DOUBLE(4), appels, secret); return 0; }`,"calcul.c":`#include "calcul.h"\nstatic int secret = 50;\nint appels = 0;\nint ajouter(int a, int b) { return a + b + secret - 50; }\nvoid compter(void) { appels++; }`,"calcul.h":`#ifndef CALCUL_H\n#define CALCUL_H\n#define DOUBLE(x) ((x) * 2)\nextern int appels;\nint ajouter(int a, int b);\nvoid compter(void);\n#endif`},attendu:"5 8 2 1"};

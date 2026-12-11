// Finite deterministic question spaces. No eval, source execution, or external generation.
import {arithmeticModel} from "../labs/c-basics-demo.mjs";
import {sumModel,leapModel} from "../labs/multilingual-demo.mjs";
import {boxModel,layoutModel} from "../labs/web-demo.mjs";
import {pointerModel,stringModel} from "../labs/memory-demo.mjs";
import {scanModel,stockOperation} from "../labs/c-project-demo.mjs";
const ids=["f05","f06","f07","f08","f09","f14","f15","c-functions","js-first","python-total","js-cart","sql-total","f10","f11","f12","f13","f18","f25","f26","f27","f31","f32","f33","c-arrays","f16","f17","f19","f20","f21","f22","f23","f24","f28","f29","f30","f35","f36","f37","f38","f39","f01","f02","f03","f04","c-hello","c-budget","python-hello","python-two-fer","python-stock","python-leap","js-access","js-scores","sql-stock","web-hero","web-cards","web-profile","web-dashboard","python-raindrops","sql-top","js-two-fer","js-reverse-string","python-collatz","python-isogram","python-pangram","python-rna-transcription","python-acronym","sql-max","python-bob","js-leap","js-rain-drops","sql-range","sql-average","sql-count-low","sql-like","sql-in","js-high-scores","js-darts","js-hamming","js-diff-squares","python-triangle","python-sum-of-multiples","python-matching-brackets","python-perfect-numbers","sql-min","sql-out-of-stock","sql-between","sql-case","js-resistor-color","js-resistor-color-duo","js-pangram","js-collatz","python-armstrong","python-hamming","python-difference-of-squares","python-anagram"];
export const generatedActivities=Object.freeze(ids);
const count=256;
export function generatedCount(id){return ids.includes(id)?count:0;}
export function generatedPractice(id,seed){
 if(!generatedCount(id)||!Number.isInteger(seed)||seed<0||seed>=count)return null;
 const x=Math.floor(seed/16),y=seed%16,a=x+1,b=y+1;
 let code,question,answer,explanation,distractors=[],difficulty="standard";
 if(["f05","f06","f07","f08","f09"].includes(id)){
  const op={f05:"+",f06:"*",f07:"/",f08:"+=",f09:"%"}[id],m=arithmeticModel(a,b,op);answer=m.result;
  code=id==="f08"?"int score = "+a+";\nscore += "+b+";":"int a = "+a+", b = "+b+";\nint resultat = a "+op+" b;";
  question=id==="f08"?"Quelle est la nouvelle valeur de score ?":"Quelle valeur contient resultat ?";
  explanation=a+" "+(op==="+="?" + ":op)+" "+b+" donne "+answer+(op==="/"?" après troncature vers zéro.":op==="%"?". Le quotient est "+m.quotient+".":".");
  distractors=[a+b,a*b,a-b,Math.trunc(a/b),a%b,a,b];
 }else if(id==="f14"){
  const start=x,bound=x+y, inclusive=seed%2===0;
  answer=y+(inclusive?1:0);code="int i;\nfor (i = "+start+"; i "+(inclusive?"<=":"<")+" "+bound+"; i++) {\n  printf(\"%d \", i);\n}";
  question="Combien de passages dans la boucle ?";explanation="La boucle part de "+start+" et "+(inclusive?"inclut ":"exclut ")+bound+" : "+answer+" passage(s).";distractors=[answer-1,answer+1,bound,start];
 }else if(id==="f15"){
  const start=a,step=b;answer=Math.ceil(start/step);
  code="int n = "+start+";\nwhile (n > 0) {\n  n -= "+step+";\n}";question="Combien de passages dans la boucle ?";explanation="On retire "+step+" à chaque passage, jusqu’à obtenir n <= 0 : "+answer+" passage(s).";distractors=[Math.floor(start/step),answer+1,start,step];
 }else if(id==="c-functions"||id==="js-first"){
  const n=x-8,k=b;answer=n*k;code=(id==="c-functions"?"int calculer(int n) {":"function calculer(n) {")+" return n * "+k+"; }\n/* appel : calculer("+n+") */";
  question="Que renvoie calculer("+n+") ?";explanation=n+" × "+k+" = "+answer+".";distractors=[n+k,n,k,-answer];
 }else if(id==="python-total"){
  answer=a*b;code="def total(prix, quantite):\n    return prix * quantite\nprint(total("+a+", "+b+"))";
  question="Quel montant est affiché ?";explanation=a+" × "+b+" = "+answer+".";distractors=[a+b,a,b];
 }else if(["f10","f11","f12","f13","f18"].includes(id)){
  const left=x-8,right=y-8,stock=seed%3===0?0:1;
  let expression;
  if(id==="f10"||id==="f11"){expression=id==="f10"?"a >= b":"a > b";answer=Number(id==="f10"?left>=right:left>right);}
  else if(id==="f12"||id==="f18"){expression="a >= b && stock > 0";answer=Number(left>=right&&stock>0);}
  else{expression="a != 0 || b != 0";answer=Number(left!==0||right!==0);}
  difficulty=(id==="f13"?left===0||right===0:left===right||(["f12","f18"].includes(id)&&stock===0))?"cas-limite":"standard";
  code="int a = "+left+", b = "+right+(["f12","f18"].includes(id)?", stock = "+stock:"")+";\n"+(id==="f10"?"int resultat = 0;\nif ("+expression+") resultat = 1;":"int resultat;\nif ("+expression+") resultat = 1;\nelse resultat = 0;");
  question="Quelle valeur contient resultat ?";explanation="La condition "+expression+" est "+(answer?"vraie":"fausse")+" pour ces valeurs : resultat = "+answer+".";distractors=[1-answer,2];
 }else if(["f25","f26","f27","c-arrays"].includes(id)){
  const values=id==="f25"?[a,b,3]:[x-8,y-8,-3],mode=id==="f26"?"max":id==="f27"?"count":"sum",threshold=0,m=scanModel(values,mode,threshold);answer=m.result;
  difficulty=values.includes(0)||(mode==="max"&&values.every(v=>v<0))||(mode==="count"&&values.filter(v=>v<0).length===values.length)?"cas-limite":"standard";
  const name=mode==="max"?"meilleur":mode==="count"?"compte":"total";
  code="int v[3] = {"+values.join(", ")+"};\nint i, "+name+" = "+(mode==="max"?"v[0]":"0")+";\nfor (i = "+(mode==="max"?1:0)+"; i < 3; i++) {\n  "+(mode==="max"?"if (v[i] > meilleur) meilleur = v[i];":mode==="count"?"if (v[i] < 0) compte++;":"total += v[i];")+"\n}";
  question="Quelle valeur contient "+name+" après la boucle ?";explanation=m.frames.map(f=>f.value+" : "+f.before+" → "+f.after).join(" ; ")+". Résultat : "+answer+".";distractors=[values[0],values[1],values[2],values.length,0];
 }else if(["f31","f32","f33"].includes(id)){
  const left=x-8,right=y-8,target=seed%2===0?"a":"b",alias=seed%3===0,delta=2;
  const mode=id==="f31"?"read":id==="f32"?"add":"swap",m=pointerModel({a:left,b:right,target,alias,delta,mode});
  difficulty=(mode==="swap"&&alias)||left===right||left===0||right===0?"cas-limite":"standard";
  code="int a = "+left+", b = "+right+";\n"+(mode==="swap"?"int *p = &a, *q = &"+(alias?"a":"b")+";\nint tmp = *p;\n*p = *q;\n*q = tmp;":"int *p = &"+target+";\n"+(mode==="add"?"*p += 2;\n":"")+"int resultat = *p;");
  answer=mode==="swap"?m.after.a:m.returned;question=mode==="swap"?"Quelle est la valeur finale de a ?":"Quelle valeur contient resultat ?";
  explanation=mode==="swap"?(alias?"p et q visent la même variable ; a ne change pas.":"Les valeurs de a et b sont échangées.")+" a = "+answer+".":"p vise "+target+" ; le déréférencement donne "+answer+(mode==="add"?" après l’ajout de 2.":".");
  distractors=[left,right,left+delta,right+delta,0];
 }else if(["f16","f17","f19","f20","f21","f22","f23","f24","f30"].includes(id)){
  if(id==="f16"){const n=x-8;answer=n*b;code="int calculer(int n) { return n * "+b+"; }\n/* appel : calculer("+n+") */";question="Que renvoie calculer("+n+") ?";explanation=n+" × "+b+" = "+answer+".";distractors=[n+b,n,b];}
  else if(id==="f17"){const n=x-8;code="int pair(int n) { return n % 2 == 0; }\nint a = "+n+", b = "+b+";\nint resultat = pair(a + b);";answer=Number((n+b)%2===0);question="Quelle valeur contient resultat ?";explanation="La somme "+(n+b)+(answer?" est paire.":" est impaire.")+" La comparaison renvoie "+answer+".";distractors=[1-answer,2];}
  else if(id==="f19"||id==="f20"){answer=arithmeticModel(a,b,id==="f19"?"+":"%").result;code="int "+(id==="f19"?"stock = "+a+", livraison = "+b+";\nint resultat = stock + livraison;":"objets = "+a+", carton = "+b+";\nint resultat = objets % carton;");question="Quelle valeur contient resultat ?";explanation=id==="f19"?a+" + "+b+" = "+answer+".":a+" = "+Math.trunc(a/b)+" × "+b+" + "+answer+".";distractors=[a,b,Math.trunc(a/b),a+b];}
  else if(id==="f21"){const t=22+x,seuil=22+y;answer=Number(t>=seuil);code="int t = "+t+", seuil = "+seuil+";\nint resultat = t >= seuil;";question="Quelle valeur contient resultat ?";explanation=t+" >= "+seuil+" : "+(answer?"vrai":"faux")+".";difficulty=t===seuil?"cas-limite":"standard";distractors=[1-answer,2];}
  else if(id==="f22"){const places=x,inscrit=y%2;answer=Number(places>=b&&inscrit===1);code="int places = "+places+", demande = "+b+", inscrit = "+inscrit+";\nint resultat = places >= demande && inscrit == 1;";question="La réservation est-elle autorisée ? (1 = oui, 0 = non)";explanation="Il faut assez de places et une inscription valide. Résultat : "+answer+".";difficulty=places===b||places===0?"cas-limite":"standard";distractors=[1-answer,2];}
  else if(id==="f23"){answer=(a+b)*(a+b+1)/2-a*(a+1)/2;code="int i, total = 0;\nfor (i = "+(a+1)+"; i <= "+(a+b)+"; i++) total += i;";question="Quelle valeur contient total ?";explanation="Additionne chaque entier de "+(a+1)+" à "+(a+b)+", bornes incluses : "+answer+".";distractors=[a+b,b,answer-1];}
  else if(id==="f24"){answer=Math.floor(x/b);code="int n = "+x+", tours = 0;\nwhile (n >= "+b+") { n -= "+b+"; tours++; }";question="Combien de passages dans la boucle ?";explanation="Chaque passage retire "+b+" tant que n >= "+b+". Nombre de passages : "+answer+".";difficulty=x<b||x===b?"cas-limite":"standard";distractors=[answer+1,Math.ceil(x/b),x];}
  else{answer=(x-8)*2+b;code="int base(int n) { return n * 2; }\nint total(int n) { return base(n) + "+b+"; }\n/* appel : total("+(x-8)+") */";question="Que renvoie total("+(x-8)+") ?";explanation="base renvoie "+((x-8)*2)+", puis total ajoute "+b+" : "+answer+".";distractors=[(x-8)*2,x-8+b,b];}
 }else if(id==="f28"||id==="f29"){
  const word=id==="f28"?String.fromCharCode(65+y).repeat(x+1):seed.toString(2).padStart(8,"0").replace(/0/g,"a").replace(/1/g,"b");
  answer=id==="f28"?word.length:stringModel(word,"a").occurrences;
  code='char mot[] = "'+word+'";';
  question=id==="f28"?"Combien de caractères précèdent le terminateur nul ?":"Combien de fois le caractère a apparaît-il ?";
  explanation=id==="f28"?"La chaîne contient "+answer+" caractère(s) ASCII, plus un octet nul dans le tableau.":"Le caractère a apparaît "+answer+" fois avant le terminateur nul.";
  difficulty=id==="f29"&&(answer===0||answer===8)?"cas-limite":"standard";distractors=id==="f28"?[answer+1,answer-1,0]:[8-answer,8,answer+1];
 }else if(["f35","f36","f37","f38","f39"].includes(id)){
  const initial=id==="f36"?[85+x,0]:[x,85+y],qty=b;
  const type=id==="f35"?2:id==="f36"?1:id==="f37"?3:id==="f38"?(seed%2===0?1:2):3;
  const before=id==="f36"?[85+x,0]:id==="f38"?[x,0]:initial;
  const op={type,from:0,to:1,quantity:qty},m=stockOperation(before,op);
  if(id==="f39"){
   const second=stockOperation(m.after,{type:2,from:1,quantity:1});answer=second.after[1];
   code="/* Stock initial : ["+before.join(", ")+"] ; capacité 100 */\noperation(stock, 2, 3, 0, 1, "+qty+");\noperation(stock, 2, 2, 1, 0, 1);";
   question="Quelle est la valeur finale de stock[1] après les deux opérations ?";
   explanation="Transfert : "+m.reason+". Puis retrait : "+second.reason+". Stock final : ["+second.after.join(", ")+"].";
   difficulty=!m.accepted?"cas-limite":"standard";
  }else{
   const call=id==="f35"?"retirer(stock, 2, 0, "+qty+");":id==="f36"?"recevoir(stock, 2, 0, "+qty+");":id==="f37"?"transferer(stock, 2, 0, 1, "+qty+");":"mouvement(stock, 2, "+type+", 0, "+qty+");";
   code="/* Stock initial : ["+before.join(", ")+"] ; capacité 100 */\n"+call;
   answer=m.after[0];question="Quelle est la valeur finale de stock[0] ?";explanation=m.reason+". Stock final : ["+m.after.join(", ")+"].";difficulty=!m.accepted||m.after.includes(100)||m.after[0]===0?"cas-limite":"standard";
  }
  distractors=[before[0],before[1],before[0]+qty,before[0]-qty,0];
 }else if(["f01","f02","f03","f04","c-hello"].includes(id)){
  if(id==="f01"||id==="c-hello"){const msg="Lot "+a+"-"+b;answer=msg;code=(id==="c-hello"?'#include <stdio.h>\nint main(void) {\n    ':'')+'printf("'+msg+(id==="c-hello"?'\\n':'')+'");'+(id==="c-hello"?'\n    return 0;\n}':"");question="Quel texte est affiché (sans compter le retour à la ligne) ?";explanation="printf écrit le texte littéral entre guillemets : "+msg+".";distractors=["Lot "+b+"-"+a,"Lot "+(a+b),"printf"];}
  else if(id==="f02"){const lines=Array.from({length:a},(_,i)=>"Lot "+b+"-"+(i+1));answer=a;code='printf("'+lines.join("\\n")+'");';question="Combien de lignes de texte sont affichées ?";explanation="Chaque \\n sépare deux lignes ; il y a "+a+" ligne(s) de texte.";distractors=[a-1,a+1,b];}
  else if(id==="f03"){answer=x-8;code="int places = "+answer+", reserve = "+b+";\nprintf(\"%d\", places);";question="Quel entier est affiché ?";explanation="%d affiche la valeur de places, soit "+answer+".";distractors=[b,answer+b,0];}
  else{answer=a;code='/* printf("%d", '+b+'); */\nprintf("%d", '+a+');';question="Quel entier est affiché ?";explanation="L’instruction en commentaire est ignorée ; seul "+a+" est affiché.";distractors=[b,a+b,0];}
 }else if(id==="c-budget"){
  const budget=a,price=b,stock=seed%3===0?0:1;answer=Number(budget>=price&&stock>0);
  code="int budget = "+budget+", prix = "+price+", stock = "+stock+";\nint resultat = budget >= prix && stock > 0;";
  question="Quelle valeur contient resultat ?";explanation="Il faut un budget suffisant ET du stock. Résultat : "+answer+".";distractors=[1-answer,2];difficulty=budget===price||stock===0?"cas-limite":"standard";
 }else if(id==="python-hello"||id==="python-two-fer"){
  if(id==="python-hello"){answer=a*b;code="def nombre():\n    return "+a+"\nprint(nombre() * "+b+")";question="Quel entier est affiché ?";explanation="La fonction retourne "+a+", puis le code appelant multiplie cette valeur par "+b+".";distractors=[a,b,a+b];}
  else{const defaultName="ami"+a,provided="visiteur"+b,omit=seed%2===0;answer="Bonjour "+(omit?defaultName:provided);code="def salut(nom=\""+defaultName+"\"):\n    return \"Bonjour \" + nom\nprint(salut("+(omit?"":"\""+provided+"\"")+"))";if(omit)code+="\n# Autre argument possible : "+provided;question="Quel texte est affiché ?";explanation=omit?"Sans argument, la valeur par défaut est utilisée.":"L’argument fourni remplace la valeur par défaut.";distractors=["Bonjour "+(omit?provided:defaultName),"Bonjour nom","Bonjour"];}
 }else if(id==="python-stock"||id==="sql-stock"){
  const values=[x,y,8],threshold=8;answer=values.filter(v=>v<threshold).length;
  code=id==="python-stock"?"for q in ["+values.join(", ")+"]:\n    if q < 8:\n        print(q)":"-- Une ligne par quantité : "+values.join(", ")+"\nSELECT COUNT(*) FROM stock WHERE quantite < 8;";
  question=id==="python-stock"?"Combien de lignes sont affichées ?":"Quel nombre de lignes est retourné par COUNT(*) ?";explanation="Seules les quantités strictement inférieures à 8 sont retenues : "+answer+" ligne(s).";distractors=[values.filter(v=>v<=8).length,3,0];difficulty=values.includes(threshold)?"cas-limite":"standard";
 }else if(id==="python-leap"){
  const year=1800+seed;answer=leapModel(year).result?"True":"False";code="year = "+year+"\nprint(year % 400 == 0 or (year % 4 == 0 and year % 100 != 0))";question="Quel booléen est affiché ?";explanation=year+" est "+(answer==="True"?"bissextile":"non bissextile")+" selon la règle des multiples de 4, 100 et 400.";difficulty=year%100===0?"cas-limite":"standard";distractors=[answer==="True"?"False":"True","None"];
 }else if(id==="python-raindrops"){
  const n=1800+seed,texte=(n%3===0?"Pling":"")+(n%5===0?"Plang":"")+(n%7===0?"Plong":"");answer=texte||String(n);
  code="n = "+n+"\ntexte = ''\nif n % 3 == 0: texte += 'Pling'\nif n % 5 == 0: texte += 'Plang'\nif n % 7 == 0: texte += 'Plong'\nprint(texte or str(n))";
  question="Quel texte affiche ce programme ?";explanation="Pour "+n+", chaque règle vraie s’ajoute dans l’ordre : "+answer+".";distractors=["Pling","Plang",String(n)];
 }else if(id==="python-collatz"){
  const n=2+seed;let value=n,steps=0;while(value!==1){value=value%2===0?value/2:3*value+1;steps++;}
  answer=steps;code=`def etapes(nombre):
    compte = 0
    while nombre != 1:
        nombre = nombre // 2 if nombre % 2 == 0 else 3 * nombre + 1
        compte += 1
    return compte
print(etapes(${n}))`;
  question="Combien d’étapes affiche ce programme pour "+n+" ?";explanation="En partant de "+n+", la suite atteint 1 en "+steps+" étape(s).";distractors=[answer+1,answer-1,n];difficulty=n<=3?"cas-limite":"standard";
 }else if(id==="python-isogram"){
  const lettre=String.fromCharCode(97+y),mot=lettre+"xyz"+a+(x%2===0?"":"-"+lettre);answer=x%2===0?"True":"False";
  code=`def est_isogramme(mot):
    vues = set()
    for lettre in mot.lower():
        if lettre.isalpha():
            if lettre in vues:
                return False
            vues.add(lettre)
    return True
print(est_isogramme("${mot}"))`;
  question="Que renvoie est_isogramme(\""+mot+"\") ?";explanation=x%2===0?"Chaque lettre alphabétique apparaît une seule fois : le mot est un isogramme.":"La lettre "+lettre+" apparaît deux fois : ce n’est pas un isogramme.";distractors=[answer==="True"?"False":"True","None"];difficulty=x%2===0?"standard":"cas-limite";
 }else if(id==="python-pangram"){
  const alphabet="abcdefghijklmnopqrstuvwxyz",drop=String.fromCharCode(97+seed%26),complete=x%2===0;
  answer=complete?"True":"False";const phrase=(complete?alphabet:alphabet.replace(drop,""))+" "+x+"-"+y;
  code=`def est_pangram(texte):
    return set("abcdefghijklmnopqrstuvwxyz") <= set(texte.lower())
print(est_pangram("${phrase}"))`;
  question="Que renvoie est_pangram(texte) pour ce texte ?";explanation=complete?"Les vingt-six lettres sont présentes : c’est un pangramme.":"La lettre "+drop+" a été retirée : il manque au moins une lettre.";
  distractors=[complete?"False":"True","26"];difficulty=complete?"standard":"cas-limite";
 }else if(id==="python-rna-transcription"){
  const bases=["A","C","G","T"],dna=Array.from({length:6},(_,i)=>bases[(seed>>(i*2))&3]).join(""),map={A:"U",C:"G",G:"C",T:"A"};
  answer=[...dna].map(base=>map[base]).join("");
  code=`def transcrit(brin):
    complements = {"G": "C", "C": "G", "T": "A", "A": "U"}
    return "".join(complements[base] for base in brin)
print(transcrit("${dna}"))`;
  question="Quel ARN affiche ce programme ?";explanation="Chaque base de "+dna+" est remplacée par sa correspondance : "+answer+".";
  distractors=[dna,[...answer].reverse().join(""),"ARN"];difficulty=seed%2===0?"standard":"cas-limite";
 }else if(id==="python-acronym"){
  const first=String.fromCharCode(65+y),second=String.fromCharCode(65+(y+1)%26),third=String.fromCharCode(65+(y+2)%26);
  const phrase=first+"lpha"+a+" "+second+"ravo"+b+"-"+third+"harlie";answer=first+second+third;
  code=`def abrege(phrase):
    mots = phrase.replace("-", " ").split()
    return "".join(mot[0].upper() for mot in mots)
print(abrege("${phrase}"))`;
  question="Quel sigle affiche ce programme ?";explanation="Les initiales des trois mots sont "+first+", "+second+" et "+third+" : le sigle est "+answer+".";distractors=[phrase,answer.toLowerCase(),"XYZ"];
 }else if(id==="sql-max"){
  answer=x+y;code="-- quantités présentes : "+x+", "+y+", "+(x+y)+"\nSELECT MAX(quantite) FROM stock;";
  question="Quelle valeur renvoie MAX ?";explanation="MAX compare "+x+", "+y+" et "+(x+y)+" ; la plus grande valeur est "+answer+".";distractors=[x,y,0];
 }else if(id==="python-bob"){
  const n=1800+seed,choice=seed%5;
  const phrases=[
   [n+" est prêt.","Whatever."],
   ["ATTENTION "+n+" !","Whoa, chill out!"],
   ["Pourquoi "+n+" ?","Sure."],
   ["POURQUOI "+n+" ?","Calm down, I know what I'm doing!"],
   [n+" arrive.","Whatever."]
  ][choice];
  const phrase=phrases[0];answer=phrases[1];
  code=`def hey(phrase):
    if not phrase.strip():
        return "Fine. Be that way!"
    question = phrase.strip().endswith("?")
    if phrase.isupper():
        return "Calm down, I know what I'm doing!" if question else "Whoa, chill out!"
    if question:
        return "Sure."
    return "Whatever."
print(hey("${phrase}"))`;
  question="Quel texte affiche ce programme ?";explanation="Pour « "+phrase+" », la règle s’applique dans l’ordre et produit : "+answer;distractors=["Sure.","Whatever.","Fine. Be that way!","Whoa, chill out!"].filter(v=>v!==answer);
 }else if(id==="js-leap"){
  const year=1800+seed,bissextile=year%400===0||(year%4===0&&year%100!==0);answer=bissextile?"true":"false";
  code="function leap(annee) {\n  return annee % 400 === 0 || (annee % 4 === 0 && annee % 100 !== 0);\n}\nconsole.log(leap("+year+"));";
  question="Quel booléen affiche ce programme ?";explanation=year+" est "+(bissextile?"bissextile":"non bissextile")+" selon la règle des multiples de 4, 100 et 400.";distractors=[bissextile?"false":"true","undefined"];difficulty=year%100===0?"cas-limite":"standard";
 }else if(id==="js-rain-drops"){
  const n=100+seed,texte=(n%3===0?"Pling":"")+(n%5===0?"Plang":"")+(n%7===0?"Plong":"");answer=texte||String(n);
  code="function convert(nombre) {\n  let texte = \"\";\n  if (nombre % 3 === 0) texte += \"Pling\";\n  if (nombre % 5 === 0) texte += \"Plang\";\n  if (nombre % 7 === 0) texte += \"Plong\";\n  return texte || String(nombre);\n}\nconsole.log(convert("+n+"));";
  question="Quel texte affiche ce programme ?";explanation="Pour "+n+", chaque règle vraie s’ajoute dans l’ordre : "+answer+".";distractors=["Pling","Plang","Plong",String(n)].filter(v=>v!==answer);
 }else if(id==="sql-range"){
  answer=Math.max(x,y);code="-- quantités présentes : "+x+", "+y+", "+(x+y)+"\nSELECT MAX(quantite) - MIN(quantite) FROM stock;";
  question="Quel résultat renvoie l’écart MAX - MIN ?";explanation="Le maximum vaut "+(x+y)+" et le minimum vaut "+Math.min(x,y)+" : l’écart est "+answer+".";distractors=[x,y,x+y];
 }else if(id==="sql-average"){
  const c=(x+y)%16+1;answer=a+b+c;
  code="-- quantités présentes : "+(3*a)+", "+(3*b)+", "+(3*c)+"\nSELECT AVG(quantite) FROM stock;";
  question="Quelle valeur renvoie AVG ?";explanation="La somme vaut "+(3*(a+b+c))+" pour trois lignes : la moyenne est "+answer+".";distractors=[a+b,a+c,b+c,3*a];
 }else if(id==="sql-count-low"){
  answer=Number(x<5)+Number(y<5);
  code="-- quantités présentes : "+x+", "+y+", 12\nSELECT COUNT(*) FROM stock\nWHERE quantite < 5;";
  question="Combien de lignes renvoie cette requête ?";explanation="Seules les quantités strictement inférieures à 5 sont comptées : "+answer+" ligne(s).";distractors=[0,1,2,3];difficulty=x===5||y===5?"cas-limite":"standard";
 }else if(id==="sql-like"){
  const names=["Cable "+a,"Crayon "+b,"Souris "+a],pattern=["C%","%is%","%"+a+"%"][seed%3];
  answer=names.filter(n=>pattern.startsWith("%")&&pattern.endsWith("%")?n.includes(pattern.slice(1,-1)):pattern.endsWith("%")?n.startsWith(pattern.slice(0,-1)):n===pattern).length;
  code="-- produits : "+names.join(", ")+"\nSELECT COUNT(*) FROM stock\nWHERE nom LIKE '"+pattern+"';";
  question="Combien de lignes renvoie cette requête ?";explanation="Le motif "+pattern+" sélectionne "+answer+" nom(s) parmi les trois produits.";distractors=[0,1,2,3];
 }else if(id==="sql-in"){
  const names=["Cable "+a,"Crayon "+b,"Souris "+a],mode=seed%3,list=mode===0?[names[0],names[2]]:mode===1?[names[1]]:[names[0],"Produit inconnu"];
  answer=mode===0?2:1;
  code="-- produits : "+names.join(", ")+"\nSELECT COUNT(*) FROM stock\nWHERE nom IN ("+list.map(v=>"'"+v+"'").join(", ")+");";
  question="Combien de lignes renvoie cette requête ?";explanation="La liste contient "+list.length+" valeur(s), dont une seule présente dans la table quand le nom est inconnu : "+answer+" ligne(s).";distractors=[0,1,2,3];
 }else if(id==="js-high-scores"){
  const values=[x,y,3];answer=Math.max(...values);
  code="function personalBest(scores) {\n  let best = scores[0];\n  for (const score of scores) if (score > best) best = score;\n  return best;\n}\nconsole.log(personalBest(["+values.join(", ")+"]));";
  question="Quelle valeur est affichée ?";explanation="La plus grande valeur du tableau ["+values.join(", ")+"] est "+answer+".";distractors=[x,y,3,x+y];difficulty=new Set(values).size<3?"cas-limite":"standard";
 }else if(id==="js-darts"){
  const dx=seed%16-8,dy=Math.floor(seed/16)-8,d2=dx*dx+dy*dy;answer=d2<=1?10:d2<=25?5:d2<=100?1:0;
  code="function score(x, y) {\n  const distance = x * x + y * y;\n  if (distance <= 1) return 10;\n  if (distance <= 25) return 5;\n  if (distance <= 100) return 1;\n  return 0;\n}\nconsole.log(score("+dx+", "+dy+"));";
  question="Quel score renvoie ce programme ?";explanation="x² + y² = "+d2+", comparé aux seuils 1, 25 et 100 : le score est "+answer+".";distractors=[0,1,5,10];difficulty=[1,25,100].includes(d2)?"cas-limite":"standard";
 }else if(id==="js-hamming"){
  const brinA=Array.from({length:5},(_,i)=>(seed>>i)&1?"C":"A").join(""),brinB=Array.from({length:5},(_,i)=>(seed>>(i+5))&1?"G":"A").join("");
  answer=Array.from({length:5},(_,i)=>brinA[i]!==brinB[i]?1:0).reduce((somme,v)=>somme+v,0);
  code='function distance(a, b) {\n  let differentes = 0;\n  for (let i = 0; i < a.length; i++) {\n    if (a[i] !== b[i]) differentes++;\n  }\n  return differentes;\n}\nconsole.log(distance("'+brinA+'", "'+brinB+'"));';
  question="Quelle distance est affichée ?";explanation="Entre "+brinA+" et "+brinB+", "+answer+" position(s) portent des brins différents.";distractors=[0,1,2,5];difficulty=answer===0||answer===5?"cas-limite":"standard";
 }else if(id==="js-diff-squares"){
  const n=1+seed,total=n*(n+1)/2,sumSquares=n*(n+1)*(2*n+1)/6;answer=total*total-sumSquares;
  code="function squareOfSum(n) {\n  const somme = n * (n + 1) / 2;\n  return somme * somme;\n}\nfunction sumOfSquares(n) {\n  return n * (n + 1) * (2 * n + 1) / 6;\n}\nconsole.log(squareOfSum("+n+") - sumOfSquares("+n+"));";
  question="Quelle valeur est affichée ?";explanation="Pour n = "+n+", le carré de la somme vaut "+(total*total)+" et la somme des carrés vaut "+sumSquares+".";distractors=[n*n,n,total,answer+1];difficulty=n<=2?"cas-limite":"standard";
 }else if(id==="python-triangle"){
  const pa=seed%10+1,pb=Math.floor(seed/10)%10+1,pc=Math.floor(seed/100)+1,valide=pa+pb>pc&&pa+pc>pb&&pb+pc>pa;
  answer=valide?"True":"False";
  code="def est_triangle(a, b, c):\n    return a + b > c and a + c > b and b + c > a\nprint(est_triangle("+pa+", "+pb+", "+pc+"))";
  question="Que renvoie ce programme ?";explanation="Les côtés "+pa+", "+pb+" et "+pc+" "+(valide?"vérifient":"ne vérifient pas")+" les trois inégalités strictes : "+answer+".";
  distractors=[valide?"False":"True","None"];difficulty=new Set([pa,pb,pc]).size<3||pa+pb===pc||pa+pc===pb||pb+pc===pa?"cas-limite":"standard";
 }else if(id==="python-sum-of-multiples"){
  const limite=seed+2,d1=seed%5+2,d2=seed%7+2;let total=0;for(let n=1;n<limite;n++)if(n%d1===0||n%d2===0)total+=n;
  answer=total;
  code="def somme_multiples(limite, diviseurs):\n    total = 0\n    for n in range(1, limite):\n        if any(n % d == 0 for d in diviseurs):\n            total += n\n    return total\nprint(somme_multiples("+limite+", ["+d1+", "+d2+"]))";
  question="Quel total est affiché ?";explanation="Sous "+limite+", un seul parcours retient chaque multiple de "+d1+" ou "+d2+" une fois : "+answer+".";
  let m=d1,n2=d2;while(n2){[m,n2]=[n2,m%n2];}
  const ppcm=d1*d2/m;
  distractors=[answer+1,answer-1,limite];difficulty=answer===0||ppcm<limite?"cas-limite":"standard";
 }else if(id==="python-matching-brackets"){
  const chars="([{}])",texte=Array.from({length:5},(_,i)=>chars[Math.floor(seed/6**i)%6]).join("");
  const paires={")":"(","]":"[","}":"{"},pileSplit=[];let valide=true;
  for(const c of texte){if("([{".includes(c))pileSplit.push(c);else if(!pileSplit.length||pileSplit.pop()!==paires[c]){valide=false;break;}}
  if(pileSplit.length)valide=false;
  answer=valide?"True":"False";
  code="def crochets_valides(texte):\n    paires = {\")\": \"(\", \"]\": \"[\", \"}\": \"{\"}\n    pile = []\n    for c in texte:\n        if c in \"([{\":\n            pile.append(c)\n        elif c in paires:\n            if not pile or pile.pop() != paires[c]:\n                return False\n    return not pile\nprint(crochets_valides(\""+texte+"\"))";
  question="Que renvoie ce programme ?";explanation="Le texte « "+texte+" » "+(valide?"respecte":"ne respecte pas")+" l’imbrication des crochets : "+answer+".";
  const ouvertes=[...texte].filter(c=>"([{".includes(c)).length;
  distractors=[valide?"False":"True","None"];difficulty=ouvertes!==5-ouvertes?"cas-limite":"standard";
 }else if(id==="python-perfect-numbers"){
  const n=seed+1;let total=0;for(let d=1;d<n;d++)if(n%d===0)total+=d;
  answer=total===n?"parfait":total>n?"abondant":"déficient";
  code="def classer_nombre(n):\n    total = 0\n    for d in range(1, n):\n        if n % d == 0:\n            total += d\n    if total == n:\n        return \"parfait\"\n    if total > n:\n        return \"abondant\"\n    return \"déficient\"\nprint(classer_nombre("+n+"))";
  question="Que renvoie ce programme ?";explanation="Les diviseurs propres de "+n+" totalisent "+total+" : le nombre est "+answer+".";
  distractors=["parfait","abondant","déficient"];difficulty=n===1||total===n?"cas-limite":"standard";
 }else if(id==="sql-min"){
  const values=[x,y,x+y];answer=Math.min(...values);
  code="-- quantités présentes : "+values.join(", ")+"\nSELECT MIN(quantite) FROM stock;";
  question="Quelle valeur renvoie MIN ?";explanation="MIN compare "+values.join(", ")+" ; la plus petite valeur est "+answer+".";distractors=[Math.max(...values),x+y,0];
 }else if(id==="sql-out-of-stock"){
  const values=[0,x,y];answer=1;
  code="-- quantités présentes : "+values.join(", ")+"\nSELECT COUNT(*) FROM stock\nWHERE quantite = 0;";
  question="Combien de lignes renvoie cette requête ?";explanation="L’égalité exacte ne retient que la quantité nulle parmi "+values.join(", ")+" : "+answer+" ligne.";distractors=[0,2,3];
 }else if(id==="sql-between"){
  const values=[x,y,12];answer=values.filter(v=>v>=1&&v<=5).length;
  code="-- quantités présentes : "+values.join(", ")+"\nSELECT COUNT(*) FROM stock\nWHERE quantite BETWEEN 1 AND 5;";
  question="Combien de lignes renvoie cette requête ?";explanation="BETWEEN 1 AND 5 inclut ses bornes : "+answer+" quantité(s) retenue(s) parmi "+values.join(", ")+".";distractors=[0,1,2,3];difficulty=x===5||y===5?"cas-limite":"standard";
 }else if(id==="sql-case"){
  const q=x+y;answer=q===0?"rupture":q<5?"bas":"ok";
  code="-- produit : Lot "+a+"-"+b+" ; quantité : "+q+"\nSELECT CASE WHEN quantite = 0 THEN 'rupture'\n       WHEN quantite < 5 THEN 'bas'\n       ELSE 'ok' END FROM stock;";
  question="Quelle étiquette renvoie la requête ?";explanation="La quantité "+q+" est comparée aux branches dans l’ordre : "+answer+".";distractors=["rupture","bas","ok"];difficulty=q<5?"cas-limite":"standard";
 }else if(id==="js-resistor-color"){
  const COULEURS=["noir","marron","rouge","orange","jaune","vert","bleu","violet","gris","blanc"],k=seed%10;
  answer=k;
  code='// série '+a+'-'+b+'\nconst COULEURS = ["' + COULEURS.join('", "') + '"];\nconsole.log(COULEURS.indexOf("'+COULEURS[k]+'"));';
  question="Quel indice affiche ce programme ?";explanation=COULEURS[k]+" occupe la position "+k+" dans une liste qui commence à 0.";distractors=[(k+1)%10,(k+2)%10,(k+3)%10];difficulty=k===0?"cas-limite":"standard";
 }else if(id==="js-resistor-color-duo"){
  const COULEURS=["noir","marron","rouge","orange","jaune","vert","bleu","violet","gris","blanc"],first=seed%10,second=Math.floor(seed/10)%10;
  answer=first*10+second;
  code='// série '+a+'-'+b+'\nconst COULEURS = ["' + COULEURS.join('", "') + '"];\nfunction valeur(p, s) {\n  return COULEURS.indexOf(p) * 10 + COULEURS.indexOf(s);\n}\nconsole.log(valeur("'+COULEURS[first]+'", "'+COULEURS[second]+'"));';
  question="Quel nombre affiche ce programme ?";explanation=COULEURS[first]+" vaut "+first+" et "+COULEURS[second]+" vaut "+second+" : 10 × "+first+" + "+second+" = "+answer+".";distractors=[second*10+first,first+second,first*10];difficulty=first===second||first===0?"cas-limite":"standard";
 }else if(id==="js-pangram"){
  const alphabet="abcdefghijklmnopqrstuvwxyz",drop=String.fromCharCode(97+seed%26),complete=Math.floor(seed/16)%2===0;
  answer=complete?"true":"false";const phrase=(complete?alphabet:alphabet.replace(drop,""))+" "+x+"-"+y;
  code='const alphabet = "abcdefghijklmnopqrstuvwxyz";\nconst phrase = "'+phrase+'";\nconsole.log([...alphabet].every(c => phrase.includes(c)));';
  question="Quel booléen affiche ce programme ?";explanation=complete?"La phrase contient les vingt-six lettres : le contrôle renvoie true.":"La lettre "+drop+" a été retirée de la phrase : le contrôle renvoie false.";
  distractors=[complete?"false":"true","26"];difficulty=complete?"standard":"cas-limite";
 }else if(id==="js-collatz"){
  const n=2+seed;let value=n,steps=0;while(value!==1){value=value%2===0?value/2:3*value+1;steps++;}
  answer=steps;
  code="function etapes(n) {\n  let tours = 0;\n  while (n !== 1) {\n    n = n % 2 === 0 ? n / 2 : 3 * n + 1;\n    tours++;\n  }\n  return tours;\n}\nconsole.log(etapes("+n+"));";
  question="Combien d’étapes affiche ce programme pour "+n+" ?";explanation="En partant de "+n+", la suite atteint 1 en "+steps+" transformation(s).";distractors=[answer+1,answer-1,n];difficulty=n<=3?"cas-limite":"standard";
 }else if(id==="python-armstrong"){
  const n=1+seed,chiffres=String(n),puissance=chiffres.length,total=[...chiffres].reduce((t,c)=>t+Number(c)**puissance,0);
  answer=total===n?"True":"False";
  code="def est_armstrong(n):\n    chiffres = str(n)\n    puissance = len(chiffres)\n    return n == sum(int(c) ** puissance for c in chiffres)\nprint(est_armstrong("+n+"))";
  question="Que renvoie ce programme pour "+n+" ?";explanation="Les "+puissance+" chiffre(s) de "+n+" totalisent "+total+" : le résultat est "+answer+".";distractors=[answer==="True"?"False":"True","None"];difficulty=n<10?"cas-limite":"standard";
 }else if(id==="python-hamming"){
  const brinA=Array.from({length:5},(_,i)=>(seed>>i)&1?"C":"A").join(""),brinB=Array.from({length:5},(_,i)=>(seed>>(i+5))&1?"G":"A").join("");
  answer=Array.from({length:5},(_,i)=>brinA[i]!==brinB[i]?1:0).reduce((t,v)=>t+v,0);
  code="def distance(a, b):\n    ecarts = 0\n    for i in range(len(a)):\n        if a[i] != b[i]:\n            ecarts += 1\n    return ecarts\nprint(distance(\""+brinA+"\", \""+brinB+"\"))";
  question="Quelle distance est affichée ?";explanation="Entre "+brinA+" et "+brinB+", "+answer+" position(s) portent des caractères différents.";distractors=[0,1,5];difficulty=answer===0||answer===5?"cas-limite":"standard";
 }else if(id==="python-difference-of-squares"){
  const n=1+seed,total=n*(n+1)/2,sumSquares=n*(n+1)*(2*n+1)/6;answer=total*total-sumSquares;
  code="def somme(n):\n    return n * (n + 1) // 2\nprint(somme("+n+") ** 2 - "+n+" * ("+n+" + 1) * (2 * "+n+" + 1) // 6)";
  question="Quel écart est affiché ?";explanation="Pour n = "+n+", le carré de la somme vaut "+(total*total)+" et la somme des carrés "+sumSquares+" : l’écart est "+answer+".";distractors=[n*n,n,total];difficulty=n<=2?"cas-limite":"standard";
 }else if(id==="python-anagram"){
  const mots=["listen","master","diaper"],pools={listen:["enlists","google","inlets","banana"],master:["stream","pigeon","maters","streamer"],diaper:["hello","world","paired","rapid"]},mot=mots[seed%3],pool=pools[mot],cible=[...mot].sort().join("");
  const keep=pool.filter(c=>c.toLowerCase()!==mot&&[...c.toLowerCase()].sort().join("")===cible);
  answer="["+keep.map(c=>"'"+c+"'").join(", ")+"]";
  code="# série "+a+"-"+b+"\ndef anagrammes(mot, candidats):\n    cible = sorted(mot.lower())\n    return [c for c in candidats if c.lower() != mot.lower() and sorted(c.lower()) == cible]\nprint(anagrammes(\""+mot+"\", ["+pool.map(c=>"\""+c+"\"").join(", ")+"]))";
  question="Quelle liste est affichée ?";explanation="Les candidats composés exactement des lettres de "+mot+" forment "+answer+".";distractors=["[]","['"+pool[0]+"']","['"+pool[1]+"']"];difficulty=keep.length!==1?"cas-limite":"standard";
 }else if(id==="sql-top"){
  const limit=1+seed%3;answer=limit;
  code="-- quantités présentes : "+x+", "+y+", "+(12+x)+"\nSELECT nom, quantite\nFROM stock\nORDER BY quantite DESC\nLIMIT "+limit+";";
  question="Combien de lignes renvoie cette requête ?";explanation="La table contient trois lignes ; après le tri décroissant, LIMIT "+limit+" en renvoie "+limit+".";distractors=[3,limit+1,0];
 }else if(id==="js-two-fer"){
  const defaut="ami"+a,fourni="invité"+b,sans=seed%2===0;answer="Bonjour "+(sans?defaut:fourni);
  code='function salut(nom = "'+defaut+'") {\n  return "Bonjour " + nom;\n}\nconsole.log(salut('+(sans?'':'"'+fourni+'"')+'));';
  if(sans)code+='\n// nom fourni testé séparément : "'+fourni+'"';
  question="Quel texte est affiché ?";explanation=sans?"Sans argument, la valeur par défaut est utilisée.":"L’argument fourni remplace la valeur par défaut.";distractors=["Bonjour "+(sans?fourni:defaut),"Bonjour nom","Bonjour"];
 }else if(id==="js-reverse-string"){
  const mot=String.fromCharCode(97+y)+"bcd"+a;answer=[...mot].reverse().join("");
  code='function inverser(texte) {\n  let resultat = "";\n  for (const lettre of texte) resultat = lettre + resultat;\n  return resultat;\n}\nconsole.log(inverser("'+mot+'"));';
  question="Quel texte est affiché ?";explanation="Chaque caractère est placé devant les précédents : "+answer+".";distractors=[mot,mot.slice(1),"dcb"];
 }else if(id==="js-access"||id==="js-scores"){
  if(id==="js-access"){const age=10+x,limit=10+y;answer=age>=limit?"autorisé":"refusé";code='function acces(age) {\n  return age >= '+limit+' ? "autorisé" : "refusé";\n}\nacces('+age+');';question="Que renvoie acces("+age+") ?";explanation=age+" >= "+limit+" : "+answer+".";distractors=[answer==="autorisé"?"refusé":"autorisé","undefined"];difficulty=age===limit?"cas-limite":"standard";}
  else{const score=5+x,low=5+Math.floor(y/4),high=12+y%4;answer=score>=high?"excellent":score>=low?"réussi":"à revoir";code='function mention(score) {\n  if (score >= '+high+') return "excellent";\n  if (score >= '+low+') return "réussi";\n  return "à revoir";\n}\nmention('+score+');';question="Que renvoie mention("+score+") ?";explanation="La première condition vraie détermine le retour : "+answer+".";distractors=["excellent","réussi","à revoir"];difficulty=score===high||score===low?"cas-limite":"standard";}
 }else if(id==="web-hero"){
  const width=100+4*x,padding=y;answer=boxModel({width,padding,border:2,margin:0,sizing:"content-box"}).outer;code="<h1>Mon projet</h1>\n/* CSS */\nh1 { width: "+width+"px; padding: "+padding+"px; border: 2px solid; box-sizing: content-box; }";question="Quelle est la largeur extérieure du titre, bordures incluses, en pixels ?";explanation=width+" + 2 × ("+padding+" + 2) = "+answer+" px. Le titre reste sémantiquement un h1.";distractors=[width,width+padding+2,width+2*padding];
 }else if(id==="web-cards"){
  const width=320+32*x,breakpoint=320+32*y;answer=layoutModel({width,breakpoint,columns:3}).columns;code=".grid { display: grid; grid-template-columns: repeat(3, 1fr); }\n@media (max-width: "+breakpoint+"px) { .grid { grid-template-columns: 1fr; } }\n/* Largeur de l’écran : "+width+"px */";question="Combien de colonnes sont actives ?";explanation=width+" px "+(width<=breakpoint?"respecte":"dépasse")+" le seuil de "+breakpoint+" px : "+answer+" colonne(s).";distractors=[1,2,3];difficulty=width===breakpoint?"cas-limite":"standard";
 }else if(id==="web-profile"){
  const target="section-"+a,section="section-"+b;answer=Number(target===section);code='<a href="#'+target+'">Découvrir</a>\n<section id="'+section+'">Mon projet</section>';question="Le lien cible-t-il cette section ? (1 = oui, 0 = non)";explanation="Le fragment doit correspondre exactement à l’identifiant. Résultat : "+answer+".";distractors=[1-answer,2];difficulty=target===section?"cas-limite":"standard";
 }else if(id==="web-dashboard"){
  const columns=y%4+1,gap=4+4*Math.floor(y/4);answer=Math.ceil(a/columns);code=".metrics { display: grid; grid-template-columns: repeat("+columns+", 1fr); gap: "+gap+"px; }\n/* "+a+" cartes, chacune occupant une cellule */";question="Combien de lignes de cartes seront nécessaires ?";explanation="On répartit "+a+" cartes sur "+columns+" colonne(s), soit "+answer+" ligne(s).";distractors=[Math.floor(a/columns),a,columns];difficulty=a%columns!==0?"cas-limite":"standard";
 }else{
  const values=[x-8,y-8,3];answer=sumModel(values).result;
  code=id==="js-cart"?"let total = 0;\nfor (const prix of ["+values.join(", ")+"]) total += prix;":"-- valeurs de la colonne quantite : "+values.join(", ")+"\nSELECT SUM(quantite) FROM stock;";
  question=id==="js-cart"?"Quelle valeur contient total ?":"Quelle valeur renvoie SUM ?";
  explanation=values.join(" + ")+" = "+answer+".";distractors=[values.length,values[0],values[1],values[2],Math.max(...values)];
 }
 const wrong=[...new Set([...distractors,answer+1,answer+2,answer+3])].filter(v=>v!==answer&&!(["f14","f15"].includes(id)&&v<0)).slice(0,2);
 const options=wrong.map(String),correct=seed%3;options.splice(correct,0,String(answer));
 return Object.freeze({id:id+":generated:"+seed+":v1",activityId:id,code,question,options:Object.freeze(options),correct,explanation,generated:true,difficulty});
}
export function generatedById(id){
 if(typeof id!=="string")return null;const m=id.match(/^([a-z0-9-]+):generated:(0|[1-9]\d{0,2}):v1$/);return m?generatedPractice(m[1],Number(m[2])):null;
}
export function nextGenerated(id,seen=[],records={}){
 const total=generatedCount(id);if(!total)return null;
 const used=new Set(seen),priority=q=>!records[q.id]?0:records[q.id].correct?2:1;
 let best=null;for(let i=0;i<total;i++){const q=generatedPractice(id,i);if(used.has(q.id))continue;if(!best||priority(q)<priority(best)||priority(q)===priority(best)&&(records[q.id]?.at||0)<(records[best.id]?.at||0))best=q;}
 return best||generatedPractice(id,0);
}

// Original deterministic SQL datasets. Only trusted integer parameters enter the fixture.
export const sqlChallengeFamilies=Object.freeze([{id:"sql-filter",title:"Filtrer et ordonner"},{id:"sql-group",title:"Totaliser par catégorie"},{id:"sql-join",title:"Relier deux tables"}].map(Object.freeze));
export const SQL_CHALLENGE_SEEDS=64;
function fixture(table,columns,rows){return "CREATE TEMP TABLE "+table+" ("+columns+");\nINSERT INTO "+table+" VALUES "+rows.map(row=>"("+row.join(", ")+")").join(", ")+";\n";}
export function createSqlChallenge(family,seed){
 if(!sqlChallengeFamilies.some(f=>f.id===family)||!Number.isInteger(seed)||seed<0||seed>=SQL_CHALLENGE_SEEDS)return null;
 const x=Math.floor(seed/8),y=seed%8,limit=x+2;let prefix,starter,mission,hints,expected,cases,concept,fixtureText;
 if(family==="sql-filter"){
  const rows=[[1,limit],[2,limit-1],[3,limit+1],[4,0],[5,limit-1],[6,limit+y+2],[7,limit],[8,y%limit],[9,1]];
  prefix=fixture("articles","id INTEGER PRIMARY KEY, quantite INTEGER",rows);
  expected=rows.filter(r=>r[1]<limit).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);cases=rows;
  mission="Sélectionne id, quantite dans articles pour les quantités strictement inférieures à "+limit+". Trie par quantite croissante, puis id croissant. Retourne une seule table.";
  starter="SELECT id, quantite FROM articles ORDER BY id;";
  hints=["Utilise WHERE pour éliminer les lignes au seuil ou au-dessus.","ORDER BY quantite, id départage les quantités identiques."];
  concept="comparison";fixtureText="articles(id, quantite)\n"+rows.map(r=>r.join(" | ")).join("\n");
 }else if(family==="sql-group"){
  const rows=Array.from({length:10},(_,i)=>[i+1,Math.floor(i/2)+1,i%2===0?x+i:y+i]);
  prefix=fixture("ventes","id INTEGER PRIMARY KEY, categorie INTEGER, montant INTEGER",rows);
  expected=Array.from({length:5},(_,i)=>[i+1,rows[2*i][2]+rows[2*i+1][2]]);cases=rows;
  mission="Retourne categorie et SUM(montant) pour chaque catégorie de ventes, triées par categorie croissante. Retourne une seule table.";
  starter="SELECT categorie, COUNT(*) FROM ventes GROUP BY categorie ORDER BY categorie;";
  hints=["SUM additionne les montants ; COUNT compte les lignes.","GROUP BY rassemble les lignes d’une même catégorie."];
  concept="array-traversal";fixtureText="ventes(id, categorie, montant)\n"+rows.map(r=>r.join(" | ")).join("\n");
 }else{
  const products=Array.from({length:6},(_,i)=>[i+1,10+x+i]);
  const orders=Array.from({length:5},(_,i)=>[i+1,[3,1,3,5,2][i],y+i+1]);
  prefix=fixture("produits","id INTEGER PRIMARY KEY, prix INTEGER",products)+fixture("commandes","id INTEGER PRIMARY KEY, produit_id INTEGER, quantite INTEGER",orders);
  expected=orders.map(([id,p,q])=>[id,products[p-1][1]*q]);cases=orders;
  mission="Retourne commandes.id et le montant prix × quantite pour chaque commande. Relie commandes.produit_id à produits.id et trie par commandes.id croissant. Retourne une seule table.";
  starter="SELECT id, quantite FROM commandes ORDER BY id;";
  hints=["JOIN produits ON commandes.produit_id = produits.id associe chaque commande à son produit.","Multiplie produits.prix par commandes.quantite et trie par commandes.id."];
  concept="function-call";fixtureText="produits(id, prix)\n"+products.map(r=>r.join(" | ")).join("\n")+"\n\ncommandes(id, produit_id, quantite)\n"+orders.map(r=>r.join(" | ")).join("\n");
 }
 return {id:"challenge-"+family+"-"+seed,language:"sql",generated:true,family,seed,title:sqlChallengeFamilies.find(f=>f.id===family).title+" · défi "+(seed+1),concept:"Défi SQL paramétré",mission,starter,hints,cases,fixtureText,check:{kind:"sql-rows",prefix,expected},learning:{concept,explanations:{evidence:"Compare le premier écart de ligne ou de colonne.",trace:hints[0],boundary:hints[1],application:"Vérifie la requête sur les données affichées."}}};
}

// Pure reference models for V11 practice activities. No learner code is executed.
import {leapModel} from "./multilingual-demo.mjs";

export const STOCK = Object.freeze([
 Object.freeze({nom:"Clavier",categorie:"périphérique",quantite:12}),
 Object.freeze({nom:"Souris",categorie:"périphérique",quantite:3}),
 Object.freeze({nom:"Écran",categorie:"affichage",quantite:0})
]);

export const RESISTOR_COLORS = Object.freeze([
 ["noir",0],["marron",1],["rouge",2],["orange",3],["jaune",4],
 ["vert",5],["bleu",6],["violet",7],["gris",8],["blanc",9]
]);

const integer=(value,min,max,label)=>{
 if(!Number.isInteger(value)||value<min||value>max)throw RangeError(label+" doit être un entier entre "+min+" et "+max+".");
 return value;
};
const text=(value,max,label)=>{
 if(typeof value!=="string"||value.length>max)throw RangeError(label+" doit être un texte de "+max+" caractères maximum.");
 return value;
};

export function twoFerModel(name="you"){
 const who=typeof name==="string"?name:"you";
 return "One for "+who+", one for me.";
}

export function diffSquaresModel(n){
 integer(n,1,50,"n");
 const sum=n*(n+1)/2,sumSquares=n*(n+1)*(2*n+1)/6;
 return {sum,sumSquares,difference:sum*sum-sumSquares};
}

export function rainDropsModel(n){
 integer(n,1,105,"n");
 const parts=[];
 if(n%3===0)parts.push("Pling");
 if(n%5===0)parts.push("Plang");
 if(n%7===0)parts.push("Plong");
 return {parts,text:parts.join("")||String(n)};
}

export function dartsModel(x,y){
 integer(x,-10,10,"x");integer(y,-10,10,"y");
 const distance=Math.hypot(x,y);
 const score=distance<=1?10:distance<=5?5:distance<=10?1:0;
 return {distance,score};
}

export function reverseModel(value){
 return Array.from(text(value,80,"Le texte")).reverse().join("");
}

export function hammingModel(first,second){
 const a=text(first,80,"Le premier brin").toUpperCase(),b=text(second,80,"Le second brin").toUpperCase();
 if(!/^[ACGT]*$/.test(a)||!/^[ACGT]*$/.test(b))throw RangeError("Les brins ne contiennent que A, C, G et T.");
 if(a.length!==b.length)throw RangeError("Les deux brins doivent avoir la même longueur.");
 let distance=0;
 for(let i=0;i<a.length;i++)if(a[i]!==b[i])distance++;
 return {distance,length:a.length};
}

export function pangramModel(value){
 const letters=new Set(text(value,200,"Le texte").toLowerCase().match(/[a-z]/g)||[]);
 return {pangram:letters.size===26,count:letters.size};
}

export function highScoresModel(scores){
 const values=(Array.isArray(scores)?scores:String(scores).split(",").map(v=>v.trim()).filter(Boolean).map(Number));
 if(!values.length||values.some(v=>!Number.isInteger(v)||v<0||v>100))throw RangeError("Indique entre 1 et 12 scores entiers de 0 à 100.");
 return {latest:values.at(-1),best:Math.max(...values),top3:[...values].sort((a,b)=>b-a).slice(0,3)};
}

export function resistorColorModel(color){
 const entry=RESISTOR_COLORS.find(([name])=>name===String(color).toLowerCase());
 if(!entry)throw RangeError("Couleur de résistance inconnue.");
 return {color:entry[0],value:entry[1]};
}

export function resistorColorDuoModel(first,second){
 return {first:resistorColorModel(first).color,second:resistorColorModel(second).color,value:resistorColorModel(first).value*10+resistorColorModel(second).value};
}

export function collatzModel(n){
 integer(n,1,1000,"n");
 const sequence=[n];
 while(n!==1){n=n%2===0?n/2:3*n+1;sequence.push(n);}
 return {sequence,steps:sequence.length-1};
}

export function bobModel(value){
 const phrase=text(value,120,"La phrase"),trimmed=phrase.trim();
 const letters=trimmed.replace(/[^a-zA-Z]/g,""),yell=letters.length>0&&letters===letters.toUpperCase();
 if(!trimmed)return {response:"Fine. Be that way!",kind:"silence"};
 if(trimmed.endsWith("?")&&yell)return {response:"Calm down, I know what I'm doing!",kind:"question criée"};
 if(trimmed.endsWith("?"))return {response:"Sure.",kind:"question"};
 if(yell)return {response:"Whoa, chill out!",kind:"cri"};
 return {response:"Whatever.",kind:"phrase"};
}

export function triangleModel(a,b,c){
 for(const [value,label] of [[a,"a"],[b,"b"],[c,"c"]])integer(value,1,20,label);
 if(a+b<=c||a+c<=b||b+c<=a)return {kind:"invalide",valid:false};
 const kind=a===b&&b===c?"équilatéral":a===b||a===c||b===c?"isocèle":"scalène";
 return {kind,valid:true};
}

export function isogramModel(value){
 const letters=text(value,80,"Le mot").toLowerCase().match(/[a-z]/g)||[];
 return {isogram:new Set(letters).size===letters.length};
}

export function rnaModel(value){
 const dna=text(value,80,"Le brin d'ADN").toUpperCase(),map={G:"C",C:"G",T:"A",A:"U"};
 if(!/^[ACGT]*$/.test(dna))throw RangeError("Le brin d'ADN ne contient que A, C, G et T.");
 return {rna:Array.from(dna,letter=>map[letter]).join("")};
}

export function acronymModel(value){
 const words=text(value,120,"La phrase").split(/[^A-Za-zÀ-ÿ]+/).filter(Boolean);
 return {acronym:words.map(word=>word[0]).join("").toUpperCase()};
}

export function bracketsModel(value){
 const source=text(value,80,"Le texte"),pairs={")":"(","]":"[","}":"{"},stack=[];
 for(const char of source){
  if("([{".includes(char))stack.push(char);
  else if(")]}".includes(char)&&stack.pop()!==pairs[char])return {balanced:false,reason:"Fermeture inattendue : "+char};
 }
 return stack.length?{balanced:false,reason:"Ouverture sans fermeture : "+stack.at(-1)}:{balanced:true,reason:"Toutes les paires sont fermées dans l'ordre."};
}

export function sumOfMultiplesModel(limit){
 integer(limit,1,100,"La limite");
 let sum=0;
 for(let n=1;n<limit;n++)if(n%3===0||n%5===0)sum+=n;
 return {sum};
}

export function armstrongModel(n){
 integer(n,0,9999,"n");
 const digits=String(n).split("").map(Number),power=digits.length,sum=digits.reduce((total,digit)=>total+digit**power,0);
 return {armstrong:sum===n,sum,power};
}

export function perfectModel(n){
 integer(n,1,1000,"n");
 let sum=0;
 for(let divisor=1;divisor<n;divisor++)if(n%divisor===0)sum+=divisor;
 return {sum,kind:sum===n?"parfait":sum>n?"abondant":"déficient"};
}

export function anagramModel(word,candidates){
 const normalized=value=>String(value).toLowerCase().match(/[a-z]/g)?.sort().join("")||"";
 const target=normalized(text(word,40,"Le mot"));
 if(!Array.isArray(candidates))throw RangeError("La liste des candidats est invalide.");
 const matches=candidates.filter(candidate=>normalized(candidate)===target&&String(candidate).toLowerCase()!==String(word).toLowerCase());
 return {matches};
}

const likePattern=pattern=>new RegExp("^"+String(pattern).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/%/g,".*").replace(/_/g,".")+"$","i");
export function sqlLikeModel(pattern){
 if(typeof pattern!=="string"||!pattern||pattern.length>20)throw RangeError("Le motif LIKE est invalide.");
 const expression=likePattern(pattern);
 return STOCK.filter(row=>expression.test(row.nom));
}
export function sqlInModel(categories){
 if(!Array.isArray(categories))throw RangeError("La liste des catégories est invalide.");
 return STOCK.filter(row=>categories.includes(row.categorie));
}
export function sqlOutOfStockModel(maxQuantity){
 integer(maxQuantity,0,100,"Le seuil");
 return STOCK.filter(row=>row.quantite<=maxQuantity);
}
export function sqlBetweenModel(min,max){
 integer(min,0,100,"Le minimum");integer(max,0,100,"Le maximum");
 return STOCK.filter(row=>row.quantite>=min&&row.quantite<=max);
}
export function sqlCaseModel(threshold){
 integer(threshold,1,100,"Le seuil");
 return STOCK.map(row=>({...row,etat:row.quantite===0?"rupture":row.quantite<threshold?"faible":"confortable"}));
}
export function sqlTopModel(limit){
 integer(limit,1,STOCK.length,"La limite");
 return [...STOCK].sort((a,b)=>b.quantite-a.quantite).slice(0,limit);
}
export function sqlMaxModel(){return Math.max(...STOCK.map(row=>row.quantite));}
export function sqlMinModel(){return Math.min(...STOCK.map(row=>row.quantite));}
export function sqlRangeModel(){return sqlMaxModel()-sqlMinModel();}
export function sqlAverageModel(){return Number((STOCK.reduce((total,row)=>total+row.quantite,0)/STOCK.length).toFixed(1));}
export function sqlCountLowModel(threshold){
 integer(threshold,0,101,"Le seuil");
 return STOCK.filter(row=>row.quantite<threshold).length;
}
export {leapModel};

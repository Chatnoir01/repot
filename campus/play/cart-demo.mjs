import {runJavaScript} from "../runner.mjs";

const euro = new Intl.NumberFormat("fr-BE",{style:"currency",currency:"EUR"});
const pricePattern = /^\d{1,5}(?:[.,]\d{1,2})?$/;

export function cartPrices(value){
 const lines=value.trim()?value.trim().split(/\r?\n/).map(line=>line.trim()):[];
 if(lines.length>12||!lines.every(line=>pricePattern.test(line)))return null;
 return lines.map(line=>Math.round(Number(line.replace(",","."))*100));
}

export function mountCart(parent,source){
 const form=document.createElement("form");
 form.className="cart-demo";
 const heading=document.createElement("h3");
 heading.textContent="Essaie ton calculateur de panier";
 const label=document.createElement("label");
 label.htmlFor="cart-prices";
 label.textContent="Prix en euros, un par ligne. Vide le champ pour tester un panier vide.";
 const prices=document.createElement("textarea");
 prices.id="cart-prices";
 prices.rows=3;
 prices.maxLength=120;
 prices.value="5\n10\n3,50";
 const submit=document.createElement("button");
 submit.type="submit";
 submit.className="play-primary";
 submit.textContent="Calculer le total";
 const result=document.createElement("p");
 result.setAttribute("role","status");
 const frame=document.createElement("iframe");
 frame.hidden=true;
 frame.title="Exécution isolée du calculateur";
 frame.setAttribute("sandbox","allow-scripts");
 form.append(heading,label,prices,submit,result,frame);
 parent.append(form);

 form.addEventListener("submit",async event=>{
  event.preventDefault();
  if(submit.disabled)return;
  const cents=cartPrices(prices.value);
  if(!cents){
   result.textContent="Saisis jusqu’à 12 prix positifs ou nuls, avec deux décimales au maximum.";
   prices.focus();
   return;
  }
  const expected=cents.reduce((total,price)=>total+price,0);
  submit.disabled=true;
  prices.readOnly=true;
  result.textContent="Ton code calcule le total…";
  try{
   // Use cents so that the same addition works exactly with decimal prices.
   const run=await runJavaScript(frame,source,[{label:"Ton panier",expression:"totalPanier("+JSON.stringify(cents)+")",expected}]);
   const check=run.tests?.[0];
   result.textContent=check?.ok?"Total calculé par ton code : "+euro.format(expected/100):check?"Ton code renvoie "+check.got+" centimes. Le total attendu est "+euro.format(expected/100)+".":"Ton code n’a pas pu calculer ce panier.";
  }catch{
   result.textContent="Le calcul a été interrompu. Tu peux réessayer.";
  }finally{
   submit.disabled=false;
   prices.readOnly=false;
  }
 });
}

// Reference models, never a trace of learner code.
export function basketModel(price,quantity){
 if(!Number.isInteger(price)||price<0||price>100||!Number.isInteger(quantity)||quantity<0||quantity>20)throw RangeError("Invalid basket");
 return {price,quantity,total:price*quantity};
}
export function stockModel(threshold){
 if(!Number.isInteger(threshold)||threshold<0||threshold>15)throw RangeError("Invalid threshold");
 return [0,3,5,8,12].map(quantity=>({quantity,kept:quantity<threshold}));
}
export function mountDemo(root,id){
 root.replaceChildren();root.hidden=!["python-total","python-stock","sql-stock"].includes(id);if(root.hidden)return;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 root.append(el("h3","Manipule la notion"),el("p","Modèle de référence interactif — ce n’est pas l’exécution de ton code."));
 const result=el("div");result.className="demo-result";result.setAttribute("role","status");
 function range(label,min,max,value,update){const wrap=el("label",label+" ");const out=el("output",String(value)),input=el("input");input.type="range";input.min=min;input.max=max;input.value=value;input.addEventListener("input",()=>{out.textContent=input.value;update();});wrap.append(out,input);root.append(wrap);return input;}
 if(id==="python-total"){
  let price,quantity;const render=()=>{const m=basketModel(Number(price.value),Number(quantity.value));result.textContent=m.price+" € × "+m.quantity+" = "+m.total+" €";};
  price=range("Prix unitaire",0,100,4,render);quantity=range("Quantité",0,20,3,render);root.append(result);render();
 }else{
  let threshold;const render=()=>{const rows=stockModel(Number(threshold.value));result.replaceChildren();for(const r of rows){const row=el("div");row.className="demo-stock-row";const mark=el("span",String(r.quantity));mark.dataset.kept=String(r.kept);row.append(mark,el("span",r.kept?"Retenu":"Écarté"));result.append(row);}result.append(el("p",rows.filter(r=>r.kept).length+" quantité(s) retenue(s)"));};
  threshold=range("Seuil strict",0,15,5,render);root.append(result);render();
 }
}

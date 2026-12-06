// Shared response presentation; all grading remains with the existing learning engines.
export function paintChoice(button,index,label){
 const key=document.createElement("span"),text=document.createElement("span"),verdict=document.createElement("span");
 key.className="play-option-letter";key.textContent=String.fromCharCode(65+index);key.setAttribute("aria-hidden","true");
 text.className="play-option-text";text.textContent=label;
 verdict.className="play-option-verdict";verdict.setAttribute("aria-hidden","true");
 button.replaceChildren(key,text,verdict);
}
export function markChoice(button,result){
 if(result){button.dataset.result=result;button.setAttribute("aria-description",result==="correct"?"Bonne réponse":"Réponse incorrecte");}
 else{delete button.dataset.result;button.removeAttribute("aria-description");}
}

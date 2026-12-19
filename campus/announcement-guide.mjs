export const announcementSteps=Object.freeze([
 {title:"Donne un titre à ton événement",file:"index.html",anchor:/<h1\b/i,action:"Écris le nom de ton événement entre <h1> et </h1>.",reason:"Le titre principal indique tout de suite ce qui est organisé.",check:"Dans l’aperçu, ton nouveau titre apparaît en haut de la page.",example:"Imagine une affiche : la plus grande ligne dit ce qui se passe. Les balises restent en place, seuls les mots changent."},
 {title:"Précise le lieu et l’heure",file:"index.html",anchor:/<p>/i,action:"Dans les informations pratiques, remplace le jour, l’heure et le lieu par les tiens.",reason:"Un visiteur doit pouvoir trouver quand et où venir.",check:"Dans l’aperçu, ouvre « Voir le lieu et l’heure » et vérifie que tes informations apparaissent.",example:"Après <summary>, le premier paragraphe du bloc <details> contient les informations qui se déplient. Garde le résumé et change le texte du paragraphe.",after:/<summary\b/i},
 {title:"Choisis un fond lisible",file:"style.css",anchor:/^\s*body\s*\{/i,action:"Dans la règle body, change la valeur de background. Tu peux essayer #e8f1ff.",reason:"Le CSS change l’apparence de l’annonce. Le texte doit rester facile à lire.",check:"Dans l’aperçu, vérifie que le titre et les informations pratiques restent lisibles sur le nouveau fond.",example:"Pense à la couleur du papier d’une affiche. Un fond clair et un texte foncé permettent de lire rapidement, même sur un petit écran."}
]);

export function announcementLine(step,source){
 if(!step||typeof source!=="string")return null;
 const lines=source.split("\n");
 const first=step.after?lines.findIndex(line=>step.after.test(line)):-1;
 if(step.after&&first<0)return null;
 const index=lines.findIndex((line,i)=>i>first&&step.anchor.test(line));
 return index<0?null:index+1;
}

export function validAnnouncementStep(step){
 return Number.isInteger(step)&&step>=0&&step<=announcementSteps.length;
}

export function announcementSelection(step,source){
 const line=announcementLine(step,source);
 if(line===null)return null;
 const lines=source.split("\n");
 const offset=lines.slice(0,line-1).reduce((total,part)=>total+part.length+1,0);
 const text=lines[line-1];
 const match=step.file==="style.css"
  ?text.match(/(\bbackground\s*:\s*)([^;}\s][^;}]*?)(?=\s*[;}])/i)
  :text.match(/(<(?:h1|p)\b[^>]*>)([^<]*)(?=<\/)/i);
 const start=match?offset+match.index+match[1].length:offset;
 return {line,start,end:match?start+match[2].length:start};
}

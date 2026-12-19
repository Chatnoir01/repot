const reminders={
 block:{
  title:"Rappel · les blocs et les accolades",
  methods:[
   {title:"Suivre les accolades",text:"Repère la ligne qui ouvre le bloc avec {. Tout ce qui appartient au bloc se place entre cette accolade et la } correspondante. Relis depuis le début de la fonction si la ligne signalée tombe à la fin."},
   {title:"Regarder un petit exemple",text:"Le bloc extérieur appartient à main. Le bloc intérieur appartient à if. On referme d’abord celui de if, puis celui de main.",code:"int main(void) {\n    if (1) {\n        return 0;\n    }\n    return 1;\n}"},
   {title:"Une image pour s’en souvenir",text:"Imagine une boîte dans une autre boîte. Tu dois fermer la petite boîte avant de fermer la grande. Dans ton code, l’indentation aide à voir quelle boîte tu es en train de fermer."}
  ]
 },
 for:{
  title:"Rappel · la boucle for",
  methods:[
   {title:"Relire les trois parties",text:"L’initialisation se fait une fois. Avant chaque tour, le programme vérifie la condition. À la fin du tour, il met le compteur à jour. La boucle s’arrête au premier test faux."},
   {title:"Suivre les valeurs une par une",text:"Ici, i vaut 0, puis 1, puis 2. À 3, le test 3 < 3 est faux. Le corps s’est donc exécuté trois fois.",code:"for (i = 0; i < 3; i++) {\n    printf(\"%d\\n\", i);\n}"},
   {title:"Comparer deux limites",text:"Pour un compteur qui commence à 1, i < 3 s’arrête avant 3, tandis que i <= 3 traite aussi 3. Écris les valeurs du compteur sur papier et entoure la dernière que ta consigne demande."}
  ]
 },
 while:{
  title:"Rappel · la boucle while",
  methods:[
   {title:"Vérifier la condition et la mise à jour",text:"Le programme vérifie la condition avant d’entrer dans le bloc. Repère la variable qui décide de la fin, puis vérifie où elle change et ce qui rendra le test faux."},
   {title:"Suivre un compte à rebours",text:"Avec n = 4 au départ, le corps affiche 4 puis 2. Après le deuxième tour, n vaut 0 et la condition devient fausse.",code:"while (n > 0) {\n    printf(\"%d\\n\", n);\n    n -= 2;\n}"},
   {title:"Imaginer un minuteur",text:"Un minuteur doit se rapprocher de zéro. Si le nombre monte ou reste fixe alors que le test demande qu’il soit positif, demande-toi quand la boucle pourra s’arrêter."}
  ]
 }
};

export function diagnosticReminder(lesson,diagnostic){
 if(diagnostic?.topic==="block")return reminders.block;
 const family=lesson?.parent||lesson?.id;
 if(family==="f14"||family==="c-arrays"||lesson?.learningConcept==="array-traversal")return reminders.for;
 if(family==="f15")return reminders.while;
 return null;
}

export function mountDiagnosticReminder(container,reminder,onReveal){
 container.replaceChildren();
 if(!reminder)return;
 const wrap=document.createElement("details");
 wrap.className="diagnostic-reminder";
 const summary=document.createElement("summary");
 summary.textContent=reminder.title;
 const content=document.createElement("div");
 content.setAttribute("aria-live","polite");
 const next=document.createElement("button");
 next.type="button";
 next.textContent="Expliquer d’une autre façon";
 let index=0;
 function render(){
  const method=reminder.methods[index];
  const heading=document.createElement("strong"),text=document.createElement("p");
  heading.textContent=method.title;
  text.textContent=method.text;
  content.replaceChildren(heading,text);
  if(method.code){
   const code=document.createElement("pre");
   code.textContent=method.code;
   content.append(code);
  }
 }
 next.addEventListener("click",()=>{index=(index+1)%reminder.methods.length;render();});
 wrap.addEventListener("toggle",()=>{if(wrap.open&&wrap.isConnected)onReveal();});
 render();
 wrap.append(summary,content,next);
 container.append(wrap);
}

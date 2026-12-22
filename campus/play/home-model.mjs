// Presentation only: never grants XP, code passes, or mastery.
export function homeModel({mission=null,adventure=null,lecon=null,pilot=null,complete=false,solved=0,tested=0,due=0}={}){
 const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 const stats={solved:safe(solved),tested:safe(tested),due:safe(due)};
 if(adventure?.title)return {...stats,mode:"resume",title:adventure.title,label:"Défi en cours",description:"Reprends exactement ta session actuelle.",action:"Reprendre l’aventure"};
 if(lecon?.titre&&(lecon.suivie||!(stats.solved||stats.tested)))return {...stats,mode:"lecon",id:lecon.id,title:lecon.titre,label:lecon.commencee?"Tu en étais là":lecon.suivie?"Prochaine leçon":"Commence ici, sans rien connaître",description:lecon.resume+" "+lecon.duree+" minutes environ.",action:lecon.commencee?"Reprendre la leçon":"Commencer la leçon"};
 if(pilot?.title)return {...stats,mode:"pilot",id:pilot.id,title:pilot.title,label:"JavaScript, étape "+(pilot.index+1)+" sur 3",description:"Découvre la notion, écris du code et lance les tests.",action:pilot.started?"Reprendre JavaScript":"Commencer JavaScript"};
 if(complete||!mission?.title)return {...stats,mode:"new",title:"Une nouvelle notion t’attend",label:"La suite",description:"Choisis une nouvelle série adaptée à ton parcours.",action:"Continuer à apprendre"};
 return {...stats,mode:"resume",title:mission.title,label:stats.solved?"Tu en étais là":"Première étape",description:stats.solved?"Retrouve ta notion et poursuis à ton rythme.":"Comprends une notion, puis mets-la en pratique.",action:stats.solved?"Reprendre l’apprentissage":"Commencer à apprendre"};
}

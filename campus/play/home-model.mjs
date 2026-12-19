// Presentation only: never grants XP, code passes, or mastery.
export function homeModel({mission=null,adventure=null,pilot=null,complete=false,solved=0,tested=0,due=0}={}){
 const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 const stats={solved:safe(solved),tested:safe(tested),due:safe(due)};
 if(adventure?.title)return {...stats,mode:"resume",title:adventure.title,label:"AVENTURE EN COURS",description:"Reprends exactement ta session actuelle.",action:"Reprendre l’aventure"};
 if(pilot?.title)return {...stats,mode:"pilot",id:pilot.id,title:pilot.title,label:"JAVASCRIPT · "+(pilot.index+1)+"/3",description:"Découvre la notion, écris du code et lance les tests.",action:pilot.started?"Reprendre JavaScript":"Commencer JavaScript"};
 if(complete||!mission?.title)return {...stats,mode:"new",title:"Une nouvelle notion t’attend",label:"TON PROCHAIN DÉFI",description:"Choisis une nouvelle série adaptée à ton parcours.",action:"Continuer à apprendre"};
 return {...stats,mode:"resume",title:mission.title,label:(mission.language||"").toUpperCase()+" · "+(stats.solved?"TON APPRENTISSAGE":"PREMIÈRE ÉTAPE"),description:stats.solved?"Retrouve ta notion et poursuis à ton rythme.":"Comprends une notion, puis mets-la en pratique.",action:stats.solved?"Reprendre l’apprentissage":"Commencer à apprendre"};
}

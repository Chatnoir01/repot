import {activityLevel,classifiedIds} from "../learning-engine/activity-levels.mjs";
import {lessons,modules} from "../fondations/curriculum.mjs";
import {trainingLessons} from "../fondations/training.mjs";
import {stockProject,projectStage} from "../fondations/stock-project.mjs";
import {projects} from "../catalog.mjs";
import {practiceList} from "../labs/practice.mjs";
import {activities} from "../learning-engine/orchestrator.mjs";
import {activityHref} from "../learning-engine/universal-applications.mjs";
export const languages=Object.freeze([{id:"c",title:"Langage C",mark:"C",intro:"Variables, logique et mémoire"},{id:"python",title:"Python",mark:"Py",intro:"Fonctions, listes et automatisation"},{id:"js",title:"JavaScript",mark:"JS",intro:"Fonctions et applications interactives"},{id:"sql",title:"SQL",mark:"SQL",intro:"Requêtes et bases de données"},{id:"web",title:"HTML / CSS",mark:"<>",intro:"Pages web et mise en forme"}]);
export function directory(){
 const rows=[...lessons.map(l=>({id:l.id,language:"c",title:l.title,description:l.goal,group:modules.find(m=>m.id===l.module)?.subtitle||"Fondations",type:"Leçon · exercice"})),...trainingLessons.map(l=>({id:l.id,language:"c",title:l.title,description:l.goal,group:projectStage(l.id)?stockProject.title:"Défis facultatifs",type:projectStage(l.id)?"Étape "+projectStage(l.id).index+" · tests":"Défi · tests"})),...projects.map(p=>({id:p.id,language:p.track,title:p.title,description:p.description,group:"Projets pratiques",type:p.track==="web"?"Projet · aperçu":"Projet · tests"})),...practiceList().map(p=>({id:p.id,language:p.language,title:p.title,description:p.concept,group:"Exercices pratiques",type:"Exercice · test"}))];
 const expected=new Set(activities().map(a=>a.id));
 if(rows.length!==expected.size||new Set(rows.map(r=>r.id)).size!==rows.length||rows.some(r=>!expected.has(r.id)))throw Error("Répertoire incohérent");
 if(classifiedIds().length!==expected.size||rows.some(r=>!activityLevel(r.id)))throw Error("Classification pédagogique incohérente");
 return rows.map(r=>({...r,...activityLevel(r.id),href:activityHref(r.id,"subpage")}));
}
export function searchDirectory(rows,language="",query=""){
 const normalize=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 const terms=normalize(query).trim().slice(0,200).split(/\s+/).filter(Boolean);
 return rows.filter(r=>(!language||r.language===language)&&terms.every(t=>normalize([r.title,r.description,r.group,r.type,languages.find(l=>l.id===r.language)?.title].join(" ")).includes(t)));
}
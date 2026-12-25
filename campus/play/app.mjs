import {paintChoice,markChoice} from "./exercise-choice.mjs";
import {learningEntry} from "../learning-engine/activity-discovery.mjs";
import {emitNox} from "../nox/events.mjs";
import {predictionEvent} from "../nox/model.mjs";
import {missions,readPlay,saveWin,missionResult,chooseRound,playStats,XP} from "./game.mjs";
import {mountTutor} from "./tutor-ui.mjs";
import {mountCourse} from "./course-ui.mjs";
import {mountLearningFlow} from "./learning-flow.mjs";
import {shouldTeach,missionBrief} from "./course.mjs";
import {quizEvidence,readStudyWorld,saveStudyWorld} from "./guided-round.mjs";
import {readPathState,savePathState,resetPathState} from "./pathway-state.mjs";
import {resetOnboarding} from "./onboarding.mjs";
import {mountOnboarding} from "./onboarding-ui.mjs";
import {roundSummary} from "./round-summary.mjs";
import {levelFor,levelLabel} from "../learning-engine/activity-levels.mjs";
import {mountPath} from "./pathway-ui.mjs";
import {openPlayScreen} from "./screens.mjs";
import {homeModel} from "./home-model.mjs";
import {readSession} from "./adventure-logic.mjs";
import {adventureById} from "./adventure-catalog.mjs";
import {nextPilotMission} from "./javascript-pilot.mjs";
import {mountCompetences} from "./competences-ui.mjs";
import {modeleNotions} from "./notions.mjs";
import {monterSauvegarde} from "../sauvegarde-ui.mjs";
import {lireLecons,prochaineLecon,lecons,bilan} from "../lecon/lecons.mjs";
import {modeleChemin,peindreChemin,peindreSeance} from "./chemin.mjs";
import {lireProjets} from "../lecon/projets.mjs";
import {lireEpreuves} from "../lecon/epreuves.mjs";
import {lireEntrainement} from "../lecon/entrainement.mjs";
import {readReview,recordReview,dueMissions} from "./review.mjs";
import {lireRevision} from "./revision.mjs";
import {browserStorage,readHistory,overview,observe} from "../learning-engine/orchestrator.mjs";
const $=id=>document.getElementById(id);
const storage=browserStorage();
let review=readReview(storage),learningMode=false,reviewMode=false,exploreMode=false,assisted=false,courseOpen=false;
let outcomes=new Map(),transferResults=new Map(),unsavedObservations=new Map(),tutorController=null;
const observations=()=>[...readHistory(storage),...unsavedObservations.values()];
// Une seule liste à revoir, relue à chaque affichage.
const revision=()=>lireRevision(storage,{historique:observations(),resolues:state.solved,revue:review});
const quizDus=()=>{const ids=new Set(revision().quiz);return dueMissions(review).filter(q=>ids.has(q.id));};
function reviser(){const {depart}=revision();if(!depart)return;if(depart.quiz)start("",true,true);else location.href=depart.href;}
const needsCourse=q=>shouldTeach({review:reviewMode,known:quizEvidence(observations(),review.items)(q.id).ready});
let state=readPlay(storage),language="",round=[],index=0,choice=-1,checked=false,earned=0,complete=false;

const names={c:"C",python:"Python",js:"JavaScript",sql:"SQL",web:"Web"};
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const pathWorld=$("play-path").querySelector("[data-path-world]");
function syncWorldCards(){for(const b of $("play-worlds").querySelectorAll("[data-world]"))b.setAttribute("aria-pressed",String(b.dataset.world===pathWorld.value));$("play-world-start").textContent="Apprendre · "+(names[pathWorld.value]||"");$("play-world-quiz").textContent="Série de quiz · "+(names[pathWorld.value]||"");}
function selectRouteWorld(id){if(![...pathWorld.options].some(o=>o.value===id))return;if(pathWorld.value!==id){pathWorld.value=id;pathWorld.dispatchEvent(new Event("change"));}syncWorldCards();}
pathWorld.addEventListener("change",syncWorldCards);
$("play-world-start").addEventListener("click",()=>start(pathWorld.value,true,false,null,false,true));
$("play-world-quiz").addEventListener("click",()=>start(pathWorld.value,true));
function paintLessons(){
 const card=$("lecons-suivies"),list=card.querySelector("ul"),saved=lireLecons(storage).lecons;card.hidden=false;list.replaceChildren();
 for(const [id,l] of Object.entries(lecons)){
  const e=saved[id],b=e?.termine?bilan(id,e):null,li=make("li",""),copy=make("div",""),a=make("a","",b?"Refaire":e?.position?"Reprendre":"Commencer");
  copy.append(make("strong","",l.titre),make("p","",b?b.seul+" question"+(b.seul>1?"s":"")+" sur "+b.total+" réussie"+(b.seul>1?"s":"")+" du premier coup, sans aide.":e?.position?"En cours.":l.resume));
  a.href="lecon/index.html?l="+id;a.setAttribute("aria-label",a.textContent+" : "+l.titre);li.append(copy,a);list.append(li);
 }
}
monterSauvegarde($("sauvegarde"),storage);
function paintSkills(){if($("competences").closest("[data-play-panel]").hidden)return;mountCompetences($("competences"),observations(),state.solved,quizDus().map(q=>q.id),{revision:revision(),notions:modeleNotions(lireLecons(storage),lireEntrainement(storage),lireProjets(storage),Date.now(),lireEpreuves(storage),observations()),onLearn:id=>start("",true,false,id,false,true)});}
function paintHome(){const activeAdventure=$("play-adventure"),adventure=!activeAdventure.hidden&&activeAdventure.dataset.activityTitle?{title:activeAdventure.dataset.activityTitle}:null;const solved=playStats(state).solved,tested=overview(observations()).passed;
 const next=nextPilotMission(id=>readSession(storage,id));
 const pilot=next&&(next.started||(!solved&&!tested))?{...next,title:adventureById(next.id).title}:null;
 paintLessons();const chemin=modeleChemin(lireLecons(storage),lireEntrainement(storage),Date.now(),lireProjets(storage),lireEpreuves(storage),observations(),revision());peindreChemin($("chemin"),chemin);peindreSeance($("seance-pratiquer"),chemin.seance);const data=homeModel({mission:round[index],adventure,lecon:prochaineLecon(lireLecons(storage)),pilot,complete,solved,tested});$("home-activity-label").textContent=data.label;$("home-activity-title").textContent=data.title;$("home-activity-description").textContent=data.description;$("home-resume").textContent=data.action;$("home-resume").dataset.mode=data.mode;$("home-resume").dataset.activity=data.id??"";$("home-tested").textContent=data.tested+" activité"+(data.tested>1?"s":"")+" testée"+(data.tested>1?"s":"")+" avec succès";$("home-evidence-meta").textContent=data.tested+" test"+(data.tested>1?"s":"")+" réussi"+(data.tested>1?"s":"");$("home-quiz-count").textContent=data.solved+" mission"+(data.solved>1?"s":"")+" réussie"+(data.solved>1?"s":"");}
$("home-resume").addEventListener("click",()=>{
 const {mode,activity}=$("home-resume").dataset;
 if(mode==="lecon")location.href="lecon/index.html?l="+encodeURIComponent(activity);
 else if(mode==="pilot")window.dispatchEvent(new CustomEvent("campus-play-pilot",{detail:activity}));
 else if(mode==="new")start(language,true,false,null,exploreMode,learningMode);
 else openPlayScreen("mission");
});for(const name of ["campus-screen-change","hashchange","popstate"])window.addEventListener(name,()=>{paintHome();paintSkills();});
function metrics(){const due=quizDus(),total=revision().total;mountPath($("play-path"),observations(),state.solved,id=>start("",true,false,id,false,true),id=>window.dispatchEvent(new CustomEvent("campus-play-adventure",{detail:id})),{dueIds:due.map(q=>q.id),onReview:id=>start("",true,true,id),initial:restoredPath,persist:s=>savePathState(storage,s)});$("play-review-shortcut").disabled=!total;$("play-review-bubble").textContent=String(total);const s=playStats(state);$("play-xp").textContent=s.xp+" XP";$("play-level").textContent="Niveau de jeu "+(1+Math.floor(s.solved/5));$("play-total").textContent=s.solved+" / "+s.total+" missions réussies";$("play-meter").max=Math.max(1,s.total);$("play-meter").value=s.solved;$("play-tested").textContent=overview(observations()).passed+" activités testées avec succès";const root=$("play-worlds");for(const w of s.worlds){let b=root.querySelector('[data-world="'+w.id+'"]');if(!b){b=make("button","play-world");b.type="button";b.dataset.world=w.id;const icon=make("span","play-world-icon");icon.setAttribute("aria-hidden","true");const mark=make("span","language-mark");mark.dataset.languageLogo=w.id;icon.append(mark);b.append(icon,make("strong","",w.title),make("small","play-world-count"),make("span","play-world-bar"));b.setAttribute("aria-controls","play-path");b.addEventListener("click",()=>selectRouteWorld(w.id));root.append(b);}b.setAttribute("aria-pressed",String(pathWorld.value===w.id));b.querySelector(".play-world-count").textContent=w.solved+"/"+w.missions+" missions · "+w.activities+" activités";b.querySelector(".play-world-bar").style.setProperty("--filled",100*w.solved/Math.max(1,w.missions)+"%");}syncWorldCards();paintHome();paintSkills();}
function focusMode(enabled){const home=$("play-arena").closest(".play-home"),b=$("play-focus");home.dataset.focus=String(enabled);b.setAttribute("aria-pressed",String(enabled));b.textContent=enabled?"Quitter la concentration":"Concentration";}
$("play-focus").addEventListener("click",()=>focusMode($("play-focus").getAttribute("aria-pressed")!=="true"));for(const link of document.querySelectorAll(".campus-product-nav a[data-screen-link]"))link.addEventListener("click",()=>focusMode(false));window.addEventListener("hashchange",()=>{if(location.hash!=="#play-arena")focusMode(false);});
function courseView(open,focus=false){courseOpen=open;const q=round[index],panel=$("play-course"),quiz=$("play-quiz");if(open){const mounted=learningMode?mountLearningFlow(panel,q.id,{practiceHref:q.id==="web-hero"?"?project=web-hero&mode=guide#studio":q.href,onDone:finishLearning}):mountCourse(panel,q.id,{onContinue:()=>courseView(false,true)});if(!mounted)courseOpen=false;}panel.hidden=!courseOpen;quiz.hidden=courseOpen;$("play-open").hidden=complete||courseOpen;$("play-kind").textContent=complete?"RÉCAPITULATIF":(courseOpen?"COURS · ":reviewMode?"RÉVISION · ":"")+names[q.language]+(courseOpen?"":" · "+q.kind);if(!learningMode||!courseOpen)emitNox("mission",complete?"summary":courseOpen?"lesson":"mission");if(focus)(courseOpen?panel.querySelector(".course-title"):$("play-question")).focus({preventScroll:true});}
function paintRoundSummary(){
 const root=$("play-round-summary");root.replaceChildren();root.hidden=!complete;if(!complete)return;
 const summary=roundSummary(round,outcomes,transferResults),labels={independent:"Sans aide",assisted:"Avec aide",incorrect:"À revoir",skipped:"Passée"};
 const stats=make("dl","round-stat-grid");
 for(const [key,label] of Object.entries(labels)){const card=make("div","round-stat");card.dataset.result=key;card.append(make("dt","",label),make("dd","",String(summary[key])));stats.append(card);}
 const list=make("ul","round-result-list");
 for(const item of summary.items){const li=make("li","round-result");li.dataset.result=item.status;const copy=make("div","");copy.append(make("strong","",item.title),make("small","",labels[item.status]));if(item.transfer!==null)copy.append(make("small","round-transfer-result",item.transfer?"Exemple complémentaire réussi":"Exemple complémentaire à revoir"));const a=make("a","play-quiet",item.status==="independent"?"Mettre en pratique →":"Revoir et pratiquer →");a.href=item.href;li.append(copy,a);list.append(li);}
 root.append(stats,make("p","round-note","Une réponse sans aide est un premier indice de compréhension. Confirme-la en pratiquant : les tests et les quiz restent séparés."),list);
}
function render(focus=false){const q=round[index];$("play-quick").dataset.activity=q.id;$("play-quick").dataset.mode=reviewMode?"review":exploreMode?"explore":"guided";$("play-round-mode").textContent=complete?"BILAN DE LA SÉRIE":(reviewMode?"RÉVISION PLANIFIÉE":exploreMode?"EXPLORATION LIBRE":"PARCOURS GUIDÉ")+" · "+levelLabel(levelFor(q.id));$("play-step").textContent=complete?"TERMINÉ":"MISSION "+(index+1)+" / "+round.length;$("play-round-meter").max=Math.max(1,round.length);$("play-round-meter").value=complete?round.length:index+(checked?1:0);$("play-objective").textContent=complete?"":missionBrief(q.id)?.objectives[0]||"";$("play-objective").hidden=complete;$("play-question").textContent=complete?"Série terminée !":q.question;$("play-kind").textContent=complete?"RÉCAPITULATIF":(reviewMode?"RÉVISION · ":"")+names[q.language]+" · "+q.kind;$("play-code").hidden=complete||!q.code;$("play-code").textContent=complete?"":q.code||"";$("play-options").replaceChildren();$("play-feedback").hidden=true;$("play-open").href=q.href;$("play-check").hidden=complete;$("play-transfer").hidden=complete||!checked;$("play-check").disabled=!checked&&choice<0;$("play-check").textContent=checked?(index===round.length-1?"Voir mon résultat":"Mission suivante"):"Vérifier ma réponse";$("play-restart").hidden=!complete;$("play-skip").hidden=complete||checked;$("play-feedback").removeAttribute("data-result");
 if(complete){$("play-feedback").hidden=false;$("play-feedback").textContent=roundSummary(round,outcomes,transferResults).correct+" / "+round.length+(learningMode?" notions avec une réponse réussie.":" bonnes réponses · +"+earned+" XP nouveaux.");}
 else for(const [i,opt] of q.options.entries()){const b=make("button","play-option");b.type="button";b.dataset.option=String(i);b.setAttribute("aria-pressed",String(choice===i));paintChoice(b,i,opt);b.disabled=checked;b.addEventListener("click",()=>{choice=i;for(const x of $("play-options").children)x.setAttribute("aria-pressed",String(x===b));$("play-check").disabled=false;});$("play-options").append(b);}
 const help=$("play-tutor");help.hidden=complete;if(!complete)tutorController=mountTutor(help,{id:q.id,storage,onAssist:()=>{if(!checked)assisted=true;emitNox("mission","help");},onPractice:passed=>{if(checked)transferResults.set(q.id,passed);emitNox("mission",passed?"practice-correct":"practice-incorrect");}});else tutorController=null;paintRoundSummary();courseView(!complete&&courseOpen,focus);metrics();}
function start(lang="",focus=false,asReview=false,targetId=null,asExplore=false,asLearning=false){const selected=targetId?missions.filter(q=>q.id===targetId):asReview?quizDus().filter(q=>!lang||q.language===lang).slice(0,3):chooseRound(lang,state,3,{mode:asExplore?"explore":"guided",history:observations(),reviewItems:review.items});if(targetId&&selected.length)lang=selected[0].language;if(!selected.length)return;reviewMode=asReview;learningMode=asLearning;exploreMode=asExplore||Boolean(targetId&&!asReview&&!asLearning);outcomes=new Map();transferResults=new Map();window.dispatchEvent(new Event("campus-play-quick"));$("play-quick").hidden=false;$("play-adventure").hidden=true;language=lang;round=selected;index=0;choice=-1;checked=false;assisted=false;earned=0;complete=false;courseOpen=learningMode||Boolean(targetId&&!asReview)||needsCourse(round[0]);if(!round.length)return;if(!asReview&&!asExplore&&lang)saveStudyWorld(storage,lang);if(focus)openPlayScreen("mission",{scroll:false});render(focus);if(lang&&!asReview&&!asExplore)selectRouteWorld(lang);if(focus)$("play-arena").scrollIntoView({block:"start",behavior:"auto"});}
function finishLearning({correct,assisted}){
 const q=round[index],event={kind:"prediction",passed:correct,assisted};
 outcomes.set(q.id,{correct,assisted});
 if(!observe(storage,q.id,event))unsavedObservations.set(q.id,{activity:q.id,...event});
 else unsavedObservations.delete(q.id);
 const recorded=recordReview(storage,review,q.id,correct,Date.now(),assisted);
 review=recorded.state;
 if(!recorded.saved)$("play-save").textContent="Révision non sauvegardée sur cet appareil.";
 advance();
}
function advance(){if(index===round.length-1){complete=true;render(true);return;}index++;choice=-1;checked=false;assisted=false;courseOpen=learningMode||needsCourse(round[index]);render(true);}
$("play-check").addEventListener("click",()=>{if(courseOpen)return;if(checked){advance();return;}const q=round[index],result=missionResult(q.id,choice);if(!result)return;checked=true;outcomes.set(q.id,{correct:result.correct,assisted});if(result.correct){const win=saveWin(storage,state,q.id);state=win.state;earned+=win.earned;if(!win.saved)$("play-save").textContent="Progression de jeu non sauvegardée sur cet appareil."; }const event={kind:"prediction",passed:result.correct,assisted};if(!observe(storage,q.id,event)){unsavedObservations.set(q.id,{activity:q.id,...event});$("play-save").textContent="Observation non sauvegardée sur cet appareil.";}else{unsavedObservations.delete(q.id);}const recorded=recordReview(storage,review,q.id,result.correct,Date.now(),assisted);review=recorded.state;if(!recorded.saved)$("play-save").textContent="Révision non sauvegardée sur cet appareil.";render();for(const b of $("play-options").children){const i=Number(b.dataset.option);if(i===q.correct)markChoice(b,"correct");else if(i===choice)markChoice(b,"incorrect");}$("play-feedback").hidden=false;$("play-feedback").dataset.result=result.correct?"correct":"incorrect";$("play-feedback").textContent=(result.correct?"✓ Bien joué ! ":"À retenir : ")+result.explanation+(result.correct?(assisted?" · Réussite avec aide : à revoir dans 10 minutes.":" · Nouvelle révision planifiée."):" · Cette notion reviendra dans tes révisions.");emitNox("mission",predictionEvent(result.correct,assisted));$("play-check").focus();});
$("play-transfer").addEventListener("click",()=>tutorController?.openPractice());$("play-skip").addEventListener("click",advance);$("play-restart").addEventListener("click",()=>{if(reviewMode){const reste=quizDus().length>0;start(reste?"":language,true,reste);}else start(language,true,false,null,exploreMode,learningMode);});$("play-review-shortcut").addEventListener("click",reviser);$("play-mixed").addEventListener("click",()=>start("",true,false,null,true));window.addEventListener("pageshow",()=>{review=readReview(storage);const saved=readPlay(storage);state={version:2,solved:[...new Set([...state.solved,...saved.solved])]};metrics();});window.addEventListener("campus-play-review",()=>{review=readReview(storage);metrics();});window.addEventListener("campus-play-progress",()=>{const saved=readPlay(storage);state={version:2,solved:[...new Set([...state.solved,...saved.solved])]};metrics();});const entry=location.hash==="#play-arena"?learningEntry(new URLSearchParams(location.search)):null;
if(new URLSearchParams(location.search).has("reset-parcours"))resetPathState(storage);
const restoredPath=readPathState(storage);
const aRevoir=new URLSearchParams(location.search).get("revoir");
if(aRevoir&&quizDus().some(q=>q.id===aRevoir))start("",true,true,aRevoir);
else if(entry?.mode==="lesson")start("",true,false,entry.id,false,new URLSearchParams(location.search).get("mode")==="learn");else {
 const requestedPath=location.hash==="#path-title"?new URLSearchParams(location.search).get("pathLang"):null;
 start(Object.hasOwn(names,requestedPath)?requestedPath:restoredPath?.world||readStudyWorld(storage));
}
const params=new URLSearchParams(location.search),welcomed=params.has("reset-onboarding");
if(welcomed)resetOnboarding(storage);
// Keep the first mission accessible from the home screen and the tour available on demand.
mountOnboarding({dialog:$("play-tour-dialog"),storage,force:welcomed,auto:welcomed});

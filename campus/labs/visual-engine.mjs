// Central registry: reference models only, no execution, grading or XP.
import {mountDemo,mountLoopDemo} from "./concept-demo.mjs";
import {mountLogicDemo} from "./logic-demo.mjs";
import {mountMemoryDemo} from "./memory-demo.mjs";
import {mountStackDemo} from "./stack-demo.mjs";
import {mountMultilingualDemo} from "./multilingual-demo.mjs";
import {mountWebDemo} from "./web-demo.mjs";
import {mountCBasicsDemo} from "./c-basics-demo.mjs";
import {mountCProjectDemo} from "./c-project-demo.mjs";
import {mountPracticeDemo} from "./practice-demo.mjs";
const groups=[
 {family:"loop",language:"c",ids:["f14","f15"],mount:mountLoopDemo},
 {family:"decision",language:"c",ids:["f10","f11","f12","f13"],mount:mountLogicDemo},
 {family:"array",language:"c",ids:["f25"],mount:mountLogicDemo},
 {family:"function",language:"c",ids:["f16","c-functions"],mount:mountMemoryDemo},
 {family:"string",language:"c",ids:["f28","f29"],mount:mountMemoryDemo},
 {family:"pointer",language:"c",ids:["f31","f32","f33"],mount:mountMemoryDemo},
 {family:"stack",language:"c",ids:["f30"],mount:mountStackDemo},
 {family:"basket",language:"python",ids:["python-total"],mount:mountDataDemo},
 {family:"filter",language:"python",ids:["python-stock"],mount:mountDataDemo},
 {family:"filter",language:"sql",ids:["sql-stock"],mount:mountDataDemo},
 {family:"filter",language:"sql",ids:["sql-like","sql-in","sql-out-of-stock","sql-between","sql-case"],mount:mountPracticeDemo},
 {family:"function",language:"js",ids:["js-first"],mount:mountMultilingualDemo},
 {family:"function",language:"js",ids:["js-two-fer","js-diff-squares"],mount:mountPracticeDemo},
 {family:"decision",language:"js",ids:["js-access","js-scores"],mount:mountMultilingualDemo},
 {family:"decision",language:"js",ids:["js-leap","js-rain-drops","js-darts"],mount:mountPracticeDemo},
 {family:"aggregate",language:"js",ids:["js-cart"],mount:mountMultilingualDemo},
 {family:"string",language:"js",ids:["js-reverse-string","js-hamming","js-pangram"],mount:mountPracticeDemo},
 {family:"array",language:"js",ids:["js-high-scores","js-resistor-color","js-resistor-color-duo"],mount:mountPracticeDemo},
 {family:"loop",language:"js",ids:["js-collatz"],mount:mountPracticeDemo},
 {family:"decision",language:"python",ids:["python-leap"],mount:mountMultilingualDemo},
 {family:"decision",language:"python",ids:["python-raindrops","python-collatz","python-bob","python-triangle"],mount:mountPracticeDemo},
 {family:"string",language:"python",ids:["python-isogram","python-pangram","python-rna-transcription","python-acronym","python-matching-brackets","python-hamming"],mount:mountPracticeDemo},
 {family:"loop",language:"python",ids:["python-sum-of-multiples","python-armstrong"],mount:mountPracticeDemo},
 {family:"arithmetic",language:"python",ids:["python-perfect-numbers","python-difference-of-squares"],mount:mountPracticeDemo},
 {family:"array",language:"python",ids:["python-anagram"],mount:mountPracticeDemo},
 {family:"function",language:"python",ids:["python-hello","python-two-fer"],mount:mountMultilingualDemo},
 {family:"aggregate",language:"sql",ids:["sql-total"],mount:mountMultilingualDemo},
 {family:"aggregate",language:"sql",ids:["sql-top","sql-max","sql-range","sql-average","sql-count-low","sql-min"],mount:mountPracticeDemo},
 {family:"box",language:"web",ids:["web-hero"],mount:mountWebDemo},
 {family:"layout",language:"web",ids:["web-cards","web-dashboard"],mount:mountWebDemo},
 {family:"dom",language:"web",ids:["web-profile"],mount:mountWebDemo},
 {family:"console",language:"c",ids:["f01","f02","f04","c-hello"],mount:mountCBasicsDemo},
 {family:"variable",language:"c",ids:["f03","f08"],mount:mountCBasicsDemo},
 {family:"arithmetic",language:"c",ids:["f05","f06","f07","f09","f17"],mount:mountCBasicsDemo},
 {family:"decision",language:"c",ids:["f18","c-budget","f21","f22"],mount:mountCProjectDemo},
 {family:"arithmetic",language:"c",ids:["f19","f20"],mount:mountCProjectDemo},
 {family:"loop",language:"c",ids:["f23","f24"],mount:mountCProjectDemo},
 {family:"array",language:"c",ids:["f26","f27","c-arrays"],mount:mountCProjectDemo},
 {family:"stock-project",language:"c",ids:["f35","f36","f37","f38","f39"],mount:mountCProjectDemo}
];
const entries=new Map();
for(const group of groups)for(const id of group.ids){if(entries.has(id))throw Error("Duplicate visual lab: "+id);entries.set(id,{meta:Object.freeze({id,family:group.family,language:group.language,kind:"reference-model"}),mount:group.mount});}
export const visualLabs=Object.freeze([...entries.values()].map(e=>e.meta));
export function visualLabFor(id){return entries.get(id)?.meta||null;}
export function visualCoverage(){const byLanguage={};for(const lab of visualLabs)byLanguage[lab.language]=(byLanguage[lab.language]||0)+1;return {total:visualLabs.length,byLanguage};}
function mountDataDemo(root,id){
 const summary=document.createElement("summary"),body=document.createElement("div");summary.textContent="Laboratoire interactif : manipuler les données";body.className="visual-data-model";mountDemo(body,id);if(body.hidden)return false;root.className="course-loop-demo course-data-demo";root.append(summary,body);return true;
}
export function mountVisualLab(root,id){
 const entry=entries.get(id);if(!entry)return false;
 root.replaceChildren();
 if(!entry.mount(root,id)){root.replaceChildren();return false;}
 root.classList.add("visual-lab");root.dataset.visualLab=entry.meta.id;root.dataset.visualLanguage=entry.meta.language;root.dataset.visualKind=entry.meta.kind;
 return true;
}

// Session-scoped LRU: retain live controls without serializing inputs or awarding evidence.
export function createVisualSession(limit=6){
 if(!Number.isInteger(limit)||limit<1||limit>12)throw RangeError("Invalid visual session limit");
 const cache=new Map();
 return Object.freeze({get(id,create){
  if(!visualLabFor(id))return null;
  if(cache.has(id)){const value=cache.get(id);cache.delete(id);cache.set(id,value);return value;}
  const value=create(id);if(!value)return null;cache.set(id,value);
  if(cache.size>limit)cache.delete(cache.keys().next().value);
  return value;
 },size:()=>cache.size});
}
export function visualInstruction(family){
 const instructions={loop:"Modifie une borne, puis observe les répétitions.",decision:"Change une valeur et observe la décision.",array:"Modifie une donnée et suis les étapes.",pointer:"Observe la relation entre une adresse et sa valeur.",stack:"Observe les appels et leurs retours.",layout:"Change la largeur et observe la disposition.",box:"Modifie les dimensions et observe la boîte.",filter:"Change le critère et observe les données retenues.",aggregate:"Change une valeur et observe la synthèse.",arithmetic:"Modifie les nombres et observe le calcul.",string:"Modifie le texte et observe la transformation.",function:"Change l’argument et observe la valeur retournée."};
 return Object.hasOwn(instructions,family)?instructions[family]:"Modifie un paramètre et observe le résultat.";
}
export function createVisualElement(id){
 if(!visualLabFor(id))return null;
 const lab=document.createElement("details");
 function initialize(){
  if(!mountVisualLab(lab,id))return false;
  const instruction=document.createElement("p");instruction.className="visual-lab-instruction";instruction.textContent=visualInstruction(visualLabFor(id).family);lab.querySelector("summary")?.after(instruction);
  const toolbar=document.createElement("div");toolbar.className="visual-lab-toolbar";
  const label=document.createElement("small");label.textContent="Simulation pédagogique · distincte du test de code";
  const reset=document.createElement("button");reset.type="button";reset.className="play-quiet";reset.dataset.visualReset="true";reset.textContent="Réinitialiser";
  reset.addEventListener("click",()=>{initialize();lab.open=true;lab.querySelector("[data-visual-reset]")?.focus({preventScroll:true});});
  toolbar.append(label,reset);lab.append(toolbar);return true;
 }
 return initialize()?lab:null;
}

// Route presentation only. No lesson or adventure state is reconstructed.
export const screenHashes=Object.freeze({home:"#campus-home",mission:"#play-arena",route:"#path-title",adventures:"#journey-title",progress:"#play-progress-title"});
const aliases=Object.freeze({"":"home","#campus-home":"home","#play-arena":"mission","#play-world-title":"route","#play-path":"route","#path-title":"route","#journey-title":"adventures","#play-journey":"adventures","#play-progress-title":"progress"});
export function screenForHash(hash){return Object.hasOwn(aliases,hash)?aliases[hash]:null;}
export function panelsFor(screen){return screen==="home"?["home","worlds"]:screen==="route"?["worlds","path"]:screen==="adventures"?["journey"]:screen==="progress"?["progress"]:["mission"];}

const headings=Object.freeze({home:Object.freeze({title:"Apprendre",description:"Une notion à la fois, à ton rythme."}),mission:Object.freeze({title:"Leçon",description:"Comprends une notion, puis mets-la en pratique."}),route:Object.freeze({title:"Ton parcours",description:"Choisis un langage et avance à ton rythme."}),adventures:Object.freeze({title:"Pratiquer",description:"Applique ce que tu sais dans un défi, un atelier ou un projet."}),progress:Object.freeze({title:"Progression",description:"Ce que tu sais faire, et ce qui mérite d’être revu."})});
export function screenHeading(screen){return Object.hasOwn(headings,screen)?headings[screen]:headings.mission;}

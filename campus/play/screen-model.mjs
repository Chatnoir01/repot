// Route presentation only. No lesson or adventure state is reconstructed.
export const screenHashes=Object.freeze({home:"#campus-home",mission:"#play-arena",route:"#path-title",adventures:"#journey-title",progress:"#play-progress-title"});
const aliases=Object.freeze({"":"home","#campus-home":"home","#play-arena":"mission","#play-world-title":"route","#play-path":"route","#path-title":"route","#journey-title":"adventures","#play-journey":"adventures","#play-progress-title":"progress"});
export function screenForHash(hash){return Object.hasOwn(aliases,hash)?aliases[hash]:null;}
export function panelsFor(screen){return screen==="home"?["home"]:screen==="route"?["worlds","path"]:screen==="adventures"?["journey"]:screen==="progress"?["progress"]:["mission"];}

const headings=Object.freeze({home:Object.freeze({title:"Ton espace d’apprentissage",description:"Un objectif à la fois. Construis des compétences qui restent."}),mission:Object.freeze({title:"Apprendre",description:"Comprends une notion, puis mets-la en pratique."}),route:Object.freeze({title:"Ton parcours",description:"Choisis un langage et avance à ton rythme."}),adventures:Object.freeze({title:"À toi de construire",description:"Mets tes connaissances à l’épreuve dans des projets."}),progress:Object.freeze({title:"Ton espace",description:"Retrouve tes réussites et les notions à revoir."})});
export function screenHeading(screen){return Object.hasOwn(headings,screen)?headings[screen]:headings.mission;}

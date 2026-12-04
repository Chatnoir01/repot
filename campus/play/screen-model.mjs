// Route presentation only. No lesson or adventure state is reconstructed.
export const screenHashes=Object.freeze({mission:"#play-arena",route:"#path-title",adventures:"#journey-title",progress:"#play-progress-title"});
const aliases=Object.freeze({"":"mission","#play-arena":"mission","#play-world-title":"route","#play-path":"route","#path-title":"route","#journey-title":"adventures","#play-journey":"adventures","#play-progress-title":"progress"});
export function screenForHash(hash){return Object.hasOwn(aliases,hash)?aliases[hash]:null;}
export function panelsFor(screen){return screen==="route"?["worlds","path"]:screen==="adventures"?["journey"]:screen==="progress"?["progress"]:["mission"];}

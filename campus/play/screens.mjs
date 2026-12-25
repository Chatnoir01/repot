import {screenHashes,screenForHash,panelsFor,screenHeading} from "./screen-model.mjs";
const home=document.querySelector(".play-home"),nav=document.querySelector(".campus-product-nav");
const resources=document.querySelector(".campus-explore");
const panels=[...home.querySelectorAll("[data-play-panel]")];
function closeResources(){resources.open=false;}
function render(screen){if(!screen)return;closeResources();home.dataset.screen=screen;const heading=screenHeading(screen);document.getElementById("hero-title").textContent=heading.title;document.getElementById("play-screen-description").textContent=heading.description;const visible=panelsFor(screen);for(const panel of panels)panel.hidden=!visible.includes(panel.dataset.playPanel);
 // The product router alone owns aria-current, including when leaving the learning area.
 home.querySelector(".play-shortcuts").hidden=screen==="home";const focus=document.getElementById("play-focus");focus.hidden=screen!=="mission";if(screen!=="mission"){home.dataset.focus="false";focus.setAttribute("aria-pressed","false");focus.textContent="Concentration";}
}
export function openPlayScreen(screen,{navigate=true,scroll=true}={}){if(!Object.hasOwn(screenHashes,screen))return false;render(screen);const hash=screenHashes[screen];if(navigate&&location.hash!==hash)history.pushState(history.state,"",hash);window.dispatchEvent(new Event("campus-screen-change"));if(scroll)window.scrollTo(0,0);return true;}
function sync(){const screen=screenForHash(location.hash);if(screen)render(screen);}
for(const a of nav.querySelectorAll("a[data-screen-link]"))a.addEventListener("click",e=>{if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;e.preventDefault();closeResources();openPlayScreen(a.dataset.screenLink);});
document.addEventListener("click",e=>{if(!e.target.closest?.(".campus-explore"))closeResources();});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(resources.open){closeResources();resources.querySelector("summary")?.focus();}});
// An anchor inside a screen must not open that screen halfway down.
if(screenForHash(location.hash))window.addEventListener("load",()=>requestAnimationFrame(()=>window.scrollTo(0,0)),{once:true});
window.addEventListener("hashchange",sync);window.addEventListener("popstate",sync);render(screenForHash(location.hash)||"home");

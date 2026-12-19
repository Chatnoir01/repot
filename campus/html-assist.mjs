const tags=["h1","h2","p","a","img","section","div","main","ul","li","button","details","summary","span","head","html","body","input","label","br","hr","meta","link"];
const voidTags=new Set(["img","input","br","hr","meta","link"]);

export function htmlSuggestions(value,start,end){
 if(start!==end||/[\w>/=-]/.test(value[start]||""))return [];
 const token=value.slice(0,start).match(/<([a-z][a-z0-9]*)?$/i);
 if(!token)return [];
 const prefix=(token[1]||"").toLowerCase();
 return tags.filter(tag=>tag.startsWith(prefix)).slice(0,5).map(tag=>{
  const opening="<"+tag+">";
  return {tag,start:start-token[0].length,end,text:opening+(voidTags.has(tag)?"":"</"+tag+">"),caret:start-token[0].length+opening.length};
 });
}

export function mountHtmlAssist(editor,host){
 let active=false,options=[];
 function hide(){options=[];host.hidden=true;host.replaceChildren();}
 function refresh(){
  if(!active)return;
  options=htmlSuggestions(editor.value,editor.selectionStart,editor.selectionEnd);
  host.replaceChildren();
  host.hidden=!options.length;
  if(!options.length)return;
  const title=document.createElement("span");
  title.textContent="Balises";
  host.append(title);
  for(const item of options){
   const button=document.createElement("button");
   button.type="button";
   button.textContent="<"+item.tag+">";
   button.setAttribute("aria-label","Insérer la balise "+item.tag);
   button.addEventListener("pointerdown",event=>event.preventDefault());
   button.addEventListener("click",()=>{
    if(!options.includes(item))return;
    editor.setRangeText(item.text,item.start,item.end,"end");
    editor.setSelectionRange(item.caret,item.caret);
    editor.focus({preventScroll:true});
    editor.dispatchEvent(new Event("input",{bubbles:true}));
    hide();
   });
   host.append(button);
  }
 }
 editor.addEventListener("input",refresh);
 editor.addEventListener("click",refresh);
 editor.addEventListener("keyup",event=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(event.key)&&!event.altKey)refresh();});
 editor.addEventListener("keydown",event=>{
  if(event.key==="Escape")hide();
  if(event.altKey&&event.key==="ArrowDown"&&options.length){
   event.preventDefault();
   host.querySelector("button")?.focus();
  }
 });
 return {setActive(enabled){active=enabled;hide();}};
}

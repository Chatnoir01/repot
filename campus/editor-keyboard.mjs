// Shared keyboard contract for native textareas. CodeMirror has its own bindings.
// Escape then Tab leaves the editor; Shift+Tab always moves focus backwards.
export function bindTextareaIndent(editor,indent="  "){
 let leaveOnTab=false;
 editor.addEventListener("blur",()=>{leaveOnTab=false;});
 editor.addEventListener("keydown",event=>{
  if(event.defaultPrevented||event.isComposing)return;
  if(event.key==="Escape"){leaveOnTab=true;return;}
  if(event.key!=="Tab"){leaveOnTab=false;return;}
  const leave=leaveOnTab;leaveOnTab=false;
  if(leave||event.shiftKey||event.ctrlKey||event.metaKey||event.altKey)return;
  event.preventDefault();
  insertEditorToken(editor,indent);
 });
}

export function insertEditorToken(editor,open,close=""){
 if(editor.disabled||editor.readOnly)return;
 const start=editor.selectionStart,end=editor.selectionEnd,direction=editor.selectionDirection;
 const selection=close?editor.value.slice(start,end):"";
 editor.setRangeText(open+selection+close,start,end,"end");
 if(close)editor.setSelectionRange(start+open.length,start+open.length+selection.length,direction);
 editor.dispatchEvent(new Event("input",{bubbles:true}));
}

export function selectCodeLine(editor,line){
 if(!Number.isSafeInteger(line)||line<1)return false;
 const lines=editor.value.split("\n");
 if(line>lines.length)return false;
 const start=lines.slice(0,line-1).reduce((offset,text)=>offset+text.length+1,0);
 editor.focus();
 editor.setSelectionRange(start,start+lines[line-1].length);
 const lineHeight=parseFloat(getComputedStyle(editor).lineHeight);
 if(Number.isFinite(lineHeight))editor.scrollTop=Math.max(0,(line-1)*lineHeight-editor.clientHeight/3);
 editor.scrollIntoView({block:"center",behavior:"auto"});
 return true;
}

const javascriptKeys = [
 ["(",")","Parenthèses"], ["{","}","Accolades"], ["[","]","Crochets"],
 [";","","Point-virgule"], ["=","","Signe égal"], ["+","","Signe plus"],
 ["*","","Astérisque"], [">","","Signe supérieur"]
];

export function javascriptEditorKeys(editor){
 const group=document.createElement("div");
 group.className="play-code-keys";
 group.setAttribute("role","group");
 group.setAttribute("aria-label","Symboles JavaScript");
 for(const [open,close,label] of javascriptKeys){
  const key=document.createElement("button");
  key.type="button";
  key.textContent=open+close;
  key.setAttribute("aria-label",label);
  // A touch on a symbol keeps the virtual keyboard and current selection in place.
  key.addEventListener("pointerdown",event=>event.preventDefault());
  key.addEventListener("click",()=>{
   insertEditorToken(editor,open,close);
   editor.focus({preventScroll:true});
  });
  group.append(key);
 }
 return group;
}

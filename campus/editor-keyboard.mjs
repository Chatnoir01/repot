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
  editor.setRangeText(indent,editor.selectionStart,editor.selectionEnd,"end");
  editor.dispatchEvent(new Event("input",{bubbles:true}));
 });
}

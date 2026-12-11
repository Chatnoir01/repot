import {EditorView,basicSetup} from "codemirror";
import {EditorState} from "@codemirror/state";
import {python} from "@codemirror/lang-python";
import {sql,SQLite} from "@codemirror/lang-sql";
import {javascript} from "@codemirror/lang-javascript";
import {summarizeTree} from "./syntax-observer.mjs";
export {EditorView};
const max=16000;
const support=lang=>lang==="sql"?sql({dialect:SQLite}):lang==="js"?javascript():python();
export function analyzeSource(doc,lang){if(typeof doc!=="string"||doc.length>max||!["python","sql","js"].includes(lang))throw Error("Invalid source");return summarizeTree(support(lang).language.parser.parse(doc),doc);}

const theme=EditorView.theme({"&":{fontSize:"14px",border:"1px solid #dce5d8",borderRadius:"8px",overflow:"hidden",backgroundColor:"#fbfcf8",color:"#25382d"},".cm-scroller":{minHeight:"240px",maxHeight:"420px",fontFamily:"ui-monospace, monospace",lineHeight:"1.65"},".cm-gutters":{backgroundColor:"#edf1e8",color:"#566858",border:"none"},".cm-content":{padding:"12px 0"}});
export function createEditor(parent,{source,language,onChange}){
 const create=(doc,lang)=>EditorState.create({doc,extensions:[basicSetup,lang==="sql"?sql({dialect:SQLite,schema:{stock:["nom","quantite"]}}):lang==="js"?javascript():python(),theme,EditorView.lineWrapping,EditorView.contentAttributes.of({"aria-label":"Code source",spellcheck:"false",autocapitalize:"off"}),EditorState.changeFilter.of(tr=>tr.newDoc.length<=max),EditorView.updateListener.of(u=>{if(u.docChanged)onChange(u.state.doc.toString());})]});
 const view=new EditorView({parent,state:create(source,language)});
 return {replace(doc,lang){view.setState(create(doc,lang));},destroy(){view.destroy();},focus(){view.focus();}};
}
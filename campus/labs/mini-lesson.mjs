// Reference lesson: never runs or replaces the learner's source.
export function mountLesson(root,exercise){
 if(!root)return;
 root.replaceChildren();const l=exercise?.learning?.lesson;root.hidden=!l;if(!l)return;
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 root.append(node("h3","Comprendre avant de coder"),node("p",l.summary));
 const details=node("details");details.append(node("summary","Exemple expliqué"));
 const steps=node("ol");for(const s of l.steps)steps.append(node("li",s));details.append(steps);
 const pre=node("pre");pre.append(node("code",l.code));details.append(pre,node("h4","Résultat de référence"));
 const expected=typeof l.expected==="string"?l.expected:l.expected.map(r=>r.map(v=>v===null?"NULL":String(v)).join(" | ")).join("\n");
 details.append(node("pre",expected,"lesson-output"),node("p",l.pitfall,"lesson-pitfall"),node("small","Exemple indépendant : résultat attendu, pas une exécution de ton code."));
 root.append(details);
}

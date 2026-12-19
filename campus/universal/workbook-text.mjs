export function renderExerciseText(root,markdown,base){
 const element=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
 function inline(tag,text){
  const node=element(tag,"");
  const tick=String.fromCharCode(96);
  const tokens=new RegExp("["+tick+"]([^"+tick+"]+)["+tick+"]|\\*\\*([^*]+)\\*\\*|\\[([^\\]]+)\\]\\(([^\\s)]+)\\)","g");
  let offset=0;
  for(const match of text.matchAll(tokens)){
   node.append(text.slice(offset,match.index));
   offset=match.index+match[0].length;
   if(match[1])node.append(element("code",match[1]));
   else if(match[2])node.append(element("strong",match[2]));
   else{
    let url;
    try{url=new URL(match[4],base);}catch{}
    if(url?.protocol==="https:"){
     const link=element("a",match[3]);
     link.href=url.href;
     link.target="_blank";
     link.rel="noopener noreferrer";
     node.append(link);
    }else node.append(match[3]);
   }
  }
  node.append(text.slice(offset));
  return node;
 }
 let paragraph=[],list=null,fence=null,example=[];
 function flush(){
  if(paragraph.length)root.append(inline("p",paragraph.join(" ")));
  paragraph=[];
 }
 for(const line of markdown.replace(/\r\n/g,"\n").split("\n")){
  const boundary=line.trimStart();
  const marker=["~~~",String.fromCharCode(96).repeat(3)].find(m=>boundary.startsWith(m));
  if(fence){
   if(marker===fence){root.append(element("pre",example.join("\n")));example=[];fence=null;}
   else example.push(line);
   continue;
  }
  const item=line.match(/^\s*(?:([-*+])|\d+[.)])\s+(.+)/);
  if(item){
   flush();
   const tag=item[1]?"ul":"ol";
   if(list?.localName!==tag){list=element(tag,"");root.append(list);}
   list.append(inline("li",item[2]));
   continue;
  }
  list=null;
  const heading=line.match(/^#{1,6}\s+(.+)/);
  if(marker||heading||!line.trim()){
   flush();
   if(marker)fence=marker;
   if(heading)root.append(inline("h3",heading[1]));
  }else paragraph.push(line.trim());
 }
 if(example.length)root.append(element("pre",example.join("\n")));
 flush();
}
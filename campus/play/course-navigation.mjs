// Pure presentation state: moving through a lesson never grants learning evidence.
export function position(index,length){const size=Number.isInteger(length)&&length>0?length:0;return size?Math.min(size-1,Math.max(0,Number.isInteger(index)?index:0)):0;}
export function stepPosition(index,delta,length){return position(position(index,length)+(delta===1||delta===-1?delta:0),length);}
export function courseState(course,teacher=0,page=0,frame=0){const approaches=course?.approaches||[],selected=position(teacher,approaches.length),blocks=approaches[selected]?.blocks||[],current=position(page,blocks.length),block=blocks[current]||null,frames=block?.type==="trace"?block.items:[];return {teacher:selected,page:current,block,total:blocks.length,frame:position(frame,frames.length),frames:frames.length,atEnd:blocks.length>0&&current===blocks.length-1};}

// Compare consecutive snapshots, not executions. Missing keys mean absent from this snapshot.
export function traceSnapshot(items,index){const frames=Array.isArray(items)?items:[],frame=position(index,frames.length),current=frames[frame],previous=frame>0?frames[frame-1]:null,vars=current?.vars||{},before=previous?.vars||{};return {frame,caption:current?.caption||"",values:Object.entries(vars).map(([name,value])=>({name,value,previous:before[name],status:!previous?"initial":!Object.hasOwn(before,name)?"new":Object.is(before[name],value)?"same":"changed"})),absent:previous?Object.keys(before).filter(name=>!Object.hasOwn(vars,name)):[]};}
// Keep each approach/block cursor independent while the lesson remains mounted.
export function createTraceMemory(){const frames=new Map();return {get:(teacher,page,length)=>position(frames.get(teacher+":"+page),length),set:(teacher,page,index,length)=>{const frame=position(index,length);frames.set(teacher+":"+page,frame);return frame;}};}

// Exactly one prominent learning action; full reading is a deliberate alternative.
export function readerAction(state,full=false){return full||state?.atEnd?"practice":"next";}

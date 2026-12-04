// Input-independent puzzle selection: choosing/moving a row never validates the puzzle.
export function puzzleAction(order,selected,target){
 if(!Array.isArray(order)||!Number.isInteger(target)||target<0||target>=order.length)return {order,selected:null,moved:false};
 if(!Number.isInteger(selected)||selected<0||selected>=order.length)return {order,selected:target,moved:false};
 if(selected===target)return {order,selected:null,moved:false};
 const next=[...order];next.splice(target,0,next.splice(selected,1)[0]);return {order:next,selected:null,moved:true};
}
export function dragTarget(rows,y){if(!Array.isArray(rows)||!Number.isFinite(y))return null;const i=rows.findIndex(r=>Number.isFinite(r?.top)&&Number.isFinite(r?.bottom)&&y>=r.top&&y<=r.bottom);return i<0?null:i;}

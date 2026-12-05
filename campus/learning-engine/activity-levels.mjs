// Editorial complexity of the underlying activity, not measured learner ability.
export const levels=Object.freeze(["Initiation","Fondations","Intermédiaire","Avancé","Expert","Maîtrise"]);
const groups=[
"f01 f02 f03 f04 f05 f06 c-hello python-hello web-hero",
"f07 f08 f09 f10 f11 f12 f13 f14 f15 f16 f17 f19 f20 f21 c-functions js-first js-access python-total python-two-fer sql-stock web-cards",
"f18 f22 f23 f24 f25 f26 f27 f28 f29 f30 c-budget c-arrays js-cart js-scores python-stock python-leap sql-total web-profile web-dashboard",
"f31 f32 f33 f35 f36 f37 f38 f39"
];
const entries=groups.flatMap((ids,i)=>ids.split(" ").map(id=>[id,i+1]));
const index=new Map(entries);
if(index.size!==entries.length)throw Error("Duplicate activity level");
export function activityLevel(id){const level=index.get(id);return level?{level,levelLabel:levels[level-1]}:null;}
export function classifiedIds(){return [...index.keys()];}

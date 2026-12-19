import test from "node:test";import assert from "node:assert/strict";import {homeModel} from "../campus/play/home-model.mjs";
import {followingPilotMission,nextPilotMission,pilotHistoryState,restoredPilotMission} from "../campus/play/javascript-pilot.mjs";
test("home exposes actual active session and distinguishes quiz and code evidence",()=>{const mission={title:"Boucles",language:"c"};const a=homeModel({mission,solved:7,tested:2,due:3});assert.equal(a.title,"Boucles");assert.equal(a.mode,"resume");assert.equal(a.solved,7);assert.equal(a.tested,2);assert.equal(a.due,3);assert.equal(homeModel({mission,adventure:{title:"Stock"}}).title,"Stock");assert.equal(homeModel({mission,complete:true}).mode,"new");assert.equal(homeModel({due:-2,tested:NaN}).due,0);assert.equal(homeModel({tested:NaN}).tested,0);});

test("the JavaScript pilot resumes the first unfinished mission and ends at the cart",()=>{
 const progress = new Map();
 const next = ()=>nextPilotMission(id=>({step:progress.get(id)??0}));
 assert.deepEqual(next(),{id:"js-first",index:0,started:false});
 progress.set("js-first",2);
 assert.equal(homeModel({pilot:{...next(),title:"Première fonction"}}).action,"Reprendre JavaScript");
 progress.set("js-first",3);
 assert.equal(next().id,followingPilotMission("js-first"));
 progress.set("js-access",3);
 assert.equal(next().id,"js-cart");
 assert.equal(followingPilotMission("js-cart"),null);
 progress.set("js-cart",3);
 assert.equal(next(),null);
});

test("reloading a pilot mission in the same tab keeps its activity without changing navigation state",()=>{
 const previous={project:"js-cart"};
 const state=pilotHistoryState(previous,"js-access");
 assert.deepEqual(previous,{project:"js-cart"});
 assert.equal(restoredPilotMission(state,"#play-arena"),"js-access");
 assert.equal(restoredPilotMission(state,"#studio"),null);
 assert.equal(restoredPilotMission({campusPilot:"c-functions"},"#play-arena"),null);
 assert.equal(restoredPilotMission(pilotHistoryState(state,null),"#play-arena"),null);
 assert.equal(pilotHistoryState(state,null).project,"js-cart");
});

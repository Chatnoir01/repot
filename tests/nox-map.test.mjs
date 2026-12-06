import {test} from "node:test";
import assert from "node:assert/strict";
import {nextWaypoint,travelPlan} from "../campus/nox/map-model.mjs";
const item=(id,status="new")=>({id,status});
test("only newly observed successful tests advance the selected waypoint",()=>{
 const previous=[item("a"),item("b"),item("c")];
 assert.equal(nextWaypoint("a",previous,[item("a","passed"),item("b"),item("c")]),"b");
 for(const status of ["new","retry","previous","practised","quiz","quiz-assisted"])
  assert.equal(nextWaypoint("a",previous,[item("a",status),item("b"),item("c")]),"a");
 assert.equal(nextWaypoint("a",[item("a","passed"),item("b")],[item("a","passed"),item("b")]),"a");
 assert.equal(nextWaypoint("c",previous,[item("a"),item("b"),item("c","passed")]),"c");
 assert.equal(nextWaypoint("a",previous,[item("a","passed"),item("b","passed"),item("c")]),"c");
});
test("travel clamps duration and never animates missing points or reduced motion",()=>{
 assert.deepEqual(travelPlan({x:0,y:0},{x:0,y:90},false),{duration:520,dx:0,dy:-90});
 assert.equal(travelPlan({x:0,y:0},{x:0,y:9000},false).duration,1100);
 assert.equal(travelPlan({x:0,y:0},{x:0,y:90},true),null);
 assert.equal(travelPlan(null,{x:0,y:90},false),null);
 assert.equal(travelPlan({x:0,y:0},{x:0,y:0},false),null);
});

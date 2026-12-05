import test from "node:test";
import assert from "node:assert/strict";
import {layoutModel,boxModel,anchorModel} from "../campus/labs/web-demo.mjs";
test("responsive rule includes the exact breakpoint and wraps remaining cards",()=>{assert.equal(layoutModel({width:550}).columns,1);assert.equal(layoutModel({width:551}).columns,3);assert.equal(layoutModel({width:800,count:4}).rows,2);assert.equal(layoutModel({width:800,columns:4,gap:0}).cellWidth,200);assert.throws(()=>layoutModel({columns:0}));});
test("content-box and border-box account for padding, borders and margins",()=>{assert.deepEqual(boxModel(),{content:160,outer:196,occupied:212});assert.deepEqual(boxModel({sizing:"border-box"}),{content:124,outer:160,occupied:176});assert.throws(()=>boxModel({padding:25}));});
test("anchor model only resolves existing section IDs",()=>{assert.deepEqual(anchorModel("projets"),{href:"#projets",found:true});assert.equal(anchorModel("contact").found,true);assert.equal(anchorModel("absent").found,false);assert.throws(()=>anchorModel("<script>"));});

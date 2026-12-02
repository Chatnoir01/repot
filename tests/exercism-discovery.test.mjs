import test from 'node:test';import assert from 'node:assert/strict';import {discoverTrack} from '../campus/universal/exercism-discovery.mjs';
const source={track:"python",languageId:"python",commit:"a".repeat(40)};
const entry={slug:"hello",uuid:"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",name:"Hello"};
test("discovery cannot grant execution or publication",()=>{const r=discoverTrack({exercises:{practice:[{...entry,status:"active",published:true}],concept:[]}},source);assert.equal(r.records[0].status,"discovered");assert.equal(r.records[0].source.commit,source.commit);});
test("reject malformed and inactive entries; deduplicate",()=>{const r=discoverTrack({exercises:{practice:[entry,entry,{...entry,slug:"../bad"},{...entry,slug:"old",status:"deprecated"}],concept:[]}},source);assert.equal(r.records.length,1);assert.equal(r.excluded.length,3);});
test("reject unpinned sources",()=>assert.throws(()=>discoverTrack({exercises:{practice:[],concept:[]}},{...source,commit:"main"})));

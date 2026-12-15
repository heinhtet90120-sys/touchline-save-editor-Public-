import test from "node:test";
import assert from "node:assert/strict";
import "../history-core.js";
const {createHistory}=globalThis.TouchlineHistory;

test("undo and redo restore previous and next snapshots",()=>{
 const h=createHistory({limit:8});assert.equal(h.commit("save-0","save-1"),true);
 assert.equal(h.undo("save-1"),"save-0");assert.equal(h.canRedo,true);
 assert.equal(h.redo("save-0"),"save-1");assert.equal(h.canUndo,true);assert.equal(h.canRedo,false);
});
test("new edit after undo clears redo branch",()=>{
 const h=createHistory();h.commit("a","b");assert.equal(h.undo("b"),"a");
 h.commit("a","c");assert.equal(h.canRedo,false);assert.equal(h.undo("c"),"a");
});
test("history is bounded and drops oldest snapshots",()=>{
 const h=createHistory({limit:2});h.commit("a","b");h.commit("b","c");h.commit("c","d");
 assert.equal(h.undoCount,2);assert.equal(h.undo("d"),"c");assert.equal(h.undo("c"),"b");assert.equal(h.undo("b"),null);
});
test("identical and invalid snapshots are ignored",()=>{
 const h=createHistory();assert.equal(h.commit("same","same"),false);assert.equal(h.commit(null,"x"),false);assert.equal(h.undo("x"),null);
});
test("reset clears both stacks",()=>{
 const h=createHistory();h.commit("a","b");h.undo("b");h.reset();assert.equal(h.canUndo,false);assert.equal(h.canRedo,false);
});


test("history keeps combined undo/redo snapshots inside a byte budget",()=>{
 const h=createHistory({limit:8,maxBytes:12});
 assert.equal(h.commit("a","b"),true);assert.equal(h.commit("bb","c"),true);assert.equal(h.commit("cccc","d"),true);
 assert.ok(h.memoryBytes<=h.maxBytes);assert.equal(h.undoCount,2);assert.equal(h.maxBytes,12);
});

test("history refuses an oversized snapshot and clears stale branches",()=>{
 const h=createHistory({limit:8,maxBytes:10});h.commit("a","b");assert.equal(h.undo("b"),"a");assert.equal(h.canRedo,true);
 assert.equal(h.commit("x".repeat(6),"large"),false);assert.equal(h.canUndo,false);assert.equal(h.canRedo,false);assert.equal(h.memoryBytes,0);
});

test("undo and redo update byte accounting without exceeding the configured cap",()=>{
 const h=createHistory({limit:4,maxBytes:20});h.commit("one","two");assert.equal(h.undo("two"),"one");
 assert.ok(h.memoryBytes<=h.maxBytes);assert.equal(h.redo("one"),"two");assert.ok(h.memoryBytes<=h.maxBytes);
});

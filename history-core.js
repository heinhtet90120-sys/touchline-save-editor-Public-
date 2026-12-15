(function(root){
"use strict";
function createHistory(options){
 const limit=Math.max(1,Math.min(50,Number(options&&options.limit)||8)),undo=[],redo=[];
 function commit(before,after){if(typeof before!=="string"||typeof after!=="string"||before===after)return false;undo.push(before);if(undo.length>limit)undo.splice(0,undo.length-limit);redo.length=0;return true}
 function takeUndo(current){if(!undo.length)return null;redo.push(current);return undo.pop()}
 function takeRedo(current){if(!redo.length)return null;undo.push(current);if(undo.length>limit)undo.splice(0,undo.length-limit);return redo.pop()}
 function reset(){undo.length=0;redo.length=0}
 return Object.freeze({commit,undo:takeUndo,redo:takeRedo,reset,get canUndo(){return undo.length>0},get canRedo(){return redo.length>0},get undoCount(){return undo.length},get redoCount(){return redo.length},get limit(){return limit}});
}
root.TouchlineHistory=Object.freeze({createHistory});
})(globalThis);

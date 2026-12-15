(function(root){"use strict";
function createHistory(options){
 const opts=options||{},limit=Math.max(1,Math.min(50,Number(opts.limit)||8));
 const maxBytes=Math.max(1,Math.min(128*1024*1024,Number(opts.maxBytes)||32*1024*1024));
 const undo=[],redo=[];let undoBytes=0,redoBytes=0;
 const sizeOf=s=>s.length*2;
 function reset(){undo.length=0;redo.length=0;undoBytes=0;redoBytes=0;}
 function trim(){while(undo.length+redo.length>limit||undoBytes+redoBytes>maxBytes){if(undo.length)undoBytes-=sizeOf(undo.shift());else if(redo.length)redoBytes-=sizeOf(redo.shift());else break;}}
 function commit(before,after){if(typeof before!=="string"||typeof after!=="string"||before===after)return false;redo.length=0;redoBytes=0;const bytes=sizeOf(before);if(bytes>maxBytes){reset();return false;}undo.push(before);undoBytes+=bytes;trim();return true;}
 function takeUndo(current){if(!undo.length)return null;const target=undo.pop();undoBytes-=sizeOf(target);const bytes=typeof current==="string"?sizeOf(current):maxBytes+1;if(bytes<=maxBytes){redo.push(current);redoBytes+=bytes;}else{redo.length=0;redoBytes=0;}trim();return target;}
 function takeRedo(current){if(!redo.length)return null;const target=redo.pop();redoBytes-=sizeOf(target);const bytes=typeof current==="string"?sizeOf(current):maxBytes+1;if(bytes<=maxBytes){undo.push(current);undoBytes+=bytes;}else{undo.length=0;undoBytes=0;}trim();return target;}
 return Object.freeze({commit,undo:takeUndo,redo:takeRedo,reset,get canUndo(){return undo.length>0;},get canRedo(){return redo.length>0;},get undoCount(){return undo.length;},get redoCount(){return redo.length;},get historyCount(){return undo.length+redo.length;},get limit(){return limit;},get memoryBytes(){return undoBytes+redoBytes;},get maxBytes(){return maxBytes;}});
}
root.TouchlineHistory=Object.freeze({createHistory});
})(globalThis);

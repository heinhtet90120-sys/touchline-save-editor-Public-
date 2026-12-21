(()=>{'use strict';
const MAP_URL='./player-photo-map.json?v=1';
let photoMap=null,loading=null;
function normalize(value){return String(value||'').normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\\s+/g,' ')}
async function load(){if(photoMap)return true;if(loading)return loading;loading=fetch(MAP_URL,{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('photo map unavailable');return r.json()}).then(data=>{photoMap=data&&data.players&&typeof data.players==='object'?data.players:{};return true}).catch(()=>{photoMap={};return false});return loading}
function url(name){if(!photoMap)return '';const id=photoMap[normalize(name)];return /^\\d+$/.test(String(id||''))?'https://images.fotmob.com/image_resources/playerimages/'+id+'.png':''}
window.TouchlinePlayerPhotos={load,url};
})();
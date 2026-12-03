
const map=L.map('map').setView([48,-116.5],8);
const topo=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}').addTo(map);
const sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}');
L.control.layers({Topo:topo,Satellite:sat}).addTo(map);
let clues=[],pins=[],layers=[];
fetch('data/clues.json').then(r=>r.json()).then(c=>{if(!load()) clues=c.map((t,i)=>({id:i+1,text:t,status:'Unresolved'}));render();});
map.on('mousemove',e=>coords.innerHTML=`Lat:${e.latlng.lat.toFixed(6)}<br>Lon:${e.latlng.lng.toFixed(6)}`);
map.on('moveend',()=>{let c=map.getCenter();center.innerHTML=`${c.lat.toFixed(5)},${c.lng.toFixed(5)}`});
map.fire('moveend');
map.on('click',e=>{let n=prompt('Hypothesis name'); if(!n) return; pins.push({name:n,lat:e.latlng.lat,lng:e.latlng.lng,clues:[1],type:'radius',radius:1,confidence:40,notes:''}); save(); render();});
function save(){localStorage.setItem('thgis51',JSON.stringify({clues,pins}))}
function load(){let s=localStorage.getItem('thgis51'); if(!s) return false; let o=JSON.parse(s); clues=o.clues||[]; pins=o.pins||[]; return true;}
function render(){renderClues();renderPins();draw();save();}
function renderClues(){cluesDiv=cluesEl=document.getElementById('clues');cluesEl.innerHTML=''; clues.forEach(c=>{let d=document.createElement('div'); d.className='card collapsed'; d.innerHTML=`<div class=head>${c.id}. ${c.text}</div><div class=body><select><option>Unresolved</option><option>Working</option><option>Resolved</option></select></div>`; d.querySelector('.head').onclick=()=>d.classList.toggle('collapsed'); let s=d.querySelector('select'); s.value=c.status; s.onchange=e=>{c.status=e.target.value;save();}; cluesEl.appendChild(d);});}
function renderPins(){let p=document.getElementById('pins'); p.innerHTML='<h3>Pins</h3>'; pins.forEach((x,i)=>{let d=document.createElement('div'); d.className='card collapsed'; d.innerHTML=`<div class=head>${x.name}</div><div class=body>${x.lat.toFixed(5)}, ${x.lng.toFixed(5)}<br><input value='${x.clues.join(',')}'><select><option value='radius'>Radius</option><option value='north'>North</option><option value='south'>South</option><option value='east'>East</option><option value='west'>West</option></select><input value='${x.radius}' type='number'><input type='range' min='20' max='100' value='${x.confidence}'><textarea>${x.notes}</textarea><button class=z>Zoom</button><button class=u>Update</button><button class=del>Delete</button></div>`; d.querySelector('.head').onclick=()=>d.classList.toggle('collapsed'); let f=d.querySelectorAll('input,select,textarea'); f[1].value=x.type; d.querySelector('.z').onclick=()=>map.setView([x.lat,x.lng],13); d.querySelector('.u').onclick=()=>{x.clues=f[0].value.split(',').map(v=>parseInt(v)).filter(Boolean);x.type=f[1].value;x.radius=parseFloat(f[2].value)||1;x.confidence=parseInt(f[3].value)||40;x.notes=f[4].value;render();}; d.querySelector('.del').onclick=()=>{pins.splice(i,1);render();}; p.appendChild(d);});}
function draw(){layers.forEach(l=>map.removeLayer(l)); layers=[]; pins.forEach(p=>{if(p.type==='radius'){layers.push(L.circle([p.lat,p.lng],{radius:p.radius*1609,color:'blue'}).addTo(map));}})}
function exportProject(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({clues,pins},null,2)],{type:'application/json'}));a.download='treasurehunt-v51.json';a.click();}
imp.onchange=e=>{let f=e.target.files[0]; if(!f)return; let r=new FileReader(); r.onload=()=>{let o=JSON.parse(r.result); clues=o.clues||clues; pins=o.pins||[]; render();}; r.readAsText(f);}
function clearProject(){localStorage.removeItem('thgis51'); location.reload();}
function expandAll(){document.querySelectorAll('.card').forEach(c=>c.classList.remove('collapsed'))}
function collapseAll(){document.querySelectorAll('.card').forEach(c=>c.classList.add('collapsed'))}

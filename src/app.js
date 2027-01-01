const {places:P,solid,gap,credit}=DATA;
const map=L.map('map',{zoomSnap:.25});
map.attributionControl.setPrefix('<a href="#" id="credit">Photos</a>');
const esri=n=>`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/${n}/MapServer/tile/{z}/{y}/{x}`;
L.tileLayer(esri('World_Light_Gray_Base'),{maxNativeZoom:16,maxZoom:18,attribution:'© Esri · © OpenStreetMap'}).addTo(map);
L.tileLayer(esri('World_Light_Gray_Reference'),{maxNativeZoom:16,maxZoom:18}).addTo(map);
solid.forEach(l=>L.polyline(l,{color:'#1f3a34',weight:3,opacity:.7,interactive:false}).addTo(map));
gap.forEach(l=>L.polyline(l,{color:'#d98a00',weight:3.5,dashArray:'6 7',interactive:false}).addTo(map));
const layer=L.layerGroup().addTo(map);

function popup(i,at){
 const p=P[i];
 L.popup({offset:[0,-8],autoPanPaddingTopLeft:[10,70],autoPanPaddingBottomRight:[10,30],maxWidth:240,minWidth:236}).setLatLng(at).setContent(
  `<img src="photos/${p.img}.jpg" alt=""><div class="pop"><h3>${i+1}. ${p.name}</h3>
  <div class="when">${p.day} · ${p.time?(p.label||'arrive')+' '+p.time:'time not set'}</div>
  <div class="mute">${p.note}</div>${p.how?`<div class="mute">Travel: ${p.how}</div>`:''}
  ${p.missing.length?`<div class="gapline">Not planned: ${p.missing.join(', ')}</div>`:''}
  ${p.warn?`<div class="warn">⚠ ${p.warn}</div>`:''}
  <a target="_blank" rel="noopener" href="${p.link||`https://www.google.com/maps/search/?api=1&query=${p.ll[0]},${p.ll[1]}`}">Google Maps ↗</a></div>`).openOn(map);
}

// Push pins apart until every number can be read; a thin line points back to the real spot.
function spread(anchors){
 const pos=anchors.map((a,i)=>L.point(a.x+Math.cos(i*2.4)*.5,a.y+Math.sin(i*2.4)*.5));
 for(let n=0;n<300;n++){
  for(let i=0;i<pos.length;i++)for(let j=i+1;j<pos.length;j++){
   let v=pos[j].subtract(pos[i]),d=Math.hypot(v.x,v.y)||.01;
   if(d<27){const m=v.multiplyBy((27-d)/d/2);pos[i]=pos[i].subtract(m);pos[j]=pos[j].add(m)}
  }
  if(n<240)pos.forEach((p,i)=>pos[i]=p.add(anchors[i].subtract(p).multiplyBy(.03)));
 }
 return pos;
}
const hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];

function draw(){
 layer.clearLayers();
 const anchors=P.map(p=>map.latLngToLayerPoint(p.ll)),pos=spread(anchors),ll=q=>map.layerPointToLatLng(q);
 pos.forEach((q,i)=>{
  if(q.distanceTo(anchors[i])>7){
   L.polyline([P[i].ll,ll(q)],{color:'#1f3a34',weight:1,opacity:.55,interactive:false}).addTo(layer);
   L.circleMarker(P[i].ll,{radius:2.5,color:'#1f3a34',fillOpacity:1,weight:1,interactive:false}).addTo(layer);
  }
  L.marker(ll(q),{title:`${i+1}. ${P[i].name}`,zIndexOffset:500,icon:L.divIcon({className:'mk',iconSize:[24,24],html:`<div class="pin${P[i].missing.length?' gap':''}">${i+1}</div>`})})
   .on('click',()=>popup(i,ll(q))).addTo(layer);
 });
 // zoomed in: add a photo label wherever it fits without covering another
 if(map.getZoom()<11.5)return;
 const size=map.getSize(),screen=pos.map(q=>map.layerPointToContainerPoint(q));
 const taken=screen.map(s=>[s.x-13,s.y-13,s.x+13,s.y+13]);
 taken.push([0,0,230,72],[size.x-110,size.y-80,size.x,size.y]);
 screen.forEach((s,i)=>{
  if(s.x<0||s.y<0||s.x>size.x||s.y>size.y)return;
  const spot=[[16,-26],[-184,-26],[-84,16],[-84,-68]].find(([dx,dy])=>{const r=[s.x+dx,s.y+dy,s.x+dx+168,s.y+dy+52];
   return r[0]>=2&&r[2]<=size.x-2&&r[1]>=2&&r[3]<=size.y-2&&!taken.some(t=>hit(r,t))});
  if(!spot)return;
  const [dx,dy]=spot;taken.push([s.x+dx,s.y+dy,s.x+dx+168,s.y+dy+52]);
  const p=P[i];
  L.marker(ll(pos[i]),{icon:L.divIcon({className:'mk',iconSize:[168,52],iconAnchor:[-dx,-dy],html:`<div class="card"><img src="photos/${p.img}.jpg" alt=""><div>${p.short||p.name}<small>${p.time||'time not set'}</small></div></div>`})})
   .on('click',()=>popup(i,ll(pos[i]))).addTo(layer);
 });
}
const seeAll=animate=>{map.closePopup();map.fitBounds(P.map(p=>p.ll),{paddingTopLeft:[28,82],paddingBottomRight:[28,56],animate})};
document.getElementById('all').onclick=()=>seeAll(true);
document.querySelector('#credits ul').innerHTML=credit.map(c=>`<li><a target="_blank" rel="noopener" href="${c.page}">${c.what}</a> · ${c.lic}</li>`).join('');
document.addEventListener('click',e=>{if(e.target.id==='credit'){e.preventDefault();document.getElementById('credits').showModal()}});
seeAll(false);draw();
map.on('moveend',draw);
window.__app={map,popup,P};

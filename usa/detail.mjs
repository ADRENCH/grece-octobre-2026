// Routes, plans d'eau et noms de villes autour des étapes (US Census TIGERweb, domaine public) -> data/detail.json
// Usage : node usa/detail.mjs [étape...]   (sans argument : toutes)
import fs from 'node:fs';
const here=p=>new URL(p,import.meta.url), B='https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/';
const {STAGES,ACTS}=new Function(fs.readFileSync(here('./voyage.js'),'utf8')+';return {STAGES,ACTS}')();
const file=here('./data/detail.json'), only=process.argv.slice(2), out=only.length&&fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{};
const km=(a,b)=>{const r=Math.PI/180;return Math.hypot((b[1]-a[1])*r*Math.cos(a[0]*r),(b[0]-a[0])*r)*6371};
const enc=pts=>{let s='',p=[0,0];const c=v=>{v=v<0?~(v<<1):v<<1;while(v>=32){s+=String.fromCharCode((32|v&31)+63);v>>=5}s+=String.fromCharCode(v+63)};for(const [x,y] of pts)[y,x].forEach((q,k)=>{const v=Math.round(q*1e4);c(v-p[k]);p[k]=v});return s};
const q=async(layer,box,o={})=>{const u=B+layer+'/query?'+new URLSearchParams({where:'1=1',geometry:box.map(x=>x.toFixed(4)).join(),geometryType:'esriGeometryEnvelope',inSR:4326,outSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'',returnGeometry:true,geometryPrecision:4,f:'geojson',...o});
 for(let t=0;t<3;t++)try{const j=await(await fetch(u,{signal:AbortSignal.timeout(25000)})).json();if(j.error)throw Error(j.error.message);return j.features}catch(e){if(t===2){console.log('ECHEC',layer,e.message);return []}}};
const lines=(fs,box)=>fs.flatMap(f=>f.geometry?.type==='LineString'?[f.geometry.coordinates]:f.geometry?.coordinates||[]).filter(l=>l.length>1);
const area=r=>Math.abs(r.reduce((s,p,i)=>{const n=r[(i+1)%r.length];return s+p[0]*n[1]-n[0]*p[1]},0)/2);
// découpe un anneau au cadre (Sutherland-Hodgman)
const clip=(r,[x0,y0,x1,y1])=>{for(const [k,v,s] of [[0,x0,1],[0,x1,-1],[1,y0,1],[1,y1,-1]]){const o=[];for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],A=(a[k]-v)*s>=0,C=(b[k]-v)*s>=0;if(A)o.push(a);if(A!==C){const t=(v-a[k])/(b[k]-a[k]);o.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}}r=o;if(!r.length)break}return r};
const one=async s=>{const p=[s.ll,...ACTS.filter(a=>a.s===s.id&&km(a.ll,s.ll)<65).map(a=>a.ll)],la=p.map(x=>x[0]),lo=p.map(x=>x[1]);
 let box=[Math.min(...lo)-.2,Math.min(...la)-.16,Math.max(...lo)+.2,Math.max(...la)+.16];
 const core=[s.ll[1]-.09,s.ll[0]-.07,s.ll[1]+.09,s.ll[0]+.07], span=Math.max(box[2]-box[0],box[3]-box[1]), off=+(span/2200).toFixed(5);
 const [g1,g2,p1,w,n1,n2]=await Promise.all([q('Transportation/MapServer/2',box,{maxAllowableOffset:off}),q('Transportation/MapServer/6',box,{maxAllowableOffset:off}),q('Transportation/MapServer/8',core,{maxAllowableOffset:.0001}),
  q('Hydro/MapServer/1',box,{maxAllowableOffset:off,where:'AREAWATER>250000'}),q('Places_CouSub_ConCity_SubMCD/MapServer/4',box,{outFields:'BASENAME,CENTLAT,CENTLON,AREALAND',returnGeometry:false}),q('Places_CouSub_ConCity_SubMCD/MapServer/5',box,{outFields:'BASENAME,CENTLAT,CENTLON,AREALAND',returnGeometry:false})]);
 const min=(span/160)**2*.15;
 const water=w.flatMap(f=>f.geometry?(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates):[]).map(poly=>poly.map(r=>clip(r.slice(0,-1),box)).filter((r,i)=>r.length>2&&area(r)>min*(i?.4:1))).filter(p=>p.length&&p[0].length>2);
 // rues locales : seulement les plus longues, pour rester léger
 const len=l=>l.slice(1).reduce((s,q,i)=>s+km([l[i][1],l[i][0]],[q[1],q[0]]),0), local=lines(p1).map(l=>[len(l),l]).sort((a,b)=>b[0]-a[0]).slice(0,260).map(x=>x[1]);
 const names=[...n1,...n2].map(f=>f.properties).sort((a,b)=>b.AREALAND-a.AREALAND).map((o,i)=>[o.BASENAME,+(+o.CENTLAT).toFixed(3),+(+o.CENTLON).toFixed(3),i<6?0:1]).slice(0,40);
 out[s.id]={g:lines(g1).concat(lines(g2)).map(enc),p:local.map(enc),w:water.map(p=>p.map(enc)),n:names};
 console.log(s.id.padEnd(11),g1.length+g2.length,'routes',p1.length,'rues',water.length+'/'+w.length,'eaux',names.length,'noms',Math.round(JSON.stringify(out[s.id]).length/1024)+'Ko')};
const todo=STAGES.filter(s=>!only.length||only.includes(s.id));
await Promise.all([0,1,2].map(async()=>{while(todo.length)await one(todo.shift())}));
fs.writeFileSync(file,JSON.stringify(out));console.log('total',Math.round(fs.statSync(file).size/1024)+'Ko');

// Calcule les tracés routiers (OSRM / OpenStreetMap) -> data/routes.json. Usage : node usa/routes.mjs
import fs from 'node:fs';
const legs = {
  keys:      [[-80.1340,25.7850],[-80.4430,25.0900],[-81.2790,24.6580],[-81.8000,24.5560]],
  naples:    [[-81.8000,24.5560],[-81.0340,25.8575],[-81.7950,26.1420]],
  stpete:    [[-81.7950,26.1420],[-82.6350,27.7720]],
  crystal:   [[-82.6350,27.7720],[-82.8276,27.9780],[-82.7560,28.1560],[-82.5740,28.5180],[-82.5930,28.9020]],
  destin:    [[-82.5930,28.9020],[-84.3060,30.2340],[-86.4950,30.3920]],
  nola:      [[-86.4950,30.3920],[-87.1420,30.3330],[-88.0150,30.6830],[-90.0650,29.9580]],
  bayou:     [[-90.0650,29.9580],[-90.6510,30.0390],[-91.8990,30.2730]],
  houston:   [[-91.8990,30.2730],[-91.7560,30.3140],[-95.3690,29.7600]],
  sanantonio:[[-95.3690,29.7600],[-95.0980,29.5520],[-98.4890,29.4240]],
  austin:    [[-98.4890,29.4240],[-98.1040,29.7390],[-97.7430,30.2670]],
  dallas:    [[-97.7430,30.2670],[-97.1290,31.5520],[-96.8000,32.7800]],
  fortworth: [[-96.8000,32.7800],[-97.3470,32.7890]],
};
const out = {};
for (const [k, pts] of Object.entries(legs)) {
  const u = `https://router.project-osrm.org/route/v1/driving/${pts.map(p => p.join(',')).join(';')}?overview=full&geometries=geojson`;
  const r = (await (await fetch(u)).json()).routes[0];
  // simplification Douglas-Peucker (~40 m)
  const dp = (a, e) => { if (a.length < 3) return a; const [x1,y1]=a[0],[x2,y2]=a.at(-1); let m=0,i=0;
    for (let j=1;j<a.length-1;j++){const [x,y]=a[j],dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-x1-t*dx,y-y1-t*dy);if(d>m){m=d;i=j}}
    return m>e?[...dp(a.slice(0,i+1),e).slice(0,-1),...dp(a.slice(i),e)]:[a[0],a.at(-1)] };
  out[k] = { km: Math.round(r.distance/1000), h: +(r.duration/3600).toFixed(2), line: dp(r.geometry.coordinates,.0004).map(([x,y])=>[+y.toFixed(4),+x.toFixed(4)]) };
  console.log(k, out[k].km+' km', out[k].h+' h', r.legs.map(l=>Math.round(l.distance/1000)+'km/'+(l.duration/3600).toFixed(1)+'h').join(' + '), out[k].line.length+' pts');
  await new Promise(r=>setTimeout(r,1100));
}
fs.writeFileSync(new URL('./data/routes.json', import.meta.url), JSON.stringify(out));
console.log('total', Object.values(out).reduce((s,x)=>s+x.km,0), 'km');

// Shared 72-pixel sprites for the DOM characters and the canvas runner.
// Keep the original attachment, lip-sync and eye coordinates at double resolution.
import { RIG } from './rig.js';
import { Pix, lighten, darken, toSVG } from './gba.js';
const ink='#362035', cocoa='#7d3830';
const colors=Object.fromEntries([...('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz')].map((ch,i)=>[ch,RIG.colors[i]]));
const cache=new Map();
export function bodyArt(id) {
  if(cache.has(id))return cache.get(id);
  const p=new Pix(72,72);
  const rows=RIG.body[id];
  // Continuous contour even at the shoulders where the old sprite met a wing.
  rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
    if(ch!=='.') p.rect(x*2-1,y*2-1,4,4,ink);
  }));
  rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
    if(ch==='.')return;
    const u=2*x,v=2*y, base=colors[ch];
    const lit=rows[y-1]?.[x]!==ch || row[x-1]!==ch;
    const rim=rows[y+1]?.[x]!==ch || row[x+1]!==ch;
    if(ch==='Y'||ch==='Z'){
      const dist=Math.hypot((u-31)*.91,v-33);
      const col=dist>24?'#ce632c':dist>20?'#ee8629':dist>16?'#ffac2b':dist>11?'#ffca3e':'#ffdc5f';
      p.rect(u,v,2,2,ch==='Z'?'#fff59f':col);
      if(lit&&x<19)p.rect(u,v,2,1,'#fff295');
      if(rim&&x>19)p.rect(u+1,v,1,2,'#cb6028');
    } else if(ch==='H'){
      p.rect(u,v,2,2,y>29?ink:y>25?cocoa:'#532737');
      if(lit)p.rect(u,v,2,1,'#965134');
    } else if(ch==='E') p.rect(u,v,2,2,ink);
    else {
      p.rect(u,v,2,2,base);
      if(lit)p.rect(u,v,2,1,lighten(base));
      if(rim)p.rect(u,v+1,2,1,darken(base));
    }
  }));
  for(const x of [22,49]){
    p.rect(x-2,42,5,3,'#fa8056').rect(x-1,41,3,1,'#ffb969').rect(x-1,42,1,2,'#ffdac0');
  }
  // Small embroidered band, clasp and a highlight on the boots.
  const stripe=rows.findIndex((r,y)=>y>22&&r[17]==='H')*2;
  if(stripe>0){
    p.rect(24,stripe,24,1,'#ab5732').rect(32,stripe-1,8,6,ink);
    p.rect(33,stripe,6,4,'#fbad29').rect(34,stripe,4,1,'#fff6b3').rect(35,stripe+1,2,2,cocoa);
  }
  cache.set(id,p);
  return p;
}
export function wingArt() {
  const p=new Pix(72,72);
  const edge='#384664';
  for(let i=0;i<2;i++){
    const x=i?13:10, y=i?44:33, w=i?8:10,h=i?6:10;
    for(let j=-h;j<=h;j++){
      const a=Math.round(w*Math.sqrt(1-j*j/(h*h)));
      const start=x-a+Math.floor(j*.35);
      p.rect(start,y+j,a*2+1,1,edge);
      if(Math.abs(j)<h-1){
        p.rect(start+2,y+j,2*a-3,1,j>3?'#65acc7':j>0?'#a4dfea':'#e1faff');
        if(j<1)p.rect(start+3,y+j,2,1,'#fffdf1');
      }
    }
    for(let k=0;k<10;k++)p.rect(8+k,y-3+k,2,1,'#8ac8e0');
  }
  return p;
}
export function faceArt(m) {
  const p=new Pix(72,72);
  RIG.eyes[m].forEach((r,y)=>[...r].forEach((k,x)=>{
    if(k!=='.')p.rect(x*2,y*2,2,2,k==='E'?ink:colors[k]);
  }));
  if(m==='happy'||m==='wink'){
    for(const x of [26,40]){
      if(!p.get(x+2,34)||!p.get(x+2,38))continue;
      p.rect(x,32,6,8,ink).rect(x+1,39,4,2,'#723838');
      p.rect(x+1,33,3,3,'#ffffff').rect(x+4,37,1,2,'#ffcf83');
    }
  }
  return p;
}
export function layer(p) {
  const svg=toSVG(p.cells,72);
  return '<g transform="scale(.5)">'+svg.slice(svg.indexOf('>')+1,-6)+'</g>';
}

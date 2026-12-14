// Game objects are built from pixel layers, so e.g. the needle can move independently of its dial.
import { Pix, RAMPS as R, toSVG } from './gba.js';
import { px as original } from './pixel.js';
import { HD_DATA } from './hd-data.js';

const ink='#382339', white='#fff9e2', brass=['#fff9ad','#ffd244','#f58722','#ae4921'];
const steel=['#f5ffff','#ace6ec','#6593b2','#45547b'];
const coral=['#ffc2ad','#ff6551','#d93449','#932445'];
const mint=['#caffaa','#51df92','#189578','#11605b'];
const plum=['#f4cbff','#ba83f8','#8044bd','#49276a'];
const cache=new Map();
const parts=p=>{ const svg=toSVG(p.cells); return svg.slice(svg.indexOf('>')+1,-6); };
const group=(p,cls)=>'<g class="'+cls+'">'+parts(p)+'</g>';

function object(name,size,cls) {
  const p=new Pix(32,32), moving=new Pix(32,32);
  const box=(x,y,w,h,c)=>p.rect(x,y,w,h,c);
  function panel(x,y,w,h,r) {
    box(x+2,y,w-4,h,ink);box(x,y+2,w,h-4,ink);
    box(x+1,y+1,w-2,h-2,ink);box(x+2,y+2,w-4,h-4,r[2]);
    box(x+2,y+2,w-5,h-6,r[1]);box(x+3,y+2,w-6,1,r[0]);box(x+2,y+3,1,h-7,r[0]);
    box(x+4,y+h-3,w-8,1,r[3]);
  }
  function gem(x,y,r,c) {p.ball(x,y,r,c,ink);box(x-1,y-1,2,1,white);}
  function glint(x,y) {
    moving.rect(x-2,y,5,1,white).rect(x,y-2,1,5,white).set(x,y,'#ffeb8a');
  }
  let action='gleam';
  switch(name) {
    case 'honey': case 'pot':
      panel(4,9,24,21,brass);panel(6,4,20,8,coral);
      for(let x=9;x<25;x+=4) box(x,6,1,3,'#982341');
      box(7,12,17,2,'#ffe985');box(7,15,2,7,white);
      box(11,15,11,9,'#a1401d');box(10,16,13,7,'#a1401d');
      box(11,16,11,7,white);box(12,15,9,9,white);
      box(13,18,7,3,ink);box(14,17,5,5,ink);box(15,17,2,5,'#ffb222');
      box(11,15,3,3,'#78d5dd');box(18,15,3,3,'#78d5dd');
      moving.rect(21,11,3,6,'#c15a19').rect(21,11,2,5,'#ffeb69');
      action='drip';break;
    case 'lock':
      panel(7,2,18,21,steel);box(12,7,8,11,ink);box(13,8,6,10,null);
      panel(3,12,26,18,brass);
      box(6,16,20,1,'#f48123');box(7,20,2,2,'#ad511b');box(23,20,2,2,'#ad511b');
      p.ball(16,19,3,[ink,ink,ink,ink]);box(15,20,3,5,ink);box(14,24,5,1,ink);
      glint(10,6);break;
    case 'home': case 'house':
      panel(5,13,22,17,R.wood);panel(20,4,6,10,coral);
      for(let i=0;i<13;i++) {
        box(14-i,2+i,4+2*i,4,ink);box(15-i,3+i,2+i*2,2,i%4===3?'#b03135':'#f05a35');
        box(15-i,3+i,i+1,1,'#ff9c40');
      }
      panel(11,17,10,13,mint);box(17,23,1,2,white);
      for(const x of [7,21]) {box(x,19,4,5,ink);box(x+1,20,2,3,'#ffdf52');}
      gem(16,11,3,brass);glint(15,10);break;
    case 'crown':
      for(let i=0;i<14;i++) {
        const a=2+Math.floor(i/5);
        box(a,10+i,32-2*a,1,ink);box(a+2,10+i,28-2*a,1,brass[i<8?1:2]);
      }
      for(let i=0;i<11;i++) {
        box(15-i,4+i,2+i*2,2,ink);box(16-i,6+i,i*2,2,brass[1]);
      }
      for(const x of [4,16,27]) gem(x,x===16?5:10,3,brass);
      panel(4,21,24,8,brass);gem(16,17,5,coral);
      for(const x of [9,22]) box(x,23,2,3,'#fff69b');
      glint(14,15);break;
    case 'brain':
      for(const [x,y] of [[12,22],[20,22],[7,17],[25,17],[9,11],[23,11],[12,8],[20,8]])
        p.ball(x,y,6,['#ffd6d7','#ff92ad','#df5078','#af365c'],ink);
      box(8,11,16,11,'#ff92ad');box(15,6,2,20,'#8e365b');
      for(const x of [7,19]) {
        box(x,14,6,2,'#ae3d66');box(x+3,10,2,5,'#ae3d66');box(x+1,19,4,2,'#bc4267');
        box(x+1,20,2,4,'#bc4267');box(x+1,11,2,2,white);
      }
      glint(19,8);glint(9,19);break;
    case 'gear':
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        panel(Math.round(12+11*Math.cos(a)),Math.round(12+11*Math.sin(a)),8,8,steel);
      }
      p.ball(16,16,12,steel,ink);p.ball(16,16,8,brass,ink);p.ball(16,16,5,R.plum,ink);
      box(14,14,4,4,'#493452');glint(9,9);break;
    case 'cards':
      panel(2,2,20,24,plum);panel(6,5,20,24,mint);panel(10,8,20,23,R.sand);
      box(14,24,12,1,'#b77147');box(14,26,9,1,'#b77147');
      gem(20,17,5,brass);glint(18,16);break;
    case 'chat':
      panel(2,3,28,22,steel);
      for(let i=0;i<6;i++){box(6,24+i,8-i,1,ink);box(8,22+i,6-i,1,steel[1]);}
      for(const x of [8,15,22]) moving.rect(x-1,12,4,4,ink);
      action='speak';break;
    case 'mic':
      panel(12,19,8,10,steel);panel(7,25,18,6,steel);
      box(5,12,22,10,ink);box(7,11,18,9,steel[2]);box(9,10,14,8,null);
      panel(9,1,14,18,plum);
      for(let y=5;y<14;y+=3) box(11,y,5,1,ink);
      moving.rect(18,11,2,3,'#82ff96');action='pulse';break;
    case 'speaker':
      panel(2,10,11,12,steel);
      for(let i=0;i<11;i++){box(8+i,10-i,1,12+2*i,ink);if(i<9)box(8+i,12-i,1,8+2*i,brass[i<5?1:2]);}
      for(const x of [21,26])for(let i=-7;i<=7;i++)moving.rect(x+3-Math.floor(i*i/14),16+i,2,1,'#315f98');
      action='speak';break;
    case 'heart':
      for(let y=0;y<26;y++){
        const w=y<3?8+y*2:y<12?14:26-y;
        box(16-w,y+4,w*2,1,ink);
        if(y>1)box(18-w,y+4,Math.max(0,w*2-4),1,coral[y>20?3:y>15?2:1]);
        if(y<5){box(12+y,4+y,8-2*y,1,ink);if(y<3)box(13+y,4+y,6-y*2,1,null);}
      }
      box(6,10,2,5,coral[0]);box(8,8,4,2,white);glint(8,11);break;
    case 'shield':
      for(let y=0;y<28;y++){
        const w=y<4?4+y*3:y<16?13:29-y;
        box(16-w,2+y,w*2,1,ink);
        if(w>3&&y>1)box(18-w,2+y,w*2-4,1,brass[1]);
        if(w>5&&y>3){box(20-w,2+y,w-4,1,'#57cee4');box(16,2+y,w-4,1,'#356fad');}
      }
      gem(16,15,4,brass);glint(15,14);break;
    case 'compass':
      p.ball(16,16,15,brass,ink);p.ball(16,16,12,R.sand,ink);
      for(let i=0;i<8;i++){const a=i*Math.PI/4;box(Math.round(15+9*Math.cos(a)),Math.round(15+9*Math.sin(a)),2,2,ink);}
      for(let i=0;i<10;i++){
        const w=1+Math.floor(i/4);
        moving.rect(16-w,6+i,2*w,1,coral[2]).rect(16-w,25-i,2*w,1,'#29658a');
      }
      moving.ball(16,16,2,brass,ink);action='needle';break;
    case 'bulb':
      panel(10,19,12,12,steel);box(11,24,10,2,ink);box(12,28,8,1,ink);
      p.ball(16,12,11,brass,ink);
      box(13,14,2,8,'#985335');box(17,14,2,8,'#985335');box(12,13,8,2,'#985335');
      box(8,9,2,5,white);box(10,6,4,2,white);
      for(const [x,y] of [[1,11],[28,11],[3,2],[26,2]])moving.rect(x,y,3,3,'#ff9820');
      action='pulse';break;
    case 'thermo':
      panel(10,1,10,26,steel);p.ball(15,24,7,steel,ink);
      for(let y=4;y<20;y+=4)box(20,y,y%8?5:8,2,ink);
      moving.rect(14,5,3,18,coral[2]);p.ball(15,24,4,coral);action='rise';break;
    case 'beaker':
      panel(6,4,20,26,steel);box(8,6,16,20,'#e2fbff');box(8,15,16,12,'#39beda');box(8,24,16,3,'#3684c3');
      box(4,3,24,2,ink);box(8,2,16,1,steel[1]);box(9,6,2,17,'#ffffff');
      for(let y=9;y<26;y+=4)box(19,y,5,1,'#364563');
      moving.rect(13,21,2,2,white).rect(16,16,2,2,white).rect(12,12,2,2,white);
      action='bubble';break;
    case 'flower': case 'hatFlower':
      if(name==='flower'){
        box(15,14,3,17,'#28593e');box(16,17,1,13,'#75ba38');
        p.ball(11,24,4,mint,ink);p.ball(21,21,4,mint,ink);
      }
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        p.ball(16+Math.round(Math.sin(a)*6),(name==='flower'?12:16)+Math.round(Math.cos(a)*6),5,coral,ink);
      }
      gem(16,name==='flower'?12:16,5,brass);glint(15,name==='flower'?10:14);break;
    case 'coin':
      p.ball(16,16,14,brass,ink);p.ball(16,16,11,[brass[3],brass[2],brass[2],brass[1]]);
      p.ball(16,16,9,brass);
      box(14,10,4,13,brass[3]);box(12,12,3,2,brass[3]);box(12,21,8,2,brass[3]);
      glint(8,7);break;
    case 'star':
      for(let y=0;y<28;y++){
        const w=[1,2,2,3,3,4,4,5,5,10,15,15,14,13,12,11,10,9,9,9,10,10,10,11,11,11,11,10][y];
        const notch=Math.max(0,(y-21)*2-1);
        for(let x=-w;x<w;x++){
          if(Math.abs(x)<notch)continue;
          const border=Math.abs(x)>=w-2||y<2||y>=26||Math.abs(x)<notch+2&&y>20||((y===9||y===10)&&Math.abs(x)>4);
          p.set(16+x,2+y,border?ink:x>4||y>20?brass[2]:x<-3?brass[0]:brass[1]);
        }
      }
      box(12,10,8,5,brass[1]);box(11,16,2,4,ink);box(19,16,2,4,ink);box(14,20,4,1,ink);glint(13,9);break;
    case 'play': case 'pause': case 'back': case 'replay':
      p.ball(16,16,15,name==='back'?steel:mint,ink);
      if (name==='pause') {
        for(const x of [9,18]) { box(x,8,6,16,ink);box(x+1,9,4,13,white); }
      } else if(name==='replay'){
        p.ball(16,16,9,[ink,ink,ink,ink]);p.ball(16,16,5,mint);
        box(6,14,7,6,mint[1]);
        for(let i=0;i<6;i++)box(4+i,12+i,12-2*i,1,ink);
        box(16,8,4,1,white);
      } else {
        for(let i=0;i<13;i++) {
          const x=name==='back'?22-i:11+i, h=9-Math.floor(i*.65);
          box(x,16-h,1,2*h,ink);
          if(i>=2&&h>2)box(x,18-h,1,2*h-4,white);
        }
      }
      glint(8,7);break;
    case 'book':
      panel(2,4,28,24,coral);
      for(const x of [4,17]){
        box(x,6,11,17,'#c49056');box(x,5,11,16,white);box(x,20,11,1,'#f3dcb3');
        for(let i=0;i<4;i++) box(x+2,9+i*3,7-i%2*2,1,'#876555');
      }
      box(15,5,2,20,'#925337');
      moving.rect(21,4,4,10,'#c63642').rect(21,4,1,8,'#ff7b4a');action='speak';break;
    case 'bow':
      for(let i=0;i<13;i++){
        const h=10-Math.floor(i/2);
        for(const x of [2+i,29-i]){
          box(x,16-h,1,2*h,ink);
          if(i>1)box(x,18-h,1,2*h-4,coral[i%6===0?2:1]);
        }
      }
      panel(11,10,10,12,coral);glint(14,13);break;
    case 'shades':
      box(1,10,30,4,ink);
      for(const x of [2,17]){
        panel(x,10,13,13,R.night);
        for(let i=0;i<5;i++)box(x+3+i,17-i,2,1,'#77cee5');
      }
      glint(22,14);break;
    case 'hatWizard': case 'hatParty':
      for(let i=0;i<23;i++){
        const w=1+Math.floor(i/2),x=16+(i<8?8-i:0);
        box(x-w,2+i,w*2,1,ink);
        if(i>2)box(x-w+2,2+i,w*2-4,1,name==='hatParty'?coral[i%4===0?0:1]:plum[1]);
      }
      panel(1,22,30,8,name==='hatParty'?brass:plum);
      box(8,19,16,3,brass[1]);glint(17,12);glint(11,17);break;
    case 'cross': case 'check': {
      const ok=name==='check';
      p.ball(16,16,15,ok?mint:coral,ink);
      for(let i=0;i<14;i++) {
        const x=8+i,y=ok?i<5?15+i:25-i:8+i;
        box(x,y,4,5,ok?mint[3]:coral[3]);
        if(!ok)box(x,21-i,4,5,coral[3]);
      }
      for(let i=0;i<14;i++){
        box(8+i,ok?i<5?15+i:25-i:8+i,4,3,white);
        if(!ok)box(8+i,21-i,4,3,white);
      }
      glint(8,7);break;
    }
    case 'spoon': case 'pin':
      for(let i=0;i<22;i++)box(3+i,26-i,4,4,ink);
      for(let i=0;i<22;i++)box(4+i,27-i,2,2,steel[1]);
      gem(23,8,name==='pin'?5:7,steel);
      if(name==='spoon')p.ball(23,8,4,[steel[3],steel[2],steel[1],white]);
      glint(25,5);break;
    case 'balance':
      panel(12,5,8,24,R.wood);panel(6,24,20,6,brass);
      box(4,5,24,3,ink);box(4,6,24,1,brass[1]);gem(16,6,4,brass);
      for(const x of [6,26]){
        for(let i=0;i<10;i++) {
          const d=Math.floor(i/2);
          box(x-d,7+i,1,1,ink);box(x+d,7+i,1,1,ink);
        }
        for(let i=0;i<4;i++){
          box(x-6+i,16+i,12-2*i,1,ink);
          if(i===1||i===2)box(x-5+i,16+i,10-2*i,1,brass[i]);
        }
      }
      glint(15,5);break;
    case 'panel': case 'foil':
      if(name==='panel'){panel(12,15,8,14,steel);panel(6,25,20,6,steel);}
      panel(1,5,30,18,steel);
      if(name==='panel'){
        for(let x=4;x<29;x+=5)for(let y=8;y<20;y+=4)box(x,y,4,3,y===8?'#486cbb':'#374777');
      } else {
        for(let i=0;i<22;i++)box(4+(i*9)%22,8+(i*7)%12,3,2,steel[i%3]);
      }
      glint(9,10);glint(23,16);break;
    case 'sponge':
      panel(2,7,28,19,brass);box(4,21,24,3,mint[3]);box(4,21,24,1,mint[1]);
      for(let i=0;i<12;i++)box(5+i*7%20,10+i*3%10,2,2,brass[2]);
      moving.ball(22,7,3,steel,ink).ball(27,5,2,steel,ink);action='bubble';break;
    case 'funnel':
      box(13,14,6,16,ink);box(15,16,2,13,steel[1]);
      for(let i=0;i<13;i++){
        box(2+i,6+i,28-i*2,1,ink);
        box(4+i,6+i,24-i*2,1,i<6?steel[1]:steel[2]);
      }
      panel(1,3,30,6,steel);glint(8,7);break;
    case 'salt':
      panel(6,8,20,22,steel);panel(8,2,16,9,steel);
      for(const x of [11,15,19])box(x,5,2,2,ink);
      box(9,13,14,13,white);box(9,16,14,7,'#627ab1');
      box(14,17,5,1,white);box(14,18,1,2,white);box(14,19,5,1,white);
      box(18,20,1,2,white);box(14,21,5,1,white);glint(10,12);break;
    case 'curd':
      for(const x of [8,16,24])p.ball(x,x===16?11:14,6,[white,white,steel[0],steel[1]],ink);
      for(let i=0;i<13;i++){
        const d=Math.floor(i*i/20);
        box(1+d,15+i,30-2*d,1,ink);
        if(i>0&&i<11)box(3+d,15+i,26-2*d,1,i===3?brass[1]:coral[i<6?1:2]);
      }
      glint(12,11);break;
    case 'fan': case 'windmill': {
      const wind=name==='windmill';
      panel(wind?10:13,11,wind?12:6,20,wind?R.wood:steel);
      if(wind)box(14,24,4,6,ink);else panel(6,25,20,6,steel);
      for(let i=0;i<4;i++)for(let j=11;j>=2;j--){
        const w=wind?3:j>9?2:3;
        const x=[16+j,16,16-j,16][i],y=[13,13+j,13,13-j][i];
        moving.rect(x-w,y-w,w*2,w*2,ink).rect(x-w+1,y-w+1,w*2-2,w*2-2,wind?brass[1]:steel[1]);
      }
      moving.ball(16,13,4,coral,ink);action='blades';break;
    }
    case 'kite':
      for(let i=0;i<10;i++)box(15+Math.round(Math.sin(i*.6)*2),21+i,2,1,ink);
      for(let y=0;y<22;y++){
        const w=Math.min(y+1,22-y);
        box(16-w,y+1,w*2,1,ink);
        if(w>2){box(18-w,y+1,w-2,1,y<11?coral[1]:brass[1]);box(16,y+1,w-2,1,y<11?mint[1]:plum[1]);}
      }
      box(15,2,2,20,ink);box(6,11,20,1,ink);glint(12,8);break;
    case 'comet':
      for(let i=0;i<20;i++){
        box(8+i,20-i,4,8,brass[2]);box(8+i,23-i,3,4,brass[0]);
      }
      gem(10,21,9,steel);glint(24,6);glint(18,8);break;
    case 'dot': case 'oil':
      p.ball(16,19,11,name==='dot'?coral:brass,ink);
      if(name==='oil')for(let i=0;i<13;i++){
        const w=1+Math.floor(i*.65);
        box(16-w,i+1,2*w,1,ink);if(w>2)box(18-w,i+1,2*w-4,1,brass[1]);
      } else p.ball(16,19,6,R.sand,ink);
      glint(11,14);break;
    case 'snow':
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        for(let j=0;j<14;j++){
          const x=Math.round(15+j*Math.cos(a)),y=Math.round(15+j*Math.sin(a));
          box(x,y,3,3,steel[2]);box(x,y,2,2,steel[0]);
          if(j===9)for(const d of [-1,1])for(let k=1;k<=4;k++)box(Math.round(x+Math.cos(a+d)*k),Math.round(y+Math.sin(a+d)*k),2,2,steel[1]);
        }
      }
      gem(16,16,4,steel);glint(15,15);break;
    case 'scarf':
      panel(17,10,10,18,R.sky2);panel(1,7,30,11,R.sky2);
      for(let i=5;i<28;i+=6)box(i,9,2,6,steel[1]);
      for(let i=18;i<28;i+=3)box(i,26,1,4,ink);
      box(19,22,6,2,white);glint(7,9);break;
    case 'cape':
      for(let i=0;i<29;i++){
        const w=10+Math.floor(i/6);
        box(16-w,1+i,2*w,1,ink);if(i>1&&i<27)box(18-w,1+i,2*w-4,1,coral[2]);
        for(const x of [-1,1])box(15+x*(4+Math.floor(i/6)),i+2,2,1,coral[3]);
      }
      box(5,27,22,1,brass[1]);gem(16,5,4,brass);glint(15,4);break;
    case 'boy': case 'girl':
      p.ball(16,15,13,R.wood,ink);panel(5,9,22,20,['#ffe9ab','#f6b685','#c17554','#a44d42']);
      box(7,8,16,5,ink);box(7,11,4,4,ink);
      for(const x of [10,19])box(x,16,3,4,ink);
      box(14,22,5,2,coral[3]);
      if(name==='girl')gem(24,9,5,coral);glint(12,16);break;
    case 'dolphin':
      for(let i=0;i<24;i++){
        const y=10+Math.floor((i-11)**2/24);
        const h=Math.max(2,12-Math.floor(i/2));
        box(4+i,y,1,h,ink);if(i>0&&h>3)box(4+i,y+1,1,h-2,steel[2]);
        if(i>1&&h>5)box(4+i,y+h-3,1,2,steel[0]);
      }
      for(let i=0;i<6;i++){box(11+i,10-i,7-i,1,ink);box(26-i,17+i,2*i+1,1,steel[3]);box(26-i,18+i,Math.max(1,i-1),1,steel[2]);}
      box(4,19,6,3,steel[2]);box(1,21,7,3,ink);box(2,21,5,1,steel[1]);box(7,16,2,2,ink);glint(15,12);break;
    case 'horse':
      for(const x of [9,13,21,25]){box(x,17,3,12,ink);box(x,20,2,6,R.wood[2]);}
      panel(7,12,22,11,R.wood);panel(5,5,10,14,R.wood);
      box(5,2,3,6,ink);box(11,2,3,5,ink);box(13,6,3,9,ink);
      panel(1,9,10,7,R.wood);box(7,7,2,2,ink);box(27,13,4,9,ink);glint(17,15);break;
    default:return null;
  }
  return toSVG(p.cells,size,'relic '+cls).replace('</svg>',group(moving,action)+'</svg>');
}

function frame(n,size,cls) {
  const data=HD_DATA[n], f=data.f[0];
  const p=new Pix(32,32);
  for(let i=0;i<f.length;i++) if(f[i]!=='.')p.set(i%32,i>>5,data.p[parseInt(f[i],16)]);
  return toSVG(p.cells,size,'study-object '+cls);
}

export function px(n,size=48,cls='',opts={}) {
  const key=[n,size,cls,!!opts.flat].join('|');
  if(!cache.has(key)){
    const art=object(n,size,cls) || (HD_DATA[n] ? frame(n,size,cls) : original(n,size,cls,opts));
    cache.set(key,art);
  }
  return cache.get(key);
}

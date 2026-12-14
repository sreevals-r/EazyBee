// The grove is painted once at sprite resolution. Motion lives on individual DOM sprites.
import { artHTML } from './hdart.js';
import { Bee } from './bee.js';
import { el, modal } from './ui.js';
import { px } from './objects.js';
import { sfx } from './fx.js';

function landscape(panorama) {
  const canvas = document.createElement('canvas');
  canvas.width = 180;
  canvas.height = panorama ? 200 : 160;
  const ctx = canvas.getContext('2d');
  let seed = 218;
  const rand = n => (seed = seed * 16807 % 2147483647) % n;
  function box(x,y,w,h,c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function oval(x,y,w,h,c) {
    for (let j=-h; j<=h; j++) {
      const a = Math.round(w * Math.sqrt(1-j*j/(h*h)));
      box(x-a,y+j,2*a+1,1,c);
    }
  }
  const maple = ['#763241','#a23e38','#d75c32','#f68c3a','#ffbc55'];
  const ash = ['#854034','#ba5729','#e78a24','#ffc13b','#ffe680'];
  const fir = ['#263e46','#315650','#46705a','#7c974d','#b2b951'];
  function tree(x,y,p) {
    oval(x,y,12,3,'#c77a40');
    box(x-3,y-15,7,15,'#70303a'); box(x-1,y-12,3,11,'#b85932');
    box(x-5,y-1,11,2,'#793438');
    for(let i=0;i<4;i++) {
      const r=13-i*2, v=y-13-i*7;
      for(let row=0;row<12;row++) {
        const w=Math.floor(r*(row+3)/14);
        box(x-w-1,v+row-7,2*w+3,3,p[0]);
        box(x-w,v+row-7,2*w+1,2,p[row>9?1:2]);
        box(x-w,v+row-7,w+1,1,p[3]);
        for(let z=0;z<w/2;z++) box(x-w+rand(w*2),v+row-7,2,1,p[1+rand(3)]);
      }
      for(let k=-r+2;k<r;k+=4) {
        const b=v+3+rand(3);
        box(x+k-1,b,4,2,p[0]); box(x+k,b+2,2,1,p[0]);
        box(x+k-1,b-2,4,3,p[1]); box(x+k,b-3,2,2,p[3]);
      }
      box(x-2,v-8,4,3,p[3]);box(x-1,v-9,2,2,p[4]);
    }
  }
  const ground = panorama ? 97 : 0;
  box(0,ground,180,200,'#efb754');
  for(let i=0;i<1250;i++) {
    const x=rand(180),y=ground+rand(160);
    box(x,y,rand(3)+1,1,['#ffe27f','#d9963e','#f9ca61'][rand(3)]);
    if(i%9===0) {box(x,y-2,1,2,'#bc792d');box(x+2,y-1,1,2,'#c8892b');}
  }
  if(panorama) {
    for(let y=0;y<97;y++) box(0,y,180,1,['#70c3dc','#8ed6e4','#abe4e3','#ffe5a7','#ffd28b'][Math.floor(y/20)]);
    for(let i=0;i<12;i++) {
      const x=rand(180),y=8+rand(64);
      oval(x,y,13,3,'#ffefd1'); oval(x-4,y-2,6,4,'#fff7dc');box(x-17,y+1,36,2,'#fff6da');
    }
    for(let i=0;i<3;i++) for(let x=0;x<180;x++) {
      const y=66+10*i+Math.round(7*Math.sin(x*.061+i*4)+4*Math.cos(x*.11+i))+rand(3);
      box(x,y,1,97-y,['#b98da1','#925777','#75405a'][i]);
    }
    for(let x=-8;x<195;x+=9) oval(x,96,9,10+rand(8),rand(2)?'#b65144':'#d4613b');
    // Winding track to the hive cottage
    for(let y=106;y<200;y++) {
      const x=90+Math.round(12*Math.cos((y-106)*.087)), w=9+Math.floor((y-106)/6);
      box(x-w-2,y,w*2+4,1,'#d58949');box(x-w+rand(3),y,w*2,1,'#ffda91');
      box(x-w+rand(w*2),y,2,1,'#edb775');
    }
    for(let x=-2;x<200;x+=14) if(x<72||x>130) tree(x,103+rand(9),[fir,ash,maple][rand(3)]);
    // Honeycomb windows, tiled roof and chimney
    box(84,89,38,27,'#622f39');box(86,94,34,19,'#ffda88');
    box(111,72,7,15,'#773548');box(110,71,9,3,'#c05a40');
    for(let i=0;i<20;i++) {
      const w=4+i;
      box(101-w,76+i,w*2+4,3,'#582d3e');
      box(103-w,76+i,w*2,1,i%4===3?'#a83d37':'#ea5b31');
      box(103-w,76+i,w,1,i%4===3?'#bf442c':'#ff8e43');
    }
    oval(103,87,6,6,'#713342'); oval(103,87,4,4,'#ffdf64');
    box(102,82,2,11,'#a34a34');box(98,86,11,2,'#a34a34');
    for(const x of [88,112]) {box(x,100,6,8,'#794143');box(x+1,101,4,5,'#58bcb7');box(x+1,101,2,3,'#fffadd');}
    box(97,101,12,14,'#763244');oval(103,102,6,4,'#763244');
    box(99,102,8,12,'#328385');box(104,108,2,2,'#ffdd63');
    box(95,114,16,2,'#9a5040');box(93,116,20,2,'#c3764b');
    for(const x of [45,118]) for(let k=0;k<2;k++) box(x,116+k*4,31,2,'#894139');
    for(let x=45;x<=150;x+=7) if(x<78||x>116){box(x,113,4,11,'#753742');box(x,113,3,8,'#da8540');box(x,113,3,2,'#ffe08d');}
    for(let i=0;i<5;i++){
      tree(8+i*13,116+rand(18),[maple,fir,ash][i%3]);
      tree(176-i*11,125+rand(13),[ash,maple,fir][i%3]);
    }
    for(const x of [1,18,164,180])tree(x,151+rand(8),x%2?maple:ash);
  } else {
    for(let y=0;y<160;y+=32) for(const x of [0,180]) {
      tree(x+(x?-1:1)*(rand(13)+3),y+31,[ash,maple,fir][rand(3)]);
    }
  }
  for(let i=0;i<75;i++) {
    const x=rand(180),y=panorama?132+rand(68):rand(160);
    if(x>64&&x<116) continue;
    box(x,y,1,3,'#618039');box(x+1,y+1,2,1,'#7e912d');box(x-1,y-1,3,2,rand(2)?'#fff6be':'#d95246');
  }
  if(panorama) for(const x of [7,32,150,172,48,130,17,158]) tree(x,201+rand(16),[maple,ash,fir][rand(3)]);
  if(panorama==='edge') {
    ctx.clearRect(0,0,180,200);
    for(let i=0;i<17;i++) tree(i*12,196+rand(14),[fir,ash,maple][rand(3)]);
    for(let i=0;i<13;i++) tree(i*16,214+rand(10),[ash,maple,fir][rand(3)]);
  }
  return canvas;
}

export function installGrove() {
  document.documentElement.style.setProperty('--grove-edge', 'url(' + landscape('edge').toDataURL() + ')');
  document.documentElement.style.setProperty('--woodland', 'url(' + landscape(false).toDataURL() + ')');
}

export function garden() {
  const field = el('div','grove');
  field.append(landscape(true));
  const guide = el('div','scout');
  const bee = new Bee(guide, 'pip', {tap:false});
  const message = el('div','garden-tip','Tap the flowers');
  message.setAttribute('role','status');
  field.append(guide,message);
  // Let a tap on the scenery guide Pip without capturing scroll gestures.
  field.querySelector('canvas').onclick = event => {
    const rect = field.getBoundingClientRect();
    guide.style.left = Math.max(12,Math.min(88,(event.clientX-rect.left)*100/rect.width))+'%';
    guide.style.top = Math.max(34,Math.min(84,(event.clientY-rect.top)*100/rect.height))+'%';
    bee.mood('wow');
    sfx('buzz');
  };
  const buds = [];
  for (const [x,y] of [[23,72],[50,82],[77,72]]) {
    const bud = el('button','bud');
    bud.style.left = x+'%'; bud.style.top = y+'%';
    bud.dataset.sfx='chirp';
    bud.setAttribute('aria-label','Pollinate flower '+(buds.length+1));
    bud.setAttribute('aria-pressed','false');
    bud.innerHTML = px('flower',48);
    buds.push(bud);
    bud.onclick=()=>{
      if(buds.every(b=>b.matches('[aria-pressed=true]'))) {
        buds.forEach(b=>b.setAttribute('aria-pressed','false'));
        field.classList.remove('bloom');
      }
      guide.style.left=x+'%'; guide.style.top=(y-12)+'%';
      bee.poke();
      bud.setAttribute('aria-pressed','true');
      const count=buds.filter(b=>b.matches('[aria-pressed=true]')).length;
      message.textContent=count===3?'All pollinated! Tap to replay':count+' / 3 pollinated';
      if(count===3) {sfx('grow');field.classList.add('bloom');}
    };
    field.append(bud);
  }
  for(let i=0;i<9;i++){
    const leaf=el('i','drift');
    leaf.style.cssText='left:'+(5+i*11)+'%;animation-delay:-'+i*1.6+'s;animation-duration:'+(6+i%4)+'s';
    field.append(leaf);
  }
  return field;
}

const exhibits = ['magnifier','leafNet','carrot','compass','ruler','glass','thermo','cloud','sieve','sprout','tree','moon'];
const discoveries = [
  'Observe one flower. What colour, shape and smell do you notice?',
  'Watch a leaf. Can you trace its veins?',
  'Which part of a carrot do we eat? The root!',
  'A compass needle is a tiny magnet.',
  'Can you measure a book using hand spans? Compare with a friend.',
  'A clear window lets light pass through. It is transparent.',
  'A thermometer measures temperature.',
  'Water vapour cools into tiny drops to form clouds.',
  'A sieve separates particles by size.',
  'Plants respond to light as they grow.',
  'Fallen leaves decompose and return nutrients to soil.',
  'The Moon shines by reflecting sunlight.'
];

export function discovery(chapter) {
  const tip=discoveries[chapter.no-1];
  if(!tip) return;
  const button=el('button','field-note',px('bulb',28));
  button.dataset.sfx='sparkle';
  button.setAttribute('aria-label','Discover a science note for '+chapter.n);
  button.onclick=()=>{
    button.classList.add('found');
    button.innerHTML=px('check',26);
    modal({ title: chapter.n, html: '<div class="exhibit">'+artHTML(exhibits[chapter.no-1],144)+'</div><p>'+tip+'</p>', sound:'sparkle' }).then(()=>button.focus({preventScroll:true}));
  };
  return button;
}

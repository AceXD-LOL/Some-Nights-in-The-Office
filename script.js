/* Some Nights in the Office: game script */
{
const T=16,C=31,R=31,W=C*T,H=R*T,PUSH=3;
const t=v=>v*T;
const cv=document.getElementById('game'),cx=cv.getContext('2d');cv.width=W;cv.height=H;
const base=document.createElement('canvas');base.width=W;base.height=H;const bx=base.getContext('2d');
const dk=document.createElement('canvas');dk.width=W;dk.height=H;const dx=dk.getContext('2d');
const $=id=>document.getElementById(id);
const rand=Math.random;

const ROOMS={
 workshop:{n:'Workshop',r:[1,1,2,4],f:'store'},
 backstage:{n:'Backstage',r:[5,1,5,4],f:'store'},
 stage:{n:'Show Stage',r:[11,1,11,10],f:'check'},
 arcade:{n:'Arcade',r:[1,6,9,7],f:'carpet'},
 party:{n:'Party Room',r:[2,14,8,7],f:'carpet2'},
 westhall:{n:'West Hall',r:[2,23,8,7],f:'hall'},
 dining:{n:'Dining Hall',r:[23,3,6,18],f:'check'},
 easthall:{n:'East Hall',r:[23,23,7,7],f:'hall'},
 office:{n:'Office',r:[11,23,11,7],f:'office'}
};
const VENTS=[[15,11,3,1],[12,12,10,1],[12,13,2,10],[16,13,2,10],[20,13,2,10],[14,16,2,1],[14,19,2,1],[18,14,2,1],[18,20,2,1],[10,17,2,1]];
const SHAFT=[12,16,20],VN=['left','middle','right'];
const VP={ve:[16.5,11.4],vt:[17,12.4],L1:[13,15],L2:[13,19],Ld:[13,21.7],M1:[17,15],M2:[17,19],Md:[17,21.7],R1:[21,15],R2:[21,19],Rd:[21,21.7],vD:[11,17.5]};
const CAMS={1:'workshop',2:'backstage',3:'stage',4:'arcade',5:'party',6:'westhall',7:'dining',8:'easthall',9:'vents'};
const DOORWAYS=[[3,2,2,1],[10,2,1,2],[6,5,2,1],[2,13,3,1],[5,21,3,2],[10,26,1,2],[22,5,1,4],[24,21,3,2],[22,26,1,2]];
const NAME=id=>id==='vents'?'Vents':ROOMS[id].n;
const DOORSPOT={wdoor:[9.4,27],edoor:[23.6,27]};
const isDoor=l=>l.endsWith('door');

const PAL={k:'#0b0710',w:'#ffffff',g:'#4fbf4a',d:'#2c7a2f',y:'#ffd84a',r:'#e0393e',o:'#ff9a2e',h:'#d8761a',s:'#a9b3c2',z:'#6c7686',b:'#3d7bff',n:'#1f3f99',i:'#ff6fb5',j:'#c2407f',e:'#ff2a2a',c:'#2fd3c4',f:'#1a8a80',a:'#d9a93a',m:'#8a6a1a',u:'#8a5a3a',v:'#2a2440'};
function mk(rows){const c=document.createElement('canvas');c.width=12;c.height=12;const x=c.getContext('2d');rows.forEach((r,j)=>{[...r.padEnd(12,'.').slice(0,12)].forEach((ch,i)=>{if(PAL[ch]){x.fillStyle=PAL[ch];x.fillRect(i,j,1,1)}})});c.rows=rows;return c}
const CH=[
 {id:'sprocket',n:'Sprocket',kind:'path',home:[14,2.4],int:5,
  d:'Blue robot pup. Leaves the stage and works down the left side to the West Hall door. Shut him out and he goes all the way back to the stage.',
  tip:'Sprocket comes down the left side. Flash the left light once he reaches the West Hall.',
  path:['stage','backstage','arcade','party','westhall','wdoor'],
  spr:mk(['.bb......bb.','.bnb....bnb.','..bbbbbbbb..','.bbwebbewbb.','.bbbbbbbbbb.','.bbbbkkbbbb.','..bbrrrrbb..','...bbrrbb...','.ybbbbbbbby.','.nbbnnnnbbn.','..bb....bb..','..kk....kk..'])},
 {id:'penny',n:'Penny Canary',kind:'path',home:[18,2.2],int:5,
  d:'Starts on stage, then cuts through the Dining Hall to the East Hall door. Shut her out and she goes all the way back to the stage.',
  tip:'Penny comes in from the east. Check the right light when the Dining Hall is empty.',
  path:['stage','dining','easthall','edoor'],
  spr:mk(['....yyyy....','..yyyyyyyy..','.yyweyyewyy.','.yyyyooyyyy.','.yyyooooyyy.','..yyyoooyy..','.hyyyyyyyyh.','hhyywwwwyyhh','hhyywwwwyyhh','.hyyyyyyyyh.','...yy..yy...','...oo..oo...'])},
 {id:'gary',n:'Gary the Gator',kind:'path',home:[2,2.8],int:4,push:1,
  d:'Starts in the Workshop. Stare at his camera for 3 seconds and he backs off a room.',
  tip:'Stare at Gary\'s camera for 3 seconds to push him back a room before he reaches the West Hall.',
  path:['workshop','backstage','arcade','party','westhall','wdoor'],
  spr:mk(['..gggggggg..','.gdggggggdg.','gweggggggewg','gggggggggggg','gykykykykykg','gkkkkkkkkkkg','gkykykykykyg','.gggggggggg.','.gddyyyyddg.','gg.gyyyyg.gg','gg.gggggg.gg','.dd......dd.'])},
 {id:'hattie',n:'Hattie Hippo',kind:'path',home:[27.6,4.6],int:6,freeze:1,laugh:1,
  d:'The boss, waiting in the Dining Hall. Only moves while nobody is watching her. Listen for laughter.',
  tip:'Hattie only moves while unwatched. Keep an eye on the Dining Hall and the East Hall.',
  path:['dining','easthall','edoor'],
  spr:mk(['...kkkkkk...','...kkkkkk...','..kkkkkkkk..','.iiiiiiiiii.','iiweiiiiewii','iiiiiiiiiiii','ijjiiiiiijji','iiiiiiiiiiii','.ikwkkkkwki.','..iiiiiiii..','..ii....ii..','..jj....jj..'])},
 {id:'tangles',n:'Tangles',kind:'vent',home:VP.ve,int:5,
  d:'A heap of spare parts that crawls the vents. It can switch shafts, so watch which grate it reaches and seal that one.',
  tip:'Watch camera 9. Tangles can cross between shafts, so seal the grate it actually reaches.',
  spr:mk(['z..s....s..z','.ssss..ssss.','.swess.sws..','.ssss.ssss.r','..zsssssz.r.','.r.ssrrss...','r..sswwss...','...ss..ssz..','..zs....sz..','.z.s.ss.s.z.','z...s..s...z','.....zz.....'])},
 {id:'fizz',n:'Fizz',kind:'run',home:[5.9,11.2],int:5,
  d:'Soda-pop cat behind the curtain in the Arcade. Gets restless when nobody checks camera 4, then sprints for the left door.',
  tip:'Check the Arcade (cam 4) often. When you hear running, shut the left door.',
  spr:mk(['.o........o.','.oo......oo.','.oooooooooo.','oweooooooewo','oooooooooooo','.ooookkoooo.','..oowwwwoo..','.oooooooooo.','ohoooooooohr','.oo.oooo.oo.','.oo......oo.','.hh......hh.'])},
 {id:'nibbles',n:'Nibbles',kind:'path',home:[6.2,2.7],int:5,steal:1,
  d:'Cable-chewing rat from Backstage. Keep him out: shut the left door while he is at it. He never jumpscares you, but if the door is open when he arrives he eats 8% of your power.',
  tip:'',
  path:['backstage','arcade','party','westhall','wdoor'],
  spr:mk(['............','.uu......uu.','uiuu....uuiu','.uuuuuuuuuu.','.uweuuuuewu.','.uuuuuuuuuu.','..uuuiiuuu..','...uwuuwu...','..uuuuuuuu..','..uuuuuuuu..','...k....k...','.........ii.'])},
 {id:'pop',n:'Pop',kind:'box',home:[9.1,3.3],int:5,
  d:'Lives in the music box in Backstage. Switch to camera 2 and wind it (W). If it ever runs out, nothing stops him.',
  tip:'Keep the music box wound. Top it up on cam 2 whenever things are quiet.',
  spr:mk(['....rrrr....','...ryyyyr...','..wwwwwwww..','.wkkwwwwkkw.','.wkewwwwekw.','.wwwwrrwwww.','.wrwwwwwwrw.','.wwrrrrrrww.','..wwwwwwww..','.bybybybyby.','.aaaaaaaaaa.','.mmmmmmmmmm.'])},
 {id:'clyde',n:'Clyde Crab',kind:'path',home:[8.3,19.6],int:5,light:1,
  d:'Crab from the Party Room who ignores doors. Shine the left light on him for 1.5 seconds to scare him off.',
  tip:'Doors don\'t stop Clyde. Hold the left light on him until he scuttles away.',
  path:['party','westhall','wdoor'],
  spr:mk(['rr........rr','r.r......r.r','rrr.w..w.rrr','.r..k..k..r.','..rrrrrrrr..','.rrrrrrrrrr.','rrrkrrrrkrrr','rrrrrrrrrrrr','.rrrrrrrrrr.','r.r.r..r.r.r','r..r....r..r','............'])},
 {id:'mimi',n:'Mimi the Mime',kind:'path',home:[16.1,2.5],int:5,camMove:1,
  d:'Silent mime on the stage. Only moves while your cameras are on, and heads for the right door.',
  tip:'Mimi moves only while the cameras are up. Spend less time on camera and check the right light.',
  path:['stage','dining','easthall','edoor'],
  spr:mk(['...kkkkk....','..kkkkkkk...','..wwwwwwww..','.wwkwwwwkww.','.wkewwwwekw.','.wwwwwwwwww.','.wwwrrrrwww.','..wwwwwwww..','.kwkwkwkwkw.','.wkwkwkwkwk.','..kk....kk..','..ww....ww..'])},
 {id:'stan',n:'Static Stan',kind:'stan',int:6,
  d:'TV-headed glitch that pops up on random cameras. Look at him for more than 1.5 seconds and he fries your cameras for 6 seconds.',
  tip:'',
  spr:mk(['..k......k..','...k....k...','.zzzzzzzzzz.','.zswswswswz.','.zwswswswsz.','.zswswswswz.','.zzzzzzzzzz.','....zssz....','..ssssssss..','..s.ssss.s..','....s..s....','...kk..kk...'])},
 {id:'bubbles',n:'Bubbles',kind:'path',home:[27.8,18.8],int:6,both:1,
  d:'Octopus in the Dining Hall. Her tentacles reach both doors at once, so you have to shut both.',
  tip:'When Bubbles shows at a door, close BOTH doors.',
  path:['dining','easthall','bdoor'],
  spr:mk(['...cccccc...','..cccccccc..','.cccccccccc.','.ccweccewcc.','.cccccccccc.','.ccccffcccc.','..cccccccc..','.cfcfcfcfcf.','c.c.c.c.c.c.','c.c.c.c.c.c.','.c.c.c.c.c.c','............'])},
 {id:'hollow',n:'Hollow',kind:'hollow',spot:[13.3,28.1],
  d:'An empty gold Gary suit. Sometimes slumps in your office when you put the cameras down. Flip them back up fast.',
  tip:'If the empty suit appears in your office, turn the cameras on immediately.',
  spr:mk(['..aaaaaaaa..','.amaaaaaama.','akkaaaaaakka','aaaaaaaaaaaa','awkwkwkwkwka','akkkkkkkkkka','.aaaaaaaaaa.','.ammmmmmmma.','aa.ammmma.aa','aa.aaaaaa.aa','.mm......mm.','............'])},
 {id:'echo',n:'Echo',kind:'path',int:5,invis:1,
  d:'Never shows on camera or in the hall lights. Follow the footsteps and listen for breathing at a door.',
  tip:'Echo is invisible. Listen for breathing on the left or right and shut that door.',
  paths:[['arcade','party','westhall','wdoor'],['stage','dining','easthall','edoor']],
  spr:mk(['...vvvvvv...','..vvvvvvvv..','.vvvvvvvvvv.','.vvwvvvvwvv.','.vvvvvvvvvv.','.vvvkkkkvvv.','..vvvvvvvv..','.vvvvvvvvvv.','vvvvvvvvvvvv','vv.vvvvvv.vv','...vv..vv...','...vv..vv...'])},
 {id:'tix',n:'Mr. Tix',kind:'tix',spot:[19.6,27.9],int:8,
  d:'Walks into the office after 2 AM with a loud bell. While he is there, every button you press fills his patience bar, which never goes down. Fill it and he gets you.',
  tip:'Mr. Tix\'s patience bar never goes down. When you hear his bell, press only what you really need until he walks out.',
  spr:mk(['...kkkkkk...','...kkkkkk...','...kaaaak...','.kkkkkkkkkk.','..ssssssss..','..seksseks..','..ssssssss..','..sskkkkss..','.kkkaaaakkk.','kkkkawwakkkk','kk.kkkkkk.kk','...kk..kk...'])},
 {id:'dusty',n:'Dusty',kind:'vent',friendly:1,off:.45,home:[17.2,11.4],int:6,
  d:'Friendly vent-cleaning robot. When it reaches a grate you MUST leave that vent door open and let it into your office. It tidies up, gives you +6% power and leaves. Shut the vent on it and it snaps.',
  tip:'Dusty is the one animatronic you have to let in. When it reaches a grate, keep that vent door OPEN.',
  spr:mk(['.....yy.....','....kyyk....','..cccccccc..','.cwwccccwwc.','.cwkccccwkc.','.cccccccccc.','.ccsssssscc.','.cskskskssc.','.cccccccccc.','..zz....zz..','.zzzz..zzzz.','..ss.ss.ss..'])}
];
const CHI=Object.fromEntries(CH.map(c=>[c.id,c]));
const HOW={sprocket:'Comes down the left side. When he reaches the West Hall, flash the left light and shut the left door. He goes back to the stage.',
 penny:'Comes down the right side through the Dining Hall. Check the right light and shut the right door.',
 gary:'Starts in the Workshop. Keep his camera on him for 3 seconds to push him back a room.',
 hattie:'Only moves while nobody watches her. Check the Dining Hall and East Hall often; laughter means she moved.',
 tangles:'Crawls the vents (camera 9) and can switch shafts. Close the vent door it reaches.',
 fizz:'Check the Arcade (camera 4) regularly. If you hear running, shut the left door right away.',
 nibbles:'Keep him OUT. Nibbles never jumpscares you, but when he reaches the left door (check the left light), shut it until he scurries off. If the door is open when he gets there, he chews the cables and you lose 8% power.',
 dusty:'Let it IN. Dusty is friendly: when it reaches a vent grate (camera 9), leave that vent door open so it can drop into the office. It gives you +6% power and leaves. Closing the vent on it gets you caught.',
 pop:'Go to camera 2 and press W to wind the music box. Never let it run out.',
 clyde:'Doors do not stop him. Hold the left light on him for 1.5 seconds.',
 mimi:'Only moves while your cameras are on. Use cameras in short bursts and check the right light.',
 stan:'If a TV-headed robot shows up on a camera, switch away within 1.5 seconds.',
 bubbles:'If she is at a door, close both doors.',
 hollow:'If an empty gold suit appears in your office, turn the cameras on immediately.',
 echo:'Invisible. Follow the footsteps and listen for breathing on the left or right, then shut that door.',
 tix:'When he walks into your office (you will HEAR him), every button you press fills his patience bar, and it never goes down all night. Fill it and he gets you. Wait for him to leave if you can.'};
CH.forEach(c=>c.how=HOW[c.id]);
const SPRS={"battery": ["............", ".....zz.....", "..kkkkkkkk..", "..kggggggk..", "..kggggggk..", "..kggggggk..", "..kggggggk..", "..kzzzzzzk..", "..kzzzzzzk..", "..kzzzzzzk..", "..kkkkkkkk..", "............"], "doors": [".zzzzzzz....", ".zsssssz....", ".zsssssz....", ".zssssszaa..", ".zssssszaaa.", ".zsssssz.a..", ".zykykyz....", ".zsssssz..m.", ".zsssssz.mm.", ".zsssssz.mm.", ".zzzzzzz....", "............"], "cams": ["............", "..zzzzzzz...", ".zsssssssz..", ".zssssssskk.", ".zssssssskk.", ".zsssssssz..", "..zzzzzzz...", "....zz....e.", "....zz......", "..zzzzzz....", "............", "............"], "bulbs": ["....yyyy....", "...yyyyyy...", "..yyywwyyy..", "..yywwyyyy..", "..yyyyyyyy..", "...yyyyyy...", "....yyyy....", "....zzzz....", "....ssss....", "....zzzz....", ".....kk.....", "............"], "crank": ["............", ".........m..", ".........mmm", ".aaaaaaa.m..", ".ararara.m..", ".aaaaaaammm.", ".ararara....", ".aaaaaaa....", ".mmmmmmm....", "............", "............", "............"], "alarm": [".......r....", ".....r..r...", "...r..r..r..", "....r..r....", "......e.....", ".....zzz....", "....zsssz...", "....zsesz...", "....zsssz...", ".....zzz....", ".....zz.....", "...zzzzzz..."], "drink": ["....ssss....", "...gggggg...", "...gggggg...", "...gggyyg...", "...ggyygg...", "...gyyyyg...", "...ggyygg...", "...gyyggg...", "...gggggg...", "...gggggg...", "....ssss....", "............"], "clock": ["...kkkkkk...", "..kwwwwwwk..", ".kwwwkwwwwk.", ".kwwwkwwwwk.", ".kwwwkwwwwk.", ".kwwwkkkkwk.", ".kwwwwwwwwk.", ".kwwwwwwwwk.", "..kwwwwwwk..", "...kkkkkk...", "..r......r..", ".rr......rr."]};
const SHOP=[
 {id:'battery',n:'Bigger Battery',d:'Start every night with +10% power per level.',p:[60,120,200],max:3,perm:1},
 {id:'doors',n:'Oiled Doors',d:'Doors and vent doors use 30% less power.',p:[150],max:1,perm:1},
 {id:'cams',n:'Low-power Cameras',d:'Cameras use half the power.',p:[120],max:1,perm:1},
 {id:'bulbs',n:'Bright Bulbs',d:'Hall lights use half the power and scare Clyde twice as fast.',p:[90],max:1,perm:1},
 {id:'crank',n:'Auto-crank',d:'Each wind of the music box counts double, and it runs down 25% slower.',p:[100],max:1,perm:1},
 {id:'alarm',n:'Door Sensors',d:'Beeps and warns you whenever something reaches a door or a vent grate.',p:[250],max:1,perm:1},
 {id:'drink',n:'Energy Drink',d:'+20% power for your next night. Hold up to 3.',p:[40],max:3},
 {id:'plush',n:'Lucky Gator Plush',d:'Scares off one attack during your next night (not a power-out).',p:[150],max:1},
 {id:'clock',n:'Fast Clock',d:'Hours last 40 seconds instead of 50 for your next night. Hold up to 3.',p:[80],max:3}
];
SHOP.forEach(it=>{it.spr=it.id==='plush'?CHI.gary.spr:mk(SPRS[it.id])});
const COS=[{id:'pink',n:'Party Pink',title:"Ladies' Choice",col:'#ff6fb5'},
 {id:'swamp',n:'Swamp Green',title:'Gator Wrangler',col:'#4fbf4a'},
 {id:'duct',n:'Ductwork Steel',title:'Air Quality Inspector',col:'#a9b3c2'},
 {id:'statue',n:'Golden Statue',title:'Professional Statue',col:'#d9a93a'},
 {id:'tide',n:'Low Tide',title:'Seafood Survivor',col:'#2fd3c4'},
 {id:'cheese',n:'Cheddar Gold',title:'Pest Control',col:'#ffd84a'},
 {id:'hush',n:'Hush Purple',title:'The Whisperer',col:'#8a5cc9'},
 {id:'uncanny',n:'Uncanny Red',title:'Too Real',col:'#e0393e'},
 {id:'legend',n:'Legendary Rainbow',title:"Gator Gary's Legend",col:'legend'},
 {id:'neonb',n:'Neon Blue',title:'Night Owl',col:'#4fe3ff',p:120},{id:'mint',n:'Mint',title:'Mint Condition',col:'#7cff6b',p:90},{id:'lava',n:'Lava Orange',title:'Hot Shift',col:'#ff9a2e',p:150}];
const CHALS=[
 {id:'ladies',n:"Ladies' Night",d:"Penny, Hattie, Fizz, Bubbles and Mimi have a girls' night out. You are the entertainment.",lv:{penny:20,hattie:20,fizz:20,bubbles:20,mimi:20},cos:'pink'},
 {id:'gators',n:'When Gators Attack',d:'Gary and his empty gold suit, with the stage band as backup. Snap snap.',lv:{gary:20,hollow:20,sprocket:12,penny:12},cos:'swamp'},
 {id:'vents',n:'Vent-ilation Problems',d:'Tangles and Dusty fight over the grates while Pop and Static Stan hog the cameras.',lv:{tangles:20,dusty:20,pop:12,stan:12},cos:'duct'},
 {id:'hands',n:'Hands Off Policy',d:'Mr. Tix, Hollow and Static Stan. The less you touch, the longer you live.',lv:{tix:20,hollow:15,stan:15,pop:10},cos:'statue'},
 {id:'seafood',n:'All-You-Can-Eat Seafood',d:'Clyde and Bubbles brought the buffet. Fizz just wants a bite.',lv:{clyde:20,bubbles:20,fizz:12},cos:'tide'},
 {id:'pests',n:'Pest Control Failed',d:'Nibbles brought friends. Echo and Fizz are not helping.',lv:{nibbles:20,echo:18,fizz:18},cos:'cheese'},
 {id:'quiet',n:'Silent But Deadly',d:'Echo and Mimi never make a sound. Hattie only laughs.',lv:{echo:20,mimi:20,hattie:12},cos:'hush'},
 {id:'uncanny',n:'Uncanny Valley',d:'Real Gary crawls out of the screen all night, and pixel Gary wants in too.',lv:{gary:15,sprocket:10,penny:10},real:1,cos:'uncanny'},
 {id:'whole',n:'The Whole Pizza',d:'Everyone at 20, plus Real Gary. You will not need luck. You will need a miracle.',all:20,real:1,cos:'legend'}];
const chalLv=ch=>CH.map(c=>ch.all?ch.all:(ch.lv[c.id]||0));
const ARTC={};
function chalArt(ch){if(ARTC[ch.id])return ARTC[ch.id];
 const c=document.createElement('canvas');c.width=320;c.height=200;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const bg=g.createRadialGradient(160,95,10,160,100,230);bg.addColorStop(0,'#5a0a12');bg.addColorStop(.6,'#1a0408');bg.addColorStop(1,'#050208');g.fillStyle=bg;g.fillRect(0,0,320,200);
 const lv=chalLv(ch);let who=CH.map((x,i)=>[x,lv[i]]).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]).map(e=>e[0]);
 if(ch.real)who=[CHI.gary,...who.filter(x=>x!==CHI.gary)];who=who.slice(0,ch.all?5:4);
 const n=who.length,sz=n<=2?176:n===3?150:n===4?128:108;
 who.forEach((x,k)=>{const cx=320*(k+1)/(n+1),y=200-sz*.86+(k%2?12:0);g.drawImage(x.spr,Math.round(cx-sz/2),Math.round(y),sz,sz)});
 const v=g.createLinearGradient(0,0,0,200);v.addColorStop(0,'rgba(5,2,8,.6)');v.addColorStop(.4,'rgba(5,2,8,.12)');v.addColorStop(1,'rgba(5,2,8,.9)');g.fillStyle=v;g.fillRect(0,0,320,200);
 g.fillStyle='rgba(140,0,0,.2)';g.fillRect(0,0,320,200);
 g.fillStyle='rgba(0,0,0,.28)';for(let y=0;y<200;y+=3)g.fillRect(0,y,320,1);
 for(let k=0;k<700;k++){g.fillStyle=`rgba(255,255,255,${Math.random()*.12})`;g.fillRect(Math.random()*320|0,Math.random()*200|0,1,1)}
 return ARTC[ch.id]=c.toDataURL()}
let SVRAW=null;
const SV={money:0,up:{battery:0,doors:0,cams:0,bulbs:0,crank:0,alarm:0},inv:{drink:0,plush:0,clock:0},beat6:0,top:0,cos:{owned:[],eq:''},stats:{won:0,deaths:0,earned:0,calls:0,pushes:0,dusty:0,rg:0,coins:0,by:{}},ach:[],files:[],look:{outfit:'classic',owned:['classic'],decor:[],on:[]}};
try{const s=JSON.parse(localStorage.getItem('ggns-save'));if(s){SV.money=Math.max(0,Math.floor(+s.money||0));
 for(const k in SV.up)SV.up[k]=Math.max(0,Math.min(SHOP.find(x=>x.id===k).max,Math.floor(+(s.up||{})[k]||0)));
 for(const k in SV.inv)SV.inv[k]=Math.max(0,Math.min(SHOP.find(x=>x.id===k).max,Math.floor(+(s.inv||{})[k]||0)));
 SV.beat6=s.beat6?1:0;SV.top=Math.max(0,Math.min(6,Math.floor(+s.top||0)));SVRAW=s;const co=s.cos||{};SV.cos.owned=(Array.isArray(co.owned)?co.owned:[]).filter((id,i,a)=>COS.some(c=>c.id===id)&&a.indexOf(id)===i);SV.cos.eq=SV.cos.owned.includes(co.eq)?co.eq:''}}catch(e){}
function save(){try{localStorage.setItem('ggns-save',JSON.stringify(SV))}catch(e){}}
const own=it=>it.perm?SV.up[it.id]:SV.inv[it.id];
const CLY=()=>SV.up.bulbs?.75:1.5;
//            spr pen gar hat tan fiz nib pop cly mim sta bub hol ech tix dus
const LV=[[3,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0],
          [5,5,4,0,4,3,3,0,0,0,0,0,0,0,0,0],
          [6,6,5,4,5,4,4,4,4,0,0,0,0,0,0,0],
          [7,7,6,5,6,5,5,5,5,5,5,5,0,0,0,5],
          [8,8,7,6,7,6,6,6,6,6,6,6,5,5,5,6],
          [11,11,10,9,10,9,8,9,9,9,8,9,8,8,8,9]];
let custom=CH.map(()=>5);try{const s=JSON.parse(localStorage.getItem('ggns-custom'));if(Array.isArray(s))custom=CH.map((c,i)=>i<s.length?Math.max(0,Math.min(20,+s[i]||0)):5)}catch(e){}
const LINES={1:[[1,'Phone: "Hey! Welcome to Gator Gary\'s. Night shift is easy... mostly."'],[8,'"Click a room on the map, or press 1-9, to check its camera."'],[16,'"Doorways are blind spots. Flash the hall light; if someone\'s there, shut the door."'],[24,'"Gary gets out of the Workshop sometimes. Just stare him down on camera and he backs off."'],[33,'"Doors and lights drain power. Run out and, well... don\'t run out."']],
 2:[[2,'"Night two. Something\'s crawling in the vents. Camera 9. Seal whichever grate it comes down."'],[11,'"Fizz gets restless if nobody checks the Arcade, cam 4. If you hear running, shut the left door!"'],[20,'"And Nibbles chews cables. He won\'t hurt you, but keep the left door shut or he eats your power."']],
 3:[[2,'"Hattie\'s awake in the Dining Hall. She only moves when nobody\'s watching. If you hear laughing, she moved."'],[11,'"There\'s a music box in Backstage. Switch to cam 2 and press W to wind it. Never let it run out."'],[20,'"Clyde the crab doesn\'t care about doors. Shine the left light on him until he scuttles off."']],
 4:[[29,'"Oh, and Dusty the vent bot is back. If it comes down a vent, LET IT IN. Don\'t close that vent on it."'],[2,'"Mimi only moves while your cameras are on. Don\'t stare at the screen all night."'],[11,'"If a TV-headed thing shows up on a camera, switch away. Fast."'],[20,'"Bubbles reaches both doors at once. When you see her, close both."']],
 5:[[2,'"If you ever see an empty gold suit in your office, flip the cameras up right away."'],[11,'"Echo never shows on camera. Listen for footsteps and breathing at the doors."'],[20,'"And Mr. Tix... you\'ll hear him. Every button you press while he\'s there uses up his patience, and it never comes back."']],
 6:[[2,'"...This shift isn\'t on the schedule. Who let you in?"'],[12,'"And Gary... Gary isn\'t in the game any more. If he crawls onto your screen, click him. Click him a LOT. And use the flash camera, F."']]};

/* ---------- map art ---------- */
let seed=7;const srnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function R2(x,y,w,h,c,g=bx){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function floor(f,x,y,w,h){
 if(f==='check'){for(let j=0;j<h;j+=8)for(let i=0;i<w;i+=8)R2(x+i,y+j,8,8,((i+j)/8)%2?'#3a3346':'#cfc3a8')}
 else if(f==='wood'){R2(x,y,w,h,'#a0653a');for(let j=0;j<h;j+=4){R2(x,y+j,w,1,'#7a4a2c');for(let i=(j*7)%24;i<w;i+=24)R2(x+i,y+j,1,4,'#7a4a2c')}}
 else if(f==='carpet'||f==='carpet2'){R2(x,y,w,h,f==='carpet'?'#2b1e4a':'#5a2448');for(let n=0;n<w*h/36;n++)R2(x+srnd()*w,y+srnd()*h,1,1,['#ffd84a','#ff5fa2','#4fe3ff','#7cff6b'][n%4])}
 else if(f==='store'){R2(x,y,w,h,'#4b4036');for(let j=0;j<h;j+=6)R2(x,y+j,w,1,'#3d342b')}
 else if(f==='hall'){R2(x,y,w,h,'#3b3747');for(let j=0;j<h;j+=8)R2(x,y+j,w,1,'#332f3e')}
 else if(f==='office'){R2(x,y,w,h,'#4a3c30');for(let j=0;j<h;j+=2)for(let i=(j%4);i<w;i+=4)R2(x+i,y+j,1,1,'#56463a')}
 else if(f==='vent'){R2(x,y,w,h,'#4f5562');for(let j=0;j<h;j+=4)R2(x,y+j,w,1,'#3c414c');for(let i=0;i<w;i+=8)R2(x+i,y,1,h,'#454a56')}
}
function hat(x,y,c){for(let r=0;r<6;r++)R2(x-(r>>1),y+r,1+(r>>1)*2,1,c);R2(x,y-1,1,1,'#fff')}
function pizza(x,y){R2(x-5,y-4,10,8,'#e8a33a');R2(x-4,y-5,8,10,'#e8a33a');R2(x-3,y-3,6,6,'#f3c25a');[[-2,-2],[2,-1],[-1,2],[2,2]].forEach(([a,b])=>R2(x+a,y+b,2,2,'#c9343c'))}
function star(x,y){R2(x-1,y-3,3,7,'#ffd84a');R2(x-3,y-1,7,3,'#ffd84a')}
function table(x,y,w,h){R2(x+2,y+3,w,h,'rgba(0,0,0,.35)');R2(x,y,w,h,'#ece4d6');for(let a=0;a<w;a+=4)for(let b=0;b<h;b+=4)if(((a+b)/4)%2)R2(x+a,y+b,2,2,'#d65a62')}
function balloon(x,y,c){R2(x-3,y-4,7,8,c);R2(x-2,y-5,5,10,c);R2(x-1,y-3,2,2,'rgba(255,255,255,.6)');R2(x,y+5,1,6,'#ddd')}
function drawBase(){
 seed=7;R2(0,0,W,H,'#1b1524');
 for(let y=0;y<H;y+=8)for(let x=(y/8%2)*8;x<W;x+=16)R2(x,y,15,7,'#211a2c');
 for(const k in ROOMS){const [x,y,w,h]=ROOMS[k].r.map(t);floor(ROOMS[k].f,x,y,w,h)}
 for(const k in ROOMS){const [x,y,w]=ROOMS[k].r.map(t);R2(x,y-6,w,6,'#3d3152');R2(x,y-6,w,1,'#5a4a78');R2(x,y,w,3,'rgba(0,0,0,.35)')}
 DOORWAYS.forEach(([x,y,w,h])=>floor('hall',t(x),t(y),t(w),t(h)));
 VENTS.forEach(([x,y,w,h])=>{R2(t(x)-1,t(y)-1,t(w)+2,t(h)+2,'#14101b')});
 VENTS.forEach(([x,y,w,h])=>floor('vent',t(x),t(y),t(w),t(h)));
 // show stage
 floor('wood',t(11),t(1),t(11),t(4));R2(t(11),t(5),t(11),5,'#5e371f');
 [[13,3.6],[16.5,4],[20,3.6]].forEach(([a,b])=>star(t(a),t(b)));
 [t(11),t(22)-12].forEach(x=>{R2(x,t(1),12,t(4)+5,'#9c1f2e');for(let i=2;i<12;i+=4)R2(x+i,t(1),1,t(4)+5,'#6d1420')});
 R2(t(13),t(1)+2,t(7),11,'#1d1726');bx.fillStyle='#ffd84a';bx.font='8px "Press Start 2P"';bx.textAlign='center';bx.textBaseline='top';bx.fillText("GATOR GARY'S",t(16.5),t(1)+4);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=t(12+i*3.5),y=t(6.2+j*2.4),w=t(2.5),h=t(1.4);R2(x-5,y+4,4,h-8,'#5a2a1a');R2(x+w+1,y+4,4,h-8,'#5a2a1a');table(x,y,w,h);hat(x+6,y+5,'#4fe3ff');hat(x+w-7,y+h-11,'#ffd84a');pizza(x+w/2,y+h/2)}
 // workshop
 R2(t(1),t(4)+2,t(2),12,'#6b4a2e');R2(t(1)+4,t(4)+4,6,3,'#a9b3c2');R2(t(2)+4,t(4)+5,8,2,'#ffd84a');R2(t(1)+2,t(1)+2,4,10,'#3a2f26');
 // backstage + music box
 R2(t(5),t(1),t(5),10,'#3a2f26');[['#3d7bff',5.8],['#ffd84a',7],['#ff6fb5',8.2],['#4fbf4a',9.3]].forEach(([c,a])=>{R2(t(a)-4,t(1)+1,9,8,c);R2(t(a)-2,t(1)+3,2,2,'#fff');R2(t(a)+1,t(1)+3,2,2,'#fff')});
 R2(t(5.5),t(3.6),t(3),10,'#6b4a2e');R2(t(6),t(3.6)+2,6,4,'#a9b3c2');
 {const x=t(9.1),y=t(3.3);R2(x-9,y-1,18,14,'#d9a93a');R2(x-9,y-1,18,3,'#f0c860');for(let i=-7;i<9;i+=5)R2(x+i,y+3,2,9,'#c9343c');R2(x+9,y+3,4,2,'#8a6a1a');R2(x+12,y+1,2,6,'#8a6a1a')}
 // arcade + Fizz's booth
 [1.2,2.9,4.6,6.3,8].forEach((a,k)=>{const x=t(a),y=t(6.1);R2(x,y,22,26,'#24245e');R2(x,y,22,3,'#3b3b8a');R2(x+4,y+5,14,10,['#3ff0e0','#ff5fa2','#ffd84a'][k%3]);R2(x+6,y+18,3,3,'#e0393e');R2(x+13,y+18,4,2,'#ddd')});
 R2(t(7.6),t(10.3),t(1.6),t(2),'#c94f8a');R2(t(7.6)+3,t(10.3)+3,t(1.6)-6,14,'#9fe9ff');R2(t(7.6)+10,t(10.3)+5,4,4,'#ffd84a');
 R2(t(1.5),t(10.6),t(3),t(1.6),'#1d6b3a');R2(t(1.5)+2,t(10.6)+2,t(3)-4,t(1.6)-4,'#2a8a4c');R2(t(3),t(11.4),3,3,'#fff');
 {const x=t(4.7),y=t(9.7),w=t(2.4),h=t(2.9);R2(x,y,w,h,'#24163a');R2(x,y,w,5,'#3a1d5a');for(let i=0;i<w;i+=4)R2(x+i,y+5,2,h-5,'#7a2bb8');R2(x+w/2-1,y+5,2,h-5,'#24163a');bx.fillStyle='#ff9a2e';bx.font='6px "Press Start 2P"';bx.textAlign='center';bx.textBaseline='top';bx.fillText('FIZZ',x+w/2,y)}
 // party room
 [[3,15.5],[6.2,17.8]].forEach(([a,b])=>{const x=t(a),y=t(b);table(x,y,t(3),t(1.6));hat(x+7,y+5,'#ff5fa2');hat(x+t(3)-8,y+12,'#7cff6b');pizza(x+t(1.5),y+t(.8))});
 balloon(t(8.6),t(15),'#ff5fa2');balloon(t(9.2),t(15.6),'#4fe3ff');balloon(t(2.8),t(19.4),'#ffd84a');
 R2(t(3.2),t(19.8),12,10,'#3d7bff');R2(t(3.2)+5,t(19.8),2,10,'#ffd84a');R2(t(3.2),t(19.8)+4,12,2,'#ffd84a');
 // west hall
 [[3,'#ffd84a'],[6.5,'#ff5fa2']].forEach(([a,c])=>{R2(t(a),t(23)-6,16,6,c);R2(t(a)+2,t(23)-4,12,1,'#1b1524')});
 R2(t(2.4),t(28.4),10,12,'#6c7686');R2(t(2.4)+2,t(28.4)+2,6,3,'#454a56');
 for(let r=0;r<4;r++)R2(t(7)+r,t(26.5)-r,1,1+r*2,'#5a5570');
 // dining hall
 for(let k=0;k<4;k++){const x=t(24),y=t(7+k*3.3),w=t(2.6),h=t(2.4);R2(x-5,y+4,4,h-8,'#5a2a1a');R2(x+w+1,y+4,4,h-8,'#5a2a1a');table(x,y,w,h);hat(x+6,y+5,'#4fe3ff');hat(x+w-7,y+h-11,'#ff5fa2');pizza(x+w/2,y+h/2)}
 R2(t(26.8),t(3),t(2.2),10,'#9c1f2e');for(let i=2;i<t(2.2);i+=5)R2(t(26.8)+i,t(3),1,10,'#6d1420');
 // east hall
 [[24.5,'#4fe3ff'],[27.5,'#ffd84a']].forEach(([a,c])=>{R2(t(a),t(23)-6,16,6,c);R2(t(a)+2,t(23)-4,12,1,'#1b1524')});
 R2(t(28.2),t(28),8,12,'#ffd84a');R2(t(28.2)+3,t(28)+3,2,5,'#111');
 for(let r=0;r<4;r++)R2(t(26)-r,t(26.5)-r,1,1+r*2,'#5a5570');
 // office
 R2(t(13.5),t(24.8),t(6),t(1.5),'#6b4a2e');R2(t(13.5),t(26.3),t(6),3,'#4a3220');
 R2(t(14.5),t(24.9),16,12,'#151018');R2(t(16.8),t(24.9),16,12,'#151018');R2(t(18.8),t(24.9),9,9,'#8b939c');R2(t(18.8)+3,t(24.9)+3,3,3,'#555');
 R2(t(13.7),t(25.1),8,6,'#efe6d2');R2(t(15.9),t(25.8),5,5,'#e0393e');
 [[14.4,'#ffd84a'],[18.4,'#ff5fa2']].forEach(([a,c])=>{R2(t(a),t(23)-6,14,6,c);R2(t(a)+2,t(23)-4,10,1,'#1b1524')});
 R2(t(20.4),t(28.4),10,10,'#3a3346');R2(t(20.4)+2,t(28.4)+2,6,6,'#252030');
 R2(t(11.6),t(28.5),12,10,'#e8a33a');R2(t(11.6)+2,t(28.5)+2,8,6,'#f3c25a');
}

/* ---------- audio ---------- */
let ac=null,master,sfx,amb,nbuf,hum=null;
function initAudio(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.6;master.connect(ac.destination);sfx=ac.createGain();amb=ac.createGain();sfx.connect(master);amb.connect(master);applyVol()}catch(e){ac=null}}
function route(g,pan,bus){const out=bus||sfx||master;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(out)}else g.connect(out)}
function tone(f,d,type='square',v=.1,pan=0,slide=0,bus){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);route(g,pan,bus);o.start();o.stop(n+d+.02)}
function noise(d,v=.2,pan=0,f=1200){if(!ac)return;if(!nbuf){nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nbuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand()*2-1}
 const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime;s.buffer=nbuf;s.loop=true;fl.type='bandpass';fl.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(fl);fl.connect(g);route(g,pan);s.start();s.stop(n+d+.02)}
function humOn(){if(!ac||hum)return;const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=58;g.gain.value=.03;o.connect(g);g.connect(amb||master);o.start();hum=o}
function humOff(){if(hum){try{hum.stop()}catch(e){}hum=null}}
const later=(ms,f)=>setTimeout(f,ms);
const OC=[16.5,26.5];
const panOf=l=>l==='wdoor'?-.8:l==='edoor'?.8:0;
function near([x,y]){const d=Math.hypot(x-OC[0],y-OC[1]);return[Math.max(.03,.28-d*.011),(x-OC[0])/OC[0]]}
function steps(p){const [v,pan]=near(p);cap('footsteps',pan);noise(.07,v,pan,350);later(190,()=>noise(.07,v,pan,300))}
function rattle(p){const [v,pan]=near(p);cap('vent rattling',pan);[0,90,180,270].forEach(ms=>later(ms,()=>noise(.06,v*.9,pan,2600+rand()*1500)))}
function laugh(p){const [v,pan]=near(p);cap('deep laughter',pan);[0,260,520].forEach((ms,i)=>later(ms,()=>tone(170-i*15,.22,'square',v*.5,pan,-40)))}
function doorSnd(p){noise(.25,.35,p,500);tone(90,.25,'square',.12,p,-40)}
function bang(p){cap('banging on the door',p);[0,170,340].forEach(ms=>later(ms,()=>{noise(.18,.55,p,180);tone(60,.15,'square',.15,p,-20)}))}
function clang(p){cap('clawing at a vent grate',p);[0,120,240,360].forEach(ms=>later(ms,()=>{noise(.12,.45,p,3200);tone(520+rand()*200,.12,'triangle',.08,p)}))}
function breath(p){cap('breathing',p);noise(.9,.13,p,450);later(1000,()=>noise(.7,.09,p,380))}
function hiss(p){cap('hissing',p);noise(.5,.3,p,5200)}
function gatorBellow(v=.25,pan=0,d=1.6){cap('alligator bellow',pan);if(!ac)return;const n=ac.currentTime,o=ac.createOscillator(),o2=ac.createOscillator(),lf=ac.createBiquadFilter(),am=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();
 o.type='sawtooth';o.frequency.setValueAtTime(48,n);o.frequency.linearRampToValueAtTime(37,n+d);o2.type='square';o2.frequency.setValueAtTime(97,n);o2.frequency.linearRampToValueAtTime(74,n+d);
 lf.type='lowpass';lf.frequency.value=380;lfo.frequency.value=16+rand()*4;lg.gain.value=.5;am.gain.value=.5;lfo.connect(lg);lg.connect(am.gain);
 g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.3);g.gain.setValueAtTime(v,n+Math.max(.35,d-.45));g.gain.exponentialRampToValueAtTime(.0001,n+d);
 o.connect(lf);o2.connect(lf);lf.connect(am);am.connect(g);route(g,pan);[o,o2,lfo].forEach(x=>{x.start(n);x.stop(n+d+.05)})}
function gatorHiss(v=.2,pan=0,d=1.2){cap('alligator hiss',pan);if(!ac)return;if(!nbuf)noise(.01,.0001);const n=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createBiquadFilter(),g=ac.createGain();
 s.buffer=nbuf;s.loop=true;f.type='bandpass';f.frequency.setValueAtTime(2600,n);f.frequency.linearRampToValueAtTime(3600,n+d);f.Q.value=.6;h.type='highpass';h.frequency.value=900;
 g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+d*.3);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(f);f.connect(h);h.connect(g);route(g,pan);s.start(n);s.stop(n+d+.05)}
function scrape(v,pan){cap('claws scraping',pan);noise(.08,v,pan,3600+rand()*2400);later(70,()=>noise(.05,v*.6,pan,5600))}
function screech(){[0,1,2,3].forEach(i=>tone(380+i*137,1.3,'sawtooth',.11,0,900));noise(1.3,.5,0,2500)}
function chime(){[523,659,784,1047,784,1047].forEach((f,i)=>later(i*220,()=>tone(f,.5,'triangle',.18)));later(1400,()=>noise(1,.12,0,2200))}
const MB=[659,587,523,587,659,659,659,0,587,587,587,0,659,784,784];
function musicBox(i=0){if(!S.out||S.state!=='play')return;if(MB[i%MB.length]){if(i%MB.length===0)cap('music box tune',.7);tone(MB[i%MB.length]*1.5,.3,'triangle',.07,.7,0,amb)};later(330,()=>musicBox(i+1))}

/* ---------- game ---------- */
const S={state:'title',night:1,time:0,power:100,dl:0,dr:0,ll:0,lr:0,mon:0,cam:3,v:[0,0,0],va:[0,0,0],da:[0,0],out:0,outT:0,outK:0,stat:0,lock:0,lines:[],byOut:0,hour:50,saves:0,plush:0,ns:{push:0,doors:0,dusty:0,rg:0,tix:0}};
let best=1;try{best=Math.min(6,Math.max(1,+localStorage.getItem('ggns-night')||1))}catch(e){}
const usage=()=>1+S.dl+S.dr+S.ll+S.lr+S.mon+S.v[0]+S.v[1]+S.v[2];
const drain=()=>1+(S.dl+S.dr+S.v[0]+S.v[1]+S.v[2])*(SV.up.doors?.7:1)+(S.ll+S.lr)*(SV.up.bulbs?.5:1)+S.mon*(SV.up.cams?.5:1);
const calm=()=>['title','note','shop'].includes(S.state);
const camRoom=()=>CAMS[S.cam];
const nightName=n=>(n===7?'Custom':n===8?'Versus':String(n))+(S.cheat&&n!==8?' (test)':'');
function camRects(id){if(id==='vents')return VENTS;if(id==='westhall')return[[2,23,6,7]];if(id==='easthall')return[[25,23,5,7]];return[ROOMS[id].r]}
function spot(c,k){
 if(c.kind==='vent')return VP[c.node];
 const loc=c.path[c.i];
 if(c.i===0&&c.home)return c.home;
 if(DOORSPOT[loc])return DOORSPOT[loc];if(loc==='bdoor')return DOORSPOT.edoor;
 const [x,y,w,h]=camRects(loc)[0];const o=[[-1.6,0],[1.6,0],[0,1],[0,-1],[-1.6,1],[1.6,-1],[0,0]][k%7];
 return[x+w/2+o[0]*(w<4?.2:w<7?.6:1),y+h/2+o[1]];
}
function say(s){const l=$('log');l.textContent=s;l.classList.remove('flash');void l.offsetWidth;l.classList.add('flash')}
function clock(){const h=Math.min(6,Math.floor(S.time/S.hour));return(h?h:12)+' AM'}

function startNight(n){
 initAudio();S.state='note';S.night=n;S.time=0;S.out=0;S.hour=SV.inv.clock?40:50;S.power=100+10*SV.up.battery+(SV.inv.drink?20:0);
 const lv=n===7?custom:LV[n-1],prev=n>1&&n<7?LV[n-2]:null;
 const fresh=CH.filter((c,i)=>lv[i]&&(n===7||!prev||!prev[i]));
 const I=SV.inv,gear=[];if(I.drink)gear.push('Energy Drink (+20% power)');if(I.plush)gear.push('Lucky Gator Plush');if(I.clock)gear.push('Fast Clock (40-second hours)');
 const basics=n===1?'<ul class="basics"><li>Cameras: press <b>Space</b>, then click a room or press <b>1–9</b>.</li><li>Doorways are blind spots. Flash the hall lights (<b>Q/E</b>) and shut the doors (<b>A/D</b>).</li><li>Everything you switch on drains power. Make it to 6 AM.</li></ul>':'';
 const ch=n===7&&S.chal?CHALS.find(x=>x.id===S.chal):null,real=n===6||(ch&&ch.real);
 const head=n===6?'Something is wrong with Gary<span>Everyone else is faster tonight</span>':ch?`Challenge: ${ch.n}<span>${S.cheat?'Test run: no reward':'Reward: '+COS.find(x=>x.id===ch.cos).n}</span>`:n===7?'Tonight\'s lineup':fresh.length?'New tonight':'Same crew tonight';
 const banner=ch?`<img class="chalban" src="${chalArt(ch)}" alt=""><p>${esc(ch.d)}</p>`:'';
 const realCard=real?`<div class="wc"><div class="rgthumb">${rgSVG()}</div><div><h3>Real Gary</h3><p>${REAL.how}</p></div></div>`:'';
 showOv(`<div class="panel note"><p class="kick">${n===7?'Custom night':'Night '+n} · note from the manager</p>${banner}<h2>${head}</h2>${basics}<div class="who">${realCard}${fresh.map(c=>`<div class="wc"><canvas width="12" height="12" data-i="${CH.indexOf(c)}"></canvas><div><h3>${c.n}</h3><p>${c.how}</p></div></div>`).join('')}</div>${gear.length?`<p class="small">Your gear tonight: ${gear.join(' · ')}</p>`:''}<div class="row"><button class="big" data-go="clockin">Clock in</button>${n===7?'<button data-go="custom">Back</button>':''}<button data-go="shop">Shop ($${SV.money})</button></div></div>`);
 updBtns();
}
function clockIn(){
 const n=S.night,lv=n===7?custom:LV[n-1],I=SV.inv;
 Object.assign(S,{state:'intro',time:0,power:100+10*SV.up.battery+(I.drink?20:0),tixBar:0,dl:0,dr:0,ll:0,lr:0,mon:0,cam:3,v:[0,0,0],va:[0,0,0],da:[0,0],out:0,stat:0,lock:0,byOut:0,saves:0,plush:I.plush?1:0,hour:I.clock?40:50,lines:(LINES[n]||[]).slice(),ns:{push:0,doors:0,dusty:0,rg:0,tix:0}});
 {const ch=n===7&&S.chal?CHALS.find(x=>x.id===S.chal):null;S.realGary=n===6||!!(ch&&ch.real);rgReset();RG.t=38+rand()*15}
 if(I.drink)I.drink--;if(I.plush)I.plush=0;if(I.clock)I.clock--;save();
 CH.forEach((c,i)=>{Object.assign(c,{lv:lv[i],i:0,node:'ve',st:0,lt:0,t:(c.int||5)*(1+rand()),dt:0,m:c.kind==='box'?100:0,run:0,out:0,on:0,room:null,br:0,bp:0,ctrl:null,cd:0,at:0});if(c.paths)c.path=c.paths[rand()*2|0]});
 showOv(`<div class="panel"><h2>${n===7?'Custom night':'Night '+n}<span>12:00 AM</span></h2><p>Each hour lasts ${S.hour} real seconds. Survive ${S.hour*6/60} minutes.</p></div>`);
 updBtns();
 later(1800,()=>{if(S.state==='intro'){S.state='play';$('ov').hidden=true;humOn()}});
}
function sensor(where){if(!SV.up.alarm)return;cap('sensor beep: '+where);tone(1500,.07,'square',.06);later(120,()=>tone(1500,.07,'square',.06));say(`Door sensor: movement at the ${where}.`)}
function repel(c){if(c.real){rgEnd(1);return}if(c.kind==='path')retreat(c,0);else if(c.kind==='vent')c.node='ve';else if(c.kind==='run'){c.run=0;c.m=0}else if(c.kind==='box'){c.out=0;c.m=100}else c.on=0}
function move(c,ni){
 const from=c.path[c.i],to=c.path[ni];c.i=ni;
 if(S.mon&&(camRoom()===from||camRoom()===to))S.stat=1;
 const p=spot(c,CH.indexOf(c));if(c.laugh)laugh(p);else steps(p);
 if(isDoor(to)){sensor(to==='wdoor'?'left door':to==='edoor'?'right door':'left and right doors');c.dt=c.light?9+rand()*3:7-Math.min(4,c.lv/5)+rand()*3;c.br=0;c.lt=0}
}
function retreat(c,i){c.i=i;c.st=0;c.lt=0;c.at=0;c.t=(c.int||5)*(1+rand());if(c.paths&&i===0)c.path=c.paths[rand()*2|0];if(S.mon)S.stat=1}
function doorResolve(c,loc){
 const side=loc==='wdoor'?'left':loc==='edoor'?'right':'both';
   if(c.light){kill(c);return}
   const closed=loc==='bdoor'?(S.dl&&S.dr):loc==='wdoor'?S.dl:S.dr;
   if(c.steal){if(closed){S.saves++;noise(.2,.2,-.8,1500);say('Something scratches at the left door, then scurries off.')}else{S.power=Math.max(0,S.power-8);cap('chewing cables',-.6);noise(.4,.3,-.6,4000);tone(300,.3,'square',.06,-.6,-200);say('Nibbles chewed through a cable! -8% power.')}retreat(c,0);return}
   if(!closed){kill(c);return}
   if(loc==='bdoor'){S.saves++;bang(-.8);bang(.8);retreat(c,0);say('Tentacles slap both doors... then slither back to the Dining Hall.');return}
   S.saves++;bang(panOf(loc));const home=c.freeze||c.invis||c.path[0]==='stage';retreat(c,home?0:1);
   say(c.path[0]==='stage'&&!c.invis?`Something pounds on the ${side} door... then clanks all the way back to the stage.`:`Something pounds on the ${side} door... then shuffles away.`);
}
const ventBusy=(c,node)=>CH.some(o=>o!==c&&o.lv&&o.kind==='vent'&&o.node===node);
const AI={
 path(c,dt,grace){
  const loc=c.path[c.i],watched=S.mon&&camRoom()===loc;
  if(isDoor(loc)){
   const side=loc==='wdoor'?'left':loc==='edoor'?'right':'both';
   if(c.invis){c.br-=dt;if(c.br<=0){c.br=2.2;breath(panOf(loc))}}
   if(c.light&&(loc==='wdoor'?S.ll:S.lr)){c.lt+=dt;if(c.lt>=CLY()){S.saves++;hiss(panOf(loc));retreat(c,0);say('Clyde hisses at the light and scuttles back to the Party Room.');return}}
   c.dt-=dt;if(c.dt>0)return;doorResolve(c,loc);
   return}
  if(c.push){if(watched&&c.i>0){c.st+=dt;if(c.st>=PUSH){c.st=0;c.i--;S.saves++;S.ns.push++;S.stat=1;tone(220,.4,'sawtooth',.1,0,-120);say(`Gary flinches and backs off into the ${ROOMS[c.path[c.i]].n}.`)}}else c.st=0}
  c.t-=dt;if(c.t>0)return;c.t=c.int*(.8+rand()*.4);
  if(S.time<grace)return;
  if((c.freeze||c.push)&&watched)return;
  if(c.camMove&&!S.mon)return;
  if(rand()*20<c.lv)move(c,c.i+1);else if(!c.push&&c.i>1&&rand()<.08)move(c,c.i-1);
 },
 vent(c,dt,grace){
  const n=c.node;
  if(c.visit>0)c.visit-=dt;
  if(n[1]==='d'){c.dt-=dt;if(c.dt>0)return;const k='LMR'.indexOf(n[0]);
   if(c.friendly){if(S.v[k]){kill(c);return}S.power=Math.min(100,S.power+6);S.saves++;S.ns.dusty++;c.visit=2.5;c.node='ve';[784,988,1175].forEach((f,i)=>later(i*90,()=>tone(f,.12,'triangle',.08)));cap('happy beeps');say('Dusty dropped in, tidied up the office and gave you +6% power. Beep boop!');return}
   if(S.v[k]){S.saves++;clang((SHAFT[k]+1-OC[0])/OC[0]);c.node=rand()<.25?'vD':'ve';say(`Something claws at the ${VN[k]} vent grate... then scrambles away.`)}else kill(c);return}
  c.t-=dt;if(c.t>0)return;c.t=c.int*(.8+rand()*.4);
  if(S.time<grace||rand()*20>=c.lv)return;
  let nx;
  if(n==='ve')nx='vt';else if(n==='vt')nx='LMR'[rand()*3|0]+'1';else if(n==='vD')nx='L2';
  else{const s=n[0],adj=s==='M'?(rand()<.5?'L':'R'):'M';nx=n[1]==='1'?(rand()<.7?s+'2':adj+'2'):(rand()<.72?s+'d':adj+'2')}
  if(nx[1]==='d'&&ventBusy(c,nx))return;
  c.node=nx;if(S.mon&&camRoom()==='vents')S.stat=.6;rattle(VP[nx]);
  if(nx[1]==='d'){sensor(VN['LMR'.indexOf(nx[0])]+' vent');}if(nx[1]==='d')c.dt=6-Math.min(3,c.lv/6)+rand()*2.5;
 },
 run(c,dt,grace){
  if(c.run){c.rt-=dt;if(c.rt>0){c.fs-=dt;if(c.fs<=0){c.fs=.16;cap('running footsteps',-.7);noise(.05,.3,-.7,420)}return}
   c.run=0;c.m=0;if(S.dl){S.saves++;bang(-.8);S.power=Math.max(0,S.power-4);say('Fizz slams into the left door and stomps back to the Arcade. (-4% power)')}else kill(c);return}
  if(S.time<grace)return;
  if(S.mon&&camRoom()==='arcade')c.m=Math.max(0,c.m-20*dt);else c.m+=(.4+c.lv*.25)*dt;
  c.m=Math.min(100,c.m);if(c.m>=100&&!c.ctrl)fizzGo(c);
 },
 box(c,dt){
  if(c.out){c.ot-=dt;if(c.ot<=0)kill(c);return}
  c.m-=dt*(.25+c.lv*.1)*(SV.up.crank?.75:1);
  if(c.m<25){c.bp-=dt;if(c.bp<=0){c.bp=2;cap('music box winding down',-.3);tone(880,.08,'square',.05,-.3)}}
  if(c.m<=0){c.m=0;c.out=1;c.ot=4;say('The music box ran out. Pop is coming...');cap('jack-in-the-box tune',-.3);[523,659,784,1047].forEach((f,i)=>later(i*150,()=>tone(f,.2,'square',.1)))}
 },
 stan(c,dt,grace){
  if(c.room){c.at-=dt;
   if(S.mon&&camRoom()===c.room){c.seen+=dt;S.stat=Math.max(S.stat,.6);
    if(c.seen>=1.5){c.room=null;S.mon=0;S.lock=6;S.power=Math.max(0,S.power-3);cap('static burst');noise(.8,.4,0,1500);say('Static Stan fried the cameras! Rebooting for 6 seconds. (-3% power)');updBtns();return}}
   if(c.at<=0)c.room=null;return}
  c.t-=dt;if(c.t>0)return;c.t=c.int*(.8+rand()*.4);if(S.time<grace)return;
  if(rand()*20<c.lv){const rs=['workshop','backstage','stage','arcade','party','westhall','dining','easthall'];c.room=rs[rand()*rs.length|0];c.at=6;c.seen=0;cap('faint static');noise(.3,.04,0,6000)}
 },
 hollow(c,dt){if(!c.on)return;if(S.mon){c.on=0;S.saves++;tone(90,.4,'sine',.1);return}c.ht-=dt;if(c.ht<=0)kill(c)},
 tix(c,dt){
  if(c.on){c.ht-=dt;c.tk=(c.tk||0)-dt;if(c.tk<=0){c.tk=1;cap('loud ticking');tone(880,.06,'square',.26);later(500,()=>{if(c.on)tone(659,.06,'square',.26)})}
   if(c.ht<=0){c.on=0;S.saves++;tone(523,.15,'square',.2);later(150,()=>tone(392,.25,'square',.2));say('Mr. Tix tips his hat and walks out.')}return}
  c.t-=dt;if(c.t>0)return;c.t=c.int*(.8+rand()*.4);
  if(S.time<S.hour*2||CHI.hollow.on||RG.on)return;
  if(rand()*20<c.lv*.5){c.on=1;c.ht=6;c.tk=1.2;S.ns.tix=1;tixArrive();say(`MR. TIX IS IN YOUR OFFICE! Every button you press fills his patience bar (${Math.round(S.tixBar||0)}%), and it never goes down.`)}
 }
};
function update(dt){
 if(S.state!=='play')return;
 S.time+=dt;
 if(S.time>=S.hour*6){win();return}
 while(S.lines.length&&S.lines[0][0]<=S.time)say(S.lines.shift()[1]);
 for(let k=0;k<2;k++)S.da[k]+=([S.dl,S.dr][k]-S.da[k])*Math.min(1,dt*14);
 for(let k=0;k<3;k++)S.va[k]+=(S.v[k]-S.va[k])*Math.min(1,dt*14);
 S.stat=Math.max(0,S.stat-dt*1.6);S.lock=Math.max(0,S.lock-dt);S.safe=Math.max(0,(S.safe||0)-dt);if(S.vs===1&&!S.out)coinTick(dt);
 if(S.out){S.outT+=dt;if(S.outT>S.outK)kill(CHI.hattie,1);return}
 S.power-=dt*.1*drain()*(S.night===6||S.night===7?1.1:1);if(S.cheat&&CHEAT.inf)S.power=100;
 if(S.power<=0){S.power=0;powerOut();return}
 const grace=S.night<=2?15:6;
 if(S.realGary&&!S.vs){rgTick(dt);if(S.state!=='play')return}
 for(const c of CH){if(c.ctrl){ctrlTick(c,dt);if(S.state!=='play')return;continue}if(!c.lv)continue;AI[c.kind](c,dt,grace);if(S.state!=='play')return}
}
function pauseGame(){if(S.state!=='play'||S.vs)return;S.state='paused';humOff();updBtns();pauseMenu()}
function pauseMenu(){
 showOv(`<div class="panel"><h2>Paused<span>${S.night===7?'Custom night':'Night '+S.night}${S.cheat?' (test)':''} · ${clock()}</span></h2><p class="small">The night is frozen. Nothing moves until you resume.</p><div class="row"><button class="big" data-go="resume">Resume</button><button data-go="restart">Restart night</button><button data-go="quit">Quit to title</button><button data-go="settings">Settings</button></div><p class="small">Quitting or restarting gives up this night: no pay, and one-night shop items already used stay used.</p></div>`)}
function exitPrompt(){if(S.state==='play'&&!S.vs){S.state='paused';humOff();updBtns()}if(S.state!=='paused')return;
 showOv(`<div class="panel"><h2 class="dead">Quit this night?<span>${S.night===7?'Custom night':'Night '+S.night} · ${clock()}</span></h2><p>You'll go back to the title screen. This night won't be paid, and one-night shop items already used stay used.</p><div class="row"><button class="big" data-go="resume">Keep playing</button><button data-go="quit">Quit to title</button></div></div>`)}
function resumeGame(){if(S.state!=='paused')return;S.state='play';$('ov').hidden=true;humOn();if(S.out)musicBox();updBtns()}
function tixCheck(){const x=CHI.tix;if(!(x.lv&&x.on))return false;S.tixBar=Math.min(100,(S.tixBar||0)+14+x.lv*.5);tixPunch();
 if(S.tixBar>=100){kill(x);return true}say(`Mr. Tix punches your ticket. Patience ${Math.round(S.tixBar)}% (it never goes down).`);return false}
function tixPunch(){tone(1568,.08,'square',.24);tone(196,.2,'square',.26);noise(.09,.35,0,2400)}
function tixArrive(){cap('LOUD BELL: Mr. Tix is here');for(let i=0;i<10;i++)later(i*85,()=>tone(i%2?1318:1046,.08,'square',.3));later(900,()=>{tone(98,1,'sawtooth',.32,0,-30);tone(147,1,'square',.18,0,-40);noise(.35,.45,0,500)})}
function act(a){
 if(S.state!=='play'||S.out)return;initAudio();
 if(tixCheck())return;
 if(a==='dl'||a==='dr'){S[a]^=1;if(S[a])S.ns.doors++;doorSnd(a==='dl'?-.8:.8)}
 else if(a==='ll'||a==='lr'){S[a]^=1;const p=a==='ll'?-.6:.6;tone(1400,.04,'square',.04,p);
  const door=a==='ll'?'wdoor':'edoor';if(S[a]&&CH.some(c=>c.lv&&c.path&&!c.invis&&(c.path[c.i]===door||c.path[c.i]==='bdoor')))tone(150,.6,'sawtooth',.14,p,-60)}
 else if(a==='mon'){
  if(!S.mon&&S.lock>0){say(`Cameras rebooting... ${Math.ceil(S.lock)}s`);return}
  S.mon^=1;noise(.12,.08,0,3000);
  const h=CHI.hollow;if(!S.mon&&h.lv&&!h.on&&!CHI.tix.on&&rand()*20<h.lv*.6){h.on=1;h.ht=2.6;cap('low hum in the office');tone(70,.8,'sine',.14)}}
 else if(a==='wind'){const p=CHI.pop;if(!p.lv||p.out)return;if(!(S.mon&&S.cam===2)){say('Switch to camera 2 to wind the music box.');return}p.m=Math.min(100,p.m+(SV.up.crank?24:12));tone(1100+rand()*300,.04,'square',.05,-.4)}
 else if(a[0]==='v'){const k=+a[1];S.v[k]^=1;const p=(SHAFT[k]+1-OC[0])/OC[0];noise(.2,.3,p,900);tone(140,.18,'square',.08,p,-50)}
 updBtns();
}
function setCam(n){if(S.state!=='play'||S.out)return;if(tixCheck())return;if(S.lock>0){say(`Cameras rebooting... ${Math.ceil(S.lock)}s`);return}S.cam=n;S.mon=1;S.stat=.5;noise(.1,.08,0,3000);updBtns()}
function powerOut(){
 Object.assign(S,{out:1,dl:0,dr:0,ll:0,lr:0,mon:0,v:[0,0,0],outT:0,outK:8+rand()*12});CHI.tix.on=0;CHI.hollow.on=0;
 humOff();cap('power shutting down');tone(300,1.6,'sawtooth',.15,0,-260);say('The power is out. Something is humming a tune at the right door...');updBtns();later(3000,()=>musicBox());
}
function kill(c,byOut=0){
 if(S.state!=='play')return;
 if(S.vs===1&&S.safe>0){repel(c);return}
 if(S.cheat&&CHEAT.god&&!S.vs){repel(c);if(byOut){S.out=0;S.power=100;S.outT=0;humOn()}S.stat=1;tone(330,.2,'triangle',.1);say(`${c.n} would have got you there. (No jumpscares is on.)`);return}
 if(S.plush&&!byOut){S.plush=0;S.saves++;ach('lucky');repel(c);S.stat=1;tone(660,.15,'triangle',.15);later(150,()=>tone(990,.25,'triangle',.15));say(`Squeak! Your Lucky Gator Plush scared off ${c.n}. (plush used up)`);return}
 S.state='scare';S.byOut=byOut;humOff();rgReset();
 $('sc').hidden=!!c.real;$('scReal').hidden=!c.real;if(c.real)$('scReal').innerHTML=rgSVG();
 const g=$('sc').getContext('2d');g.clearRect(0,0,12,12);g.drawImage(c.spr,0,0);
 $('scare').classList.add('show');screech();if(c.real)gatorBellow(.4,0,1.6);
 later(1500,()=>{$('scare').classList.remove('show');if(S.vs){S.catches.push([c.id,(VS.meta.ctrl||{})[c.id]||'']);
   if(S.lives>1){S.lives--;repel(c);if(byOut){S.out=0;S.power=25;S.outT=0}S.safe=4;S.state='play';humOn();VS.sref.set(vsSnap()).catch(()=>{});say(`${c.n} caught you! ${S.lives} ${S.lives===1?'life':'lives'} left. 4 seconds of safety.`);return}
   S.lives=0;vsEnd('anim',c,byOut?'power':'');return}S.state='dead';noteDeath(c);
  const hrs=Math.floor(S.time/S.hour),hp=S.cheat?0:hrs*4;if(hp){SV.money+=hp;SV.stats.earned+=hp;save();if(SV.money>=500)ach('rich')}
  showOv(`<div class="panel"><h2 class="dead">Game over</h2><p>${c.n} got you at ${clock()} on ${S.night===7?'the Custom Night':'Night '+S.night}.</p><p class="small">${byOut?'The power ran out. Close doors and vents only when something is actually there.':(c.tip||c.how)}</p><p>${S.cheat?'Test run: no pay.':`Hazard pay: $${hp} (${hrs} ${hrs===1?'hour':'hours'} worked). Wallet: $${SV.money}`}</p><div class="row"><button class="big" data-go="retry">Retry</button><button data-go="shop">Shop</button><button data-go="title">Back</button></div></div>`)});
}
function win(){
 S.state='win';humOff();chime();rgReset();
 if(S.vs){vsEnd('guard');return}
 if(S.cheat){showOv(`<div class="panel"><h2>6:00 AM<span>Test run of ${S.night===7?'the Custom Night':'Night '+S.night} survived</span></h2><p class="small">Pay and night unlocks are off for test runs.</p><div class="row"><button class="big" data-go="cheat">Test menu</button><button data-go="title">Back</button></div></div>`);return}
 const n=S.night,base=n===7?20+Math.round(custom.reduce((a,b)=>a+b,0)/3):30+10*n,pw=Math.round(Math.max(0,S.power)/2),sv=S.saves*4,tot=base+pw+sv;
 SV.money+=tot;save();winAch(n,tot);
 const fileId=n<=6?String(n):(S.chal==='whole'?'end':null),newFile=fileId?unlockFile(fileId):false,fileBtn=fileId&&SV.files.includes(fileId)?`<button data-go="file-${fileId}" data-from="win">${newFile?'NEW: ':''}${fileId==='end'?'Read the ending':'Read the story file'}</button>`:'';
 const slip=`<table class="pay"><tr><td>Shift pay</td><td>$${base}</td></tr><tr><td>Power left (${Math.round(Math.max(0,S.power))}%)</td><td>+$${pw}</td></tr><tr><td>Close calls ×${S.saves}</td><td>+$${sv}</td></tr><tr class="tot"><td>Paid tonight</td><td>$${tot}</td></tr></table><p class="small">Wallet: $${SV.money}</p>`;
 if(n===7){const sum=custom.reduce((a,b)=>a+b,0);let award='';const ch=S.chal?CHALS.find(x=>x.id===S.chal):null;
  if(ch){ach('challenger');if(ch.id==='whole')ach('legend');const cs=COS.find(x=>x.id===ch.cos),fresh=!SV.cos.owned.includes(cs.id);if(fresh){SV.cos.owned.push(cs.id);if(!SV.cos.eq)SV.cos.eq=cs.id;save();pfRender()}
   award=`<p class="youwin">${ch.n}: beaten!</p><p>${fresh?'Unlocked':'You already own'} the <b>${cs.n}</b> badge with the title "${cs.title}". ${fresh?'Equip it from your profile.':''}</p>`}
  showOv(`<div class="panel"><h2>6:00 AM<span>${ch?'Challenge complete':'Custom night cleared'}</span></h2>${award}<p>Difficulty total: ${sum} / ${CH.length*20}</p>${slip}<div class="row">${fileBtn}<button class="big" data-go="shop">Shop</button><button data-go="custom">Custom night</button><button data-go="title">Back</button></div></div>`);S.lastWin=$('ov').innerHTML;return}
 if(n>=best&&n<6){best=n+1;try{localStorage.setItem('ggns-night',best)}catch(e){}}
 const fin=n===6,wk=n===5;if(fin&&!SV.beat6){SV.beat6=1;save()}
 showOv(`<div class="panel"><h2>6:00 AM<span>Night ${n} survived</span></h2><p>${fin?'You beat the shift that was never on the schedule, and Real Gary crawled back into the screen. The Custom Night and its challenges are now unlocked!':wk?'Night 6 is now open... and something is wrong with Gary.':'The ovens hum back to life. The band shuffles back to the stage.'}</p>${slip}<div class="row">${fileBtn}${fin?'<button class="big" data-go="shop">Shop</button><button data-go="custom">Custom night</button>':`<button class="big" data-go="next">Night ${n+1}</button><button data-go="shop">Shop</button>`}<button data-go="title">Back</button></div></div>`);S.lastWin=$('ov').innerHTML;
}
const CHEAT={inf:0,god:0};
function cheatMenu(){S.state='title';updBtns();
 showOv(`<div class="panel"><h2>Test menu<span>Try out any night and its animatronics</span></h2><p class="small">Test runs don't pay you or unlock nights, so your real progress is safe.</p><p class="lbl">Jump to</p><div class="cheats">${[1,2,3,4,5,6].map(n=>`<button data-go="cheat-n-${n}">Night ${n}</button>`).join('')}<button data-go="cheat-custom">Custom night</button></div><p class="lbl">Cheats</p><div class="cheats"><button data-go="cheat-inf" class="${CHEAT.inf?'on':''}">Infinite power: ${CHEAT.inf?'On':'Off'}</button><button data-go="cheat-god" class="${CHEAT.god?'on':''}">No jumpscares: ${CHEAT.god?'On':'Off'}</button></div><div class="row"><button data-go="title">Back</button></div></div>`,1)}
let shopNext=0;
function shop(next){if(next!==undefined)shopNext=next;S.state='shop';updBtns();
 showOv(`<div class="panel wide"><h2>Prize counter<span>You have $${SV.money}</span></h2><div class="shop">${SHOP.map(it=>{const o=own(it),maxed=o>=it.max,price=it.p[Math.min(o,it.p.length-1)];return`<div class="item"><div class="ih"><canvas width="12" height="12" data-s="${it.id}"></canvas><h3>${it.n}</h3></div><p>${it.d}</p><p class="own">${it.perm?(it.max>1?`Level ${o} of ${it.max}`:o?'Owned':'Not owned'):`Holding ${o} of ${it.max}`}</p><button data-go="buy-${it.id}"${maxed||SV.money<price?' disabled':''}>${maxed?(it.perm?'Owned':'Full'):'Buy · $'+price}</button></div>`}).join('')}</div>${cosShop()}<div class="row">${shopNext?`<button class="big" data-go="night-${shopNext}">${shopNext===7?'Custom night':'Night '+shopNext}</button>`:''}<button data-go="title">Back</button></div></div>`)}
function buy(id){const it=SHOP.find(x=>x.id===id);if(!it)return;const o=own(it);if(o>=it.max)return;const price=it.p[Math.min(o,it.p.length-1)];if(SV.money<price)return;
 SV.money-=price;if(it.perm)SV.up[id]++;else SV.inv[id]++;save();if(SHOP.filter(x=>x.perm).every(x=>SV.up[x.id]>=x.max))ach('upgraded');initAudio();tone(988,.08,'square',.08);later(90,()=>tone(1319,.12,'square',.08));const sc=$('ov').scrollTop;shop();$('ov').scrollTop=sc}
function shopFrom(){const st=S.state,n=S.night;return st==='note'||st==='dead'?n:st==='win'?(n===7?7:n<6?n+1:0):0}
function showOv(h,nf){{const cp=$('caps');if(cp)cp.textContent=''}const o=$('ov');o.innerHTML=h;o.hidden=false;if(!nf)o.scrollTop=0;o.querySelectorAll('canvas[data-i]').forEach(k=>k.getContext('2d').drawImage(CH[+k.dataset.i].spr,0,0));o.querySelectorAll('canvas[data-c]').forEach(k=>{const [kind,id]=k.dataset.c.split(':');cosArt(k,kind,id)});o.querySelectorAll('canvas[data-s]').forEach(k=>{const it=SHOP.find(x=>x.id===k.dataset.s);if(it)k.getContext('2d').drawImage(it.spr,0,0)});const b=o.querySelector('button');if(b&&!nf)b.focus({preventScroll:true})}
function title(){S.state='title';S.cheat=0;S.chal=null;rgReset();updBtns();
 showOv(`<div class="panel"><h2>Some Nights in the Office<span>A night shift at Gator Gary's</span></h2><p>Sixteen animatronics. Watch the cameras, light the halls, seal the vents, and make it to 6 AM without running out of power.</p><div class="row">${best>1||SV.beat6||SV.top>1?`<button class="big" data-go="cont">${best>1?'Continue Night '+best:'Start Night 1'}</button><button data-go="nights">Choose a night</button>${best>1?'<button data-go="reset">Restart from Night 1</button>':''}`:'<button class="big" data-go="new">Start Night 1</button>'}${SV.beat6?'<button data-go="custom">Custom night</button>':''}<button data-go="shop">Shop ($${SV.money})</button><button data-go="vs">Versus (online)</button></div><p class="small">A/D doors · Q/E lights · Z/X/C vents · W wind · Space cameras · 1–9 rooms</p><div class="row"><button data-go="stats">Stats and achievements</button><button data-go="settings">Settings</button></div><p><button class="tiny" data-go="cheat">Test menu (cheats)</button></p></div>`)}
const NIGHTNOTE=['Sprocket, Penny and Gary. A gentle start.','Tangles, Fizz and Nibbles join in.','Hattie, Pop and Clyde wake up.','Mimi, Stan, Bubbles and Dusty arrive.','Hollow, Echo and Mr. Tix. Everyone is awake.','The final night. Something else is coming.'];
function nightsPanel(){S.state='title';updBtns();const top=SV.beat6?6:Math.max(best,Math.min(6,SV.top|0));
 showOv(`<div class="panel wide"><h2>Choose a night<span>Replay any night you have reached</span></h2><p class="small">Replays pay hazard pay as usual and can still unlock achievements. Your progress (Continue Night ${best}) stays where it is.</p>
 <div class="nights">${[1,2,3,4,5,6].map(n=>{const open=n<=top,done=n<best||(n===6&&SV.beat6);return`<button data-go="night-${n}"${open?'':' disabled'} class="nbtn${done?' done':''}"><b>Night ${n}</b><span>${open?NIGHTNOTE[n-1]:'Locked: survive Night '+(n-1)+' first.'}</span>${done?'<i>Survived</i>':n===best&&open?'<i>Up next</i>':''}</button>`}).join('')}</div>
 <div class="row"><button data-go="title">Back</button></div></div>`,1)}
function resetPanel(){S.state='title';updBtns();
 showOv(`<div class="panel"><h2>Restart from Night 1?<span>Start the story over</span></h2><p>Your progress goes back to Night 1, so <b>Continue</b> will start there again.</p><p class="small">You keep your money, upgrades, cosmetics, achievements, stats, story files and Custom Night access. You can still replay any night from <b>Choose a night</b>.</p><div class="row"><button class="big" data-go="reset-yes">Yes, start at Night 1</button><button data-go="title">Cancel</button></div></div>`,1)}
function customPanel(){S.state='title';updBtns();
 const cur=S.chal?CHALS.find(x=>x.id===S.chal):null;
 showOv(`<div class="panel wide"><h2>Custom night<span>Beat a challenge to win a profile badge, or build your own lineup</span></h2>${S.cheat?'<p class="small">Test run: challenges give no rewards.</p>':''}
 <p class="lbl">Challenges</p><div class="chals">${CHALS.map(ch=>{const done=SV.cos.owned.includes(ch.cos);return`<button data-go="chal-${ch.id}" class="chal" style="background-image:url(${chalArt(ch)})" aria-label="${esc(ch.n)}${done?' (beaten)':''}"><span class="ct">${esc(ch.n)}</span>${done?'<span class="cdone">Beaten</span>':''}</button>`}).join('')}</div>
 <p class="lbl">Lineup (0 to 20)</p><div class="cn">${CH.map((c,i)=>`<label><canvas width="12" height="12" data-i="${i}"></canvas><span>${c.n}</span><input type="range" min="0" max="20" value="${custom[i]}" data-k="${i}" aria-label="${c.n} difficulty"><b id="cv${i}">${custom[i]}</b></label>`).join('')}</div>
 <div class="row"><button data-go="p0">All 0</button><button data-go="p5">All 5</button><button data-go="p10">All 10</button><button data-go="p20">All 20</button></div>
 <div class="row"><button class="big" data-go="cstart" id="cstartBtn">${cur?'Start '+cur.n:'Start custom night'}</button><button data-go="title">Back</button></div></div>`,1)}
function saveCustom(){try{localStorage.setItem('ggns-custom',JSON.stringify(custom))}catch(e){}}
$('ov').addEventListener('input',e=>{const sk=e.target.dataset.set;if(sk){SET[sk]=+e.target.value;e.target.style.setProperty('--p',e.target.value+'%');$('sv-'+sk).textContent=e.target.value+'%';applyVol();saveSet();return}const k=e.target.dataset.k;if(k==null)return;custom[+k]=+e.target.value;$('cv'+k).textContent=e.target.value;saveCustom();
 if(S.chal){S.chal=null;document.querySelectorAll('.chal.on').forEach(b=>b.classList.remove('on'));const sb=$('cstartBtn');if(sb)sb.textContent='Start custom night'}});
$('ov').addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(!g)return;const v=g.dataset.go;
 if(v==='nights')nightsPanel();else if(v==='reset')resetPanel();else if(v==='reset-yes'){SV.top=Math.max(SV.top|0,best);save();best=1;try{localStorage.setItem('ggns-night',1)}catch(e){}startNight(1)}
 else if(v==='new')startNight(1);else if(v==='cont')startNight(best);else if(v==='next')startNight(S.night+1);else if(v==='retry')startNight(S.night);
 else if(v==='custom'){if(SV.beat6||S.cheat)customPanel();else title()}else if(v==='cstart')startNight(7);
 else if(v==='clockin')clockIn();else if(v==='shop')shop(shopFrom());
 else if(v==='pf-save')pfSave();else if(v==='pf-cancel')pfBack();else if(v.startsWith('av-')&&CHI[v.slice(3)]){PF.sel=v.slice(3);document.querySelectorAll('.avs button').forEach(b=>b.classList.toggle('on',b.dataset.go===v))}
 else if(v==='settings')settingsPanel();else if(v==='set-back'){if(S.state==='paused')pauseMenu();else title()}
 else if(v==='set-cap'){SET.cap^=1;saveSet();settingsPanel()}else if(v==='set-icons'){SET.icons^=1;saveSet();settingsPanel()}else if(v==='set-anim'){SET.anim^=1;saveSet();settingsPanel()}else if(v==='set-test'){initAudio();applyVol();tone(660,.15,'square',.12);later(160,()=>tone(880,.2,'square',.12));later(400,()=>tone(196,.6,'sine',.12,0,0,amb))}
 else if(v==='stats')statsPanel();else if(v==='file-skip'){clearInterval(typeT);const f=FILES.find(x=>x.id===(fileBack&&fileBack.id));if(f){$('ptext').textContent=f.t;g.hidden=true}}
 else if(v.startsWith('file-')&&v!=='file-back'){const from=g.dataset.from||'stats';filePanel(v.slice(5),{from,id:v.slice(5)})}
 else if(v==='file-back'){clearInterval(typeT);if(fileBack&&fileBack.from==='win'&&S.lastWin){$('ov').innerHTML=S.lastWin;$('ov').querySelectorAll('canvas[data-i]').forEach(k=>k.getContext('2d').drawImage(CH[+k.dataset.i].spr,0,0))}else statsPanel()}
 else if(v.startsWith('cbuy-')){const [,kind,id]=v.split('-');cosBuy(kind,id)}else if(v.startsWith('cuse-')){const [,kind,id]=v.split('-');cosUse(kind,id)}
 else if(v==='resume')resumeGame();else if(v==='restart'){rgReset();startNight(S.night)}else if(v==='quit'){rgReset();humOff();title()}
 else if(v==='cheat')cheatMenu();else if(v.startsWith('cheat-n-')){S.cheat=1;startNight(+v.slice(8))}else if(v==='cheat-custom'){S.cheat=1;customPanel()}
 else if(v==='cheat-inf'){CHEAT.inf^=1;cheatMenu()}else if(v==='cheat-god'){CHEAT.god^=1;cheatMenu()}
 else if(v==='vs')vsMenu();else if(v==='vs-create')vsCreate();else if(v==='vs-quick')vsQuick();else if(v==='vs-swap')vsSwap();else if(v==='vs-qp')vsQp();else if(v==='vs-join')vsJoin();else if(v==='vs-leave')vsLeave();else if(v==='vs-start')vsStart();else if(v==='vs-rematch')vsRematch();
 else if(v.startsWith('vs-role-'))vsRole(v.slice(8));else if(v.startsWith('vs-ai-'))vsAi(+v.slice(6));
 else if(v.startsWith('buy-'))buy(v.slice(4));else if(v.startsWith('night-'))startNight(+v.slice(6));
 else if(v[0]==='p'&&/^p\d+$/.test(v)){S.chal=null;custom=custom.map(()=>+v.slice(1));saveCustom();customPanel()}
 else if(v.startsWith('chal-')){const ch=CHALS.find(x=>x.id===v.slice(5));if(ch){S.chal=ch.id;custom=chalLv(ch);startNight(7)}}
 else if(v.startsWith('cos-')){const id=v.slice(4);if(id==='none'||SV.cos.owned.includes(id)){SV.cos.eq=id==='none'?'':id;save();pfRender();document.querySelectorAll('.coss button').forEach(b=>b.classList.toggle('on',b.dataset.go===v))}}
 else title()});

/* ---------- controls ---------- */
$('cams').innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>`<button data-c="${n}" aria-label="Camera ${n}: ${NAME(CAMS[n])}"><canvas class="th" width="64" height="40"></canvas><span class="cn">${n}</span><span class="cl">${NAME(CAMS[n]).split(' ')[0]}</span></button>`).join('');
/* camera buttons: a picture of each room cut from the map */
function camThumbs(){document.querySelectorAll('#cams [data-c]').forEach(b=>{const id=CAMS[+b.dataset.c],rs=camRects(id),k=b.querySelector('canvas');
 const bw=Math.max(32,Math.round(b.clientWidth/2)),bh=Math.max(20,Math.round(b.clientHeight/2));if(k.width!==bw||k.height!==bh){k.width=bw;k.height=bh}const CW=bw,CHh=bh;
 let x0=99,y0=99,x1=0,y1=0;rs.forEach(([x,y,w,h])=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+w);y1=Math.max(y1,y+h)});
 const g=k.getContext('2d');
 /* show the whole room: pad the room's box out to the button's shape with the surrounding map, then fit */
 const rw=t(x1-x0),rh=t(y1-y0),ar=CW/CHh,contain=Math.min(CW/rw,CHh/rh),cover=Math.max(CW/rw,CHh/rh),sc=Math.sqrt(contain*cover);
 /* halfway between showing the whole room and filling the button */
 const sw=CW/sc,sh=CHh/sc,cx0=t(x0)+rw/2-sw/2,cy0=t(y0)+rh/2-sh/2;g.imageSmoothingEnabled=false;g.fillStyle='#0a0710';g.fillRect(0,0,CW,CHh);
 g.globalAlpha=.45;g.drawImage(base,cx0,cy0,sw,sh,0,0,CW,CHh);g.globalAlpha=1;
 rs.forEach(([x,y,w,h])=>g.drawImage(base,t(x),t(y),t(w),t(h),(t(x)-cx0)*sc,(t(y)-cy0)*sc,t(w)*sc,t(h)*sc))})}
{let rT=0;new ResizeObserver(()=>{clearTimeout(rT);rT=setTimeout(camThumbs,60)}).observe($('cams'))}
/* control buttons: pixel icon + small label */
const BTNI={dl:['door',-1,'Left door'],dr:['door',1,'Right door'],ll:['light',-1,'Left light'],lr:['light',1,'Right light'],mon:['cam',0,'Cameras'],wind:['wind',0,'Wind music box'],v0:['vent',-1,'Left vent'],v1:['vent',0,'Middle vent'],v2:['vent',1,'Right vent']};
document.querySelectorAll('.ctrl [data-a]').forEach(b=>{const a=b.dataset.a,i=BTNI[a];if(!i)return;const key=(b.querySelector('kbd')||{}).textContent||'';
 b.setAttribute('aria-label',i[2]+(key?' ('+key+')':''));b.classList.add('pic');
 b.innerHTML=`<canvas class="gi" width="20" height="16"></canvas><span class="bw"><span class="bl">${a[0]==='v'?['Left','Middle','Right'][+a[1]]:a==='wind'?'Wind box (cam 2)':i[2]}</span><kbd>${key}</kbd></span>`});
let giKey='';
function btnGlyphs(){const key=[S.dl,S.dr,S.ll,S.lr,S.mon,S.v.join('')].join();if(key===giKey)return;giKey=key;
 document.querySelectorAll('.ctrl [data-a]').forEach(b=>{const a=b.dataset.a,i=BTNI[a],k=b.querySelector('canvas');if(!i||!k)return;
  const on=!!(a[0]==='v'?S.v[+a[1]]:a==='wind'?0:S[a]),g=k.getContext('2d');g.clearRect(0,0,20,16);
  glyph(g,i[0],on,10,8,on?'#1a1226':'#efe6ff',on?(a==='ll'||a==='lr'?'#ffd84a':a==='mon'?'#7cff6b':'#ff3b3b'):'#3a2d52',i[1])})}
$('cams').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)setCam(+b.dataset.c)});
document.querySelectorAll('.ctrl').forEach(el=>el.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a)}));
addEventListener('keydown',e=>{
 if((e.key==='Escape'||e.key.toLowerCase()==='p')&&!(e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))){if(S.state==='play'&&!S.vs){e.preventDefault();pauseGame();return}if(S.state==='paused'){e.preventDefault();resumeGame();return}}
 if(e.key==='Enter'&&e.target&&e.target.id==='vsCode'){e.preventDefault();vsJoin();return}
 if(e.key==='Enter'&&e.target&&e.target.id==='pfName'){e.preventDefault();pfSave();return}
 if(!$('ov').hidden&&e.target.closest&&e.target.closest('#ov'))return;
 if(S.vs===2&&S.state==='watch'){const K={w:'W',arrowup:'W',s:'S',arrowdown:'S',' ':'Space',a:'A',arrowleft:'A',d:'D',arrowright:'D','1':'1','2':'2','3':'3'}[e.key.toLowerCase()];if(K){e.preventDefault();animSend((VS.ops||[]).find(o=>o.key===K&&o.en))}return}
 if(e.key.toLowerCase()==='m'&&!(e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))&&(S.state==='play'||S.state==='paused')&&S.vs!==2&&S.vs!==3){e.preventDefault();SET.icons^=1;saveSet();say(SET.icons?'Map icons on. Click them to use doors, lights, vents and cameras.':'Map icons off. Press M to bring them back.');return}
 if(e.key.toLowerCase()==='f'&&S.state==='play'&&S.realGary){e.preventDefault();flashCam();return}
 const k=e.key.toLowerCase(),m={a:'dl',d:'dr',q:'ll',e:'lr',' ':'mon',s:'mon',z:'v0',x:'v1',c:'v2',w:'wind'};
 if(m[k]&&S.state==='play'){e.preventDefault();act(m[k])}
 else if(/^[1-9]$/.test(k)&&S.state==='play')setCam(+k);
});
const inR=(x,y,[rx,ry,rw,rh])=>x>=rx&&x<rx+rw&&y>=ry&&y<ry+rh;
function iconAt(x,y){if(!SET.icons||S.state!=='play'||S.vs>=2)return -1;return iconList().findIndex(o=>Math.abs(o.x-x)<.62&&Math.abs(o.y-y)<.62)}
cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*C,y=(e.clientY-b.top)/b.height*R;iconHover=iconAt(x,y);cv.style.cursor=iconHover>=0?'pointer':''});
cv.addEventListener('pointerleave',()=>{iconHover=-1;cv.style.cursor=''});
cv.addEventListener('pointerdown',e=>{
 if(S.state!=='play')return;const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*C,y=(e.clientY-b.top)/b.height*R;
 {const k=iconAt(x,y);if(k>=0){e.preventDefault();return act(iconList()[k].a)}}
 if(S.vs===1&&S.mon&&!S.out){const k=(S.coins||[]).findIndex(o=>o.room===camRoom()&&Math.hypot(o.x-x,o.y-y)<1);if(k>=0)return grabCoin(k)}
 if(inR(x,y,[10,26,1,2]))return act('dl');if(inR(x,y,[22,26,1,2]))return act('dr');
 for(let k=0;k<3;k++)if(inR(x,y,[SHAFT[k],21,2,2]))return act('v'+k);
 if(VENTS.some(r=>inR(x,y,r)))return setCam(9);
 for(const n in CAMS){if(CAMS[n]!=='vents'&&inR(x,y,ROOMS[CAMS[n]].r))return setCam(+n)}
});
function updBtns(){
 document.querySelectorAll('.ctrl [data-a]').forEach(b=>{const a=b.dataset.a;if(a==='wind')return;const on=!!(a[0]==='v'?S.v[+a[1]]:S[a]);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 document.querySelectorAll('#cams [data-c]').forEach(b=>b.classList.toggle('on',!!S.mon&&+b.dataset.c===S.cam));btnGlyphs();
 const wb=document.querySelector('[data-a=wind]'),pop=CHI.pop;wb.hidden=!(!calm()&&pop.lv);wb.classList.toggle('ready',!!(S.mon&&S.cam===2));
}
let hudKey='';
function hud(){
 {const pb=$('hbtns'),show=(S.state==='play'||S.state==='paused')&&!S.vs;if(pb.hidden===show)pb.hidden=!show;$('pauseBtn').firstChild.textContent=S.state==='paused'?'Resume':'Pause'}
 {const fb=$('flashCam'),show=!!(S.realGary&&S.state==='play'&&!S.vs);if(fb.hidden===show)fb.hidden=!show;if(show){fb.style.setProperty('--cd',(RG.cd/8*360).toFixed(0)+'deg');fb.disabled=RG.cd>0}}
 const p=Math.ceil(S.power),u=calm()||S.out?0:usage(),pop=CHI.pop,showPop=!calm()&&pop.lv>0;
 const v=S.out?'NO POWER':S.lock>0?`CAMERAS REBOOTING ${Math.ceil(S.lock)}s`:S.mon?`CAM ${S.cam} · ${NAME(camRoom())}`:'Cams off';
 const el=Math.min(S.time,S.hour*6),hs=Math.ceil(S.hour-(el%S.hour))||S.hour,left=Math.ceil(S.hour*6-el),pm=Math.ceil(pop.m||0);
 const key=[SV.money,Math.round(S.tixBar||0),CHI.tix.on,S.night,S.cheat,clock(),p,u,v,hs,left,showPop,pm,pop.out,S.vs,S.lives,S.state].join('|');if(key===hudKey)return;hudKey=key;
 $('hn').textContent=nightName(S.night);$('hc').textContent=clock();$('hp').textContent=p+'%';
 $('hb').style.width=Math.min(100,p)+'%';$('hb').style.background=p>40?'var(--g)':p>15?'var(--y)':'var(--r)';
 const cls=u>=6?'u x':u>=4?'u h':'u';$('hu').innerHTML=[0,1,2,3,4,5,6,7,8].map(i=>`<span class="${i<u?cls:''}"></span>`).join('');
 $('hv').textContent=v;$('pMoney').textContent='$'+SV.money;
 $('hs').textContent=Math.floor(S.time/S.hour)>=5?left+'s to 6 AM':hs+'s';$('hh').style.width=(100*(1-(el%S.hour)/S.hour))+'%';$('hl').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 $('hud').classList.toggle('vs',!!S.vs&&S.state!=='title');$('hlv').textContent='♥'.repeat(S.lives|0)+'♡'.repeat(Math.max(0,3-(S.lives|0)));
 $('hud').classList.toggle('pop',showPop);{const tx=CHI.tix,tb=Math.round(S.tixBar||0);$('hud').classList.toggle('tix',!calm()&&!!tx.lv);$('htx').textContent=tb+'%'+(tx.on?' · HE IS HERE':'');$('htb').style.width=tb+'%';$('htw').classList.toggle('hot',!!tx.on)}$('hm').textContent=pop.out?'EMPTY':pm+'%';$('hmb').style.width=pm+'%';$('hmb').style.background=pm>50?'var(--g)':pm>25?'var(--y)':'var(--r)';$('hmw').classList.toggle('low',pm<=25);
 updBtns();
}

/* ---------- render ---------- */
const LIGHT={ll:[8,25,3,4],lr:[22,25,3,4]};
function darkness(alpha,holes,office,flick){
 dx.globalCompositeOperation='source-over';dx.clearRect(0,0,W,H);dx.fillStyle=`rgba(6,3,12,${alpha})`;dx.fillRect(0,0,W,H);
 dx.globalCompositeOperation='destination-out';
 if(office){const g=dx.createRadialGradient(t(16.5),t(26.5),8,t(16.5),t(26.5),120);g.addColorStop(0,`rgba(0,0,0,${flick})`);g.addColorStop(1,'rgba(0,0,0,.45)');dx.fillStyle=g;dx.fillRect(t(10),t(22),t(13),t(8))}
 holes.forEach(([x,y,w,h,a])=>{dx.fillStyle=`rgba(0,0,0,${a})`;dx.fillRect(t(x),t(y),t(w),t(h))});
 cx.drawImage(dk,0,0);
}
/* ---------- character animation ---------- */
const ASTY={sprocket:'hop',penny:'hop',fizz:'hop',nibbles:'hop',dusty:'hop',gary:'snap',clyde:'snap',tix:'snap',hattie:'sway',bubbles:'sway',mimi:'sway',tangles:'sway',hollow:'float',echo:'float',stan:'glitch',pop:'glitch'};
const EYEROWS={echo:[3],dusty:[3,4],clyde:[2]};
function mkBlink(c){const rows=c.spr.rows;if(!rows||c.id==='stan'||c.id==='hollow')return null;const R=rows.map(r=>[...r.padEnd(12,'.')]);let hit=0;
 const body=r=>{const n={};r.forEach(ch=>{if(!'.kwe'.includes(ch))n[ch]=(n[ch]|0)+1});return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||'k'};
 if(EYEROWS[c.id]){const er=EYEROWS[c.id],last=er[er.length-1];er.forEach(j=>{const b=body(R[j]);R[j]=R[j].map((ch,i)=>{if(ch!=='w'&&!(ch==='k'&&R[j][i-1]==='w'))return ch;hit=1;return j===last?'k':b})})}
 else for(let j=0;j<7&&j<R.length;j++){const r=R[j],eye=new Set();r.forEach((ch,i)=>{if(ch==='e'&&('wk'.includes(r[i-1])||'wk'.includes(r[i+1]))){eye.add(i);if('wk'.includes(r[i-1]))eye.add(i-1);if('wk'.includes(r[i+1]))eye.add(i+1)}});
  if(eye.size){hit=1;eye.forEach(i=>r[i]='k')}}
 return hit?mk(R.map(r=>r.join(''))):null}
CH.forEach((c,i)=>{c._ix=i;c.blk=mkBlink(c)});
const RMOT=matchMedia('(prefers-reduced-motion: reduce)');
const animOn=()=>SET.anim&&!RMOT.matches;
/* returns a pose for character c at time tm (seconds) */
function pose(c,tm,mvT){const ph=(c._ix|0)*1.7,st=ASTY[c.id]||'hop',P={dx:0,dy:0,rot:0,sx:1,sy:1,a:1,img:c.spr,ghost:0};
 if(c.blk&&((tm+ph*.37)%4.2)<.14)P.img=c.blk;
 if(!animOn())return P;
 if(st==='hop'){const b=Math.abs(Math.sin(tm*3.2+ph));P.dy=-b*.07;P.sy=1-.06*(1-b)*(1-b);P.sx=1+.04*(1-b)*(1-b)}
 else if(st==='sway'){P.rot=Math.sin(tm*1.7+ph)*.08;P.sy=1+.03*Math.sin(tm*3.4+ph)}
 else if(st==='snap'){const k=(tm+ph)%2.6;P.sy=1+.035*Math.sin(tm*2.2+ph);if(k<.18){P.sy=.9;P.sx=1.08}else if(k<.3){P.sy=1.07;P.sx=.96}}
 else if(st==='float'){P.dy=Math.sin(tm*1.3+ph)*.06;P.a=.72+.28*Math.sin(tm*.8+ph)}
 else if(st==='glitch'){const g=Math.sin(tm*11.3+ph*5)*Math.sin(tm*3.1+ph);if(g>.85){P.dx=(g>.93?1:-1)*.08;P.ghost=1}P.sy=1+.02*Math.sin(tm*4+ph)}
 if(mvT!=null){const k=(tm-mvT)/.4;if(k>=0&&k<1){P.dy-=Math.sin(k*Math.PI)*.28;P.rot+=Math.sin(k*Math.PI)*.14*((c._ix|0)%2?1:-1)}}
 return P}
/* draw pose into context g: bottom-centre anchored at (x,y), size sz px */
function drawPose(g,P,x,y,sz){g.save();g.globalAlpha=P.a;g.translate(x+P.dx*sz,y+P.dy*sz);if(P.rot)g.rotate(P.rot);g.scale(P.sx,P.sy);
 if(P.ghost){g.globalAlpha=P.a*.45;g.filter='hue-rotate(160deg)';g.drawImage(P.img,-sz/2-sz/12,-sz,sz,sz);g.filter='none';g.globalAlpha=P.a}
 g.drawImage(P.img,-sz/2,-sz,sz,sz);g.restore()}
function sprite(c,[x,y],j=0){x=t(x);y=t(y);const tm=performance.now()/1000;
 const key=Math.round(x/4)+','+Math.round(y/4);if(c._pk!=null&&c._pk!==key)c._mv=tm;c._pk=key;
 const P=c.spr?pose(c,tm,c._mv):null;const lift=P?Math.max(0,-P.dy):0;
 cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(x-9+lift*20,y+9,18-lift*40,4);
 if(!P||!c._ix&&c._ix!==0){cx.drawImage(c.spr,Math.round(x-12+j),Math.round(y-12),24,24);return}
 cx.imageSmoothingEnabled=false;drawPose(cx,P,Math.round(x+j),Math.round(y+12),24)}
/* roster cards, note cards, lobby pickers: animated portraits */
const ANIMSEL='.card canvas[data-i],.wc canvas[data-i],.ih canvas[data-i],.roles canvas[data-i],.cn canvas[data-i],.pav canvas[data-i],.avs canvas[data-i]';
let portT=0;
function portraits(now){if(now-portT<33)return;portT=now;const tm=now/1000;
 document.querySelectorAll(ANIMSEL).forEach(k=>{if(!k.offsetParent)return;const c=CH[+k.dataset.i];if(!c)return;
  if(k.width!==48){k.width=48;k.height=48}const g=k.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,48,48);
  const P=pose(c,tm,k.matches(':hover')?(k._hv=k._hv||tm):(k._hv=0,null));if(k._hv&&tm-k._hv>.4)k._hv=tm;drawPose(g,P,24,46,44)})}
function meter([x,y],f,col){x=t(x);y=t(y);R2(x-14,y-20,28,5,'#0a0710',cx);R2(x-13,y-19,Math.max(0,Math.min(1,f))*26,3,col,cx)}
function shutter(x,y,w,h,a,vert){
 if(a<=.02)return;
 if(vert){const hh=Math.round(h*a);R2(x+2,y,w-4,hh,'#7d8590',cx);for(let k=4;k<hh;k+=6)R2(x+2,y+k,w-4,1,'#5d646c',cx);R2(x+2,y+hh-4,w-4,4,'#ffd84a',cx);for(let k=0;k<w-4;k+=4)R2(x+2+k,y+hh-4,2,4,'#111',cx)}
 else{const hh=Math.round(h*a);R2(x,y+h-hh,w,hh,'#7d8590',cx);for(let k=2;k<w;k+=4)R2(x+k,y+h-hh,1,hh,'#5d646c',cx);R2(x,y+h-hh,w,3,'#ffd84a',cx);for(let k=0;k<w;k+=6)R2(x+k,y+h-hh,3,3,'#111',cx)}
}
function fixtures(){
 [[10,S.da[0]],[22,S.da[1]]].forEach(([x,a],i)=>{
  R2(t(x),t(26)-2,T,2,'#5d646c',cx);R2(t(x),t(28),T,2,'#5d646c',cx);shutter(t(x),t(26),T,t(2),a,1);
  const px=i?t(22)-6:t(11)+1;R2(px,t(25),5,14,'#2a2a2a',cx);R2(px+1,t(25)+2,3,3,(i?S.dr:S.dl)?'#ff3b3b':'#4a1a1a',cx);R2(px+1,t(25)+8,3,3,(i?S.lr:S.ll)?'#ffd84a':'#4a3a10',cx)});
 SHAFT.forEach((x,k)=>{R2(t(x),t(22)+12,t(2),4,'#2a2e36',cx);for(let i=2;i<t(2);i+=4)R2(t(x)+i,t(22)+12,2,4,'#14161b',cx);
  shutter(t(x),t(22),t(2),t(1),S.va[k]);R2(t(x)+13,t(23)-5,6,3,S.v[k]?'#ff3b3b':'#4a1a1a',cx)});
}
function guard(now){const x=t(16.5),y=t(27.4)+Math.round(Math.sin(now*2)*.6);
 const oc=LOOK().c;R2(x-9,y-1,18,12,'#2a2230',cx);R2(x-7,y-2,14,8,oc[0],cx);R2(x-9,y,3,6,'#e8b48a',cx);R2(x+6,y,3,6,'#e8b48a',cx);
 R2(x-4,y-8,8,7,'#e8b48a',cx);R2(x-4,y-9,8,5,oc[1],cx);R2(x-3,y-11,6,2,oc[2],cx);R2(x-1,y-7,2,2,'#ffd84a',cx);
 if(S.mon&&!S.out){R2(t(14.5)+2,t(24.9)+2,12,8,'#7cff6b',cx);R2(t(16.8)+2,t(24.9)+2,12,8,'#3fa83a',cx)}decorAll(now)}
function label(txt,x,y){cx.font='8px "Press Start 2P"';cx.textAlign='left';cx.textBaseline='top';cx.fillStyle='rgba(10,40,12,.9)';cx.fillRect(x,y,cx.measureText(txt).width+4,11);cx.fillStyle='#7cff6b';cx.fillText(txt,x+2,y+2)}
function iconList(){const L=[
 {a:'dl',x:11.75,y:26.35,k:'door',on:S.dl},{a:'ll',x:11.75,y:28.45,k:'light',on:S.ll},
 {a:'dr',x:21.25,y:26.35,k:'door',on:S.dr},{a:'lr',x:21.25,y:28.45,k:'light',on:S.lr},
 {a:'v0',x:13,y:23.75,k:'vent',on:S.v[0]},{a:'v1',x:17,y:23.75,k:'vent',on:S.v[1]},{a:'v2',x:21,y:23.75,k:'vent',on:S.v[2]},
 {a:'mon',x:16.5,y:29.25,k:'cam',on:S.mon}];
 const pop=CHI.pop;if(!calm()&&pop.lv&&!pop.out&&S.mon&&S.cam===2){const [x,y,w,h]=ROOMS.backstage.r;L.push({a:'wind',x:x+w/2,y:y+h-.8,k:'wind',on:0})}
 return L}
let iconHover=-1;
/* pixel glyphs: k=kind, centre (x,y), colour col, dark=fill colour for cut-outs */
function glyph(g,k,on,x,y,col,dark='#08050c',side=0,now=0){g.fillStyle=col;const f=(a,b,w,h)=>g.fillRect(x+a,y+b,w,h);
 if(k==='door'){if(on){f(-5,-6,10,12);g.fillStyle=dark;for(let i=-4;i<6;i+=3)f(-5,i,10,1)}else{f(-5,-6,10,1);f(-5,-6,1,12);f(4,-6,1,12);f(-5,5,10,1);f(side>0?-3:1,0,2,2)}}
 else if(k==='light'){f(-3,-6,6,1);f(-4,-5,8,6);f(-2,1,4,1);f(-2,3,4,2);if(on){f(-7,-3,2,1);f(5,-3,2,1);f(-6,-7,1,2);f(5,-7,1,2)}else{g.fillStyle=dark;f(-2,-4,4,4)}}
 else if(k==='vent'){f(-6,-5,12,1);f(-6,4,12,1);f(-6,-5,1,10);f(5,-5,1,10);for(let i=-3;i<4;i+=2)f(-4,i,8,1);if(on)f(-6,-1,12,2)}
 else if(k==='cam'){f(-6,-3,9,7);f(3,-2,3,5);f(-4,-5,3,2);g.fillStyle=dark;f(-3,-1,3,3);if(on&&Math.sin(now*6)>0){g.fillStyle='#ff3b3b';f(1,-2,1,1)}}
 else if(k==='wind'){f(-1,-6,2,9);f(-5,-6,10,2);f(-5,-6,2,5);f(3,-6,2,5);f(-3,3,6,3)}
 if(side&&k!=='cam'&&k!=='wind'){g.fillStyle=col;const ax=side<0?-8:7;f(ax,-1,1,3);f(ax+(side<0?1:-1),0,1,1)}}
function drawIcons(now){if(!SET.icons||S.state!=='play'||S.vs>=2)return;const out=S.out;
 iconList().forEach((o,k)=>{const x=Math.round(t(o.x)),y=Math.round(t(o.y)),hv=k===iconHover;cx.save();cx.globalAlpha=out?.35:1;
  const col=o.on?(o.k==='light'?'#ffd84a':o.k==='cam'?'#7cff6b':'#ff3b3b'):o.k==='wind'?'#ffd84a':'#b9a8d8';
  cx.fillStyle='rgba(8,5,12,.82)';cx.fillRect(x-9,y-9,18,18);cx.fillStyle=hv?'#ffffff':col;
  cx.fillRect(x-9,y-9,18,1);cx.fillRect(x-9,y+8,18,1);cx.fillRect(x-9,y-9,1,18);cx.fillRect(x+8,y-9,1,18);
  if(o.on){cx.fillStyle=col+'33';cx.fillRect(x-8,y-8,16,16)}
  glyph(cx,o.k,o.on,x,y,col,'#08050c',0,now);
  cx.restore()});
 if(!S.mon)for(const n in CAMS){const [x,y]=camRects(CAMS[n])[0];label('▣'+n,t(x)+1,t(y)+1)}}
function render(now){
 if(S.vs>=2&&S.state==='watch')return renderAnim(now);
 render0(now);drawIcons(now)}
function render0(now){
 cx.imageSmoothingEnabled=false;cx.drawImage(base,0,0);fixtures();guard(now);
 if(['title','win','dead','note','shop','vsover'].includes(S.state)){
  darkness(.82,[[11,1,11,5,.85],[1,1,2,4,.6],[23,3,6,4,.6],[15,11,3,2,.6],[4,9,4,4,.6],[5,1,5,4,.6],[7,18,3,3,.6],[26,17,3,4,.6]],1,.95);
  CH.forEach((c,k)=>{if(c.home&&!c.invis)sprite(c,[c.home[0],c.home[1]+Math.sin(now*3+k)*.06])});return}
 const out=S.out,flick=out?0:(rand()<.02?.7:.98),holes=[];
 if(!out){if(S.ll)holes.push([...LIGHT.ll,.88]);if(S.lr)holes.push([...LIGHT.lr,.88]);if(S.mon)camRects(camRoom()).forEach(r=>holes.push([...r,.92]))}
 darkness(out?.97:.93,holes,!out,flick);
 if(!out){cx.fillStyle='rgba(255,170,80,.06)';cx.fillRect(t(11),t(23),t(11),t(7))}
 ['ll','lr'].forEach(k=>{if(S[k]&&!out){cx.fillStyle='rgba(255,230,140,.1)';cx.fillRect(...LIGHT[k].map(t))}});
 const cr=camRoom(),cam=S.mon&&!out,jit=()=>S.mon&&rand()<.1?1:0;
 CH.forEach((c,k)=>{if(!c.lv)return;
  if(c.kind==='vent'){if(cam&&cr==='vents')sprite(c,[VP[c.node][0]+(c.off||0),VP[c.node][1]],jit());if(c.visit>0&&!out)sprite(c,[14.6,28.3]);return}
  if(c.kind==='run'){if(cam&&cr==='arcade'&&!c.run){sprite(c,c.home);meter(c.home,c.m/100,c.m>66?'#ff3b3b':'#ff9a2e')}return}
  if(c.kind==='box'){if(cam&&cr==='backstage'){if(!c.out&&c.m<50)sprite(c,[c.home[0],c.home[1]-.6*(1-c.m/50)]);meter(c.home,c.m/100,c.m>50?'#7cff6b':c.m>25?'#ffd84a':'#ff3b3b')}return}
  if(c.kind==='stan'){if(c.room&&cam&&cr===c.room){const [x,y,w,h]=camRects(c.room)[0];sprite(c,[x+w/2,y+h/2+.4],rand()*4-2);meter([x+w/2,y+h/2+.4],c.seen/1.5,'#ff3b3b')}return}
  if(c.kind==='hollow'||c.kind==='tix'){if(c.on){sprite(c,c.spot,c.kind==='hollow'&&rand()<.2?1:0);if(c.kind==='tix')meter(c.spot,(S.tixBar||0)/100,'#ff3b3b')}return}
  if(c.invis)return;
  const loc=c.path[c.i];
  if(loc==='bdoor'){if(!out&&S.ll)sprite(c,DOORSPOT.wdoor);if(!out&&S.lr)sprite(c,DOORSPOT.edoor);return}
  const vis=!out&&((loc==='wdoor'&&S.ll)||(loc==='edoor'&&S.lr)||(cam&&loc===cr));
  if(vis){const p=spot(c,k);sprite(c,p,cam&&loc===cr?jit():0);if(c.light&&c.lt>0)meter(p,c.lt/CLY(),'#ffd84a');if(c.push&&c.st>0)meter(p,c.st/PUSH,'#7cff6b')}
 });
 if(out&&S.outT>3&&Math.sin(now*5)>-.6){R2(t(23.6)-5,t(27)-2,3,2,'#fff6a0',cx);R2(t(23.6)+2,t(27)-2,3,2,'#fff6a0',cx)}
 if(cam){
  for(const n in CAMS){if(+n===S.cam)continue;const [x,y]=camRects(CAMS[n])[0];label(n,t(x)+1,t(y)+1)}
  const rs=camRects(cr);
  rs.forEach(([x,y,w,h])=>{x=t(x);y=t(y);w=t(w);h=t(h);
   cx.fillStyle='rgba(70,255,110,.13)';cx.fillRect(x,y,w,h);
   cx.fillStyle='rgba(0,0,0,.22)';for(let k=y+((now*30|0)%2);k<y+h;k+=2)cx.fillRect(x,k,w,1);
   const nz=(w*h/400)*(1+S.stat*12);for(let k=0;k<nz;k++){cx.fillStyle=`rgba(255,255,255,${rand()*.5})`;cx.fillRect(x+rand()*w|0,y+rand()*h|0,1,1)}
   if(S.stat>.3){cx.fillStyle=`rgba(200,255,200,${S.stat*.25})`;cx.fillRect(x,y,w,h)}
   if(cr!=='vents'){cx.strokeStyle='#7cff6b';cx.lineWidth=1;cx.strokeRect(x+.5,y+.5,w-1,h-1)}});
  const [lx,ly,lw]=rs[0].map(t);label('CAM '+S.cam,lx+1,ly+1);
  if(Math.sin(now*4)>0)R2(lx+lw-8,ly+3,5,5,'#ff3b3b',cx);
 }
 if(cam&&S.vs===1)(S.coins||[]).forEach(o=>{if(o.room===cr)drawCoin(o,now)});
 if(S.lock>0&&!out){cx.fillStyle='rgba(255,255,255,.04)';for(let k=0;k<300;k++)cx.fillRect(rand()*W|0,rand()*H|0,2,1)}
 if(CHI.tix.on&&!out){cx.fillStyle='rgba(120,0,0,.12)';cx.fillRect(0,0,W,H)}
 if(!out&&S.power<10&&rand()<.05){cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(0,0,W,H)}
}
let last=performance.now();
function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(!document.hidden)update(dt);render(now/1000);hud();if(!document.hidden)portraits(now);requestAnimationFrame(frame)}

/* ---------- cast cards ---------- */
const firstNight=i=>{for(let n=0;n<LV.length;n++)if(LV[n][i])return n+1;return 7};
$('cast').innerHTML=CH.map((c,i)=>`<div class="card"><canvas width="12" height="12" data-i="${i}"></canvas><div><h3>${c.n}</h3><p class="from">From night ${firstNight(i)}</p><p>${c.d}</p></div></div>`).join('');
document.querySelectorAll('#cast canvas').forEach(k=>k.getContext('2d').drawImage(CH[+k.dataset.i].spr,0,0));

/* ---------- versus (online, Firebase Realtime Database) ---------- */
const FBCFG={apiKey:"AIzaSyCrXONCpKcWkibmbTmd7SnoqBvoipQRpJs",authDomain:"gatorgarynight.firebaseapp.com",databaseURL:"https://gatorgarynight-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"gatorgarynight",storageBucket:"gatorgarynight.firebasestorage.app",messagingSenderId:"1020986055017",appId:"1:1020986055017:web:c172acab0b5150957fc5f8"};
const VS_CHARS=['sprocket','penny','gary','hattie','tangles','fizz','clyde','mimi','bubbles','echo','nibbles'];
const VS_AI=['Off','Easy','Medium','Hard'],VS_AIL=[null,0,2,4],COOL={hattie:5,echo:3,nibbles:3};
const VSHOW={sprocket:'Advance down the left side to the left door. Wait there, then attack when you think the door is open. If it is shut, you go back to the stage.',
 penny:'Head through the Dining Hall to the right door, then attack when you think it is open.',
 gary:'You cannot move while the guard watches your room, and 3 seconds of staring pushes you back. Move when they look away.',
 hattie:'You can only move while the guard is not watching your room. Slow, but you go straight for the right door.',
 tangles:'Crawl the vents, pick a shaft and cross over to fool the guard. Attack from the grate if its vent door is open.',
 fizz:'Your meter fills while the guard is not watching the Arcade. At 100% you can sprint to the left door.',
 clyde:'Doors do not stop you, but 1.5 seconds of hall light sends you home. Attack while the light is off.',
 mimi:'You can only move while the guard has the cameras on.',
 bubbles:'You reach both doors at once. The guard has to close both to stop you.',
 echo:'Cameras and lights cannot see you. Pick a side and sneak to that door. The guard can only hear you breathing.',
 nibbles:'You cannot catch the guard, but at the left door you can chew cables for -8% power if the door is open. Drain them for your team.'};
const VS={code:null,meta:{},players:{},watchers:{},spec:0,ops:[],opKey:''},FB={};
const MAXP=5,MAXW=20;
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('script'));document.head.appendChild(s)})}
function fbInit(){
 if(FB.ready)return FB.ready;
 const b='https://cdn.jsdelivr.net/npm/firebase@10.14.1/';
 FB.ready=(window.firebase?Promise.resolve():loadScript(b+'firebase-app-compat.js').then(()=>Promise.all([loadScript(b+'firebase-auth-compat.js'),loadScript(b+'firebase-database-compat.js')])))
  .then(()=>{if(!firebase.apps||!firebase.apps.length)firebase.initializeApp(FBCFG);FB.db=firebase.database();return firebase.auth().signInAnonymously()})
  .then(cr=>{FB.uid=cr.user.uid;return new Promise((res,rej)=>{const r=FB.db.ref('.info/connected');const to=setTimeout(()=>{r.off();rej(new Error('offline'))},9000);r.on('value',s=>{if(s.val()){clearTimeout(to);r.off();res()}})})})
  .catch(e=>{FB.ready=null;throw e});
 return FB.ready}
const TS=()=>firebase.database.ServerValue.TIMESTAMP;
function myName(){try{return localStorage.getItem('ggns-name')||''}catch(e){return''}}
function readName(){const el=$('vsName');const n=((el&&el.value)||'').trim().slice(0,12)||('Player'+(Math.random()*90+10|0));try{localStorage.setItem('ggns-name',n)}catch(e){}PF.name=n;pfRender();return n}
function vsMsg(m){const el=$('vsMsg');if(el)el.textContent=m}
const connErr=e=>e&&e.message==='offline'?'Could not reach the game server. If you are playing inside claude.ai, open the GitHub Pages version of the game instead.':e&&e.message==='script'?'Could not load the multiplayer library. Check your internet connection.':'Could not connect ('+((e&&(e.code||e.message))||'unknown error')+').';
const dbErr=e=>/permission/i.test((e&&(e.code||e.message))||'')?'The database refused the request. Check the Realtime Database rules (see README).':'Something went wrong: '+((e&&e.message)||e);
function vsMenu(msg=''){if(VS.code)return lobby();S.state='title';updBtns();
 showOv(`<div class="panel"><h2>Versus<span>1 guard vs up to 4 animatronics</span></h2><p>Play online with friends. One player is the night guard; everyone else controls an animatronic and tries to get into the office.</p><div class="form"><label>Your name<input id="vsName" maxlength="12" autocomplete="off" value="${esc(myName())}"></label><button class="big" data-go="vs-quick">Find a random match</button><button data-go="vs-create">Create a private room</button><div class="joinrow"><input id="vsCode" maxlength="5" placeholder="ROOM CODE" autocomplete="off" aria-label="Room code"><button data-go="vs-join">Join</button></div></div><p class="small">Random match puts you in an open room with other players, or opens a new one and waits for them. If a room is full or already playing, joining by code lets you watch.</p><p class="small" id="vsMsg">${esc(msg)}</p><div class="row"><button data-go="title">Back</button></div></div>`,1)}
const genCode=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
async function vsCreate(open=0){const name=readName();vsMsg('Connecting...');
 try{await fbInit()}catch(e){return vsMsg(connErr(e))}
 try{for(let k=0;k<6;k++){const code=genCode(),r=FB.db.ref('rooms/'+code+'/meta');if((await r.once('value')).exists())continue;
   await r.set({host:FB.uid,status:'lobby',ai:0,created:TS(),qp:open?1:0});return vsEnter(code,name)}
  vsMsg('Could not create a room. Try again.')}catch(e){vsMsg(dbErr(e))}}
async function vsJoin(){const name=readName(),code=((($('vsCode')||{}).value)||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(code.length!==5)return vsMsg('Enter the 5-character room code.');vsMsg('Connecting...');
 try{await fbInit()}catch(e){return vsMsg(connErr(e))}
 try{const m=(await FB.db.ref('rooms/'+code+'/meta').once('value')).val();
  if(!m)return vsMsg('No room with that code.');
  const ps=(await FB.db.ref('rooms/'+code+'/players').once('value')).val()||{};
  if(m.status==='lobby'&&(Object.keys(ps).length<MAXP||ps[FB.uid]))return vsEnter(code,name);
  const ws=(await FB.db.ref('rooms/'+code+'/watchers').once('value')).val()||{};
  if(Object.keys(ws).length>=MAXW&&!ws[FB.uid])return vsMsg('That room is full, and so are its spectator seats.');
  vsMsg(m.status==='lobby'?'That room is full (5 players). Joining as a spectator...':'That match has already started. Joining as a spectator...');
  await vsEnter(code,name,1)}catch(e){vsMsg(dbErr(e))}}
async function vsQuick(){const name=readName();vsMsg('Looking for an open room...');
 try{await fbInit()}catch(e){return vsMsg(connErr(e))}
 try{const all=(await FB.db.ref('rooms').orderByChild('meta/qp').equalTo(1).limitToLast(30).once('value')).val()||{};
  const now=Date.now(),open=Object.entries(all).map(([code,r])=>{const m=r.meta||{},ps=r.players||{},n=Object.keys(ps).length;return{code,m,ps,n}})
   .filter(o=>o.m.status==='lobby'&&o.ps[o.m.host]&&o.n>0&&o.n<MAXP&&!o.ps[FB.uid]&&(!o.m.created||now-o.m.created<3*3600e3))
   .sort((a,b)=>b.n-a.n);
  for(const o of open){const ps=(await FB.db.ref('rooms/'+o.code+'/players').once('value')).val()||{};
   const m=(await FB.db.ref('rooms/'+o.code+'/meta').once('value')).val();
   if(m&&m.status==='lobby'&&m.qp===1&&Object.keys(ps).length<MAXP){VS.quick=1;return vsEnter(o.code,name)}}
  vsMsg('No open rooms right now. Opening a new one...');VS.quick=1;return vsCreate(1)}catch(e){vsMsg(dbErr(e))}}
async function vsEnter(code,name,watch=0){
 VS.code=code;VS.rref=FB.db.ref('rooms/'+code);VS.meta={};VS.players={};VS.watchers={};VS.spec=watch?1:0;
 VS.pref=VS.rref.child((watch?'watchers/':'players/')+FB.uid);await VS.pref.set(watch?{name,av:PF.av,t:TS()}:{name,role:'',av:PF.av,t:TS()});VS.pref.onDisconnect().remove();
 VS.mref=VS.rref.child('meta');VS.psref=VS.rref.child('players');VS.wref=VS.rref.child('watchers');
 VS.mref.on('value',s=>{VS.meta=s.val()||{};onMeta()},e=>vsLeave(dbErr(e)));
 VS.psref.on('value',s=>{VS.players=s.val()||{};if(VS.meta.status==='lobby'&&!S.vs)lobby();if(S.vs===3)specUI()});
 VS.wref.on('value',s=>{VS.watchers=s.val()||{};if(VS.meta.status==='lobby'&&!S.vs)lobby();if(S.vs===3)specUI()});
}
async function vsSwap(){if(!VS.rref||VS.meta.status!=='lobby')return;const me=VS.spec?VS.watchers[FB.uid]:VS.players[FB.uid];const name=(me&&me.name)||myName()||'Player';
 if(VS.spec&&Object.keys(VS.players).length>=MAXP)return say('The room is full. Wait for a free seat.');
 if(!VS.spec&&FB.uid===VS.meta.host)return say('The host has to play. Hand over by leaving the room.');
 try{VS.pref.onDisconnect().cancel();await VS.pref.remove();VS.spec=VS.spec?0:1;
  VS.pref=VS.rref.child((VS.spec?'watchers/':'players/')+FB.uid);await VS.pref.set(VS.spec?{name,av:PF.av,t:TS()}:{name,role:'',av:PF.av,t:TS()});VS.pref.onDisconnect().remove();lobby()}catch(e){say(dbErr(e))}}
function onMeta(){const m=VS.meta;
 if(!m.status)return vsLeave('The room was closed by its host.');
 if(m.status==='lobby'){if(S.vs)stopMatch();lobby()}
 else if(m.status==='playing'){if(!S.vs)startMatch()}
 else if(m.status==='over'){if(S.vs)vsResult(m.result||{});else if(VS.spec)vsResult(m.result||{})}
 else if(m.status==='abandoned'){if(S.vs)vsResult({w:'none',why:'left'})}}
const roleName=r=>r==='guard'?'Night guard':CHI[r]&&VS_CHARS.includes(r)?CHI[r].n:'choosing...';
function lobbyCheck(){const ps=Object.values(VS.players),roles=ps.map(p=>p.role);
 if(ps.length<2)return'Waiting for at least one more player.';
 if(roles.some(r=>!r))return'Everyone needs to pick a side.';
 if(roles.filter(r=>r==='guard').length!==1)return'Exactly one player must be the night guard.';
 if(new Set(roles).size!==roles.length)return'Two players picked the same animatronic.';
 return''}
function lobby(){
 if(!VS.code)return;S.state='title';updBtns();
 const m=VS.meta,ps=VS.players,me=ps[FB.uid]||{},host=m.host===FB.uid,why=lobbyCheck(),taken={};
 for(const u in ps)if(u!==FB.uid&&ps[u].role)taken[ps[u].role]=1;
 const list=Object.entries(ps).sort((a,b)=>(a[1].t||0)-(b[1].t||0)).map(([u,p])=>`<li><canvas class="lav" width="12" height="12" data-i="${CH.indexOf(CHI[p.av]||CHI.gary)}"></canvas><b>${esc(p.name)}</b>${u===FB.uid?' (you)':''}${u===m.host?' · host':''} — ${esc(roleName(p.role))}${(m.score||{})[u]?` · ${(m.score||{})[u]|0} ${((m.score||{})[u]|0)===1?'win':'wins'}`:''}</li>`).join('');
 const wl=Object.entries(VS.watchers||{}).sort((a,b)=>(a[1].t||0)-(b[1].t||0)).map(([u,p])=>esc(p.name)+(u===FB.uid?' (you)':'')).join(', ');
 const full=Object.keys(ps).length>=MAXP;
 const rb=(r,inner)=>`<button data-go="vs-role-${r}" class="${me.role===r?'on':''}"${taken[r]?' disabled':''}>${inner}</button>`;
 showOv(`<div class="panel wide"><p class="kick">Versus room · share this code with your friends</p><h2 class="code">${esc(VS.code)}</h2><ul class="plist">${list}</ul><p class="small specs">${wl?`Watching (${Object.keys(VS.watchers).length}): ${wl}`:'No spectators yet.'}</p>${VS.spec?`<p class="lbl">You are watching this room</p><p class="small">${full?'All 5 player seats are taken. You will watch the match live from start to finish.':'A player seat is free if you want to play.'}</p>`:`<p class="lbl">Pick your side</p><div class="roles">${rb('guard','<span>Night guard</span>')}${VS_CHARS.map(id=>rb(id,`<canvas width="12" height="12" data-i="${CH.indexOf(CHI[id])}"></canvas><span>${CHI[id].n}</span>`)).join('')}</div>`}<p class="small">The guard has 3 lives. The animatronics must catch them three times before 6 AM.</p><p class="lbl">AI helpers (animatronics nobody picked)</p><div class="row">${VS_AI.map((n,k)=>`<button data-go="vs-ai-${k}" class="${(m.ai|0)===k?'on':''}"${host?'':' disabled'}>${n}</button>`).join('')}</div><p class="lbl">Random matches</p><div class="row"><button data-go="vs-qp" class="${m.qp===1?'on':''}"${host?'':' disabled'}>${m.qp===1?'Open: strangers can join':'Private: code only'}</button></div><p class="small">${host?(why||'Ready to start!'):'Waiting for the host to start the match.'+(why?' '+why:'')}</p><div class="row">${host?`<button class="big" data-go="vs-start"${why?' disabled':''}>Start match</button>`:''}${VS.spec?(full?'':'<button data-go="vs-swap">Take a player seat</button>'):(host?'':'<button data-go="vs-swap">Just watch</button>')}<button data-go="vs-leave">Leave room</button></div></div>`,1)}
function vsQp(){if(VS.meta.host===FB.uid&&VS.meta.status==='lobby')VS.mref.update({qp:VS.meta.qp===1?0:1}).catch(e=>say(dbErr(e)))}
function vsRole(r){if(VS.pref&&!VS.spec&&(r==='guard'||VS_CHARS.includes(r)))VS.pref.child('role').set(r).catch(e=>say(dbErr(e)))}
function vsAi(k){if(VS.meta.host===FB.uid&&k>=0&&k<4)VS.mref.update({ai:k})}
function vsStart(){if(VS.meta.host!==FB.uid||lobbyCheck())return;const ctrl={};let guard='';
 const roster={};for(const u in VS.players){const r=VS.players[u].role;roster[u]={n:String(VS.players[u].name||'Player').slice(0,12),r};if(r==='guard')guard=u;else ctrl[r]=u}
 VS.rref.child('state').remove();VS.rref.child('cmds').remove();
 VS.mref.update({status:'playing',guard,ctrl,roster,result:null,started:TS(),qp:VS.meta.qp===1?2:(VS.meta.qp|0)}).catch(e=>say(dbErr(e)))}
function startMatch(){const m=VS.meta,me=VS.players[FB.uid]||{};initAudio();
 if(VS.spec)return vsSpecStart();
 if(m.guard===FB.uid)vsGuardStart(m);
 else if(me.role&&m.ctrl&&m.ctrl[me.role]===FB.uid)vsAnimStart(me.role);
 else showOv(`<div class="panel"><h2>Match in progress</h2><p>You are not in this match.</p><div class="row"><button data-go="vs-leave">Leave room</button></div></div>`,1)}
function vsGuardStart(m){
 S.vs=1;VS.savedUp=SV.up;SV.up={battery:0,doors:0,cams:0,bulbs:0,crank:0,alarm:0};
 const L=VS_AIL[m.ai|0],lv=L==null?null:LV[L];
 Object.assign(S,{state:'intro',night:8,time:0,power:100,dl:0,dr:0,ll:0,lr:0,mon:0,cam:3,v:[0,0,0],va:[0,0,0],da:[0,0],out:0,stat:0,lock:0,byOut:0,saves:0,plush:0,hour:50,lines:[],ns:{push:0,doors:0,dusty:0,rg:0,tix:0},tixBar:0,lives:3,safe:0,catches:[],coins:[],coinT:8,coinsGot:0});
 CH.forEach((c,i)=>{Object.assign(c,{lv:lv?lv[i]:0,ctrl:(m.ctrl||{})[c.id]||null,i:0,node:'ve',st:0,lt:0,t:(c.int||5)*(1+rand()),dt:0,m:c.kind==='box'?100:0,run:0,out:0,on:0,room:null,br:0,bp:0,cd:0,at:0});if(c.paths)c.path=c.paths[0];if(c.ctrl)c.lv=1});
 const foes=CH.filter(c=>c.ctrl).map(c=>c.n).join(', ');
 showOv(`<div class="panel"><h2>Versus<span>You are the night guard</span></h2><p>Players controlling ${esc(foes)} are coming for you. Survive until 6 AM. You have <b>3 lives</b>: each catch costs one and gives you 4 seconds of safety.</p><p class="small">No generator tonight. Power coins (+5%) appear in random rooms. Find them on the cameras and click them on the map. A chime tells you a new one has appeared.</p></div>`,1);updBtns();
 VS.mref.onDisconnect().update({status:'abandoned'});
 VS.cref=VS.rref.child('cmds');VS.cref.on('child_added',s=>{const d=s.val();s.ref.remove();if(d&&S.state==='play'&&VS.meta.ctrl&&VS.meta.ctrl[d.c]===d.uid)vsCmd(d)});
 VS.sref=VS.rref.child('state');clearInterval(VS.snapT);VS.snapT=setInterval(()=>{if(S.vs===1&&(S.state==='play'||S.state==='intro'))VS.sref.set(vsSnap()).catch(()=>{})},200);
 later(2500,()=>{if(S.state==='intro'&&S.vs===1){S.state='play';$('ov').hidden=true;humOn()}});
}
function vsSnap(){return{tm:+S.time.toFixed(1),pw:Math.round(S.power),mon:S.mon,cam:S.cam,ll:S.ll,lr:S.lr,out:S.out,h:S.hour,lv:S.lives|0,co:(S.coins||[]).map(o=>[+o.x.toFixed(2),+o.y.toFixed(2),o.room]),
 ch:CH.filter(c=>c.lv).map(c=>[c.id,c.i|0,c.node||'ve',c.paths?Math.max(0,c.paths.indexOf(c.path)):0,Math.round(c.m||0),c.run|0,c.on|0,c.room||'',+(c.at||0).toFixed(1),+(c.cd||0).toFixed(1)])}}
const COIN_ROOMS=['workshop','backstage','stage','arcade','party','westhall','dining','easthall'];
function coinTick(dt){
 S.coins=(S.coins||[]).filter(o=>(o.life-=dt)>0);
 S.coinT-=dt;if(S.coinT>0||S.coins.length>=2)return;S.coinT=12+rand()*8;
 const room=COIN_ROOMS.filter(r=>!S.coins.some(o=>o.room===r))[rand()*7|0]||'stage',[rx,ry,rw,rh]=camRects(room)[0];
 const o={room,x:rx+.8+rand()*Math.max(0,rw-1.6),y:ry+1+rand()*Math.max(0,rh-1.8),life:25};S.coins.push(o);
 const [v,pan]=near([o.x,o.y]);cap('coin chime',pan);tone(1320,.08,'triangle',v*.6,pan);later(90,()=>tone(1760,.12,'triangle',v*.6,pan));
 say('A power coin appeared somewhere. Check the cameras!')}
function grabCoin(k){if(tixCheck())return;S.coins.splice(k,1);S.power=Math.min(100,S.power+5);S.coinsGot=(S.coinsGot|0)+1;
 [988,1319,1568].forEach((f,i)=>later(i*70,()=>tone(f,.1,'square',.07)));say('Power coin collected! +5% power.')}
function drawCoin(o,now){const x=t(o.x),y=t(o.y)+Math.round(Math.sin(now*4+o.x)*1.5),w=Math.max(2,Math.round(10*Math.abs(Math.cos(now*3+o.y))));
 cx.fillStyle='rgba(0,0,0,.4)';cx.fillRect(x-5,y+7,10,3);
 cx.fillStyle='#b8860b';cx.fillRect(x-w/2-1,y-5,w+2,10);cx.fillStyle='#ffd84a';cx.fillRect(x-w/2,y-6,w,12);
 if(w>5){cx.fillStyle='#8a5a00';cx.fillRect(x,y-4,2,3);cx.fillRect(x-1,y-1,3,2);cx.fillRect(x-1,y+1,2,3)}
 if(Math.sin(now*6+o.x)>.6){cx.fillStyle='#fff';cx.fillRect(x+5,y-8,2,2)}}
function fizzGo(c){c.run=1;c.rt=3;c.fs=0;if(S.mon&&camRoom()==='arcade')S.stat=1;say('Something is SPRINTING down the left side!')}
function ventResolve(c){const k='LMR'.indexOf(c.node[0]);
 if(S.v[k]){S.saves++;clang((SHAFT[k]+1-OC[0])/OC[0]);c.node=rand()<.25?'vD':'ve';c.at=0;say(`Something claws at the ${VN[k]} vent grate... then scrambles away.`)}else kill(c)}
function vsCmd(d){const c=CHI[d.c];if(!c||!c.ctrl||c.cd>0)return;const a=d.a,s=d.s,cool=COOL[c.id]||4;
 if(c.kind==='run'){if(a==='atk'&&c.m>=100&&!c.run){fizzGo(c);c.cd=cool}return}
 if(c.kind==='vent'){const n=c.node;let nx=null;
  if(a==='adv')nx=n==='ve'?'vt':n==='vD'?'L2':/^[LMR]1$/.test(n)?n[0]+'2':/^[LMR]2$/.test(n)?n[0]+'d':null;
  else if(a==='sh'&&n==='vt'&&/^[LMR]$/.test(s))nx=s+'1';
  else if(a==='x'&&/^[LMR][12]$/.test(n)&&/^[LMR]$/.test(s)&&s!==n[0]&&(n[0]==='M'||s==='M'))nx=s+'2';
  else if(a==='back')nx=n==='vt'||n==='vD'?'ve':/^[LMR]1$/.test(n)?'vt':/^[LMR]2$/.test(n)?n[0]+'1':/^[LMR]d$/.test(n)?n[0]+'2':null;
  else if(a==='atk'&&/^[LMR]d$/.test(n)&&c.at>=2.5){c.cd=cool;ventResolve(c);return}
  if(nx&&nx[1]==='d'&&ventBusy(c,nx))return;
  if(nx){c.node=nx;c.at=0;c.cd=cool;rattle(VP[nx]);if(S.mon&&camRoom()==='vents')S.stat=.6;if(nx[1]==='d')sensor(VN['LMR'.indexOf(nx[0])]+' vent')}
  return}
 if(!c.path)return;
 const loc=c.path[c.i],watched=S.mon&&camRoom()===loc;
 if(a==='adv'&&!isDoor(loc)){if(c.paths&&c.i===0)c.path=c.paths[s?1:0];if((c.freeze||c.push)&&watched)return;if(c.camMove&&!S.mon)return;move(c,c.i+1);c.at=0;c.cd=cool}
 else if(a==='back'&&c.i>0){move(c,c.i-1);c.at=0;c.cd=cool}
 else if(a==='atk'&&isDoor(loc)&&c.at>=2.5){c.cd=cool;doorResolve(c,loc)}
}
function ctrlTick(c,dt){
 c.cd=Math.max(0,(c.cd||0)-dt);
 if(c.kind==='run'){AI.run(c,dt,0);return}
 if(c.kind==='vent'){if(c.node[1]==='d')c.at=(c.at||0)+dt;return}
 if(!c.path)return;
 const loc=c.path[c.i];
 if(isDoor(loc)){c.at=(c.at||0)+dt;
  if(c.invis){c.br-=dt;if(c.br<=0){c.br=2.2;breath(panOf(loc))}}
  if(c.light&&(loc==='wdoor'?S.ll:S.lr)){c.lt+=dt;if(c.lt>=CLY()){S.saves++;hiss(panOf(loc));retreat(c,0);c.cd=3;say('Clyde hisses at the light and scuttles back to the Party Room.')}}}
 if(c.push){const w=S.mon&&camRoom()===loc;if(w&&c.i>0){c.st+=dt;if(c.st>=PUSH){c.st=0;c.i--;c.at=0;S.saves++;S.ns.push++;S.stat=1;tone(220,.4,'sawtooth',.1,0,-120);say(`Gary flinches and backs off into the ${ROOMS[c.path[c.i]].n}.`)}}else c.st=0}
}
function vsEnd(w,c,why){clearInterval(VS.snapT);VS.snapT=null;if(VS.cref){VS.cref.off();VS.cref=null}
 if(!VS.mref)return;const m=VS.meta,ctrl=m.ctrl||{},winners=w==='guard'?[m.guard]:w==='anim'?Object.values(ctrl):[];
 const score=Object.assign({},m.score||{});winners.forEach(u=>{if(u)score[u]=(score[u]|0)+1});
 VS.mref.onDisconnect().cancel();VS.mref.update({status:'over',result:{w,by:c?c.id:'',why:why||'',winners,left:S.lives|0,coins:S.coinsGot|0,catches:(S.catches||[]).map(([id,u])=>({id,u}))},score}).catch(()=>{})}
function vsResult(r){
 clearInterval(VS.snapT);VS.snapT=null;if(VS.sref&&S.vs>=2){VS.sref.off();VS.sref=null}
 S.state='vsover';humOff();$('side').classList.remove('anim');$('animPanel').hidden=true;updBtns();
 const m=VS.meta,roster=m.roster||{},ctrl=m.ctrl||{},score=m.score||{},winners=Array.isArray(r.winners)?r.winners:Object.values(r.winners||{});
 const host=m.host===FB.uid,by=r.by&&CHI[r.by]?CHI[r.by]:null,killer=r.by?ctrl[r.by]:null;
 const nm=u=>esc((roster[u]&&roster[u].n)||(VS.players[u]||{}).name||'Someone');
 if(r.w==='guard'&&m.guard===FB.uid)ach('guardwin');if(r.w==='anim'&&m.guard!==FB.uid&&winners.includes(FB.uid))ach('animwin');
 let h,sub;
 if(r.w==='guard'){h=`${nm(m.guard)} wins!`;sub=`${nm(m.guard)} survived as the night guard until 6 AM with ${r.left|0} of 3 lives left.`}
 else if(r.w==='anim'){h='The animatronics win!';sub=r.why==='power'?`${nm(m.guard)} ran out of power in the dark.`:killer?`${nm(killer)} (as ${esc(by.n)}) caught ${nm(m.guard)} for the third time.`:`An AI ${esc(by?by.n:'animatronic')} caught ${nm(m.guard)}.`}
 else{h='Match over';sub=r.why==='left'?'The night guard left the match. Nobody wins this round.':'The match ended. Nobody wins this round.'}
 const mine=r.w==='guard'||r.w==='anim'?(winners.includes(FB.uid)?'<p class="youwin">YOU WIN!</p>':roster[FB.uid]?'<p class="youlose">You lose.</p>':''):'';const nW=Object.keys(VS.watchers||{}).length;
 const cc={};(Array.isArray(r.catches)?r.catches:Object.values(r.catches||{})).forEach(x=>{if(x&&x.u)cc[x.u]=(cc[x.u]|0)+1});
 const order=Object.keys(roster).sort((a,b)=>(roster[a].r==='guard'?-1:0)-(roster[b].r==='guard'?-1:0));
 const rows=order.map(u=>{const won=winners.includes(u),done=r.w==='guard'||r.w==='anim';const role=roster[u].r==='guard'?'Night guard':(CHI[roster[u].r]?CHI[roster[u].r].n:'');
  return`<tr class="${u===FB.uid?'me':''}"><td>${nm(u)}${u===FB.uid?' (you)':''}</td><td>${esc(role)}</td><td class="${done?(won?'w':'l'):''}">${done?(won?'WIN':'LOSE'):'—'}${cc[u]?` · caught ×${cc[u]}`:''}${u===m.guard&&r.coins?` · coins ×${r.coins|0}`:''}</td><td class="n">${score[u]|0}</td></tr>`}).join('');
 showOv(`<div class="panel">${by&&r.w==='anim'?`<canvas class="big-spr" width="12" height="12" data-i="${CH.indexOf(by)}"></canvas>`:''}<h2${r.w==='anim'&&m.guard===FB.uid?' class="dead"':''}>${h}<span>${sub}</span></h2>${mine}<table class="res"><thead><tr><th>Player</th><th>Played as</th><th>Result</th><th>Room wins</th></tr></thead><tbody>${rows}</tbody></table><div class="row">${host?'<button class="big" data-go="vs-rematch">Back to lobby</button>':''}<button data-go="vs-leave">Leave room</button></div>${host?'':'<p class="small">Waiting for the host to start a rematch.</p>'}${nW?`<p class="small">${nW} ${nW===1?'person':'people'} watched this match.</p>`:''}</div>`,1)}
function vsRematch(){if(VS.meta.host!==FB.uid)return;VS.rref.child('state').remove();VS.rref.child('cmds').remove();VS.mref.update({status:'lobby',result:null,ctrl:null,guard:null,qp:VS.meta.qp===2?1:(VS.meta.qp|0)})}
function stopMatch(){clearInterval(VS.snapT);VS.snapT=null;if(VS.cref){VS.cref.off();VS.cref=null}if(VS.sref){VS.sref.off();VS.sref=null}
 if(S.vs===1&&VS.mref)VS.mref.onDisconnect().cancel();if(VS.savedUp){SV.up=VS.savedUp;VS.savedUp=null}
 S.vs=0;S.role=null;humOff();$('side').classList.remove('anim');$('animPanel').hidden=true;CH.forEach(c=>{c.ctrl=null;c.lv=0});S.state='title';updBtns()}
function vsLeave(msg=''){stopMatch();
 if(VS.mref)VS.mref.off();if(VS.psref)VS.psref.off();if(VS.wref)VS.wref.off();
 if(VS.pref){VS.pref.onDisconnect().cancel();VS.pref.remove().catch(()=>{})}
 if(VS.mref&&VS.meta.host===FB.uid&&VS.meta.status!=='playing')VS.mref.remove().catch(()=>{});
 Object.assign(VS,{code:null,rref:null,mref:null,psref:null,wref:null,pref:null,meta:{},players:{},watchers:{},spec:0,quick:0});vsMenu(msg)}
/* animatronic player's side */
function vsAnimStart(role){S.vs=2;S.lives=3;VS.prevLives=null;VS.caughtAt=0;S.role=role;S.state='watch';S.night=8;$('ov').hidden=true;
 CH.forEach(c=>{c.lv=0;c.ctrl=null;c.i=0;c.node='ve';c.m=0;c.run=0;c.on=0;c.room=null;c.at=0;c.cd=0;if(c.paths)c.path=c.paths[0]});
 $('side').classList.add('anim');$('animPanel').hidden=false;VS.opKey='';
 const c=CHI[role];$('aName').textContent='You are '+c.n;$('aHow').textContent=VSHOW[role]||c.how;
 const g=$('aSpr').getContext('2d');g.clearRect(0,0,12,12);g.drawImage(c.spr,0,0);
 VS.sref=VS.rref.child('state');VS.sref.on('value',s=>applySnap(s.val()));animUI()}
function vsSpecStart(){S.vs=3;S.lives=3;VS.prevLives=null;VS.caughtAt=0;S.role=null;S.state='watch';S.night=8;$('ov').hidden=true;
 CH.forEach(c=>{c.lv=0;c.ctrl=null;c.i=0;c.node='ve';c.m=0;c.run=0;c.on=0;c.room=null;c.at=0;c.cd=0;if(c.paths)c.path=c.paths[0]});
 $('side').classList.add('anim');$('animPanel').hidden=false;VS.opKey='';
 const g=$('aSpr').getContext('2d');g.clearRect(0,0,12,12);g.fillStyle='#ffd84a';g.fillRect(1,4,10,4);g.fillRect(3,3,6,6);g.fillStyle='#08050c';g.fillRect(5,5,2,2);
 VS.sref=VS.rref.child('state');VS.sref.on('value',s=>applySnap(s.val()));specUI();updBtns()}
function specUI(){if(S.vs!==3||S.state!=='watch')return;const m=VS.meta,ro=m.roster||{},ctrl=m.ctrl||{};
 const nm=u=>esc((ro[u]&&ro[u].n)||'Someone');
 $('aName').textContent='Spectating room '+VS.code;
 $('aLoc').textContent=`Guard: ${(ro[m.guard]&&ro[m.guard].n)||'Someone'} · lives ${'♥'.repeat(S.lives|0)}${'♡'.repeat(3-(S.lives|0))}`;
 $('aWarn').textContent=performance.now()-(VS.caughtAt||0)<3500?`The guard got caught! ${S.lives} ${S.lives===1?'life':'lives'} left.`:S.out?'The power is out!':'';
 $('aCd').textContent=`Power ${Math.round(S.power)}% · ${Object.keys(VS.watchers||{}).length} watching`;
 const key='spec'+JSON.stringify(ctrl);if(key!==VS.opKey){VS.opKey=key;VS.ops=[];
  $('aBtns').innerHTML=`<button data-leave="1">Leave room</button>`;
  $('aHow').innerHTML=Object.entries(ctrl).map(([id,u])=>CHI[id]?`<b>${nm(u)}</b> plays ${esc(CHI[id].n)}`:'').filter(Boolean).join('<br>')+(m.ai|0?'<br>AI helpers fill the other seats.':'')+'<br>You see everything: every animatronic, and the rooms the guard is watching (green box).'}}
function applySnap(d){if(!d||S.vs<2)return;
 S.time=+d.tm||0;S.power=+d.pw||0;S.mon=d.mon?1:0;S.cam=CAMS[d.cam]?+d.cam:3;S.ll=d.ll?1:0;S.lr=d.lr?1:0;S.out=d.out?1:0;S.hour=+d.h||50;S.lives=d.lv==null?3:Math.max(0,Math.min(3,d.lv|0));S.coins=(Array.isArray(d.co)?d.co:Object.values(d.co||{})).filter(e=>Array.isArray(e)&&ROOMS[e[2]]).map(e=>({x:+e[0]||0,y:+e[1]||0,room:e[2]}));if(VS.prevLives!=null&&S.lives<VS.prevLives)VS.caughtAt=performance.now();VS.prevLives=S.lives;
 CH.forEach(c=>c.lv=0);
 (Array.isArray(d.ch)?d.ch:Object.values(d.ch||{})).forEach(e=>{if(!Array.isArray(e))return;const c=CHI[e[0]];if(!c)return;c.lv=1;
  if(c.paths)c.path=c.paths[e[3]?1:0];c.i=Math.max(0,Math.min(c.path?c.path.length-1:0,e[1]|0));c.node=VP[e[2]]?e[2]:'ve';
  c.m=+e[4]||0;c.run=e[5]?1:0;c.on=e[6]?1:0;c.room=ROOMS[e[7]]?e[7]:null;c.at=+e[8]||0;c.cd=+e[9]||0});
 if(S.role&&CHI[S.role]&&!CHI[S.role].lv)CHI[S.role].lv=1;if(S.vs===3)specUI();else animUI()}
const placeName=l=>({wdoor:'the left door',edoor:'the right door',bdoor:'both doors'})[l]||(ROOMS[l]?ROOMS[l].n:l);
function animLoc(c){if(c.kind==='vent'){const n=c.node;return n==='ve'?'Vent entrance':n==='vt'?'Vent junction':n==='vD'?'Party Room vent':`${VN['LMR'.indexOf(n[0])]} ${n[1]==='1'?'shaft (top)':n[1]==='2'?'shaft (lower)':'vent grate'}`}
 if(c.kind==='run')return c.run?'Sprinting down the West Hall':'Arcade booth';return placeName(c.path[c.i])}
function animWatched(c){if(c.kind==='vent')return S.mon&&S.cam===9;if(c.kind==='run')return S.mon&&camRoom()==='arcade';
 const l=c.path[c.i];if(isDoor(l))return(l==='wdoor'&&S.ll)||(l==='edoor'&&S.lr)||(l==='bdoor'&&(S.ll||S.lr));return S.mon&&camRoom()===l}
function animOpts(c,w){const R=c.cd<=0,o=[];
 if(c.kind==='run'){o.push({a:'atk',label:'SPRINT!',en:R&&!c.run&&c.m>=100,key:'Space'});return o}
 if(c.kind==='vent'){const n=c.node;
  if(n==='ve')o.push({a:'adv',label:'Crawl into the vents',en:R,key:'W'});
  else if(n==='vD')o.push({a:'adv',label:'Crawl to the left shaft',en:R,key:'W'});
  else if(n==='vt')['L','M','R'].forEach((s,k)=>o.push({a:'sh',s,label:'Take the '+VN[k]+' shaft',en:R,key:String(k+1)}));
  else if(/^[LMR][12]$/.test(n)){{const busy=n[1]==='2'&&ventBusy(c,n[0]+'d');o.push({a:'adv',label:n[1]==='1'?'Crawl down':busy?'Grate taken, wait':'Drop to the grate',en:R&&!busy,key:'W'})}
   (n[0]==='M'?['L','R']:['M']).forEach(s=>o.push({a:'x',s,label:'Cross to the '+VN['LMR'.indexOf(s)]+' shaft',en:R,key:s==='L'?'A':s==='R'?'D':(n[0]==='L'?'D':'A')}))}
  else if(n[1]==='d')o.push({a:'atk',label:'ATTACK!',en:R&&c.at>=2.5,key:'Space'});
  if(n!=='ve')o.push({a:'back',label:'Back up',en:R,key:'S'});return o}
 const l=c.path[c.i],door=isDoor(l);
 if(c.paths&&c.i===0)o.push({a:'adv',s:0,label:'Go left',en:R,key:'A'},{a:'adv',s:1,label:'Go right',en:R,key:'D'});
 else if(!door){const block=((c.freeze||c.push)&&w)||(c.camMove&&!S.mon);o.push({a:'adv',label:'Advance to '+placeName(c.path[c.i+1]),en:R&&!block,key:'W'})}
 if(door)o.push({a:'atk',label:c.steal?'Chew the cables':'ATTACK!',en:R&&c.at>=2.5,key:'Space'});
 if(c.i>0)o.push({a:'back',label:'Retreat',en:R,key:'S'});return o}
function animUI(){const c=CHI[S.role];if(!c||S.vs!==2||S.state!=='watch')return;
 const w=animWatched(c);
 $('aLoc').textContent='Location: '+animLoc(c);
 $('aWarn').textContent=performance.now()-(VS.caughtAt||0)<3500?`The guard got caught! ${S.lives} ${S.lives===1?'life':'lives'} left.`:S.out?'The power is out!':w?'The guard is watching you!':'';
 let info=c.cd>0?`Moving again in ${c.cd.toFixed(1)}s`:'Ready to move';
 if(c.kind==='run')info=(c.run?'Sprinting!':`Meter ${Math.round(c.m)}%`)+' · '+info;
 const atDoor=c.kind==='vent'?c.node[1]==='d':!!(c.path&&isDoor(c.path[c.i]));
 if(atDoor)info+=c.at<2.5?` · attack ready in ${(2.5-c.at).toFixed(1)}s`:' · attack ready';
 $('aCd').textContent=info;
 const ops=animOpts(c,w),key=JSON.stringify(ops);
 if(key!==VS.opKey){VS.opKey=key;VS.ops=ops;$('aBtns').innerHTML=ops.map((o,k)=>`<button data-k="${k}" class="${o.a==='atk'?'atk':''}"${o.en?'':' disabled'}>${esc(o.label)}<kbd>${o.key}</kbd></button>`).join('')}}
function animSend(o){if(!o||!o.en||!VS.rref||S.vs!==2)return;const pr=VS.rref.child('cmds').push({uid:FB.uid,c:S.role,a:o.a,s:o.s==null?'':o.s});if(pr&&pr.catch)pr.catch(e=>say(dbErr(e)));initAudio();tone(600,.04,'square',.04)}
$('aBtns').addEventListener('click',e=>{if(e.target.closest('[data-leave]'))return vsLeave();const b=e.target.closest('[data-k]');if(b)animSend(VS.ops[+b.dataset.k])});
function renderAnim(now){
 cx.imageSmoothingEnabled=false;cx.drawImage(base,0,0);fixtures();guard(now);
 const holes=[];if(!S.out){if(S.ll)holes.push([...LIGHT.ll,.9]);if(S.lr)holes.push([...LIGHT.lr,.9])}
 darkness(S.out?.88:.62,holes,!S.out,.95);
 ['ll','lr'].forEach(k=>{if(S[k]&&!S.out){cx.fillStyle='rgba(255,230,140,.14)';cx.fillRect(...LIGHT[k].map(t))}});
 (S.coins||[]).forEach(o=>drawCoin(o,now));
 if(S.mon&&!S.out){const rs=camRects(camRoom());cx.strokeStyle='#7cff6b';cx.lineWidth=2;cx.setLineDash([5,4]);rs.forEach(([x,y,w,h])=>cx.strokeRect(t(x)+1,t(y)+1,t(w)-2,t(h)-2));cx.setLineDash([]);const [lx,ly]=rs[0].map(t);label('GUARD CAM',lx+2,ly+2)}
 CH.forEach((c,k)=>{if(!c.lv)return;let p=null;
  if(c.kind==='vent')p=[VP[c.node][0]+(c.off||0),VP[c.node][1]];else if(c.kind==='run')p=c.run?[6,26]:c.home;else if(c.kind==='box')p=c.home;
  else if(c.kind==='stan'){if(c.room){const [x,y,w,h]=camRects(c.room)[0];p=[x+w/2,y+h/2]}}
  else if(c.kind==='hollow'||c.kind==='tix')p=c.on?c.spot:null;else p=spot(c,k);
  if(!p)return;sprite(c,p);
  if(c.id===S.role){const x=t(p[0]),y=t(p[1])-22-Math.round(Math.sin(now*6)*2);cx.fillStyle='#ffd84a';for(let r=0;r<5;r++)cx.fillRect(x-r,y-r,1+r*2,1)}});
}

drawBase();camThumbs();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(drawBase);
/* ---------- real gary (night 6 + some challenges) ---------- */
const RG={on:0,t:40,th:0,cd:0,stun:0,x:50,step:0,voice:0};
const REAL={id:'realgary',n:'Real Gary',kind:'real',real:1,get spr(){return CHI.gary.spr},
 tip:'When Real Gary crawls onto the page, click him over and over and fire the flash camera (F) before he fills your screen.',
 how:'He crawled out of the game. When he appears on the page, click him over and over and press the flash camera (F) to drive him back before he fills your screen.'};
function rgSVG(crawl){
 const yc=x=>300+20*(1-Math.min(1,((x-210)/125)**2)),yb=x=>358+26*(1-Math.min(1,((x-210)/120)**2)),f=v=>v.toFixed(1);
 let up='',lo='';
 for(let x=92;x<322;x+=18){const m=x+9,h=24+((x*7)%10);up+=`<path d="M${x} ${f(yc(x))} Q${m-2} ${f(yc(m)+h*.6)} ${m} ${f(yc(m)+h)} Q${m+2} ${f(yc(m)+h*.5)} ${x+18} ${f(yc(x+18))}Z"/>`}
 for(let x=100;x<316;x+=20){const m=x+10,h=18+((x*5)%9);lo+=`<path d="M${x} ${f(yb(x))} Q${m-2} ${f(yb(m)-h*.6)} ${m} ${f(yb(m)-h)} Q${m+2} ${f(yb(m)-h*.5)} ${x+20} ${f(yb(x+20))}Z"/>`}
 const head='M58 205 C46 118 112 44 210 40 C308 44 374 118 362 205 C358 245 334 268 304 276 L116 276 C86 268 62 245 58 205Z';
 const eye=cx=>`<circle cx="${cx}" cy="130" r="74" fill="url(#rgGlow)"/><ellipse cx="${cx}" cy="132" rx="48" ry="42" fill="#183610"/><ellipse cx="${cx}" cy="134" rx="35" ry="29" fill="url(#rgEye)"/><ellipse cx="${cx}" cy="134" rx="5.5" ry="25" fill="#050000"/><ellipse cx="${cx-13}" cy="121" rx="9" ry="6" fill="#fff" opacity=".85"/><ellipse cx="${cx+14}" cy="146" rx="3" ry="2" fill="#fff" opacity=".5"/><path d="M${cx-49} 128 Q${cx} 90 ${cx+49} 128 Q${cx} 108 ${cx-49} 128Z" fill="#2c5a1c"/>`;
 const arm=`<path d="M-8 640 C-2 540 14 430 34 352 L96 364 C82 450 74 545 86 640Z" fill="url(#rgSkin)"/><path d="M-8 640 C-2 540 14 430 34 352 L96 364 C82 450 74 545 86 640Z" fill="url(#rgScale)"/>
  <ellipse cx="64" cy="352" rx="36" ry="21" fill="#3f7a2c"/><ellipse cx="64" cy="348" rx="29" ry="12" fill="#5f9c3e" opacity=".6"/>
  <g fill="url(#rgTooth)" stroke="#5a4a20" stroke-width="1">${[0,1,2,3].map(i=>{const bx=36+i*18,by=342-(i%3?4:0);return`<path d="M${bx} ${by} Q${bx-8} ${by-24} ${bx-2+i*2} ${by-44} Q${bx+6} ${by-22} ${bx+11} ${by+2}Z"/>`}).join('')}</g>`;
 const body=crawl?`<path d="M96 372 C78 460 58 560 46 640 L374 640 C362 560 342 460 324 372Z" fill="url(#rgJaw)"/><path d="M96 372 C78 460 58 560 46 640 L374 640 C362 560 342 460 324 372Z" fill="url(#rgScale)"/>
  ${[0,1,2,3,4,5,6].map(i=>{const y=432+i*30,w=120+i*12;return`<rect x="${210-w/2}" y="${y}" width="${w}" height="22" rx="10" fill="#b7c47e" opacity="${(.55-i*.04).toFixed(2)}"/>`}).join('')}`:'';
 const arms=crawl?`<g class="rgArmL">${arm}</g><g class="rgArmR"><g transform="translate(420,0) scale(-1,1)">${arm}</g></g>`:'';
 return `<svg viewBox="0 0 420 ${crawl?640:430}" class="rgsvg" aria-hidden="true" focusable="false">
 ${crawl?body:'<ellipse cx="210" cy="414" rx="160" ry="14" fill="#000" opacity=".5"/>'}
 <path d="M88 352 C150 404 270 404 332 352 L326 398 C270 432 150 432 94 398Z" fill="url(#rgJaw)"/>
 <path d="M78 298 C140 334 280 334 342 298 L334 362 C272 400 148 400 86 362Z" fill="url(#rgMouth)"/>
 <ellipse cx="210" cy="374" rx="80" ry="18" fill="#7a1c25" opacity=".85"/><path d="M190 372 Q210 384 230 372" stroke="#4a0a12" stroke-width="3" fill="none"/>
 <g fill="url(#rgTooth)" stroke="#5a4a20" stroke-width="1">${lo}</g>
 <path d="${head}" fill="url(#rgSkin)"/>
 <g clip-path="url(#rgClip)"><rect width="420" height="300" fill="url(#rgScale)"/><rect width="420" height="300" filter="url(#rgTex)" opacity=".6"/></g>
 <path d="M84 150 C118 72 186 82 204 126 M336 150 C302 72 234 82 216 126" stroke="#0c1d07" stroke-width="11" fill="none" stroke-linecap="round" opacity=".55"/>
 ${eye(140)}${eye(280)}
 <path d="M92 232 C120 204 300 204 328 232 L346 300 C300 320 120 320 74 300Z" fill="url(#rgSnout)"/>
 <path d="M92 232 C120 204 300 204 328 232" stroke="#a6d77c" stroke-width="3" fill="none" opacity=".35"/>
 <ellipse cx="182" cy="238" rx="13" ry="8" fill="#081204"/><ellipse cx="238" cy="238" rx="13" ry="8" fill="#081204"/>
 <path d="M112 266 C170 254 250 254 308 266" stroke="#ddd2a4" stroke-width="2" stroke-dasharray="6 6" fill="none" opacity=".55"/>
 <g fill="url(#rgTooth)" stroke="#5a4a20" stroke-width="1">${up}</g>
 <path d="M298 166 L320 156 L330 178 L348 184 L342 210 L318 216 L302 198Z" fill="url(#rgMetal)" stroke="#081204" stroke-width="3" stroke-linejoin="round"/>
 <circle cx="322" cy="188" r="5" fill="#2a2e36"/><circle cx="321" cy="187" r="1.6" fill="#e3e7ec"/>
 <path d="M312 200 C304 222 318 232 308 252" stroke="#e0393e" stroke-width="2.5" fill="none"/><path d="M324 204 C332 224 320 234 330 252" stroke="#ffd84a" stroke-width="2.5" fill="none"/>
 ${arms}
 <path d="M150 330 C153 350 147 366 151 384" stroke="#cfe8ff" stroke-width="3" opacity=".45" fill="none"/><path d="M268 334 C266 350 271 360 268 372" stroke="#cfe8ff" stroke-width="2.5" opacity=".35" fill="none"/>
 </svg>`}
function rgReset(){RG.on=0;RG.cd=0;const el=$('realGary');if(el)el.hidden=true}
function rgPos(){const el=$('realGary'),k=Math.max(0,Math.min(1,RG.th/100));el.style.left=RG.x+'%';
 el.style.transform=`translate(-50%,${(92-k*70).toFixed(1)}%) scale(${(.9+k*.18).toFixed(3)})`;
 $('rgThreat').style.width=(k*100).toFixed(0)+'%'}
const rgPan=()=>(RG.x-50)/40;
function rgStart(){RG.on=1;RG.th=30;RG.stun=0;RG.step=0;RG.voice=2.5;RG.x=[22,50,78][rand()*3|0];const el=$('realGary');
 if(!el.querySelector('.rglurch'))el.insertAdjacentHTML('beforeend',`<div class="rglurch">${rgSVG(1)}</div>`);el.hidden=false;rgPos();
 const p=rgPan();gatorBellow(.3,p,2.2);later(500,()=>gatorHiss(.22,p,1.4));
 say('REAL GARY is crawling up out of the game! Click him over and over, and flash the camera (F)!')}
function rgEnd(won){RG.on=0;RG.t=40+rand()*30;$('realGary').hidden=true;if(won){S.saves++;S.ns.rg++;gatorHiss(.16,rgPan(),.9);say('Real Gary slinks back into the screen... for now.')}}
function rgTick(dt){RG.cd=Math.max(0,RG.cd-dt);
 if(!RG.on){if(!S.out&&!CHI.tix.on){RG.t-=dt;if(RG.t<=0)rgStart()}return}
 if(RG.stun>0)RG.stun-=dt;else RG.th+=dt*(S.night===7?14:12);
 const p=rgPan(),loud=Math.min(1,RG.th/100);
 RG.step-=dt;if(RG.step<=0){RG.step=.45;scrape(.05+loud*.12,p)}
 RG.voice-=dt;if(RG.voice<=0){RG.voice=2+rand()*1.8;if(rand()<.55)gatorBellow(.12+loud*.22,p,1.6+rand()*.8);else gatorHiss(.1+loud*.18,p,1.1+rand()*.5)}
 if(RG.th>=100){rgEnd(0);kill(REAL);return}if(RG.th<=0){rgEnd(1);return}rgPos()}
function rgHit(e){if(S.state!=='play'||!RG.on)return;e.preventDefault();initAudio();RG.th-=7;const el=$('realGary');el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit');noise(.07,.25,0,700);tone(120+rand()*60,.08,'square',.06);if(RG.th<=0)rgEnd(1);else rgPos()}
function flashCam(){if(S.state!=='play'||!S.realGary||RG.cd>0)return;initAudio();RG.cd=8;const fl=$('flash');fl.classList.add('on');setTimeout(()=>fl.classList.remove('on'),60);
 noise(.15,.45,0,5200);tone(2600,.08,'square',.06);if(RG.on){RG.th-=45;RG.stun=2.5;if(RG.th<=0)rgEnd(1);else rgPos()}}
$('realGary').addEventListener('pointerdown',rgHit);
$('pauseBtn').addEventListener('click',()=>S.state==='paused'?resumeGame():pauseGame());$('exitBtn').addEventListener('click',exitPrompt);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.state==='play'&&!S.vs)pauseGame()});$('flashCam').addEventListener('click',flashCam);
/* ---------- settings: volume + captions ---------- */
const SET={vol:80,sfx:100,amb:100,cap:1,icons:1,anim:1};
try{const v=JSON.parse(localStorage.getItem('ggns-settings'));if(v){for(const k of['vol','sfx','amb'])if(v[k]!=null)SET[k]=Math.max(0,Math.min(100,+v[k]||0));SET.cap=v.cap===0?0:1;SET.icons=v.icons===0?0:1;SET.anim=v.anim===0?0:1}}catch(e){}
function saveSet(){try{localStorage.setItem('ggns-settings',JSON.stringify(SET))}catch(e){}}
function applyVol(){if(!ac)return;master.gain.value=.75*SET.vol/100;sfx.gain.value=SET.sfx/100;amb.gain.value=SET.amb/100}
const CAPT={};
function cap(text,pan=0){if(!SET.cap||!['play','scare','watch'].includes(S.state))return;const side=pan<-.3?'l':pan>.3?'r':'c',key=text+side,now=performance.now();if(CAPT[key]&&now-CAPT[key]<1300)return;CAPT[key]=now;
 const box=$('caps'),el=document.createElement('span');el.textContent=side==='l'?'◀ '+text:side==='r'?text+' ▶':text;box.appendChild(el);while(box.children.length>3)box.firstChild.remove();setTimeout(()=>el.remove(),2600)}
function settingsPanel(){const back=S.state==='paused'?'Back to pause menu':'Back';
 const sl=(k,label)=>`<label class="setrow"><span>${label}</span><input type="range" min="0" max="100" value="${SET[k]}" data-set="${k}" style="--p:${SET[k]}%" aria-label="${label}"><b id="sv-${k}">${SET[k]}%</b></label>`;
 showOv(`<div class="panel"><h2>Settings<span>Sound, captions and display</span></h2><div class="setbox">${sl('vol','Master volume')}${sl('sfx','Sound effects')}${sl('amb','Ambience and music box')}
 <button data-go="set-cap" class="setcap${SET.cap?' on':''}">Captions for sounds: ${SET.cap?'On':'Off'}</button><p class="small">Captions show important sounds under the game screen, with ◀ ▶ for which side they come from.</p>
 <button data-go="set-icons" class="setcap${SET.icons?' on':''}">Map icons: ${SET.icons?'On':'Off'}</button><p class="small">Clickable buttons drawn on the map for the doors, lights, vent doors and cameras. Press M during a night to show or hide them.</p>
 <button data-go="set-anim" class="setcap${SET.anim?' on':''}">Character animations: ${SET.anim?'On':'Off'}</button><p class="small">Idle bobbing, blinking and hops when they move.${RMOT.matches?' Your device asks for reduced motion, so only blinking is shown.':''}</p></div>
 <div class="row"><button data-go="set-test">Play a test sound</button><button class="big" data-go="set-back">${back}</button></div></div>`,1)}

/* ---------- achievements + stats ---------- */
const ACH=[
 {id:'n1',n:'First Shift',d:'Survive Night 1.'},{id:'n5',n:'Survived the Week',d:'Survive Night 5.'},{id:'n6',n:'Overtime',d:'Survive Night 6.'},
 {id:'opendoor',n:'Open Door Policy',d:'Survive Night 2 or later without closing a door.'},{id:'saver',n:'Power Saver',d:'Finish Night 3 or later with at least 50% power.'},
 {id:'wrangler',n:'Gator Wrangler Jr.',d:'Push Gary back 10 times in one night.'},{id:'clutch',n:'Close Call Collector',d:'Make 20 close calls in one night.'},
 {id:'buds',n:'Best Buds',d:'Let Dusty into the office 3 times in one night.'},{id:'statue',n:'Statue',d:'Survive a night Mr. Tix visited without filling any of his patience bar.'},
 {id:'flash',n:'Flash Photographer',d:'Drive off Real Gary 3 times in one night.'},{id:'lucky',n:'Lucky Charm',d:'Get saved by the Lucky Gator Plush.'},
 {id:'collector',n:"Collector's Edition",d:'Get caught by 10 different animatronics.'},{id:'rich',n:'Pizza Money',d:'Have $500 in your wallet.'},
 {id:'upgraded',n:'Fully Upgraded',d:'Own every permanent shop upgrade.'},{id:'stylish',n:'Dressed to Survive',d:'Buy a cosmetic from the shop.'},
 {id:'challenger',n:'Challenger',d:'Beat any Custom Night challenge.'},{id:'legend',n:'The Whole Pizza',d:'Beat The Whole Pizza challenge.'},
 {id:'guardwin',n:'Online Survivor',d:'Win a Versus match as the night guard.'},{id:'animwin',n:'Team Player',d:'Win a Versus match as an animatronic.'},
 {id:'reader',n:'Archivist',d:'Unlock every story file.'}];
const toastQ=[];let toastOn=0;
function toast(title,sub){toastQ.push([title,sub]);if(!toastOn)nextToast()}
function nextToast(){const it=toastQ.shift();if(!it){toastOn=0;return}toastOn=1;const t=$('toast');t.innerHTML=`${esc(it[0])}<small>${esc(it[1])}</small>`;t.classList.add('show');
 initAudio();[784,988,1319].forEach((f,i)=>later(i*90,()=>tone(f,.12,'triangle',.1)));setTimeout(()=>{t.classList.remove('show');setTimeout(nextToast,450)},2800)}
function ach(id){if(S.cheat||SV.ach.includes(id))return;const a=ACH.find(x=>x.id===id);if(!a)return;SV.ach.push(id);save();toast('Achievement unlocked: '+a.n,a.d)}
function noteDeath(c){if(S.cheat||S.vs)return;const st=SV.stats;st.deaths++;st.by[c.id]=(st.by[c.id]|0)+1;if(Object.keys(st.by).length>=10)ach('collector');save()}
function winAch(n,tot){const st=SV.stats;st.won++;st.earned+=tot;st.calls+=S.saves;st.pushes+=S.ns.push;st.dusty+=S.ns.dusty;st.rg+=S.ns.rg;st.coins+=0;save();
 if(n===1)ach('n1');if(n===5)ach('n5');if(n===6)ach('n6');if(n>=2&&!S.ns.doors)ach('opendoor');if(n>=3&&S.power>=50)ach('saver');
 if(S.ns.push>=10)ach('wrangler');if(S.saves>=20)ach('clutch');if(S.ns.dusty>=3)ach('buds');if(S.ns.tix&&!(S.tixBar>0))ach('statue');if(S.ns.rg>=3)ach('flash');if(SV.money>=500)ach('rich')}
function statsPanel(){const st=SV.stats,most=Object.entries(st.by).sort((a,b)=>b[1]-a[1])[0];
 const rows=[['Nights survived',st.won],['Times caught',st.deaths],['Caught most by',most&&CHI[most[0]]?`${CHI[most[0]].n} (${most[1]})`:'Nobody yet'],['Money earned','$'+st.earned],['Close calls',st.calls],['Gary pushed back',st.pushes],['Dusty let in',st.dusty],['Real Gary driven off',st.rg]];
 showOv(`<div class="panel wide"><h2>Stats and achievements<span>${SV.ach.length} of ${ACH.length} unlocked</span></h2><table class="pay stat">${rows.map(r=>`<tr><td>${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>
 <p class="lbl">Achievements</p><div class="achs">${ACH.map(a=>{const got=SV.ach.includes(a.id);return`<div class="ach${got?' got':''}"><b>${got?'★ ':''}${esc(a.n)}</b><span>${esc(a.d)}</span></div>`}).join('')}</div>
 <p class="lbl">Story files</p><div class="files">${FILES.map(f=>{const got=SV.files.includes(f.id);return got?`<button data-go="file-${f.id}" data-from="stats">${esc(f.h)}</button>`:`<button disabled>${f.id==='end'?'??? (a secret)':'Survive Night '+f.id+' to unlock'}</button>`}).join('')}</div>
 <div class="row"><button class="big" data-go="title">Back</button></div></div>`,1)}

/* ---------- cosmetics: outfits, office decor ---------- */
const OUTFITS=[{id:'classic',n:'Classic Blue',p:0,c:['#3a5bb8','#2d4fa8','#22408a']},{id:'hoodie',n:'Red Hoodie',p:60,c:['#c9343c','#a02a30','#7a1c25']},
 {id:'fan',n:'Gator Fan Jersey',p:80,c:['#4fbf4a','#2c7a2f','#1f5a20']},{id:'owl',n:'Night Owl Purple',p:100,c:['#8a5cc9','#6a3fa8','#4a2a80']},{id:'gold',n:'Gold Security',p:180,c:['#d9a93a','#b8860b','#8a6a1a']}];
const DECOR=[{id:'plant',n:'Desk Plant',p:50,d:'A little green friend in the corner.'},{id:'lamp',n:'Lava Lamp',p:90,d:'Slow purple blobs on your desk.'},{id:'plushie',n:'Gary Plushie',p:70,d:'The only Gary that never moves.'},{id:'neon',n:'Neon OPEN Sign',p:120,d:'A flickering pink sign on the wall.'}];
const LOOK=()=>OUTFITS.find(o=>o.id===SV.look.outfit)||OUTFITS[0];
function drawDecor(g,id,x,y,now){
 if(id==='plant'){R2(x-5,y+2,10,7,'#8a5a3a',g);R2(x-4,y+2,8,2,'#6b4022',g);R2(x-1,y-8,2,10,'#2c7a2f',g);R2(x-6,y-6,5,3,'#4fbf4a',g);R2(x+1,y-9,5,3,'#4fbf4a',g);R2(x-5,y-2,4,3,'#3f9a3c',g);R2(x+2,y-4,5,3,'#3f9a3c',g)}
 else if(id==='lamp'){R2(x-4,y+5,8,3,'#2a2a2a',g);R2(x-3,y-8,6,13,'#3a1d5a',g);const b=Math.round(Math.sin(now*1.3)*3);R2(x-2,y-4+b,4,4,'#ff6fb5',g);R2(x-1,y+1-b,3,3,'#c8a8f0',g);R2(x-3,y-10,6,2,'#2a2a2a',g)}
 else if(id==='plushie'){g.drawImage(CHI.gary.spr,x-6,y-6,12,12)}
 else if(id==='neon'){const on=Math.sin(now*9)>-.85;R2(x-14,y-5,28,11,'#1b1524',g);g.font='7px "Press Start 2P"';g.textAlign='center';g.textBaseline='middle';g.fillStyle=on?'#ff6fb5':'#5a2448';g.fillText('OPEN',x,y+1);if(on){g.fillStyle='rgba(255,111,181,.18)';g.fillRect(x-16,y-7,32,15)}}}
function decorAll(now){const on=SV.look.on||[];if(on.includes('plant'))drawDecor(cx,'plant',t(21.3),t(23.6),now);if(on.includes('lamp'))drawDecor(cx,'lamp',t(18.35),t(25.05),now);
 if(on.includes('plushie'))drawDecor(cx,'plushie',t(12.4),t(23.8),now);if(on.includes('neon'))drawDecor(cx,'neon',t(12.5),t(23)-4,now)}
function cosArt(k,kind,id){const g=k.getContext('2d');g.clearRect(0,0,k.width,k.height);g.imageSmoothingEnabled=false;
 if(kind==='outfit'){const c=(OUTFITS.find(o=>o.id===id)||OUTFITS[0]).c,x=16,y=19;R2(x-9,y-1,18,12,'#2a2230',g);R2(x-7,y-2,14,8,c[0],g);R2(x-9,y,3,6,'#e8b48a',g);R2(x+6,y,3,6,'#e8b48a',g);R2(x-4,y-8,8,7,'#e8b48a',g);R2(x-4,y-9,8,5,c[1],g);R2(x-3,y-11,6,2,c[2],g);R2(x-1,y-7,2,2,'#ffd84a',g)}
 else if(kind==='decor')drawDecor(g,id,16,id==='neon'?16:18,1);
 else if(kind==='badge'){const c=COS.find(x=>x.id===id);g.fillStyle=c?c.col:'#fff';g.fillRect(3,3,26,26);g.fillStyle='#0b2010';g.fillRect(7,7,18,18);g.drawImage((CHI[PF.av]||CHI.gary).spr,10,10,12,12)}}
function cosShop(){const card=(kind,id,name,desc,p,owned,state)=>`<div class="item"><div class="ih"><canvas width="32" height="32" data-c="${kind}:${id}"></canvas><h3>${esc(name)}</h3></div><p>${esc(desc)}</p><p class="own">${owned?'Owned':'$'+p}</p>${owned?`<button data-go="cuse-${kind}-${id}"${state==='wearing'||state==='equipped'?' class="on"':''}>${{wear:'Wear',wearing:'Wearing',show:'Show in office',hide:'Hide from office',equip:'Equip badge',equipped:'Equipped'}[state]}</button>`:`<button data-go="cbuy-${kind}-${id}"${SV.money<p?' disabled':''}>Buy · $${p}</button>`}</div>`;
 return `<p class="lbl">Cosmetics</p><div class="shop">${OUTFITS.map(o=>{const ow=SV.look.owned.includes(o.id);return card('outfit',o.id,o.n,'A new uniform for your night guard.',o.p,ow,SV.look.outfit===o.id?'wearing':'wear')}).join('')}
 ${DECOR.map(d=>{const ow=SV.look.decor.includes(d.id);return card('decor',d.id,d.n,d.d,d.p,ow,(SV.look.on||[]).includes(d.id)?'hide':'show')}).join('')}
 ${COS.filter(c=>c.p).map(c=>{const ow=SV.cos.owned.includes(c.id);return card('badge',c.id,c.n+' badge',`Profile badge frame with the title "${c.title}".`,c.p,ow,SV.cos.eq===c.id?'equipped':'equip')}).join('')}</div>`}
function cosBuy(kind,id){const item=kind==='outfit'?OUTFITS.find(o=>o.id===id):kind==='decor'?DECOR.find(d=>d.id===id):COS.find(c=>c.id===id&&c.p);if(!item)return;
 const owned=kind==='outfit'?SV.look.owned:kind==='decor'?SV.look.decor:SV.cos.owned;if(owned.includes(id)||SV.money<item.p)return;
 SV.money-=item.p;owned.push(id);if(kind==='outfit')SV.look.outfit=id;if(kind==='decor')SV.look.on.push(id);if(kind==='badge')SV.cos.eq=id;save();pfRender();ach('stylish');
 initAudio();tone(988,.08,'square',.08);later(90,()=>tone(1319,.12,'square',.08));const sc=$('ov').scrollTop;shop();$('ov').scrollTop=sc}
function cosUse(kind,id){if(kind==='outfit'&&SV.look.owned.includes(id))SV.look.outfit=id;
 else if(kind==='decor'&&SV.look.decor.includes(id)){const on=SV.look.on,i=on.indexOf(id);if(i>=0)on.splice(i,1);else on.push(id)}
 else if(kind==='badge'&&SV.cos.owned.includes(id))SV.cos.eq=SV.cos.eq===id?'':id;
 save();pfRender();const sc=$('ov').scrollTop;shop();$('ov').scrollTop=sc}

/* ---------- story files ---------- */
const FILES=[
 {id:'1',src:'Route 9 Gazette',h:"Gator Gary's reopens after ten years",t:"The family pizzeria famous for its singing gator is back. New owner Walter Brandt promises \"the most lifelike animatronic ever built.\" Asked what makes Gary so lifelike, Brandt only smiled. \"He learns.\""},
 {id:'2',src:'Memo taped inside the office door',h:'Staff memo: the new head',t:"The replacement Gary head arrived from the Workshop. Please stop calling it \"the real one\". It is a costume. It does not need feeding. Do NOT leave it facing the security monitors. W.B."},
 {id:'3',src:'Route 9 Gazette, letters page',h:"Boy says mascot 'blinked' at him",t:"A seven-year-old insists Gary the Gator turned its head to follow him through the Dining Hall. Management blames reflective eye paint. The boy's mother says the eyes \"looked wet\"."},
 {id:'4',src:'Page torn from a notebook, found under the desk',h:'It watches the cameras now',t:"Every time I switch feeds, it is already looking into the lens. Not at the room. At the screen. At me. I think it is learning where the glass is, and how thin it is."},
 {id:'5',src:'Route 9 Gazette, front page',h:'Owner missing, night shifts continue',t:"Walter Brandt has not been seen since Thursday night. The last security tape shows only static, and behind the office monitor, the outline of something very large and very green. A spokesman in a top hat says the night shift will go on as normal."},
 {id:'6',src:'Written on the back of a prize ticket, left on your chair',h:'You pushed him back',t:"If you're reading this, you pushed him back into the screen. Good. He won't stay there. I can't talk any more, so I warn the new guards the only way I can: by standing very still and punching tickets. Please mind my patience. W.B. (they call me Mr. Tix now)"},
 {id:'end',src:'Route 9 Gazette, final edition',h:"Gator Gary's closes for good",t:"Demolition crews say every monitor in the building was still switched on. Each one showed the same empty swamp, very still, very quiet. On the last screen, a small pixel gator was waving goodbye. The night guard's final paycheck was never cashed."}];
function unlockFile(id){if(S.cheat||SV.files.includes(id))return false;SV.files.push(id);save();if(FILES.every(f=>SV.files.includes(f.id)))ach('reader');return true}
let fileBack=null,typeT=null;
function filePanel(id,from){const f=FILES.find(x=>x.id===id);if(!f||!SV.files.includes(id))return;fileBack=from;clearInterval(typeT);
 const end=id==='end';
 showOv(`<div class="panel wide"><p class="kick">${end?'The secret ending':'Story file '+id+' of 6'}</p><article class="paper"><p class="src">${esc(f.src)}</p><h3>${esc(f.h)}</h3><p id="ptext"></p></article>${end?'<h2>The end?<span>You beat The Whole Pizza</span></h2>':''}<div class="row"><button data-go="file-skip" id="fskip">Show all</button><button class="big" data-go="file-back">Back</button></div></div>`,1);
 const el=$('ptext'),full=f.t;if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=full;$('fskip').hidden=true;return}
 let i=0;typeT=setInterval(()=>{i+=2;el.textContent=full.slice(0,i);if(i%6===0&&S.state!=='play')tone(1800+rand()*400,.02,'square',.02);if(i>=full.length){clearInterval(typeT);el.textContent=full;const b=$('fskip');if(b)b.hidden=true}},28)}

/* load the newer save fields now that their lists exist */
try{const s=SVRAW;SVRAW=null;if(s){const st=s.stats||{};for(const k in SV.stats)if(k!=='by')SV.stats[k]=Math.max(0,Math.floor(+st[k]||0));if(st.by&&typeof st.by==='object')for(const k in st.by)if(CHI[k])SV.stats.by[k]=Math.max(0,Math.floor(+st.by[k]||0));
 SV.ach=(Array.isArray(s.ach)?s.ach:[]).filter((id,i,a)=>ACH.some(x=>x.id===id)&&a.indexOf(id)===i);SV.files=(Array.isArray(s.files)?s.files:[]).filter((id,i,a)=>FILES.some(x=>x.id===id)&&a.indexOf(id)===i);
 const lk=s.look||{};SV.look.owned=['classic',...(Array.isArray(lk.owned)?lk.owned:[]).filter(id=>id!=='classic'&&OUTFITS.some(o=>o.id===id))].filter((id,i,a)=>a.indexOf(id)===i);SV.look.outfit=SV.look.owned.includes(lk.outfit)?lk.outfit:'classic';
 SV.look.decor=(Array.isArray(lk.decor)?lk.decor:[]).filter((id,i,a)=>DECOR.some(d=>d.id===id)&&a.indexOf(id)===i);SV.look.on=(Array.isArray(lk.on)?lk.on:[]).filter((id,i,a)=>SV.look.decor.includes(id)&&a.indexOf(id)===i);
}}catch(e){}
/* ---------- fit the deck to the window ---------- */
function fitDeck(){const d=document.querySelector('.deck');if(!matchMedia('(min-width:901px)').matches){d.style.gridTemplateColumns='';return}
 const cs=getComputedStyle(d),w=d.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),h=d.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
 if(LAY.sw){const side=Math.round(Math.max(280,Math.min(LAY.sw,w-16-240)));LAY.sw=side;d.style.gridTemplateColumns=`${w-16-side}px ${side}px`;return}
 const sq=Math.max(240,Math.floor(Math.min(h-80,w-330-16)));d.style.gridTemplateColumns=`${sq}px minmax(330px,1fr)`}
const LAY={lw:null,sw:null};try{const l=JSON.parse(localStorage.getItem('ggns-layout'));if(l){LAY.lw=+l.lw||null;LAY.sw=+l.sw||null}}catch(e){}
function saveLay(){try{localStorage.setItem('ggns-layout',JSON.stringify(LAY))}catch(e){}}
function applyLw(){const pg=document.querySelector('.page');if(LAY.lw)pg.style.setProperty('--lw',LAY.lw+'px');else pg.style.removeProperty('--lw')}
function dragGut(el,onMove,onReset){
 el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('drag');document.body.style.cursor='col-resize';
  const mv=ev=>onMove(ev.clientX),up=()=>{el.classList.remove('drag');document.body.style.cursor='';el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);saveLay()};
  el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)});
 el.addEventListener('dblclick',()=>{onReset();saveLay()});
 el.addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();e.stopPropagation();const r=el.getBoundingClientRect();onMove(r.left+r.width/2+(e.key==='ArrowLeft'?-24:24));saveLay()})}
function fitSide(){const sd=$('side'),b=sd.querySelector('.ctrl [data-a=dl]'),cb=sd.querySelector('.cams button');if(!b||!cb)return;
 const r=b.getBoundingClientRect(),q=cb.getBoundingClientRect();if(!r.height)return;
 const bf=Math.max(11,Math.min(26,r.height*.2,r.width*.075)),cf=Math.max(9,Math.min(20,q.height*.2,q.width*.085)),hf=Math.max(11,Math.min(17,sd.clientWidth*.03,bf+3));
 sd.style.setProperty('--bf',bf.toFixed(1)+'px');sd.style.setProperty('--kf',(bf*.72).toFixed(1)+'px');sd.style.setProperty('--cf',cf.toFixed(1)+'px');sd.style.setProperty('--hf',hf.toFixed(1)+'px')}
const sideRO=new ResizeObserver(fitSide);sideRO.observe($('side'));
dragGut($('gutD'),x=>{const d=document.querySelector('.deck'),r=d.getBoundingClientRect(),cs=getComputedStyle(d);LAY.sw=Math.round(r.right-parseFloat(cs.borderRightWidth)-parseFloat(cs.paddingRight)-x-8);fitDeck()},()=>{LAY.sw=null;fitDeck()});
dragGut($('gutL'),x=>{const l=document.querySelector('.lside').getBoundingClientRect();LAY.lw=Math.round(Math.max(200,Math.min(560,x-l.left-10)));applyLw()},()=>{LAY.lw=null;applyLw()});
applyLw();
const deckRO=new ResizeObserver(fitDeck);deckRO.observe(document.querySelector('.deck'));addEventListener('resize',fitDeck);
/* ---------- profile ---------- */
const PF={name:'',av:'gary',sel:'gary'};
try{PF.name=(localStorage.getItem('ggns-name')||'').trim().slice(0,12);const a=localStorage.getItem('ggns-avatar');if(CHI[a])PF.av=a}catch(e){}
let pfFrom=null;
function pfRender(){const cs=COS.find(x=>x.id===SV.cos.eq),pr=$('prof');pr.classList.toggle('legend',!!cs&&cs.col==='legend');if(cs&&cs.col!=='legend')pr.style.setProperty('--fc',cs.col);else pr.style.removeProperty('--fc');$('pTitle').textContent=cs?cs.title:'';$('pName').textContent=PF.name||'Guest';const g=$('pAv').getContext('2d');g.clearRect(0,0,12,12);g.drawImage((CHI[PF.av]||CHI.gary).spr,0,0);$('pMoney').textContent='$'+SV.money}
function profile(first){pfFrom=first?'first':S.state;PF.sel=PF.av;S.state='title';updBtns();
 showOv(`<div class="panel wide"><h2>${first?'Welcome, night guard!':'Your profile'}<span>${first?'Type your name and pick an avatar':'Change your name or avatar'}</span></h2><div class="form"><label>Your name<input id="pfName" maxlength="12" autocomplete="off" placeholder="Type your name" value="${esc(PF.name)}"></label></div><p class="lbl">Pick an avatar</p><div class="avs">${CH.map((c,i)=>`<button data-go="av-${c.id}" class="${c.id===PF.sel?'on':''}" aria-label="${esc(c.n)}" title="${esc(c.n)}"><canvas width="12" height="12" data-i="${i}"></canvas></button>`).join('')}</div><p class="lbl">Badge cosmetics (beat Custom Night challenges to unlock)</p><div class="coss"><button data-go="cos-none" class="cosb${SV.cos.eq?'':' on'}">None<small>Plain badge</small></button>${COS.map(c=>{const own=SV.cos.owned.includes(c.id),ch=CHALS.find(x=>x.cos===c.id);return`<button data-go="cos-${c.id}" class="cosb${SV.cos.eq===c.id?' on':''}"${own?'':' disabled'} style="--fc:${c.col==='legend'?'#ffd84a':c.col}">${esc(c.title)}<small>${own?esc(c.n):ch?'Beat '+esc(ch.n):'Buy in the shop ($'+c.p+')'}</small></button>`}).join('')}</div><p class="small" id="pfMsg"></p><div class="row"><button class="big" data-go="pf-save">${first?'Start playing':'Save'}</button>${first?'':'<button data-go="pf-cancel">Cancel</button>'}</div></div>`,1);
 setTimeout(()=>{const i=$('pfName');if(i)i.focus()},50)}
function pfSave(){const n=((($('pfName')||{}).value)||'').trim().slice(0,12);if(!n){$('pfMsg').textContent='Please type your name first.';return}
 PF.name=n;PF.av=CHI[PF.sel]?PF.sel:'gary';try{localStorage.setItem('ggns-name',n);localStorage.setItem('ggns-avatar',PF.av)}catch(e){}
 pfRender();if(VS.pref)VS.pref.update({name:n,av:PF.av}).catch(()=>{});pfBack()}
function pfBack(){const f=pfFrom;pfFrom=null;if(VS.code&&!S.vs)return lobby();if(f==='note')return startNight(S.night);if(f==='shop')return shop();title()}
$('prof').addEventListener('click',()=>{if(pfFrom)return;if(!['title','note','shop','dead','win'].includes(S.state)){say('Finish the night first, then you can edit your profile.');return}initAudio();profile(false)});
pfRender();if(PF.name)title();else profile(true);hud();requestAnimationFrame(frame);
}

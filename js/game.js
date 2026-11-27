const SLOTS=['weapon','hat','suit','gloves','shoes','bling'];
const ICON={weapon:['i_tommy','i_pistol','i_bat','i_rifle','i_shotgun'],hat:['i_hat'],suit:['i_suit'],gloves:['i_gloves'],shoes:['i_shoes'],bling:['i_badge','i_watch']};
const NOUN={i_badge:'Tin Star',i_tommy:'Twin Irons',i_pistol:'Six-Shooter',i_bat:'Lasso',i_rifle:'Repeater Rifle',i_shotgun:'Scattergun',i_hat:'Stetson',i_suit:'Duster',i_gloves:'Gloves',i_shoes:'Spur Boots',i_watch:'Pocket Watch'};
const SLOTNM={weapon:'Weapon',hat:'Hat',suit:'Duster',gloves:'Gloves',shoes:'Boots',bling:'Badge'};
const RAR=['Common','Uncommon','Rare','Epic','Legendary'],RMUL=[1,1.4,2,3,4.5],BASEW=[600,280,90,25,5];
const SERVERS=[{n:'Tombstone',base:4200},{n:'Dodge City',base:6100},{n:'Deadwood',base:2600},{n:'El Paso (New)',base:900}];
const NAMES1=['Jesse','Wyatt','Doc','Billy','Cassidy','Hank','Clem','Jed','Annie','Calamity','Buck','Cody','Dusty','Rusty','Belle','Tex'];
const NAMES2=['Quickdraw','TheKid','Two-Guns','Bones','Spurs','Slick','Mesquite','Ace','Nuggets','Rattler','Dust','Coyote'];
const GN=['Dalton Posse','Ironhorse Riders','Lucky Seven Gang','Red Mesa Outlaws'];
const GCOL={'Dalton Posse':['#7fa8ff','#2f5cc4'],'Ironhorse Riders':['#a9b4c2','#56616f'],'Lucky Seven Gang':['#8ee08a','#2b8a37'],'Red Mesa Outlaws':['#ff9a7e','#b8391f']};
// territories: 10 blocks each, boss on trail 10
const DIST=[
 {n:'Dusty Gulch',bg:'bg',foes:[['e0','Bandana Outlaw'],['e1','Crooked Sheriff'],['e4','Card Sharp']],boss:['boss','WANTED: Big Mo Dynamo']},
 {n:'Canyon Pass',bg:'bg0',foes:[['f0','Canyon Bandit'],['f1','Rattler Pete'],['e3','Coyote']],boss:['b0','WANTED: Pistol Rosa']},
 {n:'Silver Mine',bg:'bg1',foes:[['f2','Claim Jumper'],['f3','Mine Foreman'],['e2','Cattle Rustler']],boss:['b1','WANTED: Baron Silverpick']},
 {n:'Railroad',bg:'bg2',foes:[['f4','Train Robber'],['f5','Rail Henchman'],['e3','Coyote']],boss:['b2','WANTED: The Masked Express']},
 {n:'Saloon Row',bg:'bg3',foes:[['f6','Saloon Brawler'],['f7','Piano Pete'],['e1','Crooked Sheriff']],boss:['b3','WANTED: Goldtooth Gus']},
 {n:'Fort Desolation',bg:'bg4',foes:[['f8','Fort Deserter'],['f9','Scorpion Sid'],['e4','Card Sharp']],boss:['b4','WANTED: General Dustcloud']}];
const distOf=st=>Math.min(DIST.length-1,Math.floor((st-1)/10));
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a,pick=a=>a[rnd(0,a.length-1)];
const aiName=()=>pick(NAMES1)+' '+pick(NAMES2);
function newAI(lvl){const l=Math.max(1,lvl+rnd(-8,15));return{name:aiName(),ai:1,lvl:l,power:Math.round(l*l*3+rnd(50,400)),gear:pick(RAR)}}
const TERR=[['Dry Creek Ranch',0],['Red Rock Claim',1],['Cactus Flats',1],['Silver Vein Claim',2],['Lucky Strike Mine',2],['Water Tower Ranch',3],['Golden Nugget Saloon',4],['Cattle Drive Ranch',4],['Fort Gold Vault',5]];
const tInc=i=>Math.round(3*Math.pow(1.7,i)),tDef=i=>Math.round(150*Math.pow(1.9,i)),tCost=i=>Math.round(60*Math.pow(1.8,i));
const today=()=>new Date().toISOString().slice(0,10);
const weekId=()=>{const d=new Date();d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10)};
const MPOOL=[['kills','Win {n} duels',30],['crates','Open {n} saddlebags',20],['skills','Use {n} skills',8],['turf','Take or hold {n} claim',1],['boss','Beat {n} territory boss',1],['fhit','Hit the posse boss {n} times',3]];
let S;
function fresh(){return{hammers:25,gold:150,gems:0,forgeLvl:1,stage:1,best:1,gear:{},noAds:false,last:Date.now(),server:0,guild:null,members:[],chat:[],gboss:{hp:500000,max:500000,lvl:1},ladder:Array.from({length:15},()=>newAI(20)),auto:false,v:3}}
function upgradeSave(){S.v=3;S.best=S.best||S.stage;S.hero=S.hero||{lvl:1,xp:0};S.cd=S.cd||{};
 S.turf=S.turf||TERR.map((t,i)=>({own:i<2?null:pick(GN),def:tDef(i)}));
 S.daily=S.daily||{day:'',streak:0,claimed:false};S.mis=S.mis||{day:'',list:[]};S.war=S.war||{wk:'',sc:{}};if(S.mute==null)S.mute=false}
try{S=JSON.parse(localStorage.getItem('racketkings'))}catch(e){}
if(!S||(S.v!==2&&S.v!==3))S=fresh();upgradeSave();
const save=()=>{S.last=Date.now();localStorage.setItem('racketkings',JSON.stringify(S))};
const hmax=()=>40+S.forgeLvl*5+(S.bagX||0)*5,upCost=()=>Math.round(120*Math.pow(1.55,S.forgeLvl-1));
function rarW(){return BASEW.map((w,i)=>i==0?Math.max(100,w-S.forgeLvl*40):w*(1+S.forgeLvl*.25*i))}
function rollRar(){const w=rarW(),t=w.reduce((a,b)=>a+b);let r=Math.random()*t;for(let i=0;i<5;i++){if((r-=w[i])<0)return i}return 0}
const ADJ=['Dusty','Rawhide','Crooked','Golden','Silver','Rattlesnake','Lucky','Iron'];
function makeItem0(){const slot=pick(SLOTS),r=rollRar(),lv=S.best+rnd(0,3),m=RMUL[r]*(1+lv*.3),ic=pick(ICON[slot]);
 const atk=['weapon','gloves','bling'].includes(slot)?Math.round(m*rnd(8,12)):Math.round(m*rnd(1,3));
 const hp=['hat','suit','shoes'].includes(slot)?Math.round(m*rnd(40,60)):Math.round(m*rnd(5,15));
 return{slot,r,lv,atk,hp,ic,name:pick(ADJ)+' '+NOUN[ic]}}
const hmul=()=>1+(S.hero.lvl-1)*.06;
const sellVal=i=>Math.round((10+i.lv*2)*RMUL[i.r]);
let tab='forge';const $=id=>document.getElementById(id);
// ---------- sound ----------
let AC=null;
const AUD=(()=>{let P={m:1,s:1};try{Object.assign(P,JSON.parse(localStorage.getItem('cg_audio')||'{}'))}catch(e){}
 const LEN={battle_theme:66.206893,town_theme:68.571429};let ctx=null,mg,sg,buf={},cur=null,want='town_theme',src=null,loading=0;
 function init(){if(ctx||typeof SND=='undefined')return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();ctx=AC}catch(e){return}
  mg=ctx.createGain();sg=ctx.createGain();mg.gain.value=P.m?.4:0;sg.gain.value=P.s?.8:0;mg.connect(ctx.destination);sg.connect(ctx.destination);
  for(const k in SND)load(k)}
 function load(k){if(typeof fetch!='function')return;fetch(SND[k]).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status))
  .then(b=>ctx.decodeAudioData(b,d=>{buf[k]=d;if(k==want&&cur!=want)music(want)},()=>{})).catch(()=>{})}
 function music(k){want=k;if(!ctx||cur==k||!buf[k])return;const d=buf[k],L=LEN[k]||d.duration,pad=d.duration-L,ls=pad>.03?Math.min(2112/d.sampleRate,pad):0;
  const t=ctx.currentTime;if(src){const o=src,og=o._g;og.gain.setValueAtTime(og.gain.value,t);og.gain.linearRampToValueAtTime(0,t+.6);setTimeout(()=>{try{o.stop()}catch(e){}},700)}
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=d;s.loop=true;s.loopStart=ls;s.loopEnd=Math.min(d.duration,ls+L);s.connect(g);g.connect(mg);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.6);s.start(0,ls);s._g=g;src=s;cur=k}
 function sfx(k,v=1){if(!P.s||!ctx||!buf[k])return false;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf[k];g.gain.value=v;s.connect(g);g.connect(sg);s.start();return true}
 function persist(){try{localStorage.setItem('cg_audio',JSON.stringify(P))}catch(e){}}
 function tog(w){P[w]=P[w]?0:1;persist();if(ctx){(w=='m'?mg:sg).gain.value=P[w]?(w=='m'?.4:.8):0}}
 function unlock(){init();if(ctx&&ctx.state!='running')ctx.resume();music(want)}
 if(typeof document!='undefined'&&document.addEventListener){['pointerdown','touchend','keydown'].forEach(e=>document.addEventListener(e,unlock,{passive:true}))}
 return{music,sfx,tog,on:w=>!!P[w],init}})();
function snd(k){if(!AUD.on('s'))return;const RS={coin:'sfx_coin',lvl:'sfx_levelup'};if(RS[k]&&AUD.sfx(RS[k],.7))return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume();
 const P={hit:[[220,110,.08,'square',.08]],crit:[[440,220,.12,'square',.1],[880,440,.1,'triangle',.06]],hurt:[[140,70,.12,'sawtooth',.06]],coin:[[988,988,.06,'square',.06],[1319,1319,.12,'square',.06,.06]],
 crate:[[300,600,.15,'triangle',.1],[600,1200,.15,'triangle',.08,.12]],lvl:[[523,523,.1,'square',.07],[659,659,.1,'square',.07,.1],[784,784,.2,'square',.07,.2]],
 boss:[[110,55,.5,'sawtooth',.1]],skill:[[200,800,.2,'sawtooth',.08]],win:[[523,523,.1,'triangle',.1],[784,784,.1,'triangle',.1,.1],[1047,1047,.3,'triangle',.1,.2]],click:[[700,700,.03,'square',.04]]}[k]||[];
 const t=AC.currentTime;for(const[f1,f2,d,ty,v,o=0]of P){const os=AC.createOscillator(),g=AC.createGain();os.type=ty;os.frequency.setValueAtTime(f1,t+o);os.frequency.exponentialRampToValueAtTime(f2,t+o+d);
 g.gain.setValueAtTime(v,t+o);g.gain.exponentialRampToValueAtTime(.001,t+o+d);os.connect(g);g.connect(AC.destination);os.start(t+o);os.stop(t+o+d+.02)}}catch(e){}}
function toggleMute0(){modal(`<h3>Settings</h3><div class="b2"><button class="btn ${AUD.on('m')?'g':'b'}" onclick="AUD.tog('m');toggleMute()">Music: ${AUD.on('m')?'ON':'OFF'}</button><button class="btn ${AUD.on('s')?'g':'b'}" onclick="AUD.tog('s');toggleMute()">Sound FX: ${AUD.on('s')?'ON':'OFF'}</button></div>`+
 '<button class="btn sm b" onclick="S.autoStopR=[-1,2,3,4][([-1,2,3,4].indexOf(S.autoStopR)+1)%4];save();toggleMute()">Auto also stops on: '+(S.autoStopR>=0?RAR[S.autoStopR]+'+':'Upgrades only')+'</button>'+
 '<button class="btn sm b" onclick="S.autoToast=S.autoToast===false;save();toggleMute()">Auto-sell toasts: '+(S.autoToast===false?'OFF':'ON')+'</button>'+
 '<button class="btn sm b" onclick="credits()">Credits</button><button class="btn" onclick="closeM()">Close</button><div class="ver">Cowboy Grinder '+VER+'</div>')}
function credits(){modal(`<h3>Credits</h3><div class="credits"><p><b>Game:</b> Cowboy Grinder by Kasey Carroll.</p><p><b>Fonts:</b> Westhorn by GGBotNet (ggbot.net), Reserved Font Name "Westhorn". Lilita One by Juan Montoreano, Reserved Font Name "Lilita One". Fredoka by The Fredoka Project Authors. All under the SIL Open Font License 1.1.</p><p><b>Icons:</b> Western icons (revolver, hat, boots, dynamite, money bag) by Franco Giachetti, LudicArts.com, licensed CC BY 4.0 (creativecommons.org/licenses/by/4.0). Resized and recolored lightly.</p><p><b>Audio:</b> Music loops and sound effects are original, made with Kasey Carroll's own procedural synthesis tools. No third-party samples.</p><p><b>Art:</b> Characters, backgrounds and other icons are original generated art for this game, sharpened 2x with Real-ESRGAN (Xintao Wang et al., BSD 3-Clause).</p></div><button class="btn" onclick="toggleMute()">Back</button>`)}
// ---------- ui ----------
function hud(){{const fb=$('fbtn');if(fb&&'disabled' in fb)fb.disabled=S.hammers<1;const full=S.hammers>=hmax();$('hm').textContent=full&&S.hammers<=hmax()?'':S.hammers;$('hmax').textContent=full?'FULL':hmax();$('hmax').className=full?'full':'';$('hsep').style.display=full?'none':''}$('gd').textContent=S.gold.toLocaleString();$('gm').textContent=S.gems;$('pw').textContent=stats().power.toLocaleString();
 const need=xpNeed(),hl=$('hlv');hl.innerHTML=`<span class="lvb">${S.hero.lvl}</span><div class="xb"><i style="width:${Math.min(100,S.hero.xp/need*100)}%"></i></div>`;hl.title=`Hero Lv ${S.hero.lvl}: ${S.hero.xp}/${need} XP`;drawSkills()}
function modal0(h){$('mbody').innerHTML=h;$('modal').style.display='flex'}
function closeM0(){$('modal').style.display='none'}
function tileHTML(i,sl,click){const oc=click?` onclick="gearInfo('${sl}')"`:'';return i?`<div class="tile r${i.r}"${oc}><span class="sl">${sl?SLOTNM[sl]:''}</span><img src="${IMG[i.ic]}"><span class="lv ol">Lv. ${i.lv}</span></div>`:`<div class="tile re"${oc}><span class="sl">${SLOTNM[sl]||''}</span><img src="${IMG[ICON[sl][0]]}" style="opacity:.25;filter:grayscale(1)"><span class="lv" style="color:#777">empty</span></div>`}
function upgrade(){if(S.gold<upCost())return;S.gold-=upCost();S.forgeLvl++;snd('lvl');save();render()}
function toggleAuto(){S.auto=!S.auto;save();render()}
// ---------- hero & skills ----------
const xpNeed=()=>Math.round(25*Math.pow(S.hero.lvl,1.6));
const SK=[{id:'drive',n:'Quick Draw',e:'🔫',lv:2,cd:20,d:'Fan the hammer for 6x ATK'},{id:'bribe',n:'Dynamite',e:'🧨',lv:4,cd:35,d:'Spend gold, blast off 35% of a foe\'s HP'},{id:'intim',n:'Lasso',e:'🪢',lv:6,cd:30,d:'Rope the foe: hits 60% softer for 10s'}];
const bribeCost=()=>Math.round(10*Math.pow(1.12,S.stage));
function gainXP(n){S.hero.xp+=n;while(S.hero.xp>=xpNeed()){S.hero.xp-=xpNeed();S.hero.lvl++;snd('lvl');const u=SK.find(k=>k.lv==S.hero.lvl);if(typeof document!='undefined')flash(u?`Hero Lv ${S.hero.lvl}! Unlocked ${u.n}!`:`Hero Lv ${S.hero.lvl}!`)}}
function flash(t){const a=$('arena'),d=document.createElement('div');d.className='dmg ol lvlup';d.style.top='40%';d.textContent=t;FX.lvl();a.appendChild&&a.appendChild(d);const rm=()=>{if(d.parentNode)d.remove()};d.addEventListener('animationend',rm);setTimeout(rm,1000)}
const now=()=>Date.now();
function skReady(k){return S.hero.lvl>=k.lv&&(S.cd[k.id]||0)<=now()}
function drawSkills(){const c=$('skills');if(!c||!c.style)return;c.innerHTML=SK.map(k=>{const lock=S.hero.lvl<k.lv,left=Math.max(0,(S.cd[k.id]||0)-now());
 return `<button class="sk ${lock?'lock':''}" onclick="useSkill('${k.id}')" title="${k.d}">${k.id=='drive'?`<img class="ski" src="${IMG.i_pistol}">`:k.id=='bribe'?`<img class="ski2" src="${IMG.i_dyn}">`:k.e}<small class="ol">${lock?'Lv '+k.lv:left?Math.ceil(left/1000)+'s':''}</small>${left&&!lock?`<span class="cd" style="height:${left/(k.cd*1000)*100}%"></span>`:''}</button>`}).join('')}
// ---------- frame animation ----------
const PRE={};function preload(src){if(!src||PRE[src]||typeof Image=='undefined')return;const i=new Image();i.decoding='async';i.src=src;PRE[src]=i}
const ANIM=(()=>{const st={hero:{k:null,base:'hero',lock:0},foe:{k:null,base:null,lock:0}};let t=0;
 const has=k=>k&&(IMG[k+'_0']||k=='hero');
 function paint(w,f){const s=st[w],im=$(w+'img');if(!im)return;const src=(w=='hero'&&typeof heroFrame=='function'&&heroFrame(f))||(s.k?IMG[s.k+'_'+f]:IMG[s.base]);if(src&&im.src!==src)im.src=src}
 function set(w,k){const s=st[w];if(s.base==k&&s.k==(has(k)?k:null)&&$(w+'img')&&$(w+'img').src)return;s.base=k;s.k=has(k)?k:null;s.lock=0;t=0;if(s.k)for(let i=0;i<5;i++)preload(IMG[s.k+'_'+i]);
  const u=$(w);if(u&&u.classList)u.classList.toggle('sheet',!!s.k);paint(w,t)}
 function pose(w,f,ms){const s=st[w];if(!s.k)return;s.lock=Date.now()+ms;paint(w,f)}
 function idle(w){const s=st[w];s.lock=0;paint(w,0)}
 if(typeof setInterval!='undefined')setInterval(()=>{for(const w in st){const s=st[w];if(s.k&&s.lock&&Date.now()>s.lock){s.lock=0;paint(w,0)}}},120);
 return{set,pose,idle,frame:(w,f)=>st[w].k?IMG[st[w].k+'_'+f]:null}})();
// ---------- FX (WAAPI, transform/opacity only) ----------
const FX=(()=>{const A=()=>$('arena'),ok=el=>el&&el.animate,RM=typeof matchMedia=='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function pos(el){const a=A().getBoundingClientRect(),r=el.getBoundingClientRect();return{x:r.left-a.left,y:r.top-a.top,w:r.width,h:r.height}}
 function spark(cls,x,y,css,kf,ms){const a=A();if(!a||!a.appendChild)return;const d=document.createElement('div');d.className='fx '+cls;d.style.left=x+'px';d.style.top=y+'px';if(css)d.style.cssText+=css;a.appendChild(d);
  const rm=()=>{if(d.parentNode)d.remove()};if(d.animate){const an=d.animate(kf,{duration:ms,easing:'ease-out',fill:'forwards'});an.onfinish=rm}setTimeout(rm,ms+150);return d}
 function gun(c){const h=$('hero'),f=$('foe');if(!ok(h)||!ok(f))return;const hp=pos($('heroimg')),fp=pos($('foeimg'));
  const mz=(typeof heroMuz=='function'&&heroMuz())||[.86,.42],mx=hp.x+hp.w*mz[0],my=hp.y+hp.h*mz[1],tx=fp.x+fp.w*.4,ty=fp.y+fp.h*(.35+Math.random()*.2);
  if(!(typeof heroWeap=='function'&&heroWeap()=='lasso'))spark('muz'+(typeof heroWeap=='function'&&heroWeap()=='shotgun'?' big':''),mx-14,my-14,'',[{transform:'scale(.3)',opacity:1},{transform:'scale(1.3)',opacity:1,offset:.3},{transform:'scale(1.6)',opacity:0}],140);
  const L=Math.hypot(tx-mx,ty-my),ang=Math.atan2(ty-my,tx-mx)*180/Math.PI;
  spark('trc',mx,my-1.5,'width:'+L+'px;transform-origin:0 50%;transform:rotate('+ang+'deg)',[{transform:'rotate('+ang+'deg) scaleX(0)',opacity:1},{transform:'rotate('+ang+'deg) scaleX(1)',opacity:1,offset:.5},{transform:'rotate('+ang+'deg) scaleX(1)',opacity:0}],160);
  setTimeout(()=>{for(let i=0;i<(c?10:5);i++){const a2=Math.random()*6.28,r=20+Math.random()*(c?50:28);spark('chip',tx,ty,'',[{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a2)*r}px,${Math.sin(a2)*r}px) scale(.3)`,opacity:0}],350)}},70);return{tx,ty}}
 function hurt(el,dir,big){if(!ok(el))return;const k=big?16:9;el.animate([{transform:'translateX(0)'},{transform:`translateX(${dir*k}px) rotate(${dir*4}deg)`},{transform:`translateX(${-dir*k*.4}px)`},{transform:`translateX(${dir*k*.6}px)`},{transform:'translateX(0)'}],{duration:big?320:240});
  const im=el.querySelector('img');if(im)anim(el,'hit');if(el.id)ANIM.pose(el.id,3,260)}
 function shake(n){const a=A();if(RM)return;if(ok(a))a.animate([{transform:'translate(0,0)'},{transform:`translate(${n}px,${-n}px)`},{transform:`translate(${-n}px,${n*.5}px)`},{transform:`translate(${n*.5}px,${n}px)`},{transform:'translate(0,0)'}],{duration:260})}
 function shoot(c,kill){const h=$('hero');if(!ok(h))return;if(c)stop(90);ANIM.pose('hero',2,240);const wk=typeof heroWeap=='function'?heroWeap():'pistol';AUD.sfx(wk=='lasso'?'sfx_lasso':'sfx_revolver',wk=='shotgun'||wk=='rifle'?(c?1:.7):c?.8:.45);
  h.animate([{transform:'translateX(0)'},{transform:'translateX(-8px) rotate(-3deg)',offset:.25},{transform:'translateX(4px)',offset:.6},{transform:'translateX(0)'}],{duration:260,easing:'ease-out'});
  gun(c);setTimeout(()=>{hurt($('foe'),1,c);if(c)shake(6)},60);if(kill)setTimeout(die,120)}
 function die(){const f=$('foeimg'),a=A();if(!ok(f)||!a)return;const p=pos(f),gh=document.createElement('img'),df=ANIM.frame('foe',4);gh.src=df||f.src;gh.className='fx ghost';
  if(df){gh.style.cssText+=`left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px`;a.appendChild(gh);const rm=()=>{if(gh.parentNode)gh.remove()};
   const an=gh.animate([{transform:'translateY(-14px) rotate(-4deg)',opacity:1},{transform:'translateY(0) rotate(0)',opacity:1,offset:.25},{transform:'translateY(-4px)',opacity:1,offset:.35},{transform:'translateY(0)',opacity:1,offset:.75},{transform:'translateY(0)',opacity:0}],{duration:900,easing:'ease-out',fill:'forwards'});an.onfinish=rm;setTimeout(rm,1100);return}
  gh.style.cssText+=`left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px`;a.appendChild(gh);const rm=()=>{if(gh.parentNode)gh.remove()};
  const an=gh.animate([{transform:'rotate(0) translateY(0)',opacity:1},{transform:'rotate(18deg) translateY(-10px)',opacity:1,offset:.3},{transform:'rotate(85deg) translate(30px,10px)',opacity:0}],{duration:600,easing:'ease-in',fill:'forwards'});an.onfinish=rm;setTimeout(rm,800)}
 function enter(boss){const f=$('foe');if(!ok(f))return;
  if(boss){f.animate([{transform:'translateY(-260px) scale(1.2)',opacity:0},{transform:'translateY(0) scale(1.2)',opacity:1,offset:.6},{transform:'translateY(0) scale(.9,1.1)',offset:.75},{transform:'none',opacity:1}],{duration:800,easing:'ease-in'});setTimeout(()=>shake(10),480);
   spark('wanted',0,0,'',[{opacity:0,transform:'scale(2)'},{opacity:1,transform:'scale(1)',offset:.2},{opacity:1,transform:'scale(1)',offset:.8},{opacity:0,transform:'scale(1)'}],1400).textContent='WANTED'}
  else f.animate([{transform:'translateX(140px)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'ease-out'})}
 function foeAtk(){const f=$('foe');if(!ok(f))return;ANIM.pose('foe',2,300);if(f.classList&&f.classList.contains('sheet'))AUD.sfx('sfx_revolver',.3);f.animate([{transform:'none'},{transform:'translateX(-50px)',offset:.45},{transform:'none'}],{duration:300,easing:'ease-in-out'});setTimeout(()=>hurt($('hero'),-1,0),130)}
 function flurry(){ANIM.pose('hero',2,500);AUD.sfx('sfx_revolver',.9);setTimeout(()=>AUD.sfx('sfx_revolver',.6),210);for(let i=0;i<6;i++)setTimeout(()=>{gun(1);hurt($('foe'),1,0)},i*70);setTimeout(()=>shake(5),200)}
 function dyn(){const h=$('heroimg'),f=$('foeimg');if(!ok(h)||!f)return;ANIM.pose('hero',2,300);setTimeout(()=>AUD.sfx('sfx_dynamite',1),300);const hp=pos(h),fp=pos(f),sx=hp.x+hp.w*.7,sy=hp.y+hp.h*.3,tx=fp.x+fp.w*.45,ty=fp.y+fp.h*.55;
  spark('stick',sx,sy,'',[{transform:'translate(0,0) rotate(0)'},{transform:`translate(${(tx-sx)/2}px,${ty-sy-90}px) rotate(360deg)`},{transform:`translate(${tx-sx}px,${ty-sy}px) rotate(720deg)`}],420);
  setTimeout(()=>{spark('boom',tx-60,ty-60,'',[{transform:'scale(.2)',opacity:1},{transform:'scale(1.3)',opacity:.9,offset:.4},{transform:'scale(1.7)',opacity:0}],500);shake(12);hurt($('foe'),1,1);
   for(let i=0;i<16;i++){const a2=Math.random()*6.28,r=40+Math.random()*80;spark(i%3?'ember':'smoke',tx,ty,'',[{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a2)*r}px,${Math.sin(a2)*r-30}px) scale(${i%3?.3:2.2})`,opacity:0}],600+Math.random()*300)}},420)}
 function lasso(){const h=$('heroimg'),f=$('foeimg');if(!ok(h)||!f)return;AUD.sfx('sfx_lasso',.9);setTimeout(()=>ANIM.pose('foe',3,500),300);const hp=pos(h),fp=pos(f),sx=hp.x+hp.w*.6,sy=hp.y+hp.h*.2,tx=fp.x+fp.w*.5,ty=fp.y+fp.h*.35;
  const L=Math.hypot(tx-sx,ty-sy),ang=Math.atan2(ty-sy,tx-sx)*180/Math.PI;
  spark('rope',sx,sy,'width:'+L+'px;transform-origin:0 50%',[{transform:`rotate(${ang}deg) scaleX(0)`},{transform:`rotate(${ang}deg) scaleX(1)`,offset:.35},{transform:`rotate(${ang}deg) scaleX(1)`,offset:.8},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:0}],900);
  setTimeout(()=>{spark('loop',tx-35,ty-12,'',[{transform:'scale(1.6)',opacity:0},{transform:'scale(1)',opacity:1,offset:.3},{transform:'scale(.8,1)',opacity:1,offset:.8},{transform:'scale(.8,1)',opacity:0}],700);
   const fo=$('foe');if(ok(fo))fo.animate([{transform:'none'},{transform:'translateX(-26px) rotate(-6deg)'},{transform:'translateX(-18px) rotate(4deg)'},{transform:'none'}],{duration:560})},300)}
 function stop(ms){const a=A();if(!a)return;a.classList.add('hs');setTimeout(()=>a.classList.remove('hs'),ms)}
 function fly(src,txt,from,to){const r=from.getBoundingClientRect(),t=to.getBoundingClientRect(),d=document.createElement('div');d.className='fly ol';d.innerHTML=`<img src="${src}">${txt}`;
  d.style.left=(r.left+r.width/2-20)+'px';d.style.top=(r.top+r.height*.3)+'px';document.body.appendChild(d);const dx=t.left+t.width/2-(r.left+r.width/2),dy=t.top-(r.top+r.height*.3);
  const rm=()=>{if(d.parentNode)d.remove()};if(d.animate){d.animate([{transform:'translate(0,0) scale(.6)',opacity:0},{transform:'translate(0,-30px) scale(1.1)',opacity:1,offset:.25},{transform:`translate(${dx}px,${dy}px) scale(.5)`,opacity:.9}],{duration:750,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}).onfinish=()=>{rm();const p=to.parentNode;if(p&&p.animate)p.animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:220})}}setTimeout(rm,900)}
 function loot(g,h){const f=$('foeimg');if(!f||!document.body.appendChild)return;AUD.sfx('sfx_coin',.5);fly(IMG.cash,'+'+g.toLocaleString(),f,$('gd'));if(h)setTimeout(()=>fly(IMG.crate,'+'+h,f,$('hm')),120)}
 function heroDown(){const h=$('heroimg'),a=A(),src=typeof heroFrame=='function'&&heroFrame(4)||IMG.hdeath;if(!ok(h)||!a||!src)return;const p=pos(h),gh=document.createElement('img');gh.src=src;gh.className='fx ghost hghost';
  gh.style.cssText+=`left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px`;a.appendChild(gh);const rm=()=>{if(gh.parentNode)gh.remove()};
  const an=gh.animate([{transform:'translateY(-12px) rotate(4deg)',opacity:1},{transform:'none',opacity:1,offset:.25},{transform:'none',opacity:1,offset:.7},{transform:'none',opacity:0}],{duration:1000,easing:'ease-out',fill:'forwards'});an.onfinish=rm;setTimeout(rm,1200);
  const u=$('hero');if(ok(u))u.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:900});shake(5)}
 function lvl(){const h=$('heroimg');if(!h||!A())return;const p=pos(h);spark('ring',p.x+p.w/2-50,p.y+p.h/2-50,'',[{transform:'scale(.2)',opacity:1},{transform:'scale(1.6)',opacity:0}],700);
  for(let i=0;i<10;i++){const a2=i/10*6.28;spark('chip',p.x+p.w/2,p.y+p.h/2,'',[{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a2)*70}px,${Math.sin(a2)*70}px) scale(.4)`,opacity:0}],650)}}
 return{shoot,foeAtk,enter,flurry,dyn,lasso,die,heroDown,loot,lvl,stop}})();
// ---------- battle ----------
let B=null;
function enemy(st=S.stage){const di=distOf(st),D=DIST[di],boss=st%10==0,m=Math.pow(1.14,st),f=D.foes[(st-1)%3];
 return{boss,di,img:boss?D.boss[0]:f[0],name:boss?D.boss[1]:f[1],max:Math.round(40*m*(boss?4:1)),atk:Math.round(4*m*(boss?1.6:1))}}
function startFight(){const e=enemy();e.hp=e.max;const s=stats();B={e,php:s.hp,pmax:s.hp};if(e.boss)snd('boss');drawFoe();FX.enter(e.boss);document.querySelectorAll('#arena .ghost:not(.hghost)').forEach(n=>n.remove())}
function anim(el,c){if(!el||!el.classList)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c)}
function tick(){try{tick_()}catch(e){console.error('tick',e);B=null}}
function drawB(){if(!B)return;const p=Math.max(0,B.php/B.pmax*100)+'%',e=Math.max(0,B.e.hp/B.e.max*100)+'%';$('pbar').style.width=p;$('ebar').style.width=e;const tp=$('ptrail'),te=$('etrail');if(tp)tp.style.width=p;if(te)te.style.width=e}
let curBg='';
function drawFoe(){const e=B?B.e:enemy(),D=DIST[e.di];ANIM.set('foe',e.img);try{const n=enemy(S.stage+1);preload(IMG[n.img+'_0']);preload(IMG[DIST[n.di].bg])}catch(x){}$('foename').innerHTML=e.boss?`<span class="wtag">WANTED</span>${e.name.replace('WANTED: ','')}`:e.name;$('foe').className='unit'+(e.boss?' boss':'');
 $('stg').innerHTML=`<b class="tn">${D.n}</b><span class="tr">Trail ${(S.stage-1)%10+1}/10</span>${e.boss?'<span class="bt">BOSS</span>':''}`;if(curBg!=D.bg){curBg=D.bg;$('arena').style.backgroundImage=`url(${IMG[D.bg]})`}}
// ---------- daily & missions ----------
const DREW=[['cash',200],['hammers',10],['gems',20],['hammers',20],['cash',1500],['gems',50],['hammers',60]];
function dailyCheck(){const t=today();if(S.daily.day!=t){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);S.daily.streak=S.daily.day==y?S.daily.streak%7+1:1;S.daily.day=t;S.daily.claimed=false}
 if(S.mis.day!=t){const p=[...MPOOL].sort(()=>Math.random()-.5).slice(0,3);S.mis={day:t,list:p.map(([k,txt,n])=>({k,n,txt:txt.replace('{n}',n),p:0,done:false}))}}save()}
function dailyHTML(){return `<div class="days">${DREW.map((r,i)=>`<div class="${i+1<S.daily.streak||(i+1==S.daily.streak&&S.daily.claimed)?'got':i+1==S.daily.streak?'now':''}">Day ${i+1}<br>${r[0]=='cash'?'$':r[0]=='gems'?'💎':'📦'}${r[1]}</div>`).join('')}</div>`}
function showDaily(){modal(`<h3>Daily Envelope</h3><p style="text-align:center">Day ${S.daily.streak} streak. Come back tomorrow for a bigger one.</p>${dailyHTML()}<button class="btn g" onclick="claimDaily()" ${S.daily.claimed?'disabled':''}>${S.daily.claimed?'Claimed':'Claim'}</button><button class="btn sm b" onclick="closeM()">Close</button>`)}
function claimDaily(){if(S.daily.claimed)return;const[k,n]=DREW[S.daily.streak-1];grant(k,n);S.daily.claimed=true;snd('coin');closeM();save();render()}
function grant(k,n){if(k=='cash')S.gold+=n;else if(k=='gems')S.gems+=n;else S.hammers+=n}
function prog(k,n=1){if(!S.mis||!S.mis.list)return;for(const m of S.mis.list)if(m.k==k&&!m.done)m.p=Math.min(m.n,m.p+n)}
function claimMis(i){const m=S.mis.list[i];if(m.p<m.n||m.done)return;m.done=true;S.gems+=15;S.hammers+=10;snd('coin');save();render()}
// ---------- claims ----------
function turfOpen(i){return S.best>=TERR[i][1]*10+1}
function claimTurf(i){const t=S.turf[i],c=tCost(i);if(!turfOpen(i)||t.own=='you'||S.gold<c)return;S.gold-=c;const p=stats().power*(.8+Math.random()*.5);
 if(p>=t.def){const from=t.own;t.own='you';t.def=Math.round(stats().power*.6);prog('turf');warPts(15);snd('win');toast(`You took ${TERR[i][0]}${from?' from '+from:''}!`)}else{snd('hurt');toast(`${TERR[i][0]} held. Need ~${t.def.toLocaleString()} power.`)}save();render()}
function fortify(i){const t=S.turf[i],c=Math.round(tCost(i)/2);if(t.own!='you'||S.gold<c)return;S.gold-=c;t.def=Math.round(t.def*1.25+50);snd('coin');save();render()}
function turfIncome(){let n=0;S.turf.forEach((t,i)=>{if(t.own=='you')n+=tInc(i)});return n}
function turfAI(){const mine=S.turf.map((t,i)=>i).filter(i=>S.turf[i].own=='you'),open=S.turf.map((t,i)=>i).filter(i=>turfOpen(i)&&S.turf[i].own!='you');
 if(open.length&&Math.random()<.4){const i=pick(open);S.turf[i].own=pick(GN);S.turf[i].def=Math.round(tDef(i)*(.8+Math.random()*.6))}
 if(mine.length&&Math.random()<.5){const i=pick(mine),t=S.turf[i],f=pick(GN),atk=tDef(i)*(.6+Math.random()*1.2);
  if(atk>t.def){t.own=f;t.def=Math.round(atk);toast(`${f} (AI) took ${TERR[i][0]} from you!`);snd('hurt')}else{t.def=Math.round(t.def*.9);toast(`You held ${TERR[i][0]} vs ${f} (AI).`);prog('turf')}}save();if(tab=='turf')render()}
function toast(t){if(S.guild)say('System',0,t);else{const c=$('strip');if(c&&c.style)c.innerHTML='📣 '+t}}
// ---------- posse war ----------
function warCheck(){const w=weekId();if(S.war.wk!=w){if(S.war.wk&&S.war.sc){const r=warRank();const rw=[[100,60],[60,40],[30,20],[20,10],[10,5]][Math.min(4,r-1)];S.gems+=rw[0];S.hammers+=rw[1];if(typeof document!='undefined')setTimeout(()=>modal(`<h3>Range War Over</h3><p>Your posse finished #${r}. +💎${rw[0]}, +${rw[1]} saddlebags.</p><button class="btn g" onclick="closeM()">Nice</button>`),500)}
 S.war={wk:w,sc:Object.fromEntries(GN.map(g=>[g,0])),me:0}}}
const myFam=()=>S.guild||'Your Crew';
function warPts(n){S.war.me=(S.war.me||0)+n}
function warBoard(){return GN.filter(g=>g!=S.guild).map(g=>({n:g,s:Math.round(S.war.sc[g]||0),ai:1})).concat([{n:myFam(),s:S.war.me||0,me:1}]).sort((a,b)=>b.s-a.s)}
function warRank(){return warBoard().findIndex(x=>x.me)+1}
function warTick(){const el=(Date.now()-new Date(S.war.wk).getTime())/864e5;GN.forEach((g,i)=>{if(Math.random()<.5)S.war.sc[g]=(S.war.sc[g]||0)+rnd(0,3+i)});
 if(S.guild)S.members.forEach(m=>{if(Math.random()<.04)S.war.me+=rnd(1,4)})}
function warLeft(){const end=new Date(S.war.wk).getTime()+7*864e5,l=end-Date.now();return `${Math.floor(l/864e5)}d ${Math.floor(l/36e5)%24}h`}
// world
let online=0;
function drift(){const sv=SERVERS[S.server],h=new Date().getHours(),di=.6+.4*Math.sin((h-8)/24*2*Math.PI);const t=sv.base*di;online=online?Math.round(online+(t-online)*.05+rnd(-25,25)):Math.round(t);$('online').textContent=online.toLocaleString();$('srvname').textContent=sv.n}
function popLabel(b){return b>5000?'Busy':b>3000?'High':b>1500?'Normal':'Low'}
function setServer(i){S.server=i;online=0;drift();save();render()}
// posse
const CHAT={recruit:['posse needs 2 more gunslingers for the claims war','anyone hittin the rival boss? hes at {p}%','spare saddlebags? asking for a friend','just cleared trail {s}, check my threads','who wants the Lucky Strike Mine? Red Mesa keeps jumpin it'],
 idle:['legendary drop rates are highway robbery','finally got epic spur boots','who else stuck on trail {s}','smithy lvl {f} worth it?','mornin posse','Baron Silverpick hits hard today','one more run before bed','sell epics at the trading post or keep em?','quick draw + lasso on bounties is the move'],
 boss:['nice work on that boss, {me}!','gg {me}','{me} runnin this frontier','yeehaw'],drop:['{me} pulled a legendary??','grats on the {it}!','{me} got the luck of a prospector','stats on that {it}?']};
function fill(t,it){return t.replace('{p}',Math.round(S.gboss.hp/S.gboss.max*100)).replace('{s}',S.stage+rnd(-3,8)).replace('{f}',S.forgeLvl+1).replace(/{me}/g,'you').replace(/{it}/g,it?it.name:'')}
function aiReact(k,it){if(!S.members.length)return;if(k=='drop'&&it.r<4&&Math.random()<.6)return;say(pick(S.members).name,1,fill(pick(CHAT[k]),it));save()}
function createG(){const n=($('gname')||{}).value||'Unnamed Posse';joinG(n.slice(0,24))}
function joinG(n){S.guild=n;S.members=Array.from({length:rnd(6,12)},()=>newAI(S.stage));say('System',0,'You joined '+n+'.');save();render()}
function leaveG(){S.guild=null;S.members=[];S.chat=[];save();render()}
function hitBoss(){if(S.hammers<1)return;S.hammers--;prog('fhit');warPts(3);snd('crit');dmgBoss(stats().atk*20,'You',0);render()}
function dmgBoss(d,who,ai){const g=S.gboss;g.hp-=d;(g.log=g.log||{})[who]=(g.log[who]||0)+d;
 if(g.hp<=0){S.gold+=200*g.lvl;S.gems+=10;warPts(40);say('System',0,`Outlaw King Lv${g.lvl} taken down. +$${200*g.lvl}, +💎10, +40 war pts`);g.lvl++;g.max=Math.round(g.max*1.5);g.hp=g.max;g.log={}}}
function aiTick(){S.ladder.forEach(a=>{if(Math.random()<.1){a.power+=rnd(5,60);if(Math.random()<.2)a.lvl++}});warTick();
 if(!S.guild)return;S.members.forEach(m=>{if(Math.random()<.15)dmgBoss(Math.round(m.power*rnd(2,6)),m.name,1);if(Math.random()<.05)m.power+=rnd(10,80)});
 const r=Math.random();
 if(r<.08)say(pick(S.members).name,1,fill(pick(Math.random()<.3?CHAT.recruit:CHAT.idle)));
 else if(r<.095&&S.members.length<20){const m=newAI(S.stage);S.members.push(m);say('System',0,m.name+' joined the posse.')}
 else if(r<.1&&S.members.length>4){const m=S.members.splice(rnd(0,S.members.length-1),1)[0];say('System',0,m.name+' left the posse.')}
 save();if(tab=='guild')render()}
function drawChat(){const c=$('chat');if(!c||!S.chat)return;c.innerHTML=S.chat.map(m=>`<div><b style="color:${m.who=='System'?'#ffd23a':'#8fd0ff'}">${m.who}</b>${m.ai?'<span class="ai">AI</span>':''}: ${m.txt}</div>`).join('');c.scrollTop=1e9}
function render(){hud();AUD.music(tab=='battle'?'battle_theme':'town_theme');drawFoe();const v=$('panel'),s=stats();
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==tab));
 if(tab=='forge'){const w=rarW(),t=w.reduce((a,b)=>a+b);
  v.innerHTML=`<div class="grid gear">${SLOTS.map(sl=>tileHTML(S.gear[sl],sl,1)).join('')}</div>
  <div class="forge"><img src="${IMG.bench}"><div style="flex:1"><button class="btn big" id="fbtn" onclick="forge(1)" ${S.hammers<1?'disabled':''}>Open Saddlebag <img src="${IMG.crate}" style="height:24px;width:auto;vertical-align:middle"> 1</button>
  <button class="btn sm ${S.auto?'g':'b'}" onclick="toggleAuto()">Auto: ${S.auto?'ON':'OFF'}</button></div></div>
  <div class="chatstrip" id="strip"></div>
  <div class="card smithy"><div class="srow"><span>Smithy Lv ${S.forgeLvl} · ATK ${s.atk.toLocaleString()} · HP ${s.hp.toLocaleString()}</span><button class="btn sm stb" onclick="statSheet()">📜 Stats</button></div><small class="odds">${RAR.map((r,i)=>`<span class="rt${i}">${r} ${(w[i]/t*100).toFixed(1)}%</span>`).join(' · ')}</small>
  <button class="btn sm g" onclick="upgrade()" ${S.gold<upCost()?'disabled':''}>Upgrade Smithy ($${upCost().toLocaleString()})</button><small class="tip">Tap gear for details. +1 bag / 20s (max ${hmax()}).</small></div>`;drawStrip()}
 if(tab=='battle'){const e=B?B.e:enemy(),D=DIST[e.di];
  v.innerHTML=`<div class="card"><h3>Daily Jobs <button class="btn sm dly ${S.daily.claimed?'b':'g'}" onclick="showDaily()">🎁 Day ${S.daily.streak}${S.daily.claimed?'':' <span class=badge>!</span>'}</button></h3>
  ${S.mis.list.map((m,i)=>`<div class="mis"><span>${m.txt}</span><div class="pb"><i style="width:${m.p/m.n*100}%"></i></div><button class="btn sm ${m.done?'b':'g'}" onclick="claimMis(${i})" ${m.p<m.n||m.done?'disabled':''}>${m.done?'Done':m.p+'/'+m.n}</button></div>`).join('')}<small>Each job: +15 💎 +10 saddlebags</small></div>
  <div class="card"><h3>Hero Lv ${S.hero.lvl} <small>(${S.hero.xp}/${xpNeed()} XP · +${Math.round((hmul()-1)*100)}% stats)</small></h3>${SK.map(k=>`<div class="row skrow"><span>${k.e} <b>${k.n}</b> <small>${k.d}${k.id=='bribe'?` ($${bribeCost().toLocaleString()})`:''} · ${k.cd}s</small></span><span>${S.hero.lvl>=k.lv?'✅':'Lv '+k.lv}</span></div>`).join('')}</div>
  <div class="card"><h3>Territories</h3>${DIST.map((d,i)=>`<div class="row"><span>${S.best>i*10?'🔓':'🔒'} ${d.n} <small>trails ${i*10+1}-${i*10+10}</small></span><span>Boss: ${d.boss[1]}</span></div>`).join('')}</div>
  <div class="grid roster">${D.foes.map(f=>`<div class="tile re"><img src="${IMG[f[0]]}"><span class="lv ol">${f[1]}</span></div>`).join('')}<div class="tile r4"><img src="${IMG[D.boss[0]]}"><span class="lv ol">${D.boss[1].replace('WANTED: ','')}</span></div></div>`}
 if(tab=='turf'){v.innerHTML=`<div class="card">Your claims pay <b>$${turfIncome().toLocaleString()}</b> every 10s. Rival AI posses raid your claims; fortify to hold them. New claims open as you push into new territories.</div>
  <div class="map">${TERR.map(([n,di],i)=>{const t=S.turf[i],op=turfOpen(i),me=t.own=='you',gc=!me&&t.own&&GCOL[t.own],bg=op&&gc?` style="background:linear-gradient(${gc[0]},${gc[1]})"`:'';
  return `<div class="terr ${op?'':'lock'}${op&&me?' mine':''}"${bg}><b class="ol">${n}</b><span class="ol">${op?(me?'YOURS':t.own?t.own+' <span class="ai">AI</span>':'Unclaimed'):'🔒 '+DIST[di].n}</span><br><span class="ol">$${tInc(i)}/10s · 🛡${t.def.toLocaleString()}</span>
  ${op?(me?`<button class="btn sm g" onclick="fortify(${i})">Fortify $${Math.round(tCost(i)/2).toLocaleString()}</button>`:`<button class="btn sm r" onclick="claimTurf(${i})">Take $${tCost(i).toLocaleString()}</button>`):''}</div>`}).join('')}</div>
  <div class="chatstrip" id="strip"></div><small>Your power: ${s.power.toLocaleString()}. Taking claims rolls your power (80-130%) vs its defense.</small>`;drawStrip()}
 if(tab=='shop')v.innerHTML=dshopHTML();
 if(tab=='guild'){const wb=warBoard(),war=`<div class="card"><h3>⚔️ Weekly Range War <small>ends in ${warLeft()}</small></h3>${wb.map((x,i)=>`<div class="row${x.me?' me':''}"><span>#${i+1} ${x.n}${x.ai?'<span class="ai">AI</span>':''}</span><span>${x.s.toLocaleString()} pts</span></div>`).join('')}<small>Points: fights +1, territory bosses +25, claims +15, posse boss hits +3. Top 5 earn Diamonds and saddlebags at week's end.</small></div>`;
  if(!S.guild){v.innerHTML=war+`<div class="card"><input id="gname" placeholder="Posse name"><button class="btn g" onclick="createG()">Start a Posse</button></div><h3>Posses recruiting</h3>${GN.map(g=>`<button class="btn sm b" onclick="joinG('${g}')">Join ${g} (${rnd(8,20)}/20)</button>`).join('')}<p>Simulated locally. Real posses need a backend.</p>`;return}
  const g=S.gboss,log=Object.entries(g.log||{}).sort((a,b)=>b[1]-a[1]).slice(0,5);
  v.innerHTML=`<h3>${S.guild} <small>(${S.members.length+1} members)</small></h3>${war}
  <div class="card"><div class="posse-boss"><img src="${IMG.boss}"><div style="flex:1"><b>Posse Boss: Outlaw King Lv${g.lvl}</b><div class="hb"><i style="width:${g.hp/g.max*100}%"></i></div><small>${g.hp.toLocaleString()} / ${g.max.toLocaleString()}</small></div></div>
  <button class="btn sm r" onclick="hitBoss()">Hit him (1 saddlebag, ${(s.atk*20).toLocaleString()} dmg)</button><small>Top damage: ${log.map(([n,d])=>n+' '+d.toLocaleString()).join(', ')||'none yet'}</small></div>
  <div id="chat"></div><form class="cfm" style="padding:6px 0" onsubmit="event.preventDefault();sendChat()"><input id="cmsg" placeholder="Say something" autocomplete="off"><button class="btn sm g">Send</button></form>
  <h3 style="margin-top:8px">Members</h3>${[{name:'You',lvl:S.hero.lvl,power:s.power}].concat(S.members).sort((a,b)=>b.power-a.power).map(m=>`<div class="row${m.ai?'':' me'}"><span>${m.name}${m.ai?'<span class="ai">AI</span>':''} · Lv${m.lvl}</span><span>${m.power.toLocaleString()}</span></div>`).join('')}
  <button class="btn sm r" onclick="leaveG()">Leave Posse</button><p>AI-simulated members (tagged AI).</p>`;drawChat()}
 if(tab=='world'){const lad=S.ladder.concat([{name:'You',lvl:S.hero.lvl,power:s.power}]).sort((a,b)=>b.power-a.power);
  v.innerHTML=`<h3>Cities</h3><div class="cities">${SERVERS.map((x,i)=>`<button class="btn sm ${i==S.server?'g':'b'}" onclick="setServer(${i})">${x.n} · ${popLabel(x.base)}</button>`).join('')}</div>
  <h3 style="margin-top:8px"><img src="${IMG.crown}" style="height:22px;vertical-align:middle"> Most Feared</h3>${lad.map((m,i)=>`<div class="row${m.ai?'':' me'}"><span>#${i+1} ${m.name}${m.ai?'<span class="ai">AI</span>':''} · Lv${m.lvl} <small class="rt${RAR.indexOf(m.gear)}">${m.gear||''}</small></span><span>${m.power.toLocaleString()}</span></div>`).join('')}
  <p>Population and players are simulated.</p>`}}
// ===================== v6: substats, compare popup, stats sheet, live chat =====================
const SUB={
 cc:{n:'Crit Chance',u:'%',lo:1,hi:4,cap:60},cd:{n:'Crit Damage',u:'%',lo:6,hi:16,cap:400},ls:{n:'Lifesteal',u:'%',lo:1,hi:3,cap:25},
 bd:{n:'Bonus Damage',u:'%',lo:2,hi:6,cap:300},rg:{n:'Health Regen',u:'/s',lo:1,hi:3,flat:1},bl:{n:'Block Chance',u:'%',lo:1,hi:4,cap:45},
 dg:{n:'Dodge',u:'%',lo:1,hi:3,cap:35},as:{n:'Attack Speed',u:'%',lo:2,hi:6,cap:100},sd:{n:'Skill Damage',u:'%',lo:4,hi:10,cap:400},
 bs:{n:'Boss Damage',u:'%',lo:4,hi:10,cap:400},gf:{n:'Gold Find',u:'%',lo:3,hi:8,cap:300}};
const SUBK=Object.keys(SUB);
function rollSub(k,r,lv){const d=SUB[k],q=1+r*.25;let v=(d.lo+Math.random()*(d.hi-d.lo))*q;if(d.flat)v*=1+lv*.35;return Math.round(v*10)/10}
function rollSubs(it){const ks=SUBK.slice().sort(()=>Math.random()-.5).slice(0,it.r);it.sub={};for(const k of ks)it.sub[k]=rollSub(k,it.r,it.lv);return it}
const _mk0=makeItem0;
function makeItem(){return rollSubs(_mk0())}
function v6migrate(){for(const s of SLOTS){const g=S.gear&&S.gear[s];if(g){g.atk=+g.atk||0;g.hp=+g.hp||0;g.lv=+g.lv||1;g.r=Math.max(0,Math.min(4,+g.r||0));if(!g.sub||typeof g.sub!='object')rollSubs(g)}}
 if(typeof S.autoSell!='number'||!(S.autoSell>=-1&&S.autoSell<=4))S.autoSell=-1;if(S.skipSold!==true)S.skipSold=false;S.wchat=S.wchat||[];if(!Array.isArray(S.chat))S.chat=[];S.v6=1}
v6migrate();
if(S.mis&&Array.isArray(S.mis.list))S.mis.list.forEach(m=>{const d=MPOOL.find(x=>x[0]==m.k);if(d)m.txt=d[1].replace('{n}',m.n)});
const fmtS=(k,v)=>(SUB[k].flat?'+'+Math.round(v):'+'+(+v).toFixed(1).replace(/\.0$/,''))+SUB[k].u;
function subTot(ex){const t={};for(const k of SUBK)t[k]=0;for(const s of SLOTS){const g=ex&&ex.slot==s?ex:S.gear&&S.gear[s];if(g&&g.sub)for(const k in g.sub)if(k in t)t[k]+=+g.sub[k]||0}
 for(const k of SUBK)if(SUB[k].cap)t[k]=Math.min(SUB[k].cap,t[k]);return t}
function stats(ex){let a=10,h=100;for(const s of SLOTS){const g=ex&&ex.slot==s?ex:S.gear&&S.gear[s];if(g){a+=+g.atk||0;h+=+g.hp||0}}a=Math.round(a*hmul());h=Math.round(h*hmul());
 const t=subTot(ex);if(!isFinite(a)||a<1)a=10;if(!isFinite(h)||h<1)h=100;
 const cc=Math.min(.75,.12+t.cc/100),cm=1+1+t.cd/100,dps=(1+t.bd/100)*(1+cc*(cm-1))*(1+t.as/100)/1.12;
 const tank=1/(1-t.bl/100*.7)/(1-t.dg/100);const sus=t.ls/100*a*dps*1.4+t.rg*hmul();
 const power=Math.round(a*5*dps+h*tank+sus*12+(t.sd+t.bs+t.gf)*a*.02);
 return{atk:a,hp:h,power,t,cc,cm,rg:t.rg*hmul()}}
function ipow(i){return i?stats(i).power-stats({slot:i.slot,atk:0,hp:0,sub:{}}).power:0}
function card(it,other,label){if(!it)return`<div class="icard re"><div class="ilab">${label}</div><div class="ibody" style="text-align:center;padding:18px 4px;color:#dfe8ff">Nothing equipped</div></div>`;
 const o=other||{atk:0,hp:0,sub:{}},sub=it.sub||{},os=o.sub||{};
 const df=(a,b,f)=>{const d=Math.round((a-b)*10)/10;return other===undefined||!d?'':`<em class="${d>0?'up':'dn'}">${d>0?'▲':'▼'}${f?f(Math.abs(d)):Math.abs(d)}</em>`};
 let rows=`<div class="srw base"><span>ATK</span><b>${it.atk}${df(it.atk,o.atk)}</b></div><div class="srw base"><span>HP</span><b>${it.hp}${df(it.hp,o.hp)}</b></div>`;
 for(const k of Object.keys(sub)){if(!(Math.round((sub[k]||0)*10)))continue;const nw=other!==undefined&&!(k in os);rows+=`<div class="srw${nw?' nw':''}"><span>${SUB[k].n}${nw?' <i>NEW</i>':''}</span><b>${fmtS(k,sub[k])}${nw?'':df(sub[k],os[k]||0)}</b></div>`}
 if(other!==undefined)for(const k of Object.keys(os))if(!(k in sub&&Math.round((sub[k]||0)*10))&&Math.round((os[k]||0)*10))rows+=`<div class="srw gone"><span>${SUB[k].n}</span><b><em class="dn">lose ${fmtS(k,os[k])}</em></b></div>`;
 return`<div class="icard r${it.r}"><div class="ilab">${label}</div><div class="ihd"><img src="${IMG[it.ic]}"><div><b class="rt${it.r}">${it.name}</b><small>${RAR[it.r]} · Lv ${it.lv}</small></div></div><div class="ibody">${rows||''}</div></div>`}
function gearInfo(sl){snd('click');const i=S.gear[sl];if(!i){modal(`<h3>${SLOTNM[sl]} slot</h3><p>Empty. Open saddlebags to find ${SLOTNM[sl].toLowerCase()}.</p><button class="btn" onclick="closeM()">OK</button>`);return}
 modal(`<h3>${SLOTNM[sl]}</h3>${card(i,undefined,'Equipped')}<div class="row"><span>Power from item</span><span>${ipow(i).toLocaleString()}</span></div><div class="row"><span>Fence value</span><span>$${sellVal(i)}</span></div><button class="btn sm" onclick="statSheet()">Hero Stats</button><button class="btn sm" onclick="closeM()">Close</button>`)}
function statSheet(){const s=stats(),t=s.t;const r=(n,v)=>`<div class="srw"><span>${n}</span><b>${v}</b></div>`;
 modal(`<h3>Hero Stats</h3><div class="icard r2" style="margin:0"><div class="ibody st2">
 ${r('Power',s.power.toLocaleString())}${r('Attack',s.atk.toLocaleString())}${r('Health',s.hp.toLocaleString())}
 ${r('Crit Chance',(s.cc*100).toFixed(1)+'%')}${r('Crit Damage',Math.round(s.cm*100)+'%')}${r('Lifesteal',t.ls.toFixed(1)+'%')}${r('Bonus Damage',t.bd.toFixed(1)+'%')}
 ${r('Health Regen',Math.round(s.rg)+'/s')}${r('Block Chance',t.bl.toFixed(1)+'%')}${r('Dodge',t.dg.toFixed(1)+'%')}${r('Attack Speed',t.as.toFixed(1)+'%')}
 ${r('Skill Damage',t.sd.toFixed(1)+'%')}${r('Boss Damage',t.bs.toFixed(1)+'%')}${r('Gold Find',t.gf.toFixed(1)+'%')}</div></div>
 <small style="display:block;margin:4px 0;font-weight:normal">Caps: crit 75% total, block 45%, dodge 35%, lifesteal 25%. Block cuts a hit by 70%.</small><button class="btn sm" onclick="closeM()">Close</button>`)}
function forge(man){if(S.hammers<1){if(man)toast('Out of saddlebags. +1 every 20s');hud();return}let it,cur,d;
 try{it=makeItem();cur=S.gear[it.slot];d=stats(it).power-stats().power}catch(e){console.error(e);return}
 S.hammers--;prog('crates');window._it=it;
 if(S.auto&&!man&&d<=0&&!(S.autoStopR>=0&&it.r>=S.autoStopR)){const sv=sellVal(it);sell(true);bagShake();if(S.autoToast!==false)atoast(`<b class="rt${it.r}">${it.name}</b> sold +$${sv}`);hud();return}
 try{drawPop(it,cur,d)}catch(e){console.error(e);window._mlock=1;modal(`<h3>Saddlebag Cracked!</h3><div class="card"><b class="rt${it.r}">${it.name}</b><br>${RAR[it.r]} Lv ${it.lv}<br>ATK ${it.atk} HP ${it.hp}<br>Power ${d>=0?'+':''}${d}</div><button class="btn g" onclick="equip()">Equip</button><button class="btn" onclick="sell()">Sell +$${sellVal(it)}</button>`,1,1)}
 save();hud()}
function drawPop(it,cur,d){snd('crate');recentDrop=it;if(it.r>=3)setTimeout(()=>{try{aiReact('drop',it)}catch(e){}},1500);
 let note='';if(S.autoSell>=0&&it.r<S.autoSell&&d<=0){S.gold+=sellVal(it);if(S.skipSold===true){toast(`Auto-sold ${it.name} (+$${sellVal(it)})`);return}note=`<div class="asold">Auto-sold for +$${sellVal(it)} (below ${RAR[S.autoSell]})</div>`;window._sold=1}else window._sold=0;
 modal(`<h3>Saddlebag Cracked!</h3>${note}<div class="cmp">${card(it,cur||{atk:0,hp:0,sub:{}},'New')}${card(cur,undefined,'Equipped')}</div>
 <div class="pchg ${d>=0?'up':'dn'}">${d>=0?'▲':'▼'} Power ${d>=0?'+':''}${d.toLocaleString()}</div>
 ${window._sold?`<button class="btn g" onclick="S.gold-=sellVal(_it);equip()">Equip instead (undo sale)</button><button class="btn" onclick="closeM()">OK</button>`:`<div class="b2"><button class="btn g" onclick="equip()">Equip${cur?` (sell old +$${sellVal(cur)})`:''}</button><button class="btn" onclick="sell()">Sell +$${sellVal(it)}</button></div>`}
 <button class="btn sm b" onclick="autoSellCfg()">Auto-sell: ${S.autoSell<0?'Off':'below '+RAR[S.autoSell]}</button>`,1,1)}
function autoSellCfg(){modal(`<h3>Auto-sell</h3><p style="font-size:12px;font-weight:normal">Sell new items below a rarity automatically (only if they don't raise your power). The popup still shows by default so you never miss a drop.</p>
 ${[-1,1,2,3,4].map(r=>`<button class="btn sm ${S.autoSell==r?'g':''}" onclick="S.autoSell=${r};save();autoSellCfg()">${r<0?'Off':'Below '+RAR[r]}</button>`).join('')}
 <button class="btn sm ${S.skipSold?'g':''}" onclick="S.skipSold=!S.skipSold;save();autoSellCfg()">Skip popup for auto-sold: ${S.skipSold?'ON':'OFF'}</button><button class="btn sm b" onclick="closeM()">Done</button>`)}
let recentDrop=null;
// ---- combat ----
function heal(n){if(!B||n<=0)return 0;const h=Math.min(n,B.pmax-B.php);B.php+=h;return h}
function tick_(){if(B&&B.down)return;if(!B||!isFinite(B.e.hp)||!isFinite(B.php))startFight();const s=stats(),t=s.t;if(!(S.stage>=1))S.stage=1;
 if(S.auto)for(const k of SK)if(skReady(k)&&(k.id!='bribe'||B.e.boss))useSkill(k.id,1);
 B.acc=(B.acc||0)+1+t.as/100;let shots=0,healed=0;
 while(B.acc>=1&&shots<2&&B.e.hp>0){B.acc-=1;shots++;
  const crit=Math.random()<s.cc;let dd=s.atk*(.85+Math.random()*.3)*(1+t.bd/100)*(B.e.boss?1+t.bs/100:1)*(crit?s.cm:1);dd=Math.max(1,Math.round(dd));
  B.e.hp-=dd;healed+=heal(dd*t.ls/100);const sh=shots;setTimeout(()=>{FX.shoot(crit,B&&B.e.hp<=0);float(dd,'e',crit)},(sh-1)*260);snd(crit?'crit':'hit')}
 healed+=heal(s.rg*.7);if(healed>=1)float('+'+Math.round(healed),'h');
 if(B.e.hp<=0){const boss=B.e.boss,g=Math.round(8*Math.pow(1.1,S.stage)*(boss?5:1)*(1+t.gf/100)),h=boss?8:(Math.random()<.5?1:0);
  FX.loot(g,h);S.gold+=g;S.hammers=Math.max(S.hammers,Math.min(S.hammers+h,hmax()));gainXP(Math.round((4+S.stage)*(boss?5:1)));prog('kills');warPts(boss?25:1);
  if(boss){prog('boss');snd('win');if(S.guild)aiReact('boss');const nd=distOf(S.stage+1);if(nd!=distOf(S.stage)&&S.stage+1>S.best)setTimeout(()=>modal(`<h3>New Territory!</h3><img class="ntimg" src="${IMG[DIST[nd].bg]}"><p style="text-align:center">${DIST[nd].n} is open. New gangs, new boss, new claims.</p><button class="btn g" onclick="closeM()">Let's go</button>`,1),300)}
  S.stage++;S.best=Math.max(S.best,S.stage);B=null;save();hud();if(tab=='battle'||tab=='turf')render();setTimeout(startFight,0);return}
 setTimeout(()=>{if(!B)return;FX.foeAtk();
  if(Math.random()<t.dg/100){float('MISS','m');drawB();return}
  let ed=Math.round(B.e.atk*(.8+Math.random()*.4));if(B.intim>now())ed=Math.round(ed*.4);
  if(Math.random()<t.bl/100){ed=Math.round(ed*.3);float('BLOCK '+ed,'b')}else{float(ed,'p');snd('hurt')}
  B.php-=ed;if(B.php<=0){if(B.e.boss&&bossDown())return;FX.heroDown();S.stage=Math.max(1,S.stage-1);B=null;save();startFight()}drawB()},300);drawB()}
function useSkill(id,quiet){const k=SK.find(x=>x.id==id);if(!B||!skReady(k))return false;const sm=1+stats().t.sd/100*1,bm=B.e.boss?1+stats().t.bs/100:1;
 if(id=='bribe'){if(S.gold<bribeCost())return false;S.gold-=bribeCost();const d=Math.round(B.e.max*.35*Math.min(sm,1.6));B.e.hp-=d;float('KABOOM '+d,'e',1);FX.dyn()}
 if(id=='drive'){const d=Math.round(stats().atk*6*sm*bm);B.e.hp-=d;float('QUICK DRAW '+d,'e',1);FX.flurry()}
 if(id=='intim'){B.intim=now()+10000*Math.min(sm,2);float('ROPED!','e',0);FX.lasso()}
 S.cd[id]=now()+k.cd*1000;prog('skills');if(!quiet)snd('skill');drawSkills();drawB();return true}
function float(n,who,c){const a=$('arena');if(!a||!a.appendChild)return;const d=document.createElement('div');d.className='dmg ol'+(c?' c':'')+({p:' p',h:' hl',m:' ms',b:' bk'}[who]||'');d.textContent=(c&&typeof n=='number'?'CRIT ':'')+n;
 d.style.left=(who=='e'?55:14)+rnd(0,14)+'%';d.style.top=(who=='h'?rnd(30,38):rnd(40,54))+'%';a.appendChild(d);const rm=()=>{if(d.parentNode&&d.remove)d.remove()};if(d.addEventListener)d.addEventListener('animationend',rm);setTimeout(rm,1000)}
function equip(q){const it=window._it;if(!it)return closeM();window._it=null;const old=S.gear[it.slot];S.gear[it.slot]=it;if(old)S.gold+=sellVal(old);if(!q){closeM();snd('lvl')}save();if(B){const s=stats();B.pmax=s.hp;B.php=Math.min(B.php,s.hp)}render()}
// ================= chat =================
const PER=[
 {n:'Doc Holloway',v:'old',c:'#e9b36a'},{n:'Calamity Jo',v:'loud',c:'#ff9a7a'},{n:'Slick Vance',v:'sharp',c:'#c9a0ff'},{n:'Kid Mesquite',v:'kid',c:'#9be86a'},
 {n:'Preacher Amos',v:'pre',c:'#ffe27a'},{n:'Belle Starling',v:'belle',c:'#ff9ad0'},{n:'Hank Two-Guns',v:'gruff',c:'#8fd0ff'},{n:'Rattler Ruiz',v:'trash',c:'#ffb44a'}];
const VOICE={old:[t=>t+', partner.',t=>'Well now, '+t[0].toLowerCase()+t.slice(1),t=>t+'. Reckon so anyhow.'],loud:[t=>t.toUpperCase()+'!!',t=>'YEEHAW '+t+'!',t=>t+'!!'],
 sharp:[t=>t+'. House always wins.',t=>'Odds say '+t[0].toLowerCase()+t.slice(1),t=>t+'. Deal me in.'],kid:[t=>t.toLowerCase()+' lol',t=>'yo '+t.toLowerCase(),t=>t.toLowerCase()+' fr'],
 pre:[t=>t+', Lord willin.',t=>'Brother, '+t[0].toLowerCase()+t.slice(1),t=>t+'. Amen.'],belle:[t=>t+', sugar.',t=>'Honey, '+t[0].toLowerCase()+t.slice(1),t=>t+'. Mmhmm.'],
 gruff:[t=>t.split(/[,.]/)[0]+'.',t=>'Hm. '+t,t=>t],trash:[t=>t+'. Keep up, greenhorn.',t=>'Heh. '+t,t=>t+'. Bet you can\'t.']};
const used=[];function uniq(a){const f=a.filter(x=>!used.includes(x));const r=pick(f.length?f:a);used.push(r);if(used.length>40)used.shift();return r}
function persona(name){return PER.find(p=>p.n==name)||{n:name,v:PER[[...name].reduce((a,c)=>a+c.charCodeAt(0),0)%PER.length].v,c:'#8fd0ff'}}
function voice(p,t){const V=VOICE[p.v]||VOICE.gruff;t=t.replace(/\.$/,'');return /\?$/.test(t)?V[1](t):pick(V)(t)}
function ctx(){const s=stats(),t=s.t,eq=SLOTS.map(k=>S.gear[k]).filter(Boolean),best=eq.reduce((a,b)=>!a||b.r>a.r?b:a,null),empty=SLOTS.filter(k=>!S.gear[k]),weak=SLOTS.filter(k=>S.gear[k]).sort((a,b)=>ipow(S.gear[a])-ipow(S.gear[b]))[0];
 const D=DIST[distOf(S.stage)],top=SUBK.filter(k=>t[k]>0).sort((a,b)=>t[b]-t[a])[0];
 return{lvl:S.hero.lvl,trail:(S.stage-1)%10+1,stage:S.stage,area:D.n,boss:D.boss[1].replace('WANTED: ',''),pwr:s.power.toLocaleString(),best:best?best.name:'nothing yet',bestR:best?RAR[best.r]:'Common',
  empty:empty.length?SLOTNM[empty[0]]:null,weak:weak?SLOTNM[weak]:'weapon',top:top?SUB[top].n:null,ls:t.ls,bl:t.bl,cc:Math.round(s.cc*100),drop:recentDrop?recentDrop.name:null,dropR:recentDrop?RAR[recentDrop.r]:null,smithy:S.forgeLvl}}
const fillC=(s,c)=>s.replace(/\{(\w+)\}/g,(m,k)=>c[k]!=null?c[k]:m);
const INT=[
 ['botq',/are (you|u) (a )?(bot|ai|real|human)|you a bot/i],['greet',/^(hi|hey|hello|howdy|yo|sup|mornin|evening|hiya)\b|good (morning|evening)/i],['thanks',/thank|thx|\bty\b|appreciate/i],
 ['insult',/noob|trash|suck|stupid|idiot|loser|garbage|scrub|bad at/i],['joke',/joke|funny|make me laugh/i],['invite',/join|invite|recruit|my posse|guild|who wants to ride/i],
 ['build',/build|stat|lifesteal|life steal|crit|block|dodge|regen|attack speed|substat|skill dmg|skill damage|bonus damage|gold find/i],['boss',/boss|wanted|dynamo|rosa|silverpick|express|goldtooth|dustcloud/i],
 ['farm',/farm|where|grind|stuck|xp|level up|lvl|gold|money|cash/i],['gear',/gear|item|drop|legendary|epic|rare|weapon|hat|boots|duster|gloves|badge|saddlebag|anvil|smithy|equip/i],
 ['war',/range war|war\b|claim|turf|raid/i],['help',/help|how do|how to|what do i|new here|tips?|explain|\?$/i],['laugh',/lol|lmao|haha|😂/i]];
const REP={
 greet:['Howdy {me}. Trail {trail} in {area} treating you right?','Evening. Saw you riding through {area}','Hey hey, welcome back. Lv {lvl} already'],
 thanks:['Anytime','No trouble at all','Pay it forward on the next greenhorn'],
 botq:['I wear the AI tag right there by my name. Simulated rider, real advice though','Yep, I am one of the AI riders on this server. Ask me anything about builds'],
 insult:['Big talk from a Lv {lvl}','Them is fighting words. Meet me at {area} at high noon','I have seen tumbleweeds hit harder','Say that again after you beat {boss}'],
 joke:['Why did the outlaw bring a ladder? Heard the drinks were on the house','What do you call a cowboy who helps out? A deputy-ful soul','My horse quit. Said I was too much of a saddle-ist'],
 invite:['Holler in the Posse tab and join up. More riders, faster boss kills','Always room for one more gun. Join a posse from the Posse tab','I would ride with you, {me}. You pull your weight at {pwr} power'],
 build:['You are sitting at {cc}% crit. Stack Crit Damage next and those crits will sing','Lifesteal at {ls}% keeps you alive on long fights. Pair it with Attack Speed','Block {bl}% is nice. Above 30% bosses barely scratch you','Your top substat is {top}. Lean into it, then patch the {weak}','For bosses I run Boss Damage plus Skill Damage and fire Quick Draw on cooldown','Glass cannon: Crit Chance, Crit Damage, Bonus Damage. Tank: Block, Dodge, Regen'],
 boss:['{boss} hits hard. Save Quick Draw and Lasso for him','Rope {boss} with the Lasso first, then Dynamite','Boss Damage substats make {boss} a lot friendlier','I took down {boss} with about {pwr} power, you are close'],
 farm:['Back up a trail or two and farm, bags drop off the outlaws','Upgrade the Smithy, Lv {smithy} odds are rough','Gold Find substats plus turf income adds up fast','Stuck at trail {trail}? Swap that {weak}, it is your weakest piece'],
 gear:['Your best piece is the {best}. Not bad','Rolled any Legendaries yet? Smithy upgrades help','Check the compare popup, NEW substats light up in gold','That {drop} you pulled looks mighty fine','Your {empty} slot is empty, fill it first'],
 war:['Range War points come from fights, bosses and claims','Red Mesa keeps jumping claims, fortify yours','Top 5 in the Range War get Diamonds. Lets go'],
 help:['Open saddlebags at the Smithy, compare, keep the stronger piece','Tap a gear slot to see its full stats. Hero Stats shows totals','Skills unlock at Lv 2, 4 and 6. Use them on bosses','Auto mode equips upgrades for you if you get tired'],
 laugh:['Ha','Heh, good one','You crack me up'],
 none:['Hm, tell me more','Could be','I hear that','Fair enough','Ride on','You said it']};
const AMB=[
 ['drop',['Just pulled an Epic duster with Lifesteal on it','Three Commons in a row. This anvil is cursed','Legendary Six-Shooter dropped!! 4 substats','Got Block and Dodge on the same boots, tanky now']],
 ['boss',['{boss} went down. Took two tries','Who else stuck on {boss}?','Big Mo Dynamo nearly blew me off the map','Pistol Rosa crits like a freight train']],
 ['build',['Crit Damage over Crit Chance once you hit 40%','Attack Speed plus Lifesteal is the sneaky build','Gold Find on everything, I am rich and weak','Skill Damage Quick Draw one-shots trash mobs']],
 ['trash',['Ain\'t nobody in this channel faster than me','I farm trail 10s for breakfast','Posse ranks? Mine is on top, look it up']],
 ['war',['Range War ends soon, push those claims','Who took Cactus Flats?? Show yourself','Red Mesa Outlaws are raiding again']],
 ['player',['{me}, nice power, {pwr} is solid','Saw {me} on trail {trail}, keep riding','{me} what substats you running?','Grats on the {drop}, {me}!']]];

// ---- AI replies via HF Space (player replies only; ambient stays built-in) ----
const AIURL='https://kacarroll89-cowboy-grinder-chat.hf.space/chat';
const PSTY={old:'old, wise frontier doctor, calm and folksy',loud:'loud, rowdy cowgirl who loves explosions',sharp:'slick gambler, smooth and cocky',kid:'young eager greenhorn, types lowercase slang',pre:'traveling preacher, kind, a little preachy',belle:'saloon belle, sweet and sassy, calls folks sugar',gruff:'gruff gunslinger of few words',trash:'cocky trash talker who teases newbies'};
function cid(){if(!S.cid){S.cid=Math.random().toString(36).slice(2)+Date.now().toString(36);save()}return S.cid}
function aiState(){const x=ctx();let bosses=[];try{bosses=DIST.map(d=>d.boss[1].replace('WANTED: ',''))}catch(e){}return{lvl:x.lvl,area:x.area,trail:x.trail,boss:x.boss,pwr:x.pwr,best:x.best,top:x.top,cc:x.cc,drop:x.drop,bosses}}
async function aiReply(c,who,msg){try{if(typeof fetch!='function'||typeof AbortController=='undefined')return null;const ac=new AbortController(),to=setTimeout(()=>ac.abort(),12000);
 const hist=chanArr(c).slice(-7,-1).map(m=>m.who==who?{role:'assistant',content:m.txt}:{role:'user',name:m.who,content:m.txt});
 const p=persona(who);const r=await fetch(AIURL,{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json','X-CG-App':'cowboy-grinder'},body:JSON.stringify({client_id:cid(),persona:{name:who,style:PSTY[p.v]||'friendly rider'},history:hist,player_state:aiState(),message:msg})});
 clearTimeout(to);if(!r.ok)return null;const j=await r.json();if(!j||j.fallback||!j.reply)return null;return String(j.reply).replace(/\u2014/g,', ').slice(0,240)}catch(e){return null}}
let aiWarm=0;function warmAI(){if(aiWarm||typeof fetch!='function')return;aiWarm=1;fetch(AIURL.replace(/chat$/,''),{mode:'cors'}).catch(()=>{})}
let typing=null,chCh='world';
function chanArr(c){return c=='posse'?S.chat:S.wchat}
function post(c,who,ai,txt){const a=chanArr(c);a.push({who,ai,txt,t:Date.now()});if(a.length>100)a.splice(0,a.length-100);if(c=='posse'&&tab=='guild')drawChat0();drawSheet();drawStrip();save()}
const drawChat0=drawChat;
function say(who,ai,txt){post('posse',who,ai,txt)}
function speakers(c){return c=='posse'&&S.members.length?S.members.map(m=>m.name):PER.map(p=>p.n)}
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
function memo(){S.memo=S.memo||[];return S.memo}
function reply(c,msg){const low=msg.toLowerCase(),spk=speakers(c);let who=null;const at=msg.match(/@([\w' -]+)/);
 if(at){const q=at[1].toLowerCase();who=spk.find(n=>q.startsWith(n.toLowerCase())||n.toLowerCase().startsWith(q.split(' ')[0]))}
 if(!who)who=spk.find(n=>low.includes(n.toLowerCase().split(' ')[0].toLowerCase()));
 const it=(INT.find(([k,r])=>r.test(msg))||['none'])[0];const m=memo();m.push(it);if(m.length>6)m.shift();
 if(!who)who=pick(spk);const p=persona(who),cx=ctx();cx.me='you';
 let pool=REP[it].filter(x=>!(x.includes('{ls}')&&cx.ls<1)&&!(x.includes('{bl}')&&cx.bl<1)&&!(x.includes('{top}')&&!cx.top)&&!(x.includes('{empty}')&&!cx.empty)&&!(x.includes('{drop}')&&!cx.drop));let base=uniq(pool.length?pool:REP.none);if(m.filter(x=>x==it).length>=3&&it!='none')base=pick(['You sure are stuck on that topic','Again with that, huh','Still chewing on that one? '+base]);
 const txt=voice(p,fillC(base,cx)).replace(/\{\w+\}/g,'something');
 const n=1000+Math.random()*3000;typing={c,who};drawSheet();const t0=Date.now();aiReply(c,who,msg).then(r=>{if(r)setTimeout(()=>{typing=null;post(c,who,1,r)},Math.max(0,700-(Date.now()-t0)));else fin()});const fin=()=>setTimeout(()=>{typing=null;post(c,who,1,txt);
  if(Math.random()<.25&&it!='none'){const o=pick(spk.filter(x=>x!=who));if(o){setTimeout(()=>{typing={c,who:o};drawSheet();setTimeout(()=>{typing=null;post(c,o,1,voice(persona(o),pick(['Listen to '+who.split(' ')[0],'What they said','Nah, I disagree','Ha, true'])))},1200)},600)}}},Math.max(0,n-(Date.now()-t0)))}
function ambient(){const cs=['world'];if(S.guild)cs.push('posse');const c=pick(cs),spk=speakers(c),who=pick(spk);const cx=ctx();cx.me='you';
 let pool=AMB.filter(a=>a[0]!='player'||Math.random()<.4);if(!recentDrop)pool=pool.filter(a=>a[0]!='player');
 post(c,who,1,voice(persona(who),fillC(uniq(pick(pool)[1]),cx)))}
function chatOpen(c){warmAI();if(c)chCh=c;$('csheet').classList.add('open');drawSheet();setTimeout(()=>{const i=$('cin');if(i&&i.focus&&matchMedia('(pointer:fine)').matches)i.focus()},50)}
function chatClose(){$('csheet').classList.remove('open')}
function drawSheet(){const sh=$('csheet');if(!sh||!sh.classList||!sh.classList.contains('open'))return;const L=$('clist');
 document.querySelectorAll('#csheet .ctab').forEach(b=>b.classList.toggle('on',b.dataset.c==chCh));
 if(chCh=='posse'&&!S.guild){L.innerHTML=`<div class="cnone">You are not in a posse yet.<button class="btn sm g" onclick="joinG(pick(GN));chatOpen('posse')">Join a Posse</button></div>`;$('ctype').textContent='';return}
 L.innerHTML=chanArr(chCh).map(m=>{const p=persona(m.who);return`<div class="cm${m.who=='You'?' me':''}"><b style="color:${m.who=='System'?'#ffd23a':m.who=='You'?'#ffd27a':p.c}">${esc(m.who)}</b>${m.ai?'<span class="ai">AI</span>':''} ${esc(m.txt)}</div>`}).join('');
 $('ctype').innerHTML=typing&&typing.c==chCh?`<i>${esc(typing.who)} is typing</i><span class="dots"><i></i><i></i><i></i></span>`:'';L.scrollTop=1e9}
function chatSend(){const i=$('cin'),v=(i.value||'').trim().slice(0,140);if(!v)return;i.value='';if(chCh=='posse'&&!S.guild)return;post(chCh,'You',0,v);reply(chCh,v)}
function sendChat(){const i=$('cmsg');if(!i||!i.value)return;const v=i.value.slice(0,140);i.value='';post('posse','You',0,v);reply('posse',v)}
function drawStrip(){const c=$('strip');if(!c)return;const a=S.guild&&S.chat.length?S.chat:S.wchat,m=a[a.length-1];c.onclick=()=>chatOpen(S.guild?'posse':'world');
 c.innerHTML=m?`💬 <b style="color:${persona(m.who).c}">${esc(m.who)}</b>${m.ai?'<span class="ai">AI</span>':''}: ${esc(m.txt)}`:'💬 Tap to chat (World)'}
function chatUI(){if(!document.body||!document.body.insertAdjacentHTML)return;
 document.body.insertAdjacentHTML('beforeend',`<div id="csheet"><div class="chd"><button class="ctab" data-c="world" onclick="chatOpen('world')">World</button><button class="ctab" data-c="posse" onclick="chatOpen('posse')">Posse</button><button class="cx" onclick="chatClose()">✕</button></div><div id="clist"></div><div id="ctype"></div><form class="cfm" onsubmit="event.preventDefault();chatSend()"><input id="cin" maxlength="140" placeholder="Say something, try @Doc" autocomplete="off"><button class="btn sm g">Send</button></form></div>`)}
if(typeof document!='undefined'&&document.body&&document.body.insertAdjacentHTML)chatUI();
if(!S.wchat.length)['Howdy riders','Who is farming Canyon Pass tonight?','Range War is heating up'].forEach((t,i)=>S.wchat.push({who:PER[i].n,ai:1,txt:t,t:Date.now()}));
if(typeof setInterval!='undefined'&&!(typeof window!='undefined'&&window.NOBOOT))setInterval(()=>{if(Math.random()<.6)ambient()},rnd(5000,8000));

const MQ=[];const VER='v12';
function modal(h,q,lock){const open=$('modal').style.display=='flex';if(q&&open){MQ.push([h,lock]);return}window._mlock=!!lock;modal0(h);if(window._it&&/Saddlebag Cracked/.test(h))setTimeout(()=>{try{addLook(window._it)}catch(e){}},0)}
function closeM(){window._mlock=false;closeM0();if(MQ.length){const n=MQ.shift();setTimeout(()=>modal(n[0],0,n[1]),180)}}
function sell(q){const it=window._it;if(it){S.gold+=sellVal(it);window._it=null}if(!q){closeM();snd('coin')}save();q?hud():render()}
function toggleMute(){toggleMute0()}

if(typeof S.autoStopR!='number')S.autoStopR=-1;
function bagShake(){const b=$('fbtn');if(!b||!b.classList)return;b.classList.remove('shk');void b.offsetWidth;b.classList.add('shk')}
let atT=0;function atoast(h){const a=$('arena');if(!a||!a.appendChild)return;let d=$('atoast');if(!d||!d.parentNode){d=document.createElement('div');d.id='atoast';a.appendChild(d)}d.innerHTML=h;d.style.opacity=1;clearTimeout(atT);atT=setTimeout(()=>{d.style.opacity=0},900)}
function autoInd(){const a=$('arena');if(!a||!a.appendChild)return;let d=$('autoind');if(!d||!d.parentNode){d=document.createElement('div');d.id='autoind';d.textContent='AUTO';a.appendChild(d)}d.style.display=S.auto?'block':'none';d.className=S.auto&&S.hammers<1?'wait':''}
if(typeof setInterval!='undefined'&&!(typeof window!='undefined'&&window.NOBOOT))setInterval(autoInd,500);

// ===================== v9: gear-driven hero looks =====================
const WEAP={i_pistol:'pistol',i_tommy:'dual',i_bat:'lasso',i_rifle:'rifle',i_shotgun:'shotgun'};
const MUZ={"pistol": [[0.667, 0.353]], "dual": [[0.713, 0.38], [0.69, 0.405]], "rifle": [[0.72, 0.374]], "shotgun": [[0.63, 0.404]], "lasso": [[0.74, 0.3]]};let muzI=0;
function heroWeap(g){g=g||S.gear;const w=g&&g.weapon;return w&&WEAP[w.ic]||'pistol'}
function heroMuz(){const m=MUZ[heroWeap()]||MUZ.pistol;muzI++;return m[muzI%m.length]}
// tier palettes: [hue,sat,lumMul] per rarity (0 Common = original paint)
const PAL={hat:[null,[34,.42,1.35],[215,.18,.55],[278,.5,.95],[44,.55,1.9]],
 suit:[null,[95,.32,1.05],[218,.5,.95],[352,.62,.95],[44,.85,1.35]],
 shoes:[null,[28,.55,1.35],[0,0,.48],[275,.45,.9],[44,.85,1.45]],
 weapon:[null,[210,.05,1.35],[205,.55,1.1],[280,.55,1.05],[46,.85,1.5]]};
const GLOW=['','#9fe08a','#62b8ff','#c77dff','#ffd24a'];
const LOOK={img:{},ready:0,cache:{}};
function lookImgs(){if(LOOK.ready||typeof Image=='undefined')return;LOOK.ready=1;const ks=[];for(const w of ['pistol','dual','rifle','shotgun','lasso'])for(let i=0;i<4;i++)ks.push('h'+w+'_'+i);ks.push('hdeath');
 let n=ks.length;for(const k of ks){const im=new Image();im.onload=()=>{if(--n==0){LOOK.ok=1;try{ANIM.pose('hero',0,1)}catch(e){}}};im.src=IMG[k];LOOK.img[k]=im}}
function gsig(g){return SLOTS.map(s=>g[s]?(s=='weapon'?g[s].ic:'')+g[s].r:'-').join('.')}
function rgb2hsv(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){h=mx==r?((g-b)/d)%6:mx==g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return[h,mx?d/mx:0,mx/255]}
function hsl2rgb(h,s,l){const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;let r,g,b;[r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return[(r+m)*255,(g+m)*255,(b+m)*255]}
function star(c,x,y,R,col,edge){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?R*.45:R;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.fillStyle=col;c.fill();c.lineWidth=1.2;c.strokeStyle=edge||'#3a2410';c.stroke()}
function glint(c,x,y,R,col){const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'#fff');g.addColorStop(.25,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,7);c.fill()}
function renderLook(g,f,small){const w=heroWeap(g),key=f>=4?'hdeath':'h'+w+'_'+f,im=LOOK.img[key];if(!LOOK.ok||!im||!im.complete)return null;
 const ck=key+'|'+gsig(g)+(small?'s':'');if(LOOK.cache[ck])return LOOK.cache[ck];
 const W=im.naturalWidth||300,H=im.naturalHeight||210,K=W/300,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.drawImage(im,0,0);
 const R=s=>g[s]?g[s].r:0;
 if(f<4){const d=c.getImageData(0,0,W,H),p=d.data;let ty=H,by=0;for(let y=0;y<H&&ty==H;y++)for(let x=0;x<W;x++)if(p[(y*W+x)*4+3]>40){ty=y;break}
  for(let y=H-1;y>0&&!by;y--)for(let x=0;x<W;x++)if(p[(y*W+x)*4+3]>40){by=y;break}
  const FH=by-ty,cx=110*K,ph=PAL.hat[R('hat')],ps=PAL.suit[R('suit')],pb=PAL.shoes[R('shoes')],pw=PAL.weapon[R('weapon')];
  for(let y=ty;y<=by;y++){const fy=(y-ty)/FH;for(let x=0;x<W;x++){const i=(y*W+x)*4;if(p[i+3]<30)continue;const [h,sa,v]=rgb2hsv(p[i],p[i+1],p[i+2]);let P=null,brown=h>=8&&h<=48&&sa>.22&&v>.1&&v<.62;
   if(brown&&fy<.2&&ph)P=ph;else if(brown&&fy>.4&&fy<.68&&Math.abs(x-cx)<38*K&&ps)P=ps;else if(brown&&fy>.8&&pb)P=pb;
   else if(pw&&sa<.18&&v>.2&&v<.75&&fy>.15&&fy<.62&&(w=='dual'||Math.abs(x-cx)>22*K||w!='pistol'))P=pw;
   if(P){const l=Math.min(.95,(v*.62)*P[2]+.03),q=hsl2rgb(P[0],P[1],l);p[i]=q[0];p[i+1]=q[1];p[i+2]=q[2]}}}
  c.putImageData(d,0,0);
  let ghx=0,ghy=0;{const y0=ty+FH*.28|0,y1=ty+FH*.6|0;for(let y=y0;y<y1;y+=2)for(let x=W-1;x>cx;x--)if(p[(y*W+x)*4+3]>60){if(x>ghx){ghx=x;ghy=y}break}}
  const sty=ty/K,sby=by/K,sFH=FH/K;c.save();c.scale(K,K);{const cx=110,ty=sty,by=sby,FH=sFH;
  // badge / bling on vest
  const rb=R('bling');if(g.bling&&rb>0){const bx=cx+(f==3?14:10),bY=ty+FH*.42;star(c,bx,bY,5+rb*2.2,['#ccc','#e6e6e6','#dfe9ff','#ffd24a','#ffe680'][rb],rb>=3?'#7a4a00':'#555');if(rb>=2)glint(c,bx,bY-1,5+rb*2,GLOW[rb]+'cc');if(rb==4){glint(c,bx+8,bY-9,6,'#fff6b0')}}
  // hat feather (Rare+) and band glints
  const rh=R('hat');if(g.hat&&rh>=2){const hx=cx-14,hy=ty+FH*.09;c.save();c.translate(hx,hy);c.rotate(-.9);c.fillStyle=['','','#e8e8e8','#b04cff','#ffcf3a'][rh];c.strokeStyle='#2a1a0a';c.lineWidth=1.2;c.beginPath();c.ellipse(0,-10-rh*2,4+rh,11+rh*3,0,0,7);c.fill();c.stroke();c.restore();if(rh==4)glint(c,hx-6,hy-16,9,'#ffe680')}
  // spurs / boots glints (Rare+)
  const rs=R('shoes');if(g.shoes&&rs>=2){for(const sx of [cx-30,cx+6]){glint(c,sx,by-6,4+rs*2.2,GLOW[rs]);}if(rs==4){c.globalAlpha=.55;c.fillStyle='#ffcf3a';c.beginPath();c.moveTo(cx-34,by-10);c.lineTo(cx-56,by-24);c.lineTo(cx-38,by-4);c.fill();c.globalAlpha=1}}
  // gloves: hand aura on weapon hand (rightmost point mid-band)
  const rg=R('gloves');if(g.gloves&&rg>0){const hx=ghx/K,hy=ghy/K;
   c.globalCompositeOperation='destination-over';glint(c,hx-14,hy+4,10+rg*4,GLOW[rg]);c.globalCompositeOperation='source-over'}
  }c.restore();
 }
 let out=cv;if(small){const s2=document.createElement('canvas');s2.width=150;s2.height=105;s2.getContext('2d').drawImage(cv,0,0,150,105);out=s2}
 const u=out.toDataURL('image/png');LOOK.cache[ck]=u;const ks=Object.keys(LOOK.cache);if(ks.length>40)delete LOOK.cache[ks[0]];return u}
function heroFrame(f){lookImgs();return renderLook(S.gear||{},f)}
function setTier(){const el=$('heroimg');if(!el||!el.style)return;const g=S.gear||{},rs=SLOTS.map(s=>g[s]?g[s].r:-1),mn=Math.min(...rs),mx=Math.max(...rs);
 const u=$('hero');if(u&&u.classList){u.classList.toggle('lg',mn>=4);u.classList.toggle('ep',mn==3)}
 el.style.filter=mn>=4?'drop-shadow(0 0 6px #ffd24a) drop-shadow(0 0 14px #ffae00aa)':mn==3?'drop-shadow(0 0 6px #c77dffcc)':mx>=3?'drop-shadow(0 0 3px '+GLOW[mx]+'99)':'none'}
function addLook(it){const b=$('mbody');if(!b||!b.querySelector||b.querySelector('.lookp'))return;const cmp=b.querySelector('.cmp');if(!cmp)return;
 const ng=Object.assign({},S.gear,{[it.slot]:it}),a=renderLook(S.gear||{},0,1),n=renderLook(ng,0,1);if(!a||!n)return;
 cmp.insertAdjacentHTML('beforebegin',`<div class="lookp"><figure><img src="${a}"><figcaption>Now</figcaption></figure><span>➜</span><figure><img src="${n}"><figcaption>With ${NOUN[it.ic]||SLOTNM[it.slot]}</figcaption></figure></div>`)}
if(typeof setInterval!='undefined')setInterval(()=>{try{setTier()}catch(e){}},600);

// ===================== v10: diamond shop (in-game only, no real money) =====================
const DC={bundle:25,bundleN:15,golden:60,reroll:r=>10+r*5,cap:n=>100*(n+1),capMax:5,revive:15,smithy:()=>50+S.forgeLvl*10};
const dia=n=>`💎${n}`;
function spend(n){if(S.gems<n){toast(`Need 💎${n}. Earn them from Daily Jobs, the Daily Envelope, bosses and Range War.`);return false}S.gems-=n;snd('coin');return true}
function dshopHTML(){const c=S.bagX||0;
 const row=(ic,t,d,cost,fn,dis)=>`<div class="dsh"><img src="${IMG[ic]}"><div><b>${t}</b><small>${d}</small></div><button class="btn sm g" onclick="${fn}" ${dis||S.gems<cost?'disabled':''}>${dia(cost)}</button></div>`;
 return `<div class="card dhead"><b>💎 ${S.gems.toLocaleString()} Diamonds</b><small>Earn: Daily Jobs +15, Envelope, new bosses +5, Posse boss +10, Range War. In-game only.</small></div>
 ${row('crate','Golden Saddlebag','Guaranteed Rare or better. 30% Epic, 8% Legendary',DC.golden,'goldBag()')}
 ${row('crate','Saddlebag Bundle',`+${DC.bundleN} saddlebags, can go past the cap`,DC.bundle,'bagBundle()')}
 ${row('n_case','Bigger Saddlebag',c>=DC.capMax?'Maxed out':`Bag cap ${hmax()} → ${hmax()+5} (${c}/${DC.capMax})`,c>=DC.capMax?0:DC.cap(c),'bagCap()',c>=DC.capMax)}
 ${row('bench','Smithy Rush',`Level the smithy to Lv ${S.forgeLvl+1} now, no gold`,DC.smithy(),'smithyRush()')}
 ${row('dia','Reroll Substats',`Keep or revert. ${dia(DC.reroll(1))} Uncommon to ${dia(DC.reroll(4))} Legendary`,DC.reroll(1),'rerollPick()')}
 <div class="dfoot">🩹 <b>Second Wind ${dia(DC.revive)}</b>: offered when a boss drops you. Full HP, no fall back.</div>`}
function goldBag(){if(!spend(DC.golden))return;const o=rollRar;rollRar=()=>{const r=Math.random();return r<.08?4:r<.38?3:2};let it;try{it=makeItem()}finally{rollRar=o}
 it.gold=1;window._it=it;prog('crates');const cur=S.gear[it.slot],d=stats(it).power-stats().power,as=S.autoSell;S.autoSell=-1;try{drawPop(it,cur,d)}finally{S.autoSell=as}save();hud()}
function bagBundle(){if(!spend(DC.bundle))return;S.hammers+=DC.bundleN;toast(`+${DC.bundleN} saddlebags`);save();render()}
function bagCap(){const c=S.bagX||0;if(c>=DC.capMax||!spend(DC.cap(c)))return;S.bagX=c+1;toast(`Bag cap now ${hmax()}`);save();render()}
function smithyRush(){if(!spend(DC.smithy()))return;S.forgeLvl++;snd('lvl');save();render()}
function rerollPick(){const g=SLOTS.filter(s=>S.gear[s]&&S.gear[s].r>0);if(!g.length){toast('Equip Uncommon or better gear first');return}
 modal(`<h3>Reroll which?</h3><div class="grid gear">${g.map(s=>{const i=S.gear[s];return `<div class="tile r${i.r}" onclick="closeM();setTimeout(()=>reroll('${s}'),200)"><img src="${IMG[i.ic]}"><span class="lv ol">${dia(DC.reroll(i.r))}</span></div>`}).join('')}</div><button class="btn sm" onclick="closeM()">Cancel</button>`)}
function reroll(sl){const it=S.gear[sl];if(!it||!it.r||!spend(DC.reroll(it.r)))return;const old=JSON.parse(JSON.stringify(it)),p0=stats().power;rollSubs(it);const p1=stats().power;window._rr=[sl,old];save();
 modal(`<h3>Substats Rerolled</h3><div class="cmp">${card(it,old,'New roll')}${card(old,undefined,'Before')}</div><div class="pchg ${p1>=p0?'up':'dn'}">${p1>=p0?'▲':'▼'} Power ${p1>=p0?'+':''}${(p1-p0).toLocaleString()}</div>
 <div class="b2"><button class="btn g" onclick="rrDone(0)">Keep new</button><button class="btn" onclick="rrDone(1)">Revert</button></div><button class="btn sm b" onclick="rrDone(0);setTimeout(()=>reroll('${sl}'),200)" ${S.gems<DC.reroll(it.r)?'disabled':''}>Keep & reroll again ${dia(DC.reroll(it.r))}</button>`,0,1);hud()}
function rrDone(rev){const r=window._rr;if(rev&&r)S.gear[r[0]]=r[1];window._rr=null;closeM();save();render()}
let _rvT=0;
function bossDown(){if(S.gems<DC.revive||B.revived)return false;B.down=1;clearTimeout(_rvT);_rvT=setTimeout(()=>rvGo(0),9000);
 modal(`<h3>${B.e.name.replace('WANTED: ','')} dropped you</h3><p style="text-align:center">Boss HP left: ${Math.max(0,Math.round(B.e.hp)).toLocaleString()} / ${B.e.max.toLocaleString()}</p><button class="btn g" onclick="rvGo(1)">🩹 Second Wind (full HP) ${dia(DC.revive)}</button><button class="btn sm" onclick="rvGo(0)">Fall back a trail</button><small style="display:block;text-align:center">Auto falls back in 9s</small>`,0,1);return true}
function rvGo(y){clearTimeout(_rvT);if(!B||!B.down){if($('modal').style.display=='flex'&&/dropped you/.test($('modal').innerHTML))closeM();return}
 if(y&&spend(DC.revive)){B.php=B.pmax;B.down=0;B.revived=1;closeM();FX.lvl&&FX.lvl();save();hud();drawB();return}
 closeM();FX.heroDown();S.stage=Math.max(1,S.stage-1);B=null;save();startFight()}
// first clear of each territory boss pays 5 diamonds
const _tk10=tick_;tick_=function(){const b=B&&B.e&&B.e.boss&&S.stage>=S.best?S.stage:0;_tk10();if(b&&S.stage>b){S.gems+=5;toast('+💎5 boss bounty');hud()}};

function boot(){[['pbar','ptrail'],['ebar','etrail']].forEach(([b,t])=>{const e=$(b);if(e&&!$(t)){const x=document.createElement('i');x.id=t;x.className='trail';e.parentNode.insertBefore(x,e)}});ANIM.set('hero','hero');$('av').style.backgroundImage=`url(${IMG.avatar})`;$('icash').src=IMG.cash;$('idia').src=IMG.dia;$('icrate').src=IMG.crate;
document.querySelectorAll('nav img').forEach(i=>i.src=IMG[i.dataset.i]);
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;snd('click');render()});
$('modal').onclick=e=>{if(e.target.id=='modal'&&!window._mlock)closeM()};
dailyCheck();warCheck();
const off=Math.floor((Date.now()-S.last)/20000);if(off>0)S.hammers=Math.max(S.hammers,Math.min(hmax(),S.hammers+off));
setInterval(()=>{if(S.hammers<hmax())S.hammers++;save();hud()},20000);
setInterval(()=>{if(S.auto&&S.hammers>0&&$('modal').style.display!='flex')forge()},400);
setInterval(()=>{S.gold+=turfIncome();hud()},10000);setInterval(turfAI,45000);setInterval(()=>{dailyCheck();warCheck()},60000);

setInterval(tick,700);setInterval(aiTick,2000);setInterval(drift,3000);setInterval(drawSkills,1000);
drift();startFight();render();modal(`<b class="title-logo">Cowboy Grinder</b><img class="title-hero" src="${IMG.hero}" alt=""><button class="btn g big" id="ridebtn" onclick="closeM();if(!S.daily.claimed)setTimeout(showDaily,300)">Saddle Up</button>`);
if('serviceWorker' in navigator&&location.protocol=='https:'){navigator.serviceWorker.register('sw.js').then(r=>{try{r.update()}catch(e){}}).catch(()=>{});let rl=0;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(rl||sessionStorage.getItem('cgrl')==VER)return;rl=1;sessionStorage.setItem('cgrl',VER);location.reload()})}}
if(!window.NOBOOT)boot();


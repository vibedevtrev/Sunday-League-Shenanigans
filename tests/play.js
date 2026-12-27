// Usage: node tests/play.js <job>   jobs: moves, balance0, balance1, balance2, run, touch
// Three.js is served from node_modules so the tests work offline. SHOTS=<dir> saves screenshots.
const {chromium,devices}=require('playwright'),fs=require('fs'),path=require('path');
const job=process.argv[2],root=path.join(__dirname,'..'),shots=process.env.SHOTS;
const three=process.env.THREE_JS||path.join(root,'node_modules/three/build/three.min.js');
let bad=0;const check=(n,ok,x='')=>{console.log(`${ok?'ok  ':'FAIL'} ${job}: ${n} ${x}`);if(!ok)bad=1};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const p=await(await b.newContext(job==='touch'?devices['iPhone 13']:{viewport:{width:900,height:580}})).newPage(),errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/three.min.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(three)}));
 await p.route('**/fonts.g*/**',r=>r.abort());
 await p.goto('file://'+path.join(root,'index.html'));await p.waitForTimeout(500);
 const shot=n=>shots&&p.screenshot({path:path.join(shots,n+'.png')});
 if(job.startsWith('balance')){
  const o=await p.evaluate(pl=>{const q=proto;q.run.planet=pl;q.kickoff();let g=[0,0],pp=0,nan=0,air=0,lobs=0,wasUp=0,wasFlip=0,loose=0,own=[0,0,0],spd=0;
   for(let i=0;i<90*600;i++){q.step(1/90);const s=q.state();if(s.phase>0&&pp===0)g[q.ball.pos.z<0?0:1]++;pp=s.phase;if(q.ball.pos.y>7&&!wasUp)lobs++;wasUp=q.ball.pos.y>7;const fl=q.ps.some(x=>x.flip>.3);if(fl&&!wasFlip)air++;wasFlip=fl;const ow=q.ball.owner;own[ow?ow.team:2]++;loose=ow?0:loose+1;spd=Math.max(spd,loose);if(!isFinite(q.ball.pos.length())||(s.phase===0&&Math.abs(q.ball.pos.z)>q.L+1))nan++}return{g,nan,air,lobs,ownPct:own.map(x=>Math.round(x/540)),longestLooseSec:Math.round(spd/90)}},+job.slice(-1));
  check('10 min of bots, ball never escapes',o.nan===0,JSON.stringify(o));check('goals are scored',o.g[0]+o.g[1]>3);check('ball never stuck',o.longestLooseSec<30);
 }else if(job==='touch'){await p.tap('#go');await p.waitForTimeout(1500);await shot('touch');check('plays on touch',await p.evaluate(()=>proto.state().mode==='play'));
 }else{
  await p.click('#go');await p.waitForTimeout(300);
  if(job==='moves'){
   const o=await p.evaluate(()=>{const q=proto,out={},n=(k)=>{for(let i=0;i<k;i++)q.step(1/90)},set=(z)=>{q.kickoff();n(90);q.ps.forEach(x=>{if(x!==q.me){x.pos.set(28,0,x.team?-40:40);x.stun=99}});q.me.stun=0;q.me.vel.set(0,0,0);q.me.pos.set(0,0,z);q.ball.owner=q.me;q.ball.pos.set(0,1,z-1);n(3)};
    let top=0;set(0);q.act.flick();for(let i=0;i<120;i++){n(1);top=Math.max(top,q.ball.pos.y)}set(-20);q.act.flick();n(30);q.act.jump();n(22);out.can=q.canStrike();q.act.shoot();out.speed=q.ball.vel.length();n(80);out.goal=q.state().phase>0;out.top=top;
    set(20);q.ps[1].stun=0;q.ps[1].pos.set(20,0,-20);q.ball.owner=q.ps[1];q.me.pos.set(0,0,-25);q.lobTo(q.ps[1],q.me);let hi=0,near=99;q.ps[1].stun=99;for(let i=0;i<250;i++){n(1);hi=Math.max(hi,q.ball.pos.y);if(q.ball.vel.y<0&&q.ball.pos.y<4&&near===99)near=Math.hypot(q.ball.pos.x-q.me.pos.x,q.ball.pos.z-q.me.pos.z)}out.crossTop=hi;out.crossMiss=near;
    set(0);q.ball.owner=null;q.ball.pos.set(-25,1,30);q.me.pos.set(q.PADS[0][0],0,q.PADS[0][1]);let pad=0;for(let i=0;i<150;i++){n(1);pad=Math.max(pad,q.me.pos.y)}out.pad=pad;
    set(0);q.ball.owner=null;q.ball.pos.set(3,.7,0);q.ball.vel.set(0,0,0);q.ps[3].stun=0;q.act.jump();n(25);q.ps[3].pos.set(-3,0,0);q.ps[3].stun=0;q.act.tackle();for(let i=0;i<30&&!q.me.ground;i++)n(1);out.slam=q.ps[3].stun>0;out.pop=q.ball.vel.y;return out});
   check('flick, jump, air strike connects',o.can);check('air strike is fast',o.speed>45,o.speed.toFixed(1));check('air strike from 28 m scores',o.goal);check('flick height',o.top>5,o.top.toFixed(1));
   check('cross is high',o.crossTop>7.5,o.crossTop.toFixed(1));check('cross arrives at jump range',o.crossMiss<3,o.crossMiss.toFixed(1));check('jump pad height',o.pad>6,o.pad.toFixed(1));check('slam stuns and pops the ball up',o.slam&&o.pop>5,o.pop.toFixed(1));
   if(shots){await p.evaluate(()=>{const q=proto;q.kickoff();q.ps.forEach(x=>{x.stun=0});q.me.pos.set(-4,0,-12);q.ball.owner=q.me;for(let i=0;i<85;i++)q.step(1/90)});await p.evaluate(()=>{const q=proto;q.me.pos.set(-4,0,-14);q.ball.owner=null;q.ball.pos.set(-4,3.8,-15.5);q.ball.vel.set(0,1,0);q.me.pos.y=2.4;q.me.ground=false;q.me.vel.set(0,2,0);q.strike()});await p.waitForTimeout(260);await shot('strike');
    await p.evaluate(()=>{const q=proto;if(q.state().phase===0){q.kickoff();q.ps[1].pos.set(14,0,-24);q.me.pos.set(0,0,-18);q.ball.owner=q.ps[1];q.ball.pos.set(13,1,-24);q.lobTo(q.ps[1],q.me)}});await p.waitForTimeout(500);await shot('cross')}
  }else for(let i=0;i<9;i++){
   await p.evaluate(()=>{const q=proto;q.ps.forEach(x=>{x.stun=.5;x.pos.x=25});q.ball.owner=null;q.ball.pos.set(0,1,-47);q.ball.vel.set(0,0,-30);for(let i=0;i<400&&q.state().phase===0;i++)q.step(1/90);for(let i=0;i<400&&q.state().phase>0;i++)q.step(1/90)});
   if(i<8){await p.waitForSelector('#pick:not([hidden])',{timeout:8000});await p.keyboard.press('1')}else check('full run ends in a win',await p.evaluate(()=>proto.state().mode==='over'&&proto.run.planet===2&&proto.run.you===3))}
 }
 check('no script errors',!errs.length,errs.slice(0,2).join(' | '));await b.close();process.exit(bad)})().catch(e=>{console.log('FAIL',job,e.message.slice(0,300));process.exit(1)});

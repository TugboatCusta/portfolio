// One field of dots that rearranges into a scene per project.
// A scene = paths (where dots rest, in a -1..1 square) + act(), the moving parts drawn on top.
const field=(()=>{
const cv=document.getElementById('field'),c=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)');
// the drawings hold still when the device asks for less motion or the visitor pressed pause
let halted=false;const quiet=()=>still.matches||halted;
const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const L=(a,b,w=1,hot=0)=>({len:Math.hypot(b[0]-a[0],b[1]-a[1])*w,at:t=>mix(a,b,t),hot});
const poly=(pts,w=1,hot=0,close=1)=>pts.slice(0,close?undefined:-1).map((p,i)=>L(p,pts[(i+1)%pts.length],w,hot));
const curve=(f,len,hot=0)=>({len,at:f,hot});
const ring=(x,y,r,w=1,hot=0)=>curve(t=>[x+r*Math.cos(t*TAU),y+r*Math.sin(t*TAU)],TAU*r*w,hot);
const disc=(x,y,r,w=1,hot=0)=>curve(()=>{const a=Math.random()*TAU,d=r*Math.sqrt(Math.random());return[x+d*Math.cos(a),y+d*Math.sin(a)]},r*6*w,hot);
const cloud=(x,y,r,w,f)=>curve(()=>{const a=Math.random()*TAU,d=r*Math.sqrt(-Math.log(1-Math.random()*.97))*.6;return f([x+d*Math.cos(a),y+d*Math.sin(a)*1.1])},w,1);
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];

// football pitch seen from the stand: x along the pitch, y away from us
const P=([x,y])=>{const k=1/(1+(1-y)*.28);return[x*k*1.02,(y*.72)*k+.12]};
const pl=(pts,w=1)=>poly(pts,w).map(s=>({...s,at:t=>P(s.at(t))}));
// the move the ball plays: each pass is rolled along the ground, slows into the next player, who takes a touch
const passes=[[-.62,.42],[-.3,-.3],[.06,.22],[.4,-.42],[.7,.12],[1.03,-.03]];
const GO=[];{let at=.5;for(let i=1;i<passes.length;i++){const a=P(passes[i-1]),b=P(passes[i]),dur=.4+Math.hypot(b[0]-a[0],b[1]-a[1])*(i===passes.length-1?.5:1.1);GO.push({at,dur});at+=dur+.28}}
const PLAY=GO[GO.length-1].at+GO[GO.length-1].dur+1.6;

const loop=t=>{const a=t*TAU;return[.8*Math.cos(a)+.1*Math.cos(3*a),-.2+.46*Math.sin(a)+.13*Math.sin(2*a)]};
const HUMP=.62,bump=u=>Math.exp(-(((u-HUMP)/.022)**2));

const orgs=[[-.68,.5],[.68,.5],[0,-.74]],hub=[0,.08];
// Meerkat's story, in seconds: a child wanders to the door, lingers, the teacher's band buzzes, and they walk back together
const DAY=15.5,ARRIVE=4.2,BUZZ=6.8,MEET=10,HOME=14.4,DOORMAT=[[.4,.47],[.84,.47],[.95,.84],[.4,.84]];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=k=>(k=clamp(k),k*k*(3-2*k));
// a walk speeds up, holds its pace and slows down
const stroll=(t,a,b)=>{const k=clamp((t-a)/(b-a)),e=.2,v=1/(1-e);return k<e?v*k*k/(2*e):k>1-e?1-v*(1-k)*(1-k)/(2*e):v*(k-e/2)};
const childX=t=>lerp(lerp(-.08,.66,stroll(t,1,ARRIVE)),-.08,stroll(t,10.9,HOME)),teacherX=t=>lerp(lerp(-.53,.38,stroll(t,7.6,MEET)),-.53,stroll(t,10.7,HOME));
const joint=(a,b,l1,l2,s)=>{let x=b[0]-a[0],y=b[1]-a[1],q=Math.hypot(x,y)||1e-6;const m=Math.min(q,(l1+l2)*.999),k=Math.acos(clamp((l1*l1+m*m-l2*l2)/(2*l1*m),-1,1))*s,g=Math.atan2(y,x)+k;return[[a[0]+l1*Math.cos(g),a[1]+l1*Math.sin(g)],[a[0]+x/q*m,a[1]+y/q*m]]};
// a person as the camera's pose model sees them. Planted feet stay put, because the stride is tied to the distance walked
const pose=(x,y,h,face,pace,reach=[])=>{const step=h*.36,leg=h*.235,arm=h*.165,ph=x*face/(2*step),bob=h*.012*pace*Math.cos(ph*TAU*2),hip=[x,y-h*(.465-.022*pace)+bob],neck=[x+face*h*.02*pace,y-h*.79+bob],o={hip,neck,head:[neck[0]+face*h*.01,y-h*.9+bob],top:y-h*1.02,h,legs:[],arms:[]};
 for(const i of[0,1]){const u=((ph+i/2)%1+1)%1,on=u<.5,f=on?.5-u*2:-.5+smooth(u*2-1),foot=[x+face*step*f*pace+(i?1:-1)*h*.045*(1-pace),y-(on?0:Math.sin((u-.5)*TAU)*h*.07*pace)],[knee,end]=joint(hip,foot,leg,leg,-face);o.legs.push([hip,knee,end]);
  const s=-f*pace*.95*face,rest=[neck[0]+Math.sin(s)*arm*1.95+(i?1:-1)*h*.05*(1-pace),neck[1]+Math.cos(s)*arm*1.96],r=reach[i],[elbow,hand]=joint(neck,r?mix(rest,r[0],r[1]):rest,arm,arm,face);o.arms.push([neck,elbow,hand])}
 return o};

const CODE=[[0,.3],[.08,.5],[.08,.36],[.16,.42],[.16,.3],[.08,.2],[0,.12]],TILES=Array.from({length:11},(_,i)=>[-.92+(i%4)*.48,-.68+Math.floor(i/4)*.48,.4,.4]);

const FORM=['W','D','W','L','W','W','D'],VOTES=Array.from({length:40},(_,i)=>[0,1,0,2,0,1,0,2][i*3%8]);
const NUM=['41','1','12','3','9','87','4','2','0','1','0','1','0','1','1','0'],AREAS=[{n:'Books',r:'No alerts',y:-.44,p:[[-.56,-.52],[-.04,-.52],[-.05,-.04],[-.69,-.04]]},{n:'Slide',r:'3 at most',y:-.44,p:[[.06,-.52],[.56,-.52],[.69,-.04],[.07,-.04]]},{n:'Main door',r:'Watched',y:.14,p:[[.08,.06],[.72,.06],[.88,.72],[.09,.72]]}];

const scenes=[
 {paths:null,act(){}},
 {paths:[...pl(rect(-1,-1,2,2),1.2),...pl([[0,-1],[0,1]]).slice(0,1),{...ring(0,0,.27),at:t=>P([.24*Math.cos(t*TAU),.36*Math.sin(t*TAU)])},...pl(rect(-1,-.55,.3,1.1)),...pl(rect(.7,-.55,.3,1.1)),...pl(rect(-1,-.26,.11,.52)),...pl(rect(.89,-.26,.11,.52)),...pl(rect(-1.06,-.13,.06,.26),1.4),...pl(rect(1,-.13,.06,.26),1.4),
   cloud(.45,-.28,.3,2.3,P),cloud(.1,.2,.26,1.4,P),cloud(-.4,.3,.22,.8,P)],
  act(t,d){let u=t%PLAY;const o=Math.min(1,u/.3,(PLAY-u)/.5),end=GO[GO.length-1];
   d.fade(o,()=>{let ball=passes[0];
    GO.forEach((g,i)=>{if(u<g.at)return;const k=Math.min(1,(u-g.at)/g.dur),now=mix(passes[i],passes[i+1],1-(1-k)*(1-k)),age=u-g.at-g.dur;ball=now;
     d.fade(Math.max(.18,Math.min(1,1-age/1.4)),()=>d.line(P(passes[i]),P(now),1.5))});
    passes.slice(0,-1).forEach(p=>d.dot(P(p),3.5));
    const g=u-end.at-end.dur;if(g>0&&g<.9)d.fade(1-g/.9,()=>d.ring(P(passes[passes.length-1]),.04+g*.16,2));
    d.ball(P(ball))})}},
 {paths:[L([-1,-.08],[1,-.08],.7),L([-.06,-.08],[-.98,.95],1.2),L([.06,-.08],[.98,.95],1.2),
   ...[0,1,2,3].flatMap(i=>{const y0=[-.02,.1,.3,.62][i],y1=[.04,.2,.46,.9][i],q=(s,y)=>[s*(y+.08)*.3,y];return[L(q(-1,y0),q(-1,y1),1.4),L(q(1,y0),q(1,y1),1.4)]}),
   ...[0,1,2,3,4,5,6].map(i=>{const s=(i-3)/3.6;return L([s*.5,.42],[s*.62,.56],2)}),
   ...poly(rect(-1,-.72,.3,.72),.9),...poly(rect(-.68,-.46,.24,.42),.9),...poly(rect(-.42,-.3,.17,.23),.9),...poly(rect(.72,-.86,.28,.84),.9),...poly(rect(.27,-.3,.16,.23),.9),
   ...[0,1,2,3].flatMap(r=>[0,1].map(k=>L([-.93+k*.12,-.62+r*.14],[-.87+k*.12,-.62+r*.14],2))),...[0,1,2,3,4].flatMap(r=>[0,1].map(k=>L([.78+k*.1,-.76+r*.14],[.83+k*.1,-.76+r*.14],2))),
   L([.58,.36],[.58,-.4],2),...poly(rect(.52,-.66,.12,.27),1.4),ring(.58,-.6,.026,2,1),ring(.58,-.525,.026,2),ring(.58,-.45,.026,2),
   L([-.6,.2],[-.6,-.16],1.5),...poly([[-.6,-.38],[-.49,-.27],[-.6,-.16],[-.71,-.27]],1.4)],
  act(t,d){[[.48,-.71,.2,.37,'Traffic light'],[-.75,-.42,.3,.3,'Traffic sign'],[-.6,.38,1.2,.22,'Crossing'],[-.93,.7,1.86,.24,'3 lanes']].forEach((b,i)=>{
    const u=(t*.5-i*.55)%4.4,k=t*.5<i*.55?0:Math.min(1,Math.max(0,u*1.6)),o=u>3.4?1-(u-3.4)/.5:1;if(k>0&&o>0)d.box(b,k,o)})}},
 {paths:[disc(hub[0],hub[1],.15,1.6),ring(hub[0],hub[1],.21),...orgs.flatMap(o=>[ring(o[0],o[1],.24),...poly(rect(o[0]-.12,o[1]-.13,.24,.07),1.6),...poly(rect(o[0]-.12,o[1]-.035,.24,.07),1.6),...poly(rect(o[0]-.12,o[1]+.06,.24,.07),1.6)]),
   ...orgs.map(o=>L(mix(hub,o,.32),mix(hub,o,.7),1.3))],
  act(t,d){const u=(t*.33)%1,out=u<.5,e=(out?u*2:u*2-1),s=e*e*(3-2*e);
   orgs.forEach((o,i)=>{const at=k=>mix(hub,o,lerp(.27,.72,k));const k=out?1-s:s;for(let j=0;j<5;j++)d.dot(at(Math.max(0,Math.min(1,k+(out?1:-1)*j*.05))),6-j,j<1);
    d.dot([o[0]+.08,o[1]-.095+.095*(Math.floor(t*3+i)%3)],3);d.text('Organisation',o[0],o[1]+(i<2?.33:-.3))});
   d.ring(hub,.21+(out?0:0)+.06*Math.max(0,Math.sin((u-.5)*TAU*1)),1.5);d.text('Shared model',hub[0],hub[1]+.32)}},
 {paths:[curve(loop,6),...[-.035,0,.035].map(k=>{const p=loop(HUMP+k*.5);return L([p[0],p[1]-.11],[p[0],p[1]+.11],2.4,1)}),L([-.9,.86],[.9,.86],.6)],
  act(t,d){const u=(t*.085)%1,p=loop(u),q=loop(u+.004),a=Math.atan2(q[1]-p[1],q[0]-p[0]);d.robot(p,a,1+.22*bump(u));
   const pts=[];for(let i=0;i<=120;i++){const v=u-(120-i)/420,w=((v%1)+1)%1;pts.push([-.9+1.8*i/120,.82-.24*bump(w)-.008*Math.sin(w*400)])}d.path(pts,2);d.dot(pts[120],4);
   d.text(bump(u)>.3?'Hump detected':'Height sensor',-.9,.96,'left')}},
 {still:7.35,paths:[...poly(rect(-.86,-.88,1.72,1.3),1.1),L([-.86,.42],[-1,.92],1.1),L([.86,.42],[1,.92],1.1),L([-1,.92],[1,.92],1.1),
   ...poly(rect(.46,-.32,.32,.74),1.7),ring(.73,.08,.018,3),...poly(rect(.53,-.22,.18,.2),1.2),
   ...poly(rect(-.22,-.6,.44,.36),1.2),L([0,-.6],[0,-.24],1),L([-.22,-.42],[.22,-.42],1),
   L([-.72,-.3],[-.36,-.3],2),...[0,1,2,3,4,5].map(i=>L([-.69+i*.055,-.31],[-.69+i*.055,-.4-.04*(i*7%3)],2)),
   ...poly(DOORMAT,1.6,1)],
  act(t,d){const u=t%DAY,cx=childX(u),tx=teacherX(u),pace=(f,v)=>clamp(Math.abs(f(u+.05)-f(u-.05))/.1/v),late=u>ARRIVE&&u<BUZZ,buzz=u>BUZZ&&u<MEET,wait=clamp((u-ARRIVE)/(BUZZ-ARRIVE));
   // the door area fills while the child lingers there, then flashes
   if(late||buzz){const k=late?wait:1,g=DOORMAT.map(p=>[p[0],Math.max(p[1],lerp(.84,.47,k))]);if(k<1){g[0]=mix(DOORMAT[3],DOORMAT[0],k);g[1]=mix(DOORMAT[2],DOORMAT[1],k)}d.fill(g,buzz?.2+.12*Math.sin(u*9):.18)}
   // two children play catch on the left
   const TOSS=DAY/10,k=u/TOSS,odd=Math.floor(k)%2,f=k%1,A=[-.76,.8],B=[-.3,.8],h=.4,hand=(p,s)=>[p[0]+s*.09,p[1]-h*.66],ga=hand(A,1),gb=hand(B,-1),fly=clamp((f-.18)/.64),from=odd?gb:ga,to=odd?ga:gb,ball=[lerp(from[0],to[0],fly),lerp(from[1],to[1],fly)-1.04*fly*(1-fly)+.03*Math.sin(clamp(f/.18)*Math.PI)];
   const grab=(g)=>{const n=1-smooth((Math.hypot(ball[0]-g[0],ball[1]-g[1])-.03)/.22);return[[mix(g,ball,n*.5),.55+.45*n],[mix(g,ball,n*.5),.5+.5*n]]};
   const child=pose(cx,.68,h,u>10.6&&u<HOME+.5?-1:1,pace(childX,.12),u>MEET&&u<10.9?[null,[[cx-.1,.68-h*.95],smooth((u-MEET)/.3)*smooth((10.9-u)/.3)]]:[]);
   const look=smooth((u-BUZZ-.1)/.25)*smooth((7.9-u)/.4),wave=smooth((u-MEET)/.3)*smooth((10.9-u)/.3),shake=buzz&&u<7.7?.006*Math.sin(u*70):0;
   const adult=pose(tx,.63,.68,u>10.6&&u<HOME+.5?-1:1,pace(teacherX,.2),[null,look>0?[[tx+.13+shake,.63-.68*.7],look]:[[tx+.17,.63-.68*.6],wave]]);
   // the camera turns to keep the wandering child in view
   const eye=[-.8,-.74],aim=[cx,.5];d.fill([eye,[cx-.17,.8],[cx+.17,.8],[cx+.13,.2]],.07+(late?.05*wait:0));d.camera(eye,aim,buzz||late);
   d.person(adult,1,t);[pose(...A,h,1,0,grab(ga)),pose(...B,h,-1,0,grab(gb))].forEach((o,i)=>d.person(o,0,t+i));d.person(child,0,t+5);d.ball(ball);
   d.frame(adult,'Adult',1);d.frame(child,'Child',0,late||buzz);
   // the alert runs from the camera to the band on the teacher's wrist
   const band=adult.arms[1][2],go=(u-BUZZ+.35)/.5;d.dot(band,S>220?4.5:3.5);
   if(go>0&&go<1)for(let j=0;j<6;j++)d.fade(1-j*.15,()=>d.dot(mix(eye,band,smooth(go-j*.05)),6-j*.7));
   if(u>BUZZ+.1&&u<7.9)for(const j of[0,1,2]){const r=((u-BUZZ)*1.8+j/3)%1;d.fade((1-r)*smooth((7.9-u)/.3),()=>d.ring(band,.03+r*.13,2))}
   d.text('Main door',.62,-.41,'center',late||buzz);
   const say=late?`At the door for ${1+Math.floor(wait*2.99)} s`:buzz?(u<7.9?'Teacher’s band buzzes':'Teacher on the way'):u>=MEET&&u<11.6?'Teacher is there':'';if(say)d.text(say,.78,-.75,'right',late||buzz)}},
 // about: parcels go in, code comes out
 {paths:[L([-1,.42],[.02,.42],1.5),L([-1,.54],[.02,.54],1.5),...[0,1,2,3,4,5].map(i=>ring(-.92+i*.17,.48,.035,1.6)),L([-.8,.54],[-.8,.86],1.3),L([-.2,.54],[-.2,.86],1.3),
   ...poly(rect(.08,-.5,.9,1.04),1.6),L([.08,-.36],[.98,-.36],1.2),ring(.15,-.43,.018,2),ring(.21,-.43,.018,2),ring(.27,-.43,.018,2),L([.4,.54],[.36,.8],1.3),L([.66,.54],[.7,.8],1.3),L([.26,.8],[.8,.8],1.5)],
  act(t,d){for(let i=0;i<3;i++){const u=((t*.16+i/3)%1),x=-1+u*1.0,b=rect(x,.18,.22,.22);if(x<-.16){d.area(b,.16);d.line([x+.11,.18],[x+.11,.27],2)}}
   const n=t*1.1%9;CODE.forEach(([x,w],i)=>{const k=Math.min(1,Math.max(0,n-i));if(k>0)d.line([.16+x,-.25+i*.11],[.16+x+w*k,-.25+i*.11],3)})}},
 // projects: one tile per project
 {paths:TILES.flatMap((b,i)=>{const x=b[0]+.2,y=b[1]+.2;return[...poly(rect(...b),1.3),...[()=>[ring(x,y,.09,1.5)],()=>poly([[x,y-.1],[x+.1,y],[x,y+.1],[x-.1,y]],1.5),()=>[0,1,2].map(k=>L([x-.1,y-.06+k*.06],[x+.1-k*.05,y-.06+k*.06],2)),()=>[disc(x,y,.07,1.2)]][i%4]()]}),
  act(t,d){const i=Math.floor(t*1.1)*4%11,b=TILES[i];d.area(rect(...b),.2)}},
 // honeypots story, 8: log lines become 16 numbers
 {still:3.6,from:1,paths:[...poly(rect(-.98,-.62,.72,1.2),1.3),...poly(rect(.1,-.52,.88,.88),1.4),...[1,2,3].flatMap(i=>[L([.1+i*.22,-.52],[.1+i*.22,.36],1),L([.1,-.52+i*.22],[.98,-.52+i*.22],1)]),L([-.2,-.08],[.02,-.08],1.5),L([.02,-.08],[-.05,-.14],2),L([.02,-.08],[-.05,-.02],2)],
  act(t,d){const u=t%7,o=Math.min(1,(7-u)/.5);d.fade(o,()=>{for(let i=0;i<9;i++){const k=clamp((u-i*.28)*3),w=[.5,.34,.42,.56,.28,.46,.38,.52,.3][i];if(k>0)d.line([-.88,-.5+i*.12],[-.88+w*k,-.5+i*.12],3)}
   for(let i=0;i<16;i++){const k=clamp((u-1.2-i*.16)*4);if(k>0)d.fade(k,()=>d.text(NUM[i],.21+(i%4)*.22,-.41+(i>>2)*.22,'center',1))}});
   d.text('One session’s log',-.62,.7);d.text('The same 16 numbers',.54,.7)}},
 // 9: a batch that stops halfway and carries on
 {still:5.2,from:.6,paths:[...[0,1,2,3].flatMap(i=>poly(rect(-.98+i*.51,-.22,.43,.43),1.3)),...[0,1,2].map(i=>L([-.55+i*.51,0],[-.47+i*.51,0],2)),L([-.98,.5],[.98,.5],1)],
  act(t,d){const u=t%10,a=clamp(u/3.6)*3.5,b=u>5?3+clamp((u-5)/2):a,stop=u>3.6&&u<5,o=Math.min(1,(10-u)/.5);
   d.fade(o,()=>{for(let i=0;i<4;i++){const k=clamp(b-i);if(k>0)d.fill(rect(-.98+i*.51,-.22,.43*k,.43),.24)}
    const x=-.98+Math.floor(Math.min(b,3.999))*.51+.43*(b>=4?1:b%1);d.line([x,-.3],[x,.29],stop?4:2)});
   ['Back up','Pick','Save','Upload'].forEach((s,i)=>d.text(s,-.765+i*.51,-.34,'center',b>i&&b<i+1));
   d.text(stop?'Stopped while uploading':u>5&&u<7?'Next run sends the same files':u>=7?'Sent once, nothing lost':'Midnight run',0,.66,'center',stop)}},
 // 10: the download result that came in after the session closed
 {still:8.2,from:1.1,paths:[L([-1,.1],[1,.1],1.6),L([-.8,-.1],[-.8,.3],2),L([.3,-.1],[.3,.3],2),L([-.8,-.3],[.3,-.3],1.2),L([-.8,-.3],[-.8,-.22],1.5),L([.3,-.3],[.3,-.22],1.5),...[-.56,-.38,-.2,.02].map(x=>disc(x,.1,.035,2))],
  act(t,d){const u=t%11,x=lerp(-.9,.95,clamp(u/3.4)),late=u>2.9,fixed=u>6.2,o=Math.min(1,(11-u)/.5);
   d.text('Connects',-.8,.4);d.text('Closes',.3,.4);d.text('Session',-.25,-.4);
   d.fade(o,()=>{if(u<3.6)d.line([x,-.05],[x,.25],2);[-.56,-.38,-.2,.02].forEach(p=>{if(x>p)d.dot([p,.1],5)});
    if(late){const k=smooth((u-2.9)/.5),y=lerp(-.2,.1,k);d.dot([.66,y],8);d.text('Download',.66,-.14);d.text('Late',.66,-.03,'center',1);if(!fixed){const g=(u*1.4)%1;d.fade(1-g,()=>d.ring([.66,.1],.05+g*.12,2))}else d.ring([.66,.1],.09,2)}
    if(late)d.text(fixed?'Accepted, and noted in the batch':'Too strict: whole batch refused',0,.72,'center',!fixed)})}},
 // Meerkat story, 11: areas drawn by hand, each with a rule
 {still:9,from:4.3,paths:[...poly([[-.62,-.6],[.62,-.6],[.98,.8],[-.98,.8]],1.3)],
  act(t,d){const u=t%13,o=Math.min(1,(13-u)/.5);d.fade(o,()=>{AREAS.forEach((a,i)=>{const k=clamp((u-i*1.5)/1.2),done=k>=1;if(k<=0)return;const seg=k*4,pts=[];for(let j=0;j<=Math.min(4,Math.floor(seg));j++)pts.push(a.p[j%4]);if(seg<4)pts.push(mix(a.p[Math.floor(seg)],a.p[(Math.floor(seg)+1)%4],seg%1));
     const hit=i===2&&u>8.2;if(done)d.fill(a.p,hit?.22+.1*Math.sin(u*8):.07);d.path(pts,2);for(const q of pts)d.dot(q,4);
     if(done){const c=a.p.reduce((s,q)=>[s[0]+q[0]/4,s[1]+q[1]/4],[0,0]);d.text(a.n,c[0],a.y,'center',hit);d.text(hit?'Alert':a.r,c[0],a.y+.11,'center',hit)}});
    if(u>5){const q=stroll(u,5.2,7.6),p=pose(lerp(-.35,.42,q),lerp(.55,.69,q),.36,1,clamp(u>5.2&&u<7.6?1:0));d.person(p,0,u);if(u>8.2)d.frame(p,'',0,1)}})}},
 // 12: feet hidden behind a table are worked out from the rest of the body
 {still:4.6,from:1,paths:[L([-1,.72],[1,.72],1.2),...poly(rect(-.36,.1,.78,.1),2),L([-.3,.2],[-.3,.72],2),L([.36,.2],[.36,.72],2),...[0,1,2,3,4,5,6].map(i=>L([-.26+i*.1,.24],[-.26+i*.1,.68],.8)),...poly([[-1,.78],[1,.78],[1,.92],[-1,.92]],1)],
  act(t,d){const T=9,u=t%T,go=u<T/2,k=go?stroll(u,.3,4.2):1-stroll(u,4.8,8.7),x=lerp(-.72,.74,k),moving=(u>.3&&u<4.2)||(u>4.8&&u<8.7),hid=x>-.38&&x<.44,p=pose(x,.72,.95,go?1:-1,moving?1:0);
   d.person(hid?{...p,legs:[]}:p,0,u);
   const f=[x,.72];if(hid){for(let i=0;i<7;i++)d.dot(mix(p.hip,f,.3+i*.11),2);d.ring(f,.05+.012*Math.sin(u*6),2)}else d.dot(f,5);
   d.text(hid?'Feet worked out':'Feet seen',x,-.4,'center',hid)}},
 // 13: children by default, one teacher tagged
 {still:4,from:.3,paths:[L([-1,.62],[1,.62],1.4),L([-1,.62],[-1,-.5],.6),L([1,.62],[1,-.5],.6)],
  act(t,d){const u=t%9,tag=u>2.6&&u<8.4;[[-.74,.42],[-.28,.68],[.24,.4],[.7,.44]].forEach(([x,h],i)=>{const boss=i===1,p=pose(x+.02*Math.sin(t*.8+i*2),.62,h,i%2?-1:1,0);d.person(p,boss&&tag,t+i);d.frame(p,boss&&tag?'Teacher':'Child',boss&&tag,boss&&tag)});
   const g=(u-2.3)/.9;if(g>0&&g<1)d.fade(1-g,()=>d.ring([-.28,.3],.06+g*.3,2));if(u>1.2&&u<3.4)d.dot(mix([.3,.9],[-.28,.3],smooth((u-1.2)/1.1)),7,1,1);d.text(tag?'Tagged by hand':'Everyone starts as a child',0,.78)}},
 // 14: the blur follows the head, and lingers when the person is lost
 {still:2,from:0,paths:[...poly(rect(-.96,-.84,1.92,1.6),1.2),L([-.96,-.66],[.96,-.66],.9),ring(-.88,-.75,.025,2,1)],
  act(t,d){const u=t%8,x=.42*Math.sin(t*.785),lost=u>4.6&&u<5.6,p=pose(x,.68,1.2,Math.cos(t*.785)>0?1:-1,1);if(!lost)d.person(p,0,t);
   if(!lost)held=p.head;const r=.17,q=held||p.head;if(lost)d.mosaic(q,r,t);d.path([...rect(q[0]-r,q[1]-r,2*r,2*r),[q[0]-r,q[1]-r]],2);d.text(lost?'Person lost, blur stays':'Blur follows the head',0,.9,'center',lost)}},
 // FotGenie story, 15: form comes from the five matches before the one being predicted
 {still:3,from:.4,paths:[...FORM.flatMap((_,i)=>poly(rect(-.98+i*.29,-.14,.22,.28),1.5)),L([-1,.34],[1,.34],.8)],
  act(t,d){const T=11,u=t%T,o=Math.min(1,(T-u)/.5),s=smooth((u-5)/1.1),x=-1.01+.29*s,played=i=>i<5||(i===5&&u>3.8)||(i===6&&u>8.6),next=u<4.6?5:6;
   d.fade(o,()=>{d.fill(rect(x,-.18,1.44,.36),.13);d.path([...rect(x,-.18,1.44,.36),[x,-.18]],2);
    FORM.forEach((r,i)=>d.text(played(i)?r:'?',-.87+i*.29,0,'center',i===next));
    d.text('Last five matches',x+.72,-.3);const k=-.87+next*.29;if(u<4.6||u>6){const g=.02+.01*Math.sin(u*5);d.path([...rect(k-.11-g,-.14-g,.22+2*g,.28+2*g),[k-.11-g,-.14-g]],2.5)}
    d.text(u>3.8&&u<5?'Match played':u>8.6?'Match played':'Only what came before',0,.52,'center',u>3.8&&u<5||u>8.6)})}},
 // 16: many trees, averaged into three chances
 {still:7,from:2.2,paths:[...[-.8,-.4,0,.4,.8].flatMap(x=>[L([x,-.92],[x-.1,-.74],1.3),L([x,-.92],[x+.1,-.74],1.3),L([x-.1,-.74],[x-.15,-.56],1),L([x-.1,-.74],[x-.05,-.56],1),L([x+.1,-.74],[x+.05,-.56],1),L([x+.1,-.74],[x+.15,-.56],1),disc(x,-.92,.022,2)]),...[-.62,0,.62].map(x=>L([x-.22,.66],[x+.22,.66],2.2))],
  act(t,d){const T=12,u=t%T,o=Math.min(1,(T-u)/.5),n=[0,0,0];d.fade(o,()=>{VOTES.forEach((v,i)=>{const at=.1+i*.17,k=clamp((u-at)/1),row=n[v]++;if(u<at)return;const X=-.62+v*.62,end=[X-.15+(row%4)*.1,.6-Math.floor(row/4)*.1],from=[-.8+(i*3%5)*.4+(i%4)*.1-.15,-.56];d.dot([lerp(from[0],end[0],smooth(k)),lerp(from[1],end[1],k*k)],6)});
    ['Home win','Draw','Away win'].forEach((s,i)=>d.text(s,-.62+i*.62,.78,'center',i===0&&u>8))})}},
 // 17: the market price against the range the football suggests
 {still:1.6,from:.9,paths:[L([-1,.2],[1,.2],1.8),...Array.from({length:11},(_,i)=>L([-1+i*.2,.2],[-1+i*.2,.27],1.2)),...poly(rect(-.3,-.1,.72,.3),2)],
  act(t,d){const T=10.5,u=t%T,x=u<3?-.68:u<7?lerp(lerp(-.68,.06,smooth((u-3)/1)),.74,smooth((u-6)/1)):lerp(.74,-.68,smooth((u-9.5)/1)),out=x<-.3?'Undervalued':x>.42?'Overvalued':'In range';
   d.fill(rect(-.3,-.1,.72,.3),out==='In range'?.3:.14);d.text('What the football suggests',.06,-.2);d.line([x,.2],[x,.4],2);d.dot([x,.2],8+Math.sin(u*4));d.text('Market price',x,.48);d.text(out,x,.6,'center',1);d.text('Lower',-1,-.02,'left');d.text('Higher',1,-.02,'right')}},
 // 18: saved before kick-off, then checked. One hit, one miss
 {still:5,from:1.4,paths:[L([-1,.1],[1,.1],1.8),...[-.72,0,.72].map(x=>L([x,-.1],[x,.3],2)),...poly(rect(-.94,-.56,.44,.3),1.6),...poly(rect(.5,-.56,.44,.3),1.6)],
  act(t,d){const T=7,u=t%T,miss=Math.floor(t/T)%2===1,o=Math.min(1,(T-u)/.5),x=lerp(-.96,.72,clamp(u/3.6)),done=u>3.7;
   ['Saved','Kick-off','Full time'].forEach((s,i)=>d.text(s,-.72+i*.72,.42));d.text('Forecast',-.72,-.66);d.text('Result',.72,-.66);
   d.fade(o,()=>{d.line([-.96,.1],[x,.1],3);d.dot([x,.1],8);if(u>.5){d.text('Home win',-.72,-.41,'center',1);d.fade(1-(u-.5)/.8,()=>d.ring([-.72,.1],.05+(u-.5)*.14,2))}
    if(done){d.text(miss?'Draw':'Home win',.72,-.41,'center',1);const k=clamp((u-3.9)/.45);if(k>0){if(miss){d.line([-.1,-.51],mix([-.1,-.51],[.1,-.31],clamp(k*2)),4);if(k>.5)d.line([.1,-.51],mix([.1,-.51],[-.1,-.31],k*2-1),4)}else{d.line([-.12,-.41],mix([-.12,-.41],[-.03,-.31],clamp(k*2)),4);if(k>.5)d.line([-.03,-.31],mix([-.03,-.31],[.13,-.52],k*2-1),4)}}
     d.text(miss?'Missed, and still shown':'Called it',0,.72,'center',1)}})}}];

let old=-1,oldT=0,held=null,W=0,H=0,S=1,ox=0,oy=0,dpr=1,N=0,X,Y,VX,VY,TX,TY,HOT,K,cur=0,since=0,mx=-1e4,my=-1e4,ink='#000',hot='#f00',paper='#fff',raf=0,last=0,time=0,seen=true;
const sets=[];
function letters(){const o=document.createElement('canvas');o.width=440;o.height=300;const g=o.getContext('2d',{willReadFrequently:true});g.font='600 270px "Funnel Display",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('WZ',220,160,430);
 const d=g.getImageData(0,0,440,300).data,a=[];for(let y=0;y<300;y+=2)for(let x=0;x<440;x+=2)if(d[(y*440+x)*4+3]>128)a.push([(x-220)/215,(y-150)/215]);return a}
function build(){sets.length=0;const a=letters();sets.push(Array.from({length:N},()=>{const p=a[Math.random()*a.length|0]||[0,0];return[p[0]+Math.random()*.008,p[1]+Math.random()*.008,Math.random()<.05?1:0]}));
 for(const s of scenes.slice(1)){const tot=s.paths.reduce((q,p)=>q+p.len,0),out=[];let acc=0;
  for(const p of s.paths){const m=Math.round((acc+p.len)/tot*N)-Math.round(acc/tot*N);acc+=p.len;for(let i=0;i<m;i++){const q=p.at((i+.5)/m);out.push([q[0]+(Math.random()-.5)*.012,q[1]+(Math.random()-.5)*.012,p.hot])}}
  while(out.length<N)out.push(out[0]);for(let i=N-1;i>0;i--){const j=Math.random()*(i+1)|0;[out[i],out[j]]=[out[j],out[i]]}sets.push(out)}}
function aim(){const s=sets[cur];for(let i=0;i<N;i++){TX[i]=ox+s[i][0]*S;TY[i]=oy+s[i][1]*S;HOT[i]=s[i][2]}}
function colours(){const s=getComputedStyle(cv),e=document.createElement('i');cv.parentNode.append(e);e.style.color='var(--ink)';ink=getComputedStyle(e).color;e.style.color='var(--hot)';hot=getComputedStyle(e).color;e.style.color='var(--bg)';paper=getComputedStyle(e).color;e.remove();if(quiet())frame()}
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||(w===W&&h===H))return;const first=!W;W=w;H=h;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;ox=W/2;oy=H/2;S=Math.min(W*.44,H*.46);
 const n=W<560?1500:2800;if(n!==N){N=n;[X,Y,VX,VY,TX,TY,K]=Array.from({length:7},()=>new Float32Array(N));HOT=new Uint8Array(N);for(let i=0;i<N;i++){X[i]=Math.random()*W;Y[i]=Math.random()*H;K[i]=.018+Math.random()*.035}build()}
 aim();if(quiet()){X.set(TX);Y.set(TY);frame()}}

// drawing helpers for the moving parts, in scene units
let al=1;const px=p=>[ox+p[0]*S,oy+p[1]*S];
const d={
 dot(p,r,big,plain){const q=px(p);c.globalAlpha=al;c.fillStyle=plain?ink:hot;c.beginPath();c.arc(q[0],q[1],r*(S>220?1:.75),0,TAU);c.fill()},
 fade(o,fn){const a=al;al*=Math.max(0,Math.min(1,o));fn();al=a},
 ball(p){const q=px(p),r=S>220?6.5:5;c.globalAlpha=al;c.fillStyle=hot;c.strokeStyle=paper;c.lineWidth=2;c.beginPath();c.arc(q[0],q[1],r,0,TAU);c.fill();c.stroke()},
 line(a,b,w){d.path([a,b],w)},
 path(p,w){c.globalAlpha=al;c.strokeStyle=hot;c.lineWidth=w;c.lineJoin='round';c.beginPath();p.forEach((q,i)=>{q=px(q);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke()},
 ring(p,r,w){const q=px(p);c.globalAlpha=al;c.strokeStyle=hot;c.lineWidth=w;c.beginPath();c.arc(q[0],q[1],r*S,0,TAU);c.stroke()},
 area(p,a){c.globalAlpha=al*a;c.fillStyle=hot;c.beginPath();p.forEach((q,i)=>{q=px(q);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.fill();c.globalAlpha=al;d.path([...p,p[0]],2)},
 fill(p,a){c.globalAlpha=al*a;c.fillStyle=hot;c.beginPath();p.forEach((q,i)=>{q=px(q);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.fill()},
 camera(p,to,on){const q=px(p),r=px(to),u=S*.05;c.save();c.globalAlpha=al;c.translate(q[0],q[1]);c.fillStyle=ink;c.fillRect(-u*1.2,-u*1.5,u*.35,u*2.2);c.rotate(Math.atan2(r[1]-q[1],r[0]-q[0]));c.beginPath();c.roundRect(-u,-u*.55,u*2,u*1.1,u*.25);c.fill();c.fillRect(u*.9,-u*.38,u*.4,u*.76);c.fillStyle=hot;if(on){c.beginPath();c.arc(-u*.5,0,u*.2,0,TAU);c.fill()}c.restore()},
 // joints and bones, with the face blurred into blocks
 person(o,plain,t){const w=S*o.h*.05,col=plain?ink:hot;c.save();c.globalAlpha=al;c.strokeStyle=c.fillStyle=col;c.lineCap=c.lineJoin='round';c.lineWidth=Math.max(2,w);
  for(const l of[...o.legs,...o.arms,[o.hip,o.neck]]){c.beginPath();l.forEach((q,i)=>{q=px(q);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke()}
  for(const q of[o.hip,o.neck,...o.legs.flatMap(l=>l.slice(1)),...o.arms.flatMap(l=>l.slice(1))]){const m=px(q);c.fillStyle=paper;c.beginPath();c.arc(m[0],m[1],Math.max(1.6,w*.75),0,TAU);c.fill();c.fillStyle=col;c.beginPath();c.arc(m[0],m[1],Math.max(1.1,w*.45),0,TAU);c.fill()}
  const q=px(o.head),r=S*o.h*(plain?.095:.12),b=r*2/4;c.beginPath();c.arc(q[0],q[1],r,0,TAU);c.clip();c.fillStyle=paper;c.fillRect(q[0]-r,q[1]-r,r*2,r*2);c.fillStyle=col;for(let i=0;i<16;i++){c.globalAlpha=al*(.5+.35*Math.sin(i*2.4+Math.floor(t*4+i*.37)*1.7));c.fillRect(q[0]-r+(i%4)*b,q[1]-r+(i>>2)*b,b+.5,b+.5)}c.restore()},
 // the tracker's corner brackets and label
 frame(o,s,plain,on){const a=px([o.hip[0]-o.h*.3,o.top-.02]),b=px([o.hip[0]+o.h*.3,o.top+o.h*1.02+.03]),m=(b[0]-a[0])*.24;c.globalAlpha=al*(on?1:.65);c.strokeStyle=plain?ink:hot;c.lineWidth=on?2.5:1.5;c.beginPath();for(const[x,y,i,j]of[[a[0],a[1],1,1],[b[0],a[1],-1,1],[b[0],b[1],-1,-1],[a[0],b[1],1,-1]]){c.moveTo(x+i*m,y);c.lineTo(x,y);c.lineTo(x,y+j*m)}c.stroke();d.text(s,o.hip[0],o.top-.02-11/S,'center',!plain)},
 mosaic(p,r,t){const q=px(p),R=r*S*.55,b=R/2;c.fillStyle=hot;for(let i=0;i<16;i++){c.globalAlpha=al*(.35+.25*Math.sin(i*2.4+Math.floor(t*2+i*.4)));c.fillRect(q[0]-R+(i%4)*b,q[1]-R+(i>>2)*b,b+.5,b+.5)}},
 text(s,x,y,align='center',on){const q=px([x,y]);c.globalAlpha=al;c.fillStyle=on?hot:ink;c.font='500 14px "Funnel Sans",system-ui,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(s,q[0],q[1])},
 box([x,y,w,h,s],k,o){const a=al;al*=o;const p=rect(x,y,w,h),per=2*(w+h)*S;c.save();c.setLineDash([per*k,per]);d.path([...p,p[0]],2);c.restore();
  if(k===1){const q=px([x,y]);c.font='600 13px "Funnel Sans",system-ui,sans-serif';const m=c.measureText(s).width+12;c.globalAlpha=al;c.fillStyle=hot;c.fillRect(q[0]-1,q[1]-20,m,20);c.fillStyle='#fff';if(document.documentElement&&dark())c.fillStyle='#0f0f0f';c.textAlign='left';c.textBaseline='middle';c.fillText(s,q[0]+5,q[1]-9)}al=a},
 robot(p,a,k){const q=px(p),u=S*.058*k;c.save();c.globalAlpha=al;c.translate(q[0],q[1]);c.rotate(a);c.fillStyle=ink;for(const s of[-1,1])c.fillRect(-u*.75,s*u*1.02-u*.2,u*1.1,u*.4);c.fillStyle=hot;c.beginPath();c.roundRect(-u*1.3,-u*.85,u*2.6,u*1.7,u*.4);c.fill();c.fillStyle=dark()?'#0f0f0f':'#fff';c.beginPath();c.arc(u*.75,-u*.35,u*.2,0,TAU);c.arc(u*.75,u*.35,u*.2,0,TAU);c.fill();c.restore()}};
const dark=()=>/^rgb\(2[34]/.test(ink);

function frame(){c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);const sz=S>220?2:1.6;
 for(const h of[0,1]){c.globalAlpha=h?.85:.8;c.fillStyle=h?hot:ink;for(let i=0;i<N;i++)if(HOT[i]===h)c.fillRect(X[i],Y[i],sz,sz)}
 const s=scenes[cur],wait=s.from===undefined?.9:.2;
 // the figures of the scene being left fade out instead of vanishing
 if(!quiet()&&old>=0&&since<.25){al=1-since/.25;scenes[old].act(oldT+since,d)}
 al=quiet()?1:Math.max(0,Math.min(1,(since-wait)/(wait>.5?.6:.3)));if(al>0)s.act(quiet()?s.still||3.2:(s.from||0)+since-wait,d);c.globalAlpha=1}
function tick(now){raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;time+=dt;since+=dt;const f=dt*60,damp=Math.pow(scenes[cur].from===undefined?.84:.74,f),wave=cur===0?S*.02:0,R=Math.min(90,W*.14),pull=scenes[cur].from===undefined?1:2.6;
 for(let i=0;i<N;i++){const tx=TX[i],ty=TY[i]+(wave?wave*Math.sin(tx*.012+time*1.8):0);VX[i]+=(tx-X[i])*K[i]*pull*f;VY[i]+=(ty-Y[i])*K[i]*pull*f;
  const dx=X[i]-mx,dy=Y[i]-my,q=dx*dx+dy*dy;if(q<R*R&&q>.01){const r=Math.sqrt(q),g=(1-r/R)*2.6*f;VX[i]+=dx/r*g;VY[i]+=dy/r*g}
  VX[i]*=damp;VY[i]*=damp;X[i]+=VX[i]*f;Y[i]+=VY[i]*f}
 frame();run()}
function run(){if(!raf&&seen&&!quiet()&&!document.hidden)raf=requestAnimationFrame(tick)}
function show(n){if(n===cur||!N)return;const q=scenes[cur],w=q.from===undefined?.9:.2;old=since>w+.2?cur:-1;oldT=(q.from||0)+since-w;cur=n;since=0;aim();if(quiet()){X.set(TX);Y.set(TY);frame();return}
 const j=scenes[n].from===undefined?9:3;for(let i=0;i<N;i++){VX[i]+=(Math.random()-.5)*j;VY[i]+=(Math.random()-.5)*j}run()}

const ro=new ResizeObserver(size);ro.observe(cv);
const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;last=performance.now();run()});io.observe(cv);
document.addEventListener('visibilitychange',()=>{last=performance.now();run()});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
// a mouse resting on the drawing must not leave a hole in it while the page scrolls
addEventListener('scroll',()=>{mx=my=-1e4},{passive:true});
for(const n of['pointerleave','pointercancel','pointerup'])cv.addEventListener(n,()=>{mx=my=-1e4});
const mo=new MutationObserver(colours);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',colours);
const settle=()=>{if(quiet()){X.set(TX);Y.set(TY);frame()}else{last=performance.now();run()}};still.addEventListener('change',settle);
colours();size();run();document.fonts?.load('600 270px "Funnel Display"').then(()=>{if(N){build();aim();if(quiet()){X.set(TX);Y.set(TY);frame()}}}).catch(()=>{});
return{show,still,pause(v){halted=v;settle()},get paused(){return halted}}})();

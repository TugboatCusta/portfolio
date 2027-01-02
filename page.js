{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=field.still;

// fixed lists
$('#pick').innerHTML=$('#pick2').innerHTML=PROJECTS.map((p,i)=>`<a href="#${p.id}" data-i="${i+1}">${p.name}</a>`).join('');
$('#more').innerHTML=MORE.map((m,i)=>`<li><h3><button aria-expanded="false" aria-controls="m${i}"><b>${m.name}</b><span>${m.line}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></h3><div class="fold" id="m${i}"><div><p>${m.text}</p><div class="gal" data-pictures="${m.id}"></div>${m.url?`<p class="tech">${m.tech}</p><a class="u" target="_blank" rel="noopener" href="${m.url}">Read the code</a>`:`<p class="tech">${m.tech}. Private code.</p>`}</div></div></li>`).join('');
$('#skills').innerHTML=Object.keys(SKILLS).map(s=>`<button aria-pressed="false">${s}</button>`).join('');

$('#more').addEventListener('click',e=>{const b=e.target.closest('h3>button');if(!b)return;const li=b.closest('li'),on=!li.classList.contains('open');$$('.open',$('#more')).forEach(x=>{x.classList.remove('open');$('button',x).setAttribute('aria-expanded',false)});li.classList.toggle('open',on);b.setAttribute('aria-expanded',on)});

const say=b=>{$$('#skills button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});const u=b&&SKILLS[b.textContent];$('#used').textContent=u?'Used in '+(u.length>1?u.slice(0,-1).join(', ')+' and '+u.at(-1):u[0])+'.':'Pick a skill to see where I used it.'};
for(const t of['click','focusin','pointerover'])$('#skills').addEventListener(t,e=>{const b=e.target.closest('button');if(b)say(b)});
$('#skills').addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')say(null)});

// word reveal on headings; without script or with reduced motion they are simply there
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pre');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
if(!calm.matches)$$('.r:not(.bars,.stop)').forEach(h=>{h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ')});
const reveal=root=>{if(!calm.matches)$$('.r',root).forEach(h=>{h.classList.add('pre');void h.offsetWidth;seen.observe(h)})};

// scroll: which scene is in view, nav marker, progress
const players=[],zoom=$('#zoom'),views=$$('.view'),field$=$('#field'),still=$('#still'),picks=$$('#pick a'),links=$$('nav a'),ink=$('#ink');
let view=null,blocks=[],active=0,demo=0,queued=false,hold=0,due=0,shown=0;
const paint=n=>{field.show(n);picks.forEach((b,i)=>b.classList.toggle('on',i+1===n))};
function scroll(){queued=false;if(!view)return;const vh=innerHeight,max=document.documentElement.scrollHeight-vh,line=innerWidth<=860?vh*.72:vh*.55;
 $('header').classList.toggle('top0',view.id==='home'&&$('h1',view).getBoundingClientRect().bottom>70);
 $('#bar').style.transform=`scaleX(${scrollY/Math.max(1,max)})`;
 let n=0;blocks.forEach((b,i)=>{if(b.getBoundingClientRect().top<line)n=i});
 if(n!==active){active=n;demo=0}
 const s=+blocks[n].dataset.scene||demo;
 // while scrolling past several sections, wait for the one the visitor stops near instead of starting every drawing on the way
 clearTimeout(due);if(s===shown||!shown||calm.matches)paint(shown=s);else due=setTimeout(()=>paint(shown=s),90);
 const end=scrollY>=max-4||$('#contact').getBoundingClientRect().top<vh*.5,on=end?'#contact':view.id!=='home'?'#projects':$('#background').getBoundingClientRect().top<line?'#about':$('.intro').getBoundingClientRect().top<line?'#projects':$('#about').getBoundingClientRect().top<line?'#about':'';
 let a=null;links.forEach(l=>{const y=l.hash===on;l.classList.toggle('on',y);if(y)a=l;if(l.hash==='#projects')view.id==='projects'?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current')});
 ink.style.transform=a?`translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth/100})`:ink.style.transform.replace(/ ?scaleX.*|^$/,' scaleX(0)')}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(scroll)}},{passive:true});addEventListener('resize',scroll);document.fonts?.ready.then(scroll);

// Back only moves between pages. Links within a page replace the history entry, links to another page add one,
// so this button and the browser's own do the same thing. Each entry remembers:
// n its place in the visit, v its page (#contact is on all of them), y the scroll position, link the link pressed on leaving, from the page before it and k how many steps back that is
const backBtn=$('#back'),hashLinks=()=>$$('a[href^="#"]');let at=null,saving=0,busy=0;
try{history.scrollRestoration='manual'}catch{}
const write=(how,s,hash=location.hash)=>{at={...s,v:pageOf(target(hash)).id};if(how==='replace'&&s.v)at.v=s.v;s=at;try{history[how+'State'](s,'',hash||location.pathname+location.search)}catch{}};
const keep=o=>{clearTimeout(saving);if(at)write('replace',{...at,y:scrollY,...o})};
addEventListener('scroll',()=>{clearTimeout(saving);saving=setTimeout(keep,250)},{passive:true});
const target=hash=>{try{return document.getElementById(decodeURIComponent(hash.slice(1)))}catch{return null}},pageOf=el=>el?.closest('.view')||(el&&view)||views[0];
// where Back leads when the page was opened directly: a story belongs to its project, the projects page to the main page
const parent=()=>view.dataset.up||(view.id==='home'?'':'#home');
const ease='cubic-bezier(.2,.8,.2,1)',move=(el,frames,ms,o)=>calm.matches?null:el.animate(frames,{duration:ms,easing:ease,...o});
// the button slides in, resizes and rolls its words when the destination changes, and slides out when there is nowhere left to go
let going=null;
const label=()=>{const v=at.from?document.getElementById(at.from):parent()&&pageOf(target(parent())),w=$('span',backBtn);
 if(!v){if(backBtn.hidden||going)return;going=move(backBtn,[{opacity:1,transform:'none'},{opacity:0,transform:'translateX(-28px)'}],200);if(!going)backBtn.hidden=true;else going.onfinish=()=>{going=null;backBtn.hidden=true};return}
 if(going){going.cancel();going=null}
 const text='Back to '+v.dataset.name;
 if(backBtn.hidden){w.textContent=text;backBtn.hidden=false;return}
 if(text===w.textContent)return;
 const from=backBtn.offsetWidth;w.textContent=text;const to=backBtn.offsetWidth;
 move(backBtn,[{width:from+'px'},{width:to+'px'}],450);move(w,[{opacity:0,transform:'translateY(100%)'},{opacity:1,transform:'none'}],450)};
const enter=(to,back)=>$$('.text,.all,.band',to).forEach(x=>move(x,[{opacity:0,transform:`translateX(${back?-90:90}px)`},{opacity:1,transform:'none'}],650));

// the pages share one dot field: the canvas moves to the page being opened, so the dots rearrange on the way
function open(back){const el=target(location.hash),to=document.getElementById(at.v)||pageOf(el),first=!view,again=at.y!==undefined;
 if(zoom.open)zoom.close();players.forEach(v=>v.stop());
 if(to!==view){view=to;views.forEach(v=>v.hidden=v!==to);$('.pin',to).append(field$,still);blocks=$$('[data-scene]',to);active=0;demo=0;reveal(to);
  if(!first){enter(to,back);if(!again){const h=$('h1',to);h.tabIndex=-1;h.focus({preventScroll:true})}}
  // a page seen before opens where it was left, and the link that was pressed gets a nudge
  if(again){scrollTo({top:at.y,behavior:'instant'});const a=hashLinks()[at.link];if(a&&back){a.focus({preventScroll:true});if(!a.closest('header'))move(a,[{transform:'none'},{transform:'translateX(10px)',color:'var(--hot)',offset:.35},{transform:'none'}],800,{delay:380})}}
  else if(!el||el===to)scrollTo({top:0,behavior:'instant'});else el.scrollIntoView({behavior:'instant'})}
 else if(again)scrollTo({top:at.y});else if(el===to||!el)scrollTo({top:0});else el.scrollIntoView();
 label();scroll()}
// the browser's back and forward buttons, or an address typed by hand
addEventListener('popstate',()=>{busy=0;clearTimeout(saving);const was=at,s=history.state;
 if(s?.n!==undefined)at=s;else if(pageOf(target(location.hash))!==view)write('replace',{n:was.n+1,from:view.id,k:1});else write('replace',{n:was.n+1,from:was.from,k:was.k&&was.k+1});
 open(at.n<was.n)});
at=history.state?.n!==undefined?history.state:null;if(!at)write('replace',{n:0});
const spot=at.y;open();if(spot!==undefined){const settle=()=>{if(at.y===spot||Math.abs(at.y-scrollY)<2)scrollTo({top:spot,behavior:'instant'})};requestAnimationFrame(settle);document.fonts?.ready.then(settle)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a?.id==='skip'){e.preventDefault();const h=$('h1',view);h.tabIndex=-1;h.focus();return}if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();const {y,link,...here}=at;clearTimeout(saving);
 if(pageOf(target(a.hash))===view)write('replace',here,a.hash);else{keep({link:hashLinks().indexOf(a)});write('push',{n:at.n+1,from:view.id,k:1},a.hash)}
 open()});
backBtn.addEventListener('click',()=>{if(Date.now()<busy)return;busy=Date.now()+400;move($('svg',backBtn),[{transform:'none'},{transform:'translateX(-12px)',opacity:0,offset:.45},{transform:'translateX(12px)',opacity:0,offset:.46},{transform:'none',opacity:1}],480);
 if(at.from){keep();history.go(-at.k)}else if(parent()){clearTimeout(saving);write('replace',{n:at.n},parent());open(true)}});
$('#up').addEventListener('click',()=>scrollTo({top:0}));

// pause button on the drawings; the choice is remembered
const halt=v=>{field.pause(v);document.body.classList.toggle('halt',v);still.ariaLabel=still.title=v?'Play animations':'Pause animations';try{localStorage.setItem('halt',v?1:'')}catch{}};
try{if(localStorage.getItem('halt'))halt(true)}catch{}still.addEventListener('click',()=>halt(!field.paused));

// at the top of the main page, the field plays through the projects by itself
setInterval(()=>{if(view!==views[0]||active||calm.matches||field.paused||document.hidden||Date.now()<hold)return;demo=(demo+1)%(PROJECTS.length+1);paint(shown=demo)},5200);
$('#pick').addEventListener('pointerover',e=>{const b=e.target.closest('a');if(b&&e.pointerType==='mouse'&&!active){demo=+b.dataset.i;hold=Date.now()+6000;paint(shown=demo)}});

// a YouTube video: shows its picture first and loads the player only when pressed
// YouTube refuses to play inside a page opened straight from a file, and some hosts block players, so those get a link instead
function video({youtube,caption}){const box=document.createElement('div'),url='https://www.youtube.com/watch?v='+youtube;box.className='vid';
 const el=(tag,o)=>Object.assign(document.createElement(tag),o);
 const link=()=>{const w=el('p',{textContent:'This video can’t play here.'});w.append(el('a',{className:'u',href:url,target:'_blank',rel:'noopener',textContent:'Watch it on YouTube'}));box.replaceChildren(w)};
 const play=()=>{if(location.protocol==='file:')return link();
  const f=el('iframe',{title:caption,allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowFullscreen:true,referrerPolicy:'strict-origin-when-cross-origin',src:`https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0&playsinline=1`});
  const blocked=e=>{if(/^(frame|child|default)-src/.test(e.effectiveDirective)&&f.isConnected)link()};document.addEventListener('securitypolicyviolation',blocked);setTimeout(()=>document.removeEventListener('securitypolicyviolation',blocked),4000);
  box.replaceChildren(f);f.focus()};
 const stop=()=>{if(!box.firstChild||box.firstChild.tagName==='IFRAME'){const b=el('button',{type:'button',ariaLabel:'Play video: '+caption}),m=el('img',{alt:'',loading:'lazy'});m.onerror=()=>m.remove();m.src=`https://i.ytimg.com/vi/${youtube}/hqdefault.jpg`;b.append(m);b.insertAdjacentHTML('beforeend','<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg></i>');b.addEventListener('click',play);box.replaceChildren(b)}};
 stop();return{box,stop}}

// picture galleries: swipe, arrow keys or buttons; click a picture to enlarge it
const arrow=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
// a big project gets its gallery as soon as PICTURES has its id
PROJECTS.forEach((p,i)=>{if(PICTURES[p.id])$$(`article[data-scene="${i+1}"]`).forEach(a=>{if(!$('[data-pictures]',a))$('.tech',a).insertAdjacentHTML('beforebegin',`<div class="gal" data-pictures="${p.id}"></div>`)})});
$$('.gal').forEach(g=>{const film=g.dataset.videos,set=(film?VIDEOS[film]:PICTURES[g.dataset.pictures])||[];if(!set.length)return g.remove();g.classList.toggle('tall',set.every(x=>x.tall));g.classList.toggle('one',set.length<2);
 g.innerHTML='<div class="frame"><button aria-label="Previous '+(film?'video':'picture')+'">'+arrow('M15 5l-7 7 7 7')+'</button><div class="track" tabindex="0" role="group" aria-label="'+(film?'Videos':'Pictures')+'"></div><button aria-label="Next '+(film?'video':'picture')+'">'+arrow('M9 5l7 7-7 7')+'</button></div><div class="ctl"><p aria-live="polite"></p><span></span></div>';
 const track=$('.track',g),[prev,next]=$$('.frame>button',g);let at=-1;
 set.forEach((x,i)=>{if(film){const v=video(x);players.push(v);return track.append(v.box)}const b=document.createElement('button'),m=new Image();b.tabIndex=-1;b.setAttribute('aria-label','Enlarge picture '+(i+1));m.alt=x.caption;if(x.w){m.width=x.w;m.height=x.h}if(i||g.closest('.fold'))m.loading='lazy';m.src=x.src;b.append(m);track.append(b);
  b.addEventListener('click',()=>{const z=$('img',zoom);z.src=x.src;z.alt=x.caption;z.style.width=`min(1100px,94vw,${Math.round(m.naturalWidth*1.3)}px)`;zoom.showModal()})});
 const go=i=>track.scrollTo({left:Math.max(0,Math.min(set.length-1,i))*track.clientWidth,behavior:calm.matches?'auto':'smooth'});
 const sync=()=>{const i=track.clientWidth?Math.round(track.scrollLeft/track.clientWidth):0;if(i===at)return;if(film&&at>=0)players.forEach(v=>v.stop());at=i;$('.ctl p',g).textContent=set[i].caption;$('.ctl span',g).textContent=`${i+1} of ${set.length}`;prev.disabled=i===0;next.disabled=i===set.length-1};
 track.addEventListener('scroll',sync,{passive:true});prev.addEventListener('click',()=>go(at-1));next.addEventListener('click',()=>go(at+1));
 track.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(at+d)}else if(e.key==='Enter'&&e.target===track)($('button',track.children[at])||track.children[at]).click()});
 if(set.length<2)$$('.frame>button,.ctl span',g).forEach(x=>x.hidden=true);sync()});
$$('.shot').forEach(b=>b.addEventListener('click',()=>{const z=$('img',zoom),m=$('img',b);z.src=m.src;z.alt=m.alt;z.style.width=`min(1100px,94vw,${Math.round(m.getAttribute('width')*1.3)}px)`;zoom.showModal()}));
zoom.addEventListener('click',()=>zoom.close());

// email letters rise under the pointer
const mail=$('#mail'),addr=mail.textContent;mail.innerHTML=[...addr].map(ch=>`<span aria-hidden="true">${ch}</span>`).join('');const ls=$$('span',mail);
let mids=[];mail.addEventListener('pointerenter',()=>{mids=ls.map(s=>{const r=s.getBoundingClientRect();return r.left+r.width/2})});
mail.addEventListener('pointermove',e=>{if(calm.matches||e.pointerType!=='mouse')return;ls.forEach((s,i)=>{const g=Math.exp(-(((e.clientX-mids[i])/70)**2));s.style.transform=`translateY(${-g*.22}em)`})});
mail.addEventListener('pointerleave',()=>ls.forEach(s=>s.style.transform=''));
const copy=$('#copy');copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(addr);copy.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents(mail);getSelection().removeAllRanges();getSelection().addRange(r);copy.textContent='Selected, press copy'}setTimeout(()=>copy.textContent='Copy email',2200)});
}

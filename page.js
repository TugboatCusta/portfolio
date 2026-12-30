{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=field.still;

// fixed lists
$('#pick').innerHTML=$('#pick2').innerHTML=PROJECTS.map((p,i)=>`<a href="#${p.id}" data-i="${i+1}">${p.name}</a>`).join('');
$('#more').innerHTML=MORE.map((m,i)=>`<li><button aria-expanded="false" aria-controls="m${i}"><h3>${m.name}</h3><span>${m.line}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button><div class="fold" id="m${i}"><div><p>${m.text}</p><div class="gal" data-pictures="${m.id}"></div>${m.url?`<p class="tech">${m.tech}</p><a class="u" target="_blank" rel="noopener" href="${m.url}">Read the code</a>`:`<p class="tech">${m.tech}. Private code.</p>`}</div></div></li>`).join('');
$('#skills').innerHTML=Object.keys(SKILLS).map(s=>`<button aria-pressed="false">${s}</button>`).join('');

$('#more').addEventListener('click',e=>{const b=e.target.closest('li>button');if(!b)return;const li=b.parentNode,on=!li.classList.contains('open');$$('.open',$('#more')).forEach(x=>{x.classList.remove('open');$('button',x).setAttribute('aria-expanded',false)});li.classList.toggle('open',on);b.setAttribute('aria-expanded',on)});

const say=b=>{$$('#skills button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});const u=b&&SKILLS[b.textContent];$('#used').textContent=u?'Used in '+(u.length>1?u.slice(0,-1).join(', ')+' and '+u.at(-1):u[0])+'.':'Pick a skill to see where I used it.'};
for(const t of['click','focusin','pointerover'])$('#skills').addEventListener(t,e=>{const b=e.target.closest('button');if(b)say(b)});
$('#skills').addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')say(null)});

// word reveal on headings; without script or with reduced motion they are simply there
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pre');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
if(!calm.matches)$$('.r:not(.bars,.stop)').forEach(h=>{h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ')});
const reveal=root=>{if(!calm.matches)$$('.r',root).forEach(h=>{h.classList.add('pre');void h.offsetWidth;seen.observe(h)})};

// scroll: which scene is in view, nav marker, progress
const players=[],zoom=$('#zoom'),views=$$('.view'),field$=$('#field'),picks=$$('#pick a'),links=$$('nav a'),ink=$('#ink');
let view=null,blocks=[],active=0,demo=0,queued=false,hold=0;
const paint=n=>{field.show(n);picks.forEach((b,i)=>b.classList.toggle('on',i+1===n))};
function scroll(){queued=false;if(!view)return;const vh=innerHeight,max=document.documentElement.scrollHeight-vh,line=innerWidth<=860?vh*.72:vh*.55;
 $('header').classList.toggle('top0',view.id==='home'&&$('h1',view).getBoundingClientRect().bottom>70);
 $('#bar').style.transform=`scaleX(${scrollY/Math.max(1,max)})`;
 let n=0;blocks.forEach((b,i)=>{if(b.getBoundingClientRect().top<line)n=i});
 if(n!==active){active=n;demo=0}
 const s=+blocks[n].dataset.scene;paint(s||demo);
 const end=scrollY>=max-4||$('#contact').getBoundingClientRect().top<vh*.5,on=end?'#contact':view.id==='projects'?'#projects':$('#background').getBoundingClientRect().top<line?'#about':$('.intro').getBoundingClientRect().top<line?'#projects':$('#about').getBoundingClientRect().top<line?'#about':'';
 let a=null;links.forEach(l=>{const y=l.hash===on;l.classList.toggle('on',y);if(y)a=l;if(l.hash==='#projects')view.id==='projects'?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current')});
 ink.style.width=a?a.offsetWidth+'px':0;if(a)ink.style.transform=`translateX(${a.offsetLeft}px)`}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(scroll)}},{passive:true});addEventListener('resize',scroll);

// the trail of places a visitor left by clicking a link; Back returns to the latest one, at the same scroll position
const trail=[],backBtn=$('#back');let clicked=false;
try{history.scrollRestoration='manual'}catch{}
const place=()=>{let name='top';$$('[data-scene],.band',view).forEach(x=>{if(x.getBoundingClientRect().top<innerHeight*.55)name=x===blocks[0]?'top':$('h1,h2,h3',x).textContent});return name};
// heading is where a glide back is going, so a link pressed halfway there still remembers the real spot
let heading=null;['scrollend','wheel','touchmove','keydown'].forEach(e=>addEventListener(e,()=>heading=null,{passive:true}));
const leave=(link,soft)=>{trail.push({hash:location.hash,y:heading?heading.y:scrollY,view,name:heading?heading.name:place(),link,soft});heading=null;if(trail.length>40)trail.shift()};
const ease='cubic-bezier(.2,.8,.2,1)',move=(el,frames,ms,o)=>calm.matches?null:el.animate(frames,{duration:ms,easing:ease,...o});
// the button slides in, resizes and rolls its words when the destination changes, and slides out when there is nowhere left to go
let going=null;
const label=()=>{const t=trail.at(-1),w=$('span',backBtn);
 if(!t){if(backBtn.hidden||going)return;going=move(backBtn,[{opacity:1,transform:'none'},{opacity:0,transform:'translateX(-28px)'}],280,{easing:'ease-in'});if(!going)backBtn.hidden=true;else going.onfinish=()=>{going=null;backBtn.hidden=true};return}
 if(going){going.cancel();going=null}
 const text='Back to '+(t.view!==view?(t.view.id==='projects'?'projects page':'main page'):t.name);
 if(backBtn.hidden){w.textContent=text;backBtn.hidden=false;return}
 if(text===w.textContent)return;
 const from=backBtn.offsetWidth;w.textContent=text;const to=backBtn.offsetWidth;
 move(backBtn,[{width:from+'px'},{width:to+'px'}],450);move(w,[{opacity:0,transform:'translateY(100%)'},{opacity:1,transform:'none'}],450)};
// going back: glide there on the same page, or slide the earlier page in from the left; then nudge the link that was pressed
const restore=(t,swapped)=>{const far=Math.abs(scrollY-t.y),glide=!swapped&&!calm.matches;heading=glide&&far>1?t:null;scrollTo({top:t.y,behavior:glide?'smooth':'instant'});t.link?.focus({preventScroll:true});
 if(t.link&&!t.link.closest('header'))move(t.link,[{transform:'none'},{transform:'translateX(10px)',color:'var(--hot)',offset:.35},{transform:'none'}],800,{delay:glide?Math.min(900,250+far*.3):380})};
const enter=(to,back)=>$$('.text,.all,.band',to).forEach(x=>move(x,[{opacity:0,transform:`translateX(${back?-90:90}px)`},{opacity:1,transform:'none'}],650));

// two pages, one dot field: the canvas moves to the page being opened, so the dots rearrange on the way
function open(){let el,t=null;try{el=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}
 // the browser's own back button lands here too: if this is where the visitor last left from, put them back in that spot
 if(!clicked){const i=trail.findLastIndex(x=>!x.soft);if(i>=0&&trail[i].hash===location.hash){t=trail[i];trail.length=i}}
 clicked=false;if(zoom.open)zoom.close();players.forEach(v=>v.stop());
 const to=t?.view||el?.closest('.view')||(el&&view)||views[0],first=!view;
 if(to!==view){view=to;views.forEach(v=>v.hidden=v!==to);$('.pin',to).append(field$);blocks=$$('[data-scene]',to);active=0;demo=0;reveal(to);
  if(!first){enter(to,!!t);if(!t){const h=$('h1',to);h.tabIndex=-1;h.focus({preventScroll:true})}}
  if(t)restore(t,true);else if(!el||el===to)scrollTo({top:0,behavior:'instant'});else el.scrollIntoView({behavior:'instant'})}
 else if(t)restore(t);else if(el===to||!el)scrollTo({top:0});else el.scrollIntoView();
 label();scroll()}
addEventListener('hashchange',open);open();
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const same=a.hash===location.hash;leave(a,same);clicked=true;if(same){e.preventDefault();open()}});
backBtn.addEventListener('click',()=>{const t=trail.at(-1);if(!t)return;move($('svg',backBtn),[{transform:'none'},{transform:'translateX(-12px)',opacity:0,offset:.45},{transform:'translateX(12px)',opacity:0,offset:.46},{transform:'none',opacity:1}],480);if(t.soft){trail.pop();restore(t);label();return}
 history.back();setTimeout(()=>{if(trail.at(-1)===t)location.replace(t.hash||'#home')},500)});
$('#up').addEventListener('click',()=>scrollTo({top:0}));

// at the top of the main page, the field plays through the projects by itself
setInterval(()=>{if(view!==views[0]||active||calm.matches||document.hidden||Date.now()<hold)return;demo=(demo+1)%(PROJECTS.length+1);paint(demo)},5200);
$('#pick').addEventListener('pointerover',e=>{const b=e.target.closest('a');if(b&&e.pointerType==='mouse'&&!active){demo=+b.dataset.i;hold=Date.now()+6000;paint(demo)}});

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
 set.forEach((x,i)=>{if(film){const v=video(x);players.push(v);return track.append(v.box)}const b=document.createElement('button'),m=new Image();b.tabIndex=-1;b.setAttribute('aria-label','Enlarge picture '+(i+1));m.alt=x.caption;if(i||g.closest('.fold'))m.loading='lazy';m.src=x.src;b.append(m);track.append(b);
  b.addEventListener('click',()=>{const z=$('img',zoom);z.src=x.src;z.alt=x.caption;z.style.width=`min(1100px,94vw,${Math.round(m.naturalWidth*1.3)}px)`;zoom.showModal()})});
 const go=i=>track.scrollTo({left:Math.max(0,Math.min(set.length-1,i))*track.clientWidth,behavior:calm.matches?'auto':'smooth'});
 const sync=()=>{const i=track.clientWidth?Math.round(track.scrollLeft/track.clientWidth):0;if(i===at)return;if(film&&at>=0)players.forEach(v=>v.stop());at=i;$('.ctl p',g).textContent=set[i].caption;$('.ctl span',g).textContent=`${i+1} of ${set.length}`;prev.disabled=i===0;next.disabled=i===set.length-1};
 track.addEventListener('scroll',sync,{passive:true});prev.addEventListener('click',()=>go(at-1));next.addEventListener('click',()=>go(at+1));
 track.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(at+d)}else if(e.key==='Enter'&&e.target===track)($('button',track.children[at])||track.children[at]).click()});
 if(set.length<2)$$('.frame>button,.ctl span',g).forEach(x=>x.hidden=true);sync()});
zoom.addEventListener('click',()=>zoom.close());

// email letters rise under the pointer
const mail=$('#mail'),addr=mail.textContent;mail.innerHTML=[...addr].map(ch=>`<span aria-hidden="true">${ch}</span>`).join('');const ls=$$('span',mail);
mail.addEventListener('pointermove',e=>{if(calm.matches||e.pointerType!=='mouse')return;ls.forEach(s=>{const x=s.offsetLeft+mail.getBoundingClientRect().left-(mail.offsetParent===s.offsetParent?mail.offsetLeft:0)+s.offsetWidth/2,g=Math.exp(-(((e.clientX-x)/70)**2));s.style.transform=`translateY(${-g*.22}em)`})});
mail.addEventListener('pointerleave',()=>ls.forEach(s=>s.style.transform=''));
const copy=$('#copy');copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(addr);copy.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents(mail);getSelection().removeAllRanges();getSelection().addRange(r);copy.textContent='Selected, press copy'}setTimeout(()=>copy.textContent='Copy email',2200)});
}

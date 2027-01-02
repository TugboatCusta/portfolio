{
// the Meerkat story: the prototype's recording at the top
const $=(s,r=document)=>r.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)');

// the recording plays while it is on screen, unless the visitor paused it or prefers less motion
const loop=$('video.loop');let auto=false;loop.addEventListener('pause',()=>{if(auto&&loopIn)calmLoop=true});let loopIn=false,calmLoop=calm.matches;
new IntersectionObserver(e=>{loopIn=e.at(-1).isIntersecting;auto=true;if(!loopIn)loop.pause();else if(!calmLoop)loop.play().catch(()=>{})},{threshold:.35}).observe(loop);
}

/* Accessible, progressively enhanced proposal carousel. No external requests. */
(function(){
"use strict";
const root=document.querySelector("[data-pitch-carousel]");if(!root)return;
const slides=Array.from(root.querySelectorAll(".pitch-slide")),tabs=Array.from(root.querySelectorAll("[data-slide]")),dots=Array.from(root.querySelectorAll(".pitch-dots span")),rotate=root.querySelector("[data-rotate]"),region=root.querySelector("[data-pitch-slides]"),count=root.querySelector("[data-pitch-count]");if(slides.length!==tabs.length||!rotate||!region)return;
const reduce=window.matchMedia("(prefers-reduced-motion: reduce)"),mobile=window.matchMedia("(max-width: 760px)");
let index=0,timer=null,playing=!reduce.matches&&!mobile.matches,hover=false,focused=false;
function stop(){if(timer!==null){clearInterval(timer);timer=null}}
function schedule(){stop();if(playing&&!hover&&(!focused||document.activeElement===rotate)&&!document.hidden)timer=setInterval(()=>show(index+1,false),10000);rotate.textContent=playing?"Pause":"Play";rotate.setAttribute("aria-label",playing?"Pause automatic slide rotation":"Start automatic slide rotation");region.setAttribute("aria-live",playing&&!hover&&!focused?"off":"polite")}
function show(n,manual){if(manual){playing=false;stop()}index=(n+slides.length)%slides.length;slides.forEach((slide,i)=>{slide.hidden=i!==index;tabs[i].setAttribute("aria-pressed",String(i===index));dots[i]?.classList.toggle("is-current",i===index)});count.textContent=String(index+1).padStart(2,"0")+" / "+String(slides.length).padStart(2,"0");if(manual)schedule()}
tabs.forEach((tab,i)=>tab.addEventListener("click",()=>show(i,true)));
root.querySelector("[data-prev-slide]").addEventListener("click",()=>show(index-1,true));root.querySelector("[data-next-slide]").addEventListener("click",()=>show(index+1,true));
rotate.addEventListener("click",()=>{playing=!playing;schedule()});
root.addEventListener("mouseenter",()=>{hover=true;schedule()});root.addEventListener("mouseleave",()=>{hover=false;schedule()});
root.addEventListener("focusin",e=>{if(!focused&&e.target!==rotate)playing=false;focused=true;schedule()});root.addEventListener("focusout",e=>{if(!root.contains(e.relatedTarget)){focused=false;schedule()}});
document.addEventListener("visibilitychange",schedule);
reduce.addEventListener?.("change",e=>{if(e.matches)playing=false;schedule()});
mobile.addEventListener?.("change",e=>{if(e.matches)playing=false;schedule()});
root.querySelectorAll("[data-pitch-controls]").forEach(el=>{el.hidden=false});show(0,false);schedule();
})();

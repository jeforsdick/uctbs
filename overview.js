/* Public overview: accessible topic tabs and compatibility with detailed chapter links. */
(function(){'use strict';
 const chapters=['evidence','utah-story','national-models','our-model','proposed-team','funding','economic-impact','impact'];
 function route(){const file=location.pathname.split('/').pop()||'index.html';const slug=file.replace(/\.html$/,'');if(!chapters.includes(slug)||!location.hash)return;let id;try{id=decodeURIComponent(location.hash.slice(1));}catch(e){return;}if(id&&!document.getElementById(id)){location.replace('detail-'+slug+'.html'+location.search+location.hash);}}
 route();window.addEventListener('hashchange',route);
 document.querySelectorAll('.overview-explorer').forEach((root,n)=>{
 const tabs=root.querySelector('.overview-tabs');const buttons=tabs?Array.from(tabs.querySelectorAll('button')):[];const panels=Array.from(root.querySelectorAll('.overview-panel'));if(!buttons.length||buttons.length!==panels.length)return;
 tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label',root.dataset.label||'Explore topics');buttons.forEach((b,i)=>{b.id='overview-tab-'+n+'-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls',panels[i].id);panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('aria-labelledby',b.id);panels[i].tabIndex=0;});
 function select(i,focus){buttons.forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1;panels[j].hidden=i!==j;});if(focus)buttons[i].focus();}
 buttons.forEach((b,i)=>{b.addEventListener('click',()=>select(i,false));b.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight'||e.key==='ArrowDown')j=(i+1)%buttons.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=(i+buttons.length-1)%buttons.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=buttons.length-1;else return;e.preventDefault();select(j,true);});});
 select(0,false);
 });
})();
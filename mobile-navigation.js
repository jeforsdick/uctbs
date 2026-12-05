/* Accessible progressive enhancement for mobile proposal browsing. */
(function(){
  'use strict';
  const mobile=window.matchMedia('(max-width:760px)');
  // Match in-page navigation offsets to the actual sticky masthead height.
  const masthead=document.querySelector('.site-header');
  if(masthead){
    const syncHeaderOffset=()=>{
      const height=Math.ceil(masthead.getBoundingClientRect().height);
      document.documentElement.style.setProperty('--uctbs-sticky-offset',(height+16)+'px');
    };
    syncHeaderOffset();
    if(typeof ResizeObserver==='function'){
      new ResizeObserver(syncHeaderOffset).observe(masthead);
    }else{
      window.addEventListener('resize',syncHeaderOffset,{passive:true});
      window.addEventListener('load',syncHeaderOffset);
      if(document.fonts&&document.fonts.ready)document.fonts.ready.then(syncHeaderOffset);
    }
  }
  function makeToggle(label,menuIcon){
    const button=document.createElement('button');
    button.type='button';button.className='uctbs-mobile-toggle';
    const text=document.createElement('span');text.className='uctbs-menu-label';
    if(menuIcon){const icon=document.createElement('span');icon.className='uctbs-menu-icon';icon.setAttribute('aria-hidden','true');text.appendChild(icon);}
    text.appendChild(document.createTextNode(label));button.appendChild(text);
    const arrow=document.createElement('span');arrow.className='uctbs-menu-chevron';arrow.setAttribute('aria-hidden','true');button.appendChild(arrow);
    button.setAttribute('aria-expanded','false');return button;
  }
  function enhance(container,panel,button){
    container.classList.add('uctbs-enhanced');button.setAttribute('aria-controls',panel.id);
    function set(open){container.classList.toggle('is-open',open);button.setAttribute('aria-expanded',String(open));}
    set(false);
    button.addEventListener('click',()=>set(button.getAttribute('aria-expanded')!=='true'));
    container.addEventListener('keydown',event=>{if(event.key==='Escape'&&mobile.matches&&button.getAttribute('aria-expanded')==='true'){event.preventDefault();set(false);button.focus();}});
    panel.addEventListener('click',event=>{if(mobile.matches&&event.target.closest('a'))set(false);});
    return set;
  }
  const shell=document.querySelector('.nav-shell'),nav=shell&&shell.querySelector('nav');
  if(shell&&nav&&!shell.classList.contains('uctbs-enhanced')){
    nav.id=nav.id||'uctbs-primary-nav';
    const current=nav.querySelector('[aria-current="page"],.current');
    const page=current?current.textContent.trim():'';
    const toggle=makeToggle(page?'Menu · '+page:'Explore UCTBS',true);
    shell.insertBefore(toggle,nav);
    const close=enhance(shell,nav,toggle);
    document.addEventListener('click',event=>{if(mobile.matches&&!shell.contains(event.target))close(false);});
  }
  document.querySelectorAll('main .section-nav').forEach((section,i)=>{
    if(section.classList.contains('uctbs-enhanced'))return;
    const links=Array.from(section.querySelectorAll('a'));if(!links.length)return;
    const panel=document.createElement('div');panel.className='uctbs-section-links';panel.id='uctbs-section-links-'+(i+1);
    links.forEach(link=>panel.appendChild(link));section.appendChild(panel);
    const toggle=makeToggle('On this page',false);section.insertBefore(toggle,panel);enhance(section,panel,toggle);
  });
  const scrollers=[];
  document.querySelectorAll('main table').forEach((table,i)=>{
    let wrap=table.parentElement;
    if(!wrap.classList.contains('scroll')&&!wrap.classList.contains('uctbs-table-scroll')&&!/auto|scroll/.test(wrap.style.overflowX||wrap.style.overflow||'')){
      const outer=document.createElement('div');table.before(outer);outer.appendChild(table);wrap=outer;
    }
    wrap.classList.add('uctbs-table-scroll');
    const hint=document.createElement('p');hint.className='uctbs-scroll-hint';hint.id='uctbs-scroll-hint-'+(i+1);hint.textContent='Scroll horizontally to see the full table.';wrap.before(hint);
    const caption=table.querySelector('caption');
    const original={tab:wrap.getAttribute('tabindex'),role:wrap.getAttribute('role'),label:wrap.getAttribute('aria-label'),description:wrap.getAttribute('aria-describedby')};
    scrollers.push({wrap,hint,caption,original});
  });
  function restore(el,attribute,value){if(value===null)el.removeAttribute(attribute);else el.setAttribute(attribute,value);}
  function refreshTables(){
    scrollers.forEach(({wrap,hint,caption,original})=>{
      const overflow=wrap.clientWidth>0&&wrap.scrollWidth>wrap.clientWidth+2&&/auto|scroll/.test(getComputedStyle(wrap).overflowX);
      hint.classList.toggle('is-needed',overflow);
      if(overflow){wrap.setAttribute('tabindex','0');wrap.setAttribute('role','region');wrap.setAttribute('aria-label',caption?caption.textContent.trim():'Scrollable data table');wrap.setAttribute('aria-describedby',[original.description,hint.id].filter(Boolean).join(' '));}
      else{restore(wrap,'tabindex',original.tab);restore(wrap,'role',original.role);restore(wrap,'aria-label',original.label);restore(wrap,'aria-describedby',original.description);}
    });
  }
  let pending=false;
  function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;refreshTables();});}
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('load',schedule);
  document.addEventListener('toggle',schedule,true);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(schedule);
  schedule();
})();

/* UCBS website feedback. Responses go to the owner's designated sheet via an
   Apps Script web app. This static site contains no credential or sheet ID. */
(function(){
  'use strict';
  const main=document.querySelector('main');
  if(!main||document.querySelector('#uctbs-review-launch'))return;
  const scriptUrl=document.currentScript?.src;
  if(!scriptUrl)return;
  const configUrl=new URL('website-feedback-config.json',scriptUrl).href;
  const page=(document.title||'UCBS').replace(/\s*\|\s*UC(?:T?B)S\s*$/i,'').trim().slice(0,140);
  const headings=Array.from(main.querySelectorAll('h1,h2,h3'));
  const launch=document.createElement('button');
  launch.id='uctbs-review-launch';launch.type='button';launch.className='ur-launch';
  launch.setAttribute('aria-haspopup','dialog');launch.setAttribute('aria-controls','uctbs-review-dialog');
  launch.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.8-4.2A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 11h8M8 14h5"/></svg><span>Leave feedback</span>';
  const dialog=document.createElement('dialog');
  dialog.id='uctbs-review-dialog';dialog.className='ur-dialog';
  dialog.setAttribute('aria-labelledby','ur-title');dialog.setAttribute('aria-describedby','ur-intro');
  dialog.innerHTML='<div class="ur-head"><div><p class="ur-eyebrow">UCBS website feedback</p><h2 id="ur-title">What are you thinking?</h2></div><button type="button" class="ur-close" aria-label="Close feedback">×</button></div><p id="ur-intro">Share a general thought, question, or suggestion. The page and section are included automatically. Do not include student information, personal details, compensation discussions, or confidential feedback. For private review, use comments in a document shared directly with you or contact the proposal author.</p><div id="ur-loading" class="ur-status" role="status" aria-live="polite"></div><div id="ur-fallback" class="ur-foot" hidden><a id="ur-open" target="_blank" rel="noopener noreferrer">Open full feedback form in a new tab</a><button type="button" id="ur-restart">Start a new comment</button><p class="ur-form-help">Scroll inside the form to reach Submit. If the embedded form does not submit, copy your comment first, then open the full form in a new tab.</p></div><div id="ur-frame-wrap" hidden></div>';
  document.body.append(launch,dialog);
  const $=id=>dialog.querySelector('#'+id);
  const wrap=$('ur-frame-wrap'),status=$('ur-loading'),fallback=$('ur-fallback');
  let frame=null,session='',submitted=false,loading=false,pendingSelection=null,loadGeneration=0;
  function labelFor(h){return h?(h.textContent||'').replace(/\s+/g,' ').trim().slice(0,180):'General page feedback';}
  function headingForSelection(el){
    if(!el)return null;
    let last=null;
    for(const h of headings){
      if(h===el||h.contains(el))return h;
      if(h.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING)last=h;else break;
    }
    return last;
  }
  function selectionContext(){
    const s=window.getSelection?.();
    if(!s||s.isCollapsed||!s.anchorNode||!main.contains(s.anchorNode)||!main.contains(s.focusNode))return null;
    const quote=s.toString().replace(/\s+/g,' ').trim().slice(0,400);
    if(!quote)return null;
    const node=s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement;
    return {heading:headingForSelection(node),quote};
  }
  function readingHeading(){
    const aim=Math.min(window.innerHeight*.35,260);
    let last=null;
    for(const h of headings){if(!h.getClientRects().length)continue;if(h.getBoundingClientRect().top<=aim)last=h;else break;}
    return last||headings.find(h=>h.getClientRects().length)||null;
  }
  function currentContext(selected){
    const h=selected?.heading||readingHeading();
    const section=labelFor(h)||'General page feedback';
    const anchor=h?.id||h?.closest('[id]')?.id||'';
    const url=new URL(location.pathname,location.origin);
    if(anchor)url.hash=anchor;
    return {page,section,url:url.href,quote:selected?.quote||''};
  }
  function showStatus(message){status.textContent=message;status.hidden=!message;}
  function showDialog(){
    if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}
    else dialog.setAttribute('open','');
  }
  function close(){
    if(typeof dialog.close==='function')dialog.close();
    else{dialog.removeAttribute('open');launch.focus();}
  }
  function validateEndpoint(raw){
    if(typeof raw!=='string'||!raw.trim())return null;
    try{
      const u=new URL(raw);
      return u.protocol==='https:'&&u.hostname==='script.google.com'&&
        /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname)&&
        !u.username&&!u.password&&!u.search&&!u.hash?u:null;
    }catch{return null;}
  }
  function nonce(){
    if(globalThis.crypto?.randomUUID)return crypto.randomUUID();
    if(globalThis.crypto?.getRandomValues)return Array.from(crypto.getRandomValues(new Uint8Array(18)),n=>n.toString(16).padStart(2,'0')).join('');
    return Date.now().toString(36)+'_'+Math.random().toString(36).slice(2)+'_'+Math.random().toString(36).slice(2);
  }
  async function loadForm(context){
    const generation=++loadGeneration;
    loading=true;submitted=false;session=nonce();frame=null;
    wrap.replaceChildren();wrap.hidden=true;fallback.hidden=true;
    showStatus('Loading the feedback form…');
    try{
      const response=await fetch(configUrl,{cache:'no-store',credentials:'same-origin'});
      if(!response.ok)throw new Error('Configuration unavailable');
      const config=await response.json();
      if(generation!==loadGeneration)return;
      const url=validateEndpoint(config.endpoint);
      if(!url){showStatus('Our feedback form is being connected. Please check back soon. No comment has been submitted.');return;}
      for(const [key,value] of Object.entries({...context,session}))url.searchParams.set(key,value||'');
      frame=document.createElement('iframe');frame.className='ur-frame';frame.title='Submit UCBS website feedback';
      frame.referrerPolicy='no-referrer';frame.src=url.href;
      frame.addEventListener('load',()=>{if(generation===loadGeneration&&!submitted)showStatus('');});
      $('ur-open').href=url.href;
      wrap.append(frame);wrap.hidden=false;fallback.hidden=false;
      showStatus('');
    }catch{
      if(generation===loadGeneration)showStatus('The feedback form is unavailable right now. Please try again later.');
    }finally{if(generation===loadGeneration)loading=false;}
  }
  launch.addEventListener('pointerdown',()=>{pendingSelection=selectionContext();});
  launch.addEventListener('click',()=>{
    const context=currentContext(pendingSelection||selectionContext());pendingSelection=null;
    showDialog();if(!loading&&(!frame||submitted))loadForm(context);
  });
  // The faculty-effort planner can open this same confirmed-write form with a
  // selected option in its section field. No response is sent on radio change.
  window.addEventListener('uctbs:faculty-preference',event=>{
    const d=event.detail||{};
    if(location.pathname.split('/').pop()!=='funding.html')return;
    if(typeof d.section!=='string'||!['Scientific Director preference: ','Exploratory scientific leadership preference (not a commitment): '].some(prefix=>d.section.startsWith(prefix))||d.section.length>180)return;
    if(frame&&!submitted&&!window.confirm('Open a new feedback form for this preference? Your previous form may contain an unsent draft.'))return;
    const url=new URL(location.pathname,location.origin);if(document.getElementById('faculty-effort'))url.hash='faculty-effort';
    showDialog();loadForm({page,section:d.section,url:url.href,quote:typeof d.quote==='string'?d.quote.slice(0,400):''});
  });
  dialog.querySelector('.ur-close').addEventListener('click',close);
  dialog.addEventListener('close',()=>launch.focus());
  $('ur-restart').addEventListener('click',()=>{
    if(!submitted&&!window.confirm('Start a new comment? This will close the current form.'))return;
    loadForm(currentContext(null));
  });
  window.addEventListener('message',event=>{
    if(!session||!frame||!event.data||event.data.session!==session)return;
    let host;
    try{const origin=new URL(event.origin);if(origin.protocol!=='https:')return;host=origin.hostname;}catch{return;}
    if(host!=='script.google.com'&&host!=='script.googleusercontent.com'&&!/-script\.googleusercontent\.com$/.test(host))return;
    if(event.data.type==='uctbs-feedback:ready')showStatus('');
    if(event.data.type==='uctbs-feedback:submitted'){
      submitted=true;showStatus('Thank you! Your feedback was received.');
      // The form also confirms success; a fresh form will open on the next click.
    }
  });
})();

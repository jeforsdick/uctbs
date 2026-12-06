/* Temporary UCTBS founding-partner review. Static site: GitHub creates
   issues only after the reviewer authenticates and confirms on GitHub. */
(function(){
  'use strict';
  const main=document.querySelector('main');
  if(!main || document.querySelector('#uctbs-review-launch'))return;
  const repo='https://github.com/jeforsdick/uctbs';
  const inbox=repo+'/issues?q='+encodeURIComponent('is:issue in:title "Founding review"');
  const page=(document.title||'UCTBS').replace(/\s*\|\s*UCTBS\s*$/i,'').trim().slice(0,100);
  const key='uctbs:founding-review:v1:'+location.pathname;
  const limit=1800;
  let quote='',sectionIndex=0;
  const sections=[{node:main,label:'General page feedback',anchor:''}];
  const seen=new Set();
  main.querySelectorAll('section,article[id],h2[id],h3[id]').forEach(node=>{
    const heading=node.matches('h2,h3')?node:node.querySelector('h1,h2,h3');
    if(!heading)return;
    const label=(heading.textContent||'').replace(/\s+/g,' ').trim().slice(0,110);
    if(!label||seen.has(label))return;
    seen.add(label);
    const anchor=node.id||heading.id||'';
    sections.push({node,label,anchor});
  });
  const launch=document.createElement('button');
  launch.id='uctbs-review-launch';launch.type='button';launch.className='ur-launch';
  launch.setAttribute('aria-haspopup','dialog');
  launch.setAttribute('aria-controls','uctbs-review-dialog');
  launch.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.8-4.2A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 11h8M8 14h5"/></svg><span>Leave feedback</span>';
  const dialog=document.createElement('dialog');
  dialog.id='uctbs-review-dialog';dialog.className='ur-dialog';
  dialog.setAttribute('aria-labelledby','ur-title');dialog.setAttribute('aria-describedby','ur-intro');
  dialog.innerHTML='<div class="ur-head"><div><p class="ur-eyebrow">Founding partner review</p><h2 id="ur-title">What are you thinking?</h2></div><button type="button" class="ur-close" aria-label="Close feedback">×</button></div><p id="ur-intro">Leave a quick thought, question or suggestion. The page and section travel with your comment.</p><div class="ur-context"><strong id="ur-page"></strong><label for="ur-section">Section</label><select id="ur-section"></select></div><div id="ur-quote-wrap" hidden><label class="ur-check"><input type="checkbox" id="ur-include-quote"> Include the text I highlighted</label><blockquote id="ur-quote"></blockquote></div><label for="ur-comment">Your feedback</label><textarea id="ur-comment" rows="5" maxlength="1800" placeholder="Type whatever comes to mind…" required></textarea><div class="ur-count" id="ur-count"></div><p class="ur-note">GitHub feedback is public. Please do not include student information or other confidential details. A GitHub account is required to post; email is an alternative.</p><div class="ur-actions"><a id="ur-post" class="ur-primary" href="#" target="_blank" rel="noopener noreferrer">Continue to GitHub</a><a id="ur-email" href="#">Open email draft</a><button type="button" id="ur-copy">Copy feedback</button></div><p class="ur-status" id="ur-status" role="status" aria-live="polite"></p><div class="ur-foot"><a id="ur-inbox" target="_blank" rel="noopener noreferrer">View feedback log ↗</a><button type="button" id="ur-clear">Clear my draft</button></div>';
  document.body.append(launch,dialog);
  const $=id=>dialog.querySelector('#'+id);
  const input=$('ur-comment'),select=$('ur-section'),include=$('ur-include-quote'),status=$('ur-status'),post=$('ur-post'),email=$('ur-email');
  $('ur-page').textContent=page;
  $('ur-inbox').href=inbox;
  sections.forEach((item,index)=>{const o=document.createElement('option');o.value=String(index);o.textContent=item.label;select.appendChild(o);});
  function message(s){status.textContent=s;}
  function readDraft(){try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}}
  function saveDraft(){try{localStorage.setItem(key,JSON.stringify({text:input.value,section:select.value,quote:quote,include:include.checked}));}catch{/* The current comment is still available in the open panel. */}}
  function clearDraft(){try{localStorage.removeItem(key);}catch{}}
  function snapSelection(){
    const sel=window.getSelection?.();
    if(!sel||sel.isCollapsed||!sel.anchorNode||!main.contains(sel.anchorNode)||!main.contains(sel.focusNode))return null;
    const value=sel.toString().replace(/\s+/g,' ').trim().slice(0,400);
    if(!value)return null;
    const el=sel.anchorNode.nodeType===1?sel.anchorNode:sel.anchorNode.parentElement;
    let idx=0;
    sections.forEach((s,i)=>{if(i&&s.node.contains(el))idx=i;});
    return {value,idx};
  }
  function visibleSection(){
    let idx=0,best=Infinity;
    const aim=Math.min(window.innerHeight*.4,300);
    sections.forEach((s,i)=>{if(!i)return;const rect=s.node.getBoundingClientRect();if(rect.height<=0||rect.bottom<=0||rect.top>=window.innerHeight)return;const distance=rect.top<=aim&&rect.bottom>=aim?0:Math.min(Math.abs(rect.top-aim),Math.abs(rect.bottom-aim));if(distance<=best){idx=i;best=distance;}});
    return idx;
  }
  let pendingSelection=null;
  launch.addEventListener('pointerdown',()=>{pendingSelection=snapSelection();});
  function showQuote(){ $('ur-quote-wrap').hidden=!quote;$('ur-quote').textContent=quote;if(!quote)include.checked=false;}
  function payload(){
    const s=sections[Number(select.value)]||sections[0];
    const u=new URL(location.pathname,location.origin);
    if(s.anchor)u.hash=s.anchor;
    const title=('[Founding review] '+page+(s.anchor||s.label!==sections[0].label?' : '+s.label:'')).slice(0,180);
    const body=['Page: '+page,'Section: '+s.label,'Link: '+u.href,include.checked&&quote?'Highlighted text: '+quote:'','Feedback:',input.value.trim()].filter(Boolean).join('\n\n');
    return {title,body};
  }
  function update(){
    const p=payload();
    const url=repo+'/issues/new?'+new URLSearchParams({title:p.title,body:p.body}).toString();
    const mail='mailto:?subject='+encodeURIComponent(p.title)+'&body='+encodeURIComponent(p.body);
    post.href=url.length<=7000?url:repo+'/issues/new';
    email.href=mail;
    const empty=!input.value.trim();
    post.setAttribute('aria-disabled',String(empty));email.setAttribute('aria-disabled',String(empty));
    $('ur-copy').disabled=empty;
    $('ur-count').textContent=input.value.length+' / '+limit;
  }
  function open(){
    const selection=pendingSelection||snapSelection();pendingSelection=null;
    const old=readDraft();
    sectionIndex=selection?selection.idx:visibleSection();
    if(old&&typeof old.text==='string'&&old.text.trim()){
      input.value=old.text.slice(0,limit);
      if(sections[Number(old.section)])sectionIndex=Number(old.section);
      quote=typeof old.quote==='string'?old.quote.slice(0,400):'';
      include.checked=!!old.include;
      message('Your unsent draft is saved on this device.');
    }else{
      input.value='';quote=selection?.value||'';include.checked=!!quote;message('');
    }
    select.value=String(sectionIndex);
    showQuote();update();
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    input.focus();
  }
  launch.addEventListener('click',open);
  dialog.querySelector('.ur-close').addEventListener('click',()=>{if(typeof dialog.close==='function')dialog.close();else{dialog.removeAttribute('open');launch.focus();}});
  dialog.addEventListener('close',()=>launch.focus());
  input.addEventListener('input',()=>{saveDraft();update();message('');});
  select.addEventListener('change',()=>{saveDraft();update();});
  include.addEventListener('change',()=>{saveDraft();update();});
  function validate(e){
    if(input.value.trim())return true;
    e.preventDefault();message('Type a quick comment first.');input.focus();return false;
  }
  post.addEventListener('click',e=>{
    if(!validate(e))return;
    saveDraft();
    if(post.href.endsWith('/issues/new')){e.preventDefault();message('This comment is too long to prefill safely. Copy feedback, then paste it into a new GitHub issue.');return;}
    message('Finish by clicking Create issue on GitHub. Your draft stays here until you clear it.');
  });
  email.addEventListener('click',e=>{
    if(!validate(e))return;
    saveDraft();message('Address the email draft to Jess and send it from your mail app. Nothing is sent automatically.');
  });
  $('ur-copy').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(payload().body);message('Feedback and page context copied. Paste into an email or GitHub issue.');}
    catch{input.focus();input.select();message('Clipboard unavailable. Your comment is selected; copy it manually.');}
  });
  $('ur-clear').addEventListener('click',()=>{
    if(input.value.trim()&&!window.confirm('Clear the saved draft on this device?'))return;
    input.value='';quote='';include.checked=false;clearDraft();showQuote();update();message('Draft cleared.');input.focus();
  });
  update();
})();

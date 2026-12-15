/* Public write-only contact form. Independent of UCBS website feedback. */
(function(){
  'use strict';
  const section=document.getElementById('ucbs-contact-form');
  if(!section)return;
  const scriptUrl=document.currentScript?.src;
  if(!scriptUrl)return;
  function validateEndpoint(raw){
    try{
      if(typeof raw!=='string'||!raw.trim())return null;
      const url=new URL(raw);
      return url.protocol==='https:'&&url.hostname==='script.google.com'&&
        /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname)&&
        !url.username&&!url.password&&!url.search&&!url.hash?url:null;
    }catch{return null;}
  }
  (async()=>{
    try{
      const response=await fetch(new URL('website-contact-config.json',scriptUrl),{cache:'no-store',credentials:'same-origin'});
      if(!response.ok)return;
      const endpoint=validateEndpoint((await response.json()).endpoint);
      if(!endpoint)return; // Don't publish a nonfunctional form while awaiting deployment.
      const frame=document.createElement('iframe');
      frame.className='ucbs-contact-iframe';frame.title='Send a message to UCBS';
      frame.referrerPolicy='no-referrer';frame.src=endpoint.href;
      document.getElementById('ucbs-contact-open').href=endpoint.href;
      document.getElementById('ucbs-contact-frame').append(frame);
      section.hidden=false;
    }catch{ /* Keep the existing feedback option available if configuration is unavailable. */ }
  })();
})();

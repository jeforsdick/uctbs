/* Open external resources separately; keep UCTBS navigation in place. */
(function(){
  'use strict';
  function external(href){
    if(!href || !/^(?:https?:)?\/\//i.test(href.trim()))return false;
    try{
      const url=new URL(href,location.href);
      return /^https?:$/.test(url.protocol) &&
        !((url.hostname==='jeforsdick.github.io'||url.origin===location.origin) &&
          (url.pathname==='/uctbs'||url.pathname.startsWith('/uctbs/')));
    }catch{return false;}
  }
  function setLink(link){
    if(!link.matches?.('a[href]') || !external(link.getAttribute('href')))return;
    if(link.target!=='_blank')link.target='_blank';
    link.relList.add('noopener','noreferrer');
  }
  function scan(node){
    if(node.nodeType!==1 && node.nodeType!==9)return;
    if(node.matches?.('a[href]'))setLink(node);
    node.querySelectorAll?.('a[href]').forEach(setLink);
  }
  scan(document);
  // Cover links created by interactive views or updated by filtering.
  if(typeof MutationObserver==='function' && document.body){
    new MutationObserver(records=>{
      for(const record of records){
        if(record.type==='attributes')setLink(record.target);
        else record.addedNodes.forEach(scan);
      }
    }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});
  }
})();

/* Temporary founding-partner review widget. Remove this block and the two
   review-widget files when the public launch is ready. No credentials stored. */
(function(){
  'use strict';
  if(!document.querySelector('main') || document.querySelector('script[data-uctbs-review-widget]'))return;
  const source=document.currentScript?.src;
  if(!source)return;
  const css=document.createElement('link');
  css.rel='stylesheet';css.href=new URL('review-widget.css?v=1',source).href;
  css.dataset.uctbsReviewWidget='true';document.head.appendChild(css);
  const js=document.createElement('script');
  js.src=new URL('review-widget.js?v=1',source).href;
  js.dataset.uctbsReviewWidget='true';js.defer=true;document.head.appendChild(js);
})();

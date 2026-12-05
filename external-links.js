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

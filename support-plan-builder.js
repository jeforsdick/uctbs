/* Composable support planning. Uses the shared catalog, not automatic eligibility rules. */
const UCTBS_PLANNER=(()=>{
'use strict';
const C=UCTBS_CATALOG;
const tierRank={universal:0,targeted:1,intensive:2};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=(list,id)=>list.find(x=>x[0]===id)?.[1]||'Not selected';
const serviceName=id=>C.services.find(s=>s[0]===id)?.[2]||'Not selected';
const resourceName=id=>C.resources.find(r=>r[0]===id)?.[1]||'Not selected';
const unique=arr=>[...new Set(Array.isArray(arr)?arr.filter(Boolean):[])];
function options(level){return Object.hasOwn(tierRank,level)?C.services.filter(s=>tierRank[s[1]]<=tierRank[level]):[];}
function methodOptions(level){return level==='universal'?C.methods.filter(m=>['resource','learning','connect'].includes(m[0])):level==='connect'?C.methods.filter(m=>['resource','connect'].includes(m[0])):level==='undecided'?C.methods.filter(m=>['consult','connect','resource'].includes(m[0])):C.methods;}
function normalize(level,p){
 p=p||{};const area=p.area||'',audiences=unique(p.audiences),methods=unique(p.methods),services=unique(p.services),resources=unique(p.resources),stance=p.stance||'';
 const error=(ok,msg)=>{if(!ok)throw Error(msg);};
 error(C.areas.some(a=>a[0]===area),'Choose a practice area.');
 error(audiences.length>=1&&audiences.length<=2&&audiences.every(id=>C.audiences.some(a=>a[0]===id)),'Choose at least one audience.');
 error(methods.length>=1&&methods.length<=3&&methods.every(id=>methodOptions(level).some(m=>m[0]===id)),'Choose an appropriate delivery method.');
 error(services.length<=3&&services.every(id=>options(level).some(s=>s[0]===id)),'Choose services within the proposed support level.');
 if(Object.hasOwn(tierRank,level))error(services.length>=1&&services.some(id=>C.services.some(s=>s[0]===id&&s[1]===level)),'Include at least one service at the proposed level.');
 error(resources.length<=4&&resources.every(id=>C.resources.some(r=>r[0]===id)),'Choose up to four catalog resources.');
 if(['targeted','intensive'].includes(level))error(C.roles.some(r=>r[0]===stance),'Choose an initial implementation role.');
 else error(!stance,'Hands-on implementation roles require coordinated direct assistance.');
 return {area,audiences,methods,services,resources,stance};
}
function describe(p){
 if(!p)return 'No modular plan recorded yet.';
 return label(C.areas,p.area)+' · '+p.audiences.map(id=>label(C.audiences,id)).join(', ')+' · '+p.services.map(serviceName).join(', ');
}
function select(id,title,items,current='',optional=false){
 return '<label for="'+id+'">'+esc(title)+'<select id="'+id+'"'+(optional?'':' required')+'><option value="">'+(optional?'None / not selected':'Choose…')+'</option>'+items.map(x=>'<option value="'+esc(x[0])+'"'+(x[0]===current?' selected':'')+'>'+esc(x[1])+'</option>').join('')+'</select></label>';
}
function fields(level,p,registry){
 p=p||{};const services=options(level).map(s=>[s[0],s[0]+' · '+s[2]]),methods=methodOptions(level);
 const direct=['targeted','intensive'].includes(level);
 const resources=UCTBS_RESOURCE.selectable(registry).map(r=>[r[0],r[1]+' · '+UCTBS_RESOURCE.status(r[0],registry)]);
 return '<fieldset class="plan-fields"><legend>Compose the next-step support plan</legend><p class="helper">Match to the context. Choose a primary area, who needs support, and a combination of methods and services. These selections describe proposed work, not a fixed package or approval.</p><div class="form-grid">'+
 select('plan-area','Practice area',C.areas,p.area)+select('plan-aud1','Primary audience',C.audiences,p.audiences?.[0])+select('plan-aud2','Additional audience (optional)',C.audiences,p.audiences?.[1],true)+
 select('plan-method1','Primary delivery method',methods,p.methods?.[0])+select('plan-method2','Additional method (optional)',methods,p.methods?.[1],true)+select('plan-method3','Additional method (optional)',methods,p.methods?.[2],true)+
 (direct?select('plan-stance','Initial Center role',C.roles,p.stance):'')+
 (services.length?select('plan-service1','Primary service',services,p.services?.[0])+select('plan-service2','Additional service (optional)',services,p.services?.[1],true)+select('plan-service3','Additional service (optional)',services,p.services?.[2],true):'')+
 '</div><h4>Resources to recommend or investigate</h4><p class="helper">Reviewed demo versions appear first. Selecting one records a version-specific sample recommendation; all other selections are research candidates only. Retired resources are excluded. Actual use requires independent quality, rights and fit review.</p><div class="form-grid">'+[1,2,3,4].map(i=>select('plan-resource'+i,'Resource '+i+' (optional)',resources,p.resources?.[i-1],true)).join('')+'</div>'+
 '<p class="helper">The follow-up lead will confirm goals, scope, responsibilities, measures, time, capacity and a touchpoint with the partner. A service code is a planning reference, not a billable unit or a staffing commitment.</p></fieldset>';
}
function read(level){
 const val=id=>document.getElementById(id)?.value||'';
 return normalize(level,{area:val('plan-area'),audiences:[val('plan-aud1'),val('plan-aud2')],methods:[val('plan-method1'),val('plan-method2'),val('plan-method3')],services:[val('plan-service1'),val('plan-service2'),val('plan-service3')],resources:[1,2,3,4].map(i=>val('plan-resource'+i)),stance:val('plan-stance')});
}
function summary(p,registry,recommendations=[]){
 if(!p)return '<p class="helper">No modular support plan recorded for this original sample. Return to team review to build one.</p>';
 const row=(k,v)=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>';
 const held=UCTBS_RESOURCE.held(recommendations,registry);
 const resourceLabels=p.resources.map(id=>{const rec=recommendations.find(x=>x.id===id);const state=UCTBS_RESOURCE.status(id,registry);return resourceName(id)+' · '+(rec?(held.some(x=>x.id===id)?'HOLD: previously reviewed v'+rec.version+', now '+state:'Demo recommendation · v'+rec.version):'Investigate only · '+state);});
 return '<div class="plan-summary"><h4>Recorded modular plan</h4><dl class="profile">'+row('Practice area',label(C.areas,p.area))+row('Who receives support',p.audiences.map(id=>label(C.audiences,id)).join('; '))+row('Delivery methods',p.methods.map(id=>label(C.methods,id)).join('; '))+row('Service components',p.services.map(id=>id+' · '+serviceName(id)).join('; ')||'No Center service assigned')+row('Initial implementation role',p.stance?label(C.roles,p.stance):'Not applicable')+row('Resources and review status',resourceLabels.join('; ')||'None selected')+'</dl>'+(held.length?'<p class="rule-note">A previously recommended version is on hold. Revisit the plan in team review before continuing that recommendation.</p>':'')+'<p class="helper">Draft team selection only. Confirm suitability, authorization and capacity during follow-up.</p></div>';
}
function catalog(view='services',filter='all',registry){
 const head='<h2>Shared service and resource catalog</h2><p>One catalog for flexible support planning. The original service identifiers are preserved for workload and budget reconciliation; the combinations are not fixed packages.</p><p><a href="evaluation-framework.html#inventory">Explore the measurement inventory and proportional evaluation protocols</a>. Use approved existing measures rather than duplicate local assessment.</p><div class="catalog-switch" role="group" aria-label="Catalog type"><button class="secondary" type="button" data-catalog-view="services" aria-pressed="'+(view==='services')+'">15 service components</button><button class="secondary" type="button" data-catalog-view="resources" aria-pressed="'+(view==='resources')+'">'+C.resources.length+' resource records</button></div>';
 if(view==='resources'){
 const rs=C.resources.filter(r=>filter==='all'||r[6].includes(filter));
 return head+'<p class="rule-note">Live demo inventory, not an approved library. Link and curate first; supplement or create where a genuine gap remains. <button type="button" class="secondary" data-open-stewardship>Open resource stewardship</button></p>'+select('catalog-filter','Filter by practice area',[['all','All practice areas'],...C.areas],filter)+'<div class="catalog-list">'+rs.map(r=>'<article><span class="tag">'+esc(r[0])+' · '+esc(UCTBS_RESOURCE.status(r[0],registry))+'</span><h3>'+esc(r[1])+'</h3><p><strong>'+esc(r[2])+'</strong> · '+esc(r[3])+'</p><p>'+esc(r[7])+'</p><p class="helper">'+r[6].map(a=>esc(label(C.areas,a))).join(' · ')+'</p>'+(r[5]?'<a href="'+esc(r[5])+'" target="_blank" rel="noopener noreferrer">Explore original source ↗</a>':'<p class="helper">Concept to investigate; no published resource linked.</p>')+'</article>').join('')+'</div>';
 }
 const ss=C.services.filter(s=>filter==='all'||s[1]===filter);
 return head+select('catalog-filter','Filter by assistance level',[['all','All assistance levels'],['universal','Universal'],['targeted','Targeted'],['intensive','Intensive']],filter)+'<div class="catalog-list">'+ss.map(s=>'<article><span class="tag">'+esc(s[0])+' · '+esc(s[1])+'</span><h3>'+esc(s[2])+'</h3><p>'+esc(s[3])+'</p><p><strong>Evidence of progress:</strong> '+esc(s[4])+'</p></article>').join('')+'</div><p class="helper">Universal access is intended to be free whenever possible. Targeted and intensive services may be publicly funded or use approved cost-sharing depending on demand, resources and equitable access. No fees or commitments are set in this prototype.</p>';
}
return {normalize,describe,fields,read,summary,catalog};
})();
/* UCTBS resource stewardship prototype. All reviews and releases are simulated.
   No review in this public workspace is an endorsement, permission, or publication. */
const UCTBS_RESOURCE=(()=>{
'use strict';
const C=UCTBS_CATALOG;
const stages={candidate:'Discovered / candidate',review:'In quality review',develop:'Supplement or develop',revision:'Revision needed',approved:'Reviewed in demo',due:'Re-review required',retired:'Retired / do not use'};
const routes={curate:'Curate and link',supplement:'Supplement an existing resource',create:'Create a new resource',decline:'Do not pursue'};
const owners=['Scientific leadership','Implementation leadership','Behavior specialist','Educational specialist','Operations / coordination'];
const cadences=['6 months','12 months','Earlier if source or guidance changes'];
const criteria=[
['evidence','Scientific accuracy and evidence','Claims, citations, limitations and fit with the intended practice are reviewed.'],
['scope','Audience, context and relevance','Audience, purpose, level of expertise, local context and boundaries are clear.'],
['learning','Learning design and transfer','Objectives, examples, practice, feedback and application are appropriate to the resource’s purpose; information-only materials are not mislabeled as competency training.'],
['usability','Usability and feasibility','Language, navigation, time burden and authentic setting fit are reviewed with intended users where appropriate.'],
['access','Accessibility and inclusion','Readable structure, keyboard access, contrast, text alternatives, captions/transcripts and language access are checked as applicable.'],
['rights','Rights, attribution and permitted use','The exact asset, rights holder, version, license, link or authorized adaptation, and any third-party restrictions are documented.'],
['safety','Privacy, safeguards and professional boundaries','No inappropriate collection, disclosure, unsupported clinical advice or unapproved research use. Review tool security and data flows as applicable.'],
['maintenance','Ownership, version and maintenance','A steward, version, review schedule, correction route and withdrawal process are defined.']
];
const resultLabels={unreviewed:'Not yet reviewed',pass:'Meets criterion in simulation',revise:'Needs revision / evidence'};
const gapSeed=[
{id:'G01',resource:'R07',title:'Practical classroom routine learning',area:'classroom',signal:'Fictional recurring request for a brief, accessible routine-teaching resource with authentic examples.',alternative:'Review the USBE and national classroom resources first.',status:'discovered'},
{id:'G02',resource:'R08',title:'Coaching practice and feedback',area:'coaching',signal:'Fictional local coaches need opportunities to rehearse feedback and assess their performance.',alternative:'Review existing coach training and implementation tools.',status:'discovered'},
{id:'G03',resource:'R09',title:'Accessible family-school collaboration',area:'family',signal:'Fictional partners request clearer examples and multiple ways to access family learning.',alternative:'Review family organizations and existing Utah / national materials with families.',status:'discovered'},
{id:'G04',resource:'R10',title:'Maintenance and re-entry planning',area:'data',signal:'Fictional team needs a clear transition from intensive support to sustained local ownership.',alternative:'Review existing fading, implementation and maintenance tools.',status:'discovered'},
{id:'G05',resource:'R12',title:'Fictional rehearsal activity',area:'coaching',signal:'Sample coach learning activity needs practice and feedback opportunities.',alternative:'Simulate checking existing rehearsal examples before development.',status:'discovered'}
];
const collections=new Set(['R01','R02','R04']);
const research=new Set(['R05','R06']);
const concepts=new Set(['R07','R08','R09','R10','R12']);
const entries=()=>C.resources.map(r=>({id:r[0],scope:collections.has(r[0])?'collection':research.has(r[0])?'research':concepts.has(r[0])?'concept':r[0]==='R11'?'fictional':'item',stage:'candidate',route:null,owner:null,cadence:null,version:1,criteria:Object.fromEntries(criteria.map(c=>[c[0],'unreviewed'])),history:[{event:'Candidate inventoried',version:1}]}));
function initial(){const list=entries();const demo=list.find(r=>r.id==='R11');Object.assign(demo,{stage:'approved',route:'curate',owner:'Educational specialist',cadence:'12 months',criteria:Object.fromEntries(criteria.map(c=>[c[0],'pass'])),history:[{event:'Fictional example: simulated review complete',version:1},{event:'Candidate inventoried',version:1}]});return {items:list,gaps:JSON.parse(JSON.stringify(gapSeed))};}
function entry(id,rs){return rs?.items?.find(r=>r.id===id);}
function source(id){return C.resources.find(r=>r[0]===id);}
function require(ok,msg){if(!ok)throw Error(msg);}
function name(id){return source(id)?.[1]||id;}
function status(id,rs){return stages[entry(id,rs)?.stage]||'Not reviewed';}
function getRecommendations(ids,rs){return (ids||[]).map(id=>entry(id,rs)).filter(r=>r?.stage==='approved').map(r=>({id:r.id,version:r.version}));}
function held(recs,rs){return (recs||[]).filter(rec=>{const r=entry(rec.id,rs);return !r||r.stage!=='approved'||r.version!==rec.version;});}
function selectable(rs){return C.resources.filter(r=>entry(r[0],rs)?.stage!=='retired').sort((a,b)=>Number(entry(b[0],rs)?.stage==='approved')-Number(entry(a[0],rs)?.stage==='approved'));}
function transition(state,a){const next=JSON.parse(JSON.stringify(state));const r=entry(a.id,next);let label='',detail='';
function record(event){r.history.unshift({event,version:r.version});label=name(r.id);detail=event+' · v'+r.version+' (simulation only).';}
function resetReview(){r.criteria=Object.fromEntries(criteria.map(c=>[c[0],'unreviewed']));}
if(a.type==='gap-route'){
 const g=next.gaps.find(x=>x.id===a.id);require(g,'Choose a sample gap.');
 require(g.status==='discovered','This gap already has a recorded disposition.');
 require(Object.hasOwn(routes,a.route)&&owners.includes(a.owner),'Choose a disposition and lead.');
 require(a.alternatives===true,'Confirm the existing-alternatives review was simulated first.');
 g.route=a.route;g.owner=a.owner;g.status=a.route==='decline'?'not pursued':a.route==='curate'?'source review':'development';
 if(a.route==='supplement'||a.route==='create'){const asset=entry(g.resource,next);require(asset.stage==='candidate'||asset.stage==='develop','This asset is already in a later review stage.');asset.stage='develop';asset.route=a.route;asset.owner=a.owner;asset.history.unshift({event:'Gap decision: '+routes[a.route],version:asset.version});}
 label=g.title;detail='Gap disposition: '+routes[a.route]+'; lead '+a.owner+'. Alternatives considered in simulation.';
 return {state:next,label,detail};
}
if(a.type==='gap-ready'){
 const g=next.gaps.find(x=>x.id===a.id);require(g&&g.status==='development','Choose a development project.');
 const asset=entry(g.resource,next);require(asset.stage==='develop','The sample asset is not awaiting development.');asset.stage='review';asset.history.unshift({event:'Sample deliverable submitted for review',version:asset.version});g.status='quality review';
 return {state:next,label:g.title,detail:'Fictional deliverable submitted for quality review; no actual artifact published.'};
}
if(a.type==='gap-source'){
 const g=next.gaps.find(x=>x.id===a.id);require(g&&g.status==='source review','Choose a gap awaiting source review.');
 const selected=entry(a.resource,next);require(selected&&selected.stage==='approved','Choose a reviewed individual resource in the simulation.');
 require(source(selected.id)[6].includes(g.area),'Choose a reviewed item tagged for this practice area.');
 g.status='linked in demo';g.linked=selected.id;return {state:next,label:g.title,detail:'Linked to '+name(selected.id)+' (simulation only).'};
}
require(r,'Choose a sample resource.');
if(a.type==='resource-start'){
 require(['candidate','revision','due'].includes(r.stage),'This resource is not ready to start review.');
 require(r.scope!=='collection'&&r.scope!=='research','Collections need item-level inventory; research tools need separate approvals and rights review. Keep these as discovery candidates.');
 require(r.scope!=='concept'||r.stage!=='candidate','Develop a sample deliverable before reviewing a concept.');
 r.stage='review';resetReview();record('Quality review started');
}else if(a.type==='resource-submit'){
 require(r.stage==='review','Start a quality review first.');
 require(owners.includes(a.owner)&&cadences.includes(a.cadence),'Assign a steward and review cadence.');
 require(Object.hasOwn(routes,a.route)&&a.route!=='decline','Choose curate, supplement or create.');
 require(criteria.every(c=>Object.hasOwn(resultLabels,a.criteria?.[c[0]])&&a.criteria[c[0]]!=='unreviewed'),'Record a finding on every criterion.');
 if(r.scope==='item')require(a.route==='curate','An external item can be curated as a link here; adaptation requires a separate rights-cleared asset.');
 if(r.route&&r.scope==='concept')require(a.route===r.route,'Keep the recorded development disposition; revisit the gap if scope changes.');
 require(a.confirm===true,'Confirm that this is a simulated quality review.');
 r.owner=a.owner;r.cadence=a.cadence;r.route=a.route;r.criteria={...a.criteria};
 if(criteria.every(c=>r.criteria[c[0]]==='pass')){
   r.stage='approved';record('All quality gates met in simulation; reviewed version available for demo planning');
   next.gaps.filter(g=>g.resource===r.id&&g.status==='quality review').forEach(g=>g.status='reviewed in demo');
 }else{r.stage='revision';record('Review identified revision or evidence needs; not recommendable');}
}else if(a.type==='resource-revise'){
 require(['approved','due','revision'].includes(r.stage),'Only an already reviewed or flagged resource can begin a new version.');
 r.version+=1;r.stage='review';resetReview();record('New version opened; previous recommendation held');
}else if(a.type==='resource-due'){
 require(r.stage==='approved','Only a reviewed resource can be flagged for re-review.');
 r.stage='due';record('Re-review required; new recommendations paused');
}else if(a.type==='resource-retire'){
 require(r.stage!=='retired','Already retired.');
 r.stage='retired';record('Retired; unavailable for new plans; historical references retained');
}else throw Error('Unknown stewardship action.');
return {state:next,label,detail};
}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const areaName=id=>C.areas.find(a=>a[0]===id)?.[1]||id;
function select(id,title,items,current='',required=true){return '<label for="'+id+'">'+esc(title)+'<select id="'+id+'"'+(required?' required':'')+'><option value="">Choose…</option>'+items.map(x=>'<option value="'+esc(x[0])+'"'+(x[0]===current?' selected':'')+'>'+esc(x[1])+'</option>').join('')+'</select></label>';}
const opts=arr=>arr.map(v=>[v,v]);
function actionButton(type,id,label,secondary=false){return '<button type="button" data-resource-action="'+type+'" data-resource-id="'+esc(id)+'"'+(secondary?' class="secondary"':'')+'>'+esc(label)+'</button>';}
function detail(r,rs){
 const s=source(r.id);let extra='';
 if(r.scope==='collection')extra='<p class="rule-note">Discovery collection, not a reviewed individual asset. Inventory exact pages, versions and permissions before recommending; this prototype does not grant a collection-wide approval.</p>';
 if(r.scope==='research')extra='<p class="rule-note">Research / development project. Requires separate scientific, intellectual property, privacy and institutional approvals. Not eligible for release in this demo.</p>';
 if(r.scope==='concept'&&r.stage==='candidate')extra='<p class="rule-note">This is a proposed resource, not a finished asset. Use the gap-development queue to scope and simulate a deliverable first.</p>';
 let controls='';
 if(['candidate','revision','due'].includes(r.stage)&&r.scope!=='collection'&&r.scope!=='research'&&!(r.scope==='concept'&&r.stage==='candidate'))controls+=actionButton('resource-start',r.id,'Start sample quality review');
 if(r.stage==='review'){
 controls='<form id="resource-review-form" data-id="'+esc(r.id)+'" class="form-section"><h3>Quality review · version '+r.version+'</h3><p class="helper">Practice a review using fictional findings. No actual source is being evaluated or approved here.</p><div class="form-grid">'+select('rr-route','Disposition',Object.entries(routes).filter(([k])=>k!=='decline'&&(r.scope!=='item'||k==='curate')&&(!r.route||r.scope!=='concept'||k===r.route)),r.route|| (r.scope==='item'?'curate':''))+select('rr-owner','Resource steward',opts(owners),r.owner||'')+select('rr-cadence','Next review interval',opts(cadences),r.cadence||'')+'</div><div class="quality-criteria">'+criteria.map(c=>'<div class="quality-row"><div><strong>'+esc(c[1])+'</strong><p>'+esc(c[2])+'</p></div>'+select('rr-'+c[0],'Sample finding',Object.entries(resultLabels),r.criteria[c[0]])+'</div>').join('')+'</div><label class="field-label"><input type="checkbox" id="rr-confirm"/> Confirm that all findings are simulated; do not treat this as a real approval.</label><div class="actions"><button type="submit">Record quality decision</button></div></form>';
 }
 if(r.stage==='approved')controls+='<p class="rule-note">Reviewed in this fictional session. This version can be explicitly selected as a demo recommendation. No real resource release or institutional approval is implied.</p><div class="actions">'+actionButton('resource-due',r.id,'Flag for re-review',true)+actionButton('resource-revise',r.id,'Start new version',true)+'</div>';
 if(r.stage==='revision'||r.stage==='due')controls+='<div class="actions">'+actionButton('resource-revise',r.id,'Start revised version',true)+'</div>';
 if(r.stage!=='retired')controls+='<div class="actions">'+actionButton('resource-retire',r.id,'Retire sample resource',true)+'</div>';
 const findings=r.stage!=='review'&&Object.values(r.criteria).some(v=>v!=='unreviewed')?'<div class="form-section"><h4>Recorded sample findings</h4><dl class="profile">'+criteria.map(x=>'<div><dt>'+esc(x[1])+'</dt><dd>'+esc(resultLabels[r.criteria[x[0]]])+'</dd></div>').join('')+'</dl></div>':'';
 const fields=[['Source / type',s[2]],['Formats',s[3]],['Original status',s[4]],['Version','v'+r.version],['Review scope',r.scope==='collection'?'Discovery collection':r.scope==='research'?'Research / development':r.scope==='concept'?'Proposed individual asset':'Individual asset'],['Practice areas',s[6].map(areaName).join('; ')],['Steward',r.owner||'Not assigned'],['Next review interval',r.cadence||'Not set'],['Disposition',routes[r.route]||'Not decided']];
 return '<div class="case-detail"><div class="case-title"><h3>'+esc(s[0]+' · '+s[1])+'</h3><span class="tag">'+esc(stages[r.stage])+'</span></div><p>'+esc(s[7])+'</p>'+(s[5]?'<p><a href="'+esc(s[5])+'" target="_blank" rel="noopener noreferrer">Explore original source ↗</a></p>':'<p class="helper">No published file linked.</p>')+'<dl class="profile">'+fields.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'+extra+controls+findings+'<h4 class="history-heading">Resource history</h4><ol class="history">'+r.history.map(h=>'<li><strong>Version '+h.version+'</strong><small>'+esc(h.event)+'</small></li>').join('')+'</ol></div>';
}
function render(rs,ui){
 const {tab='inventory',query='',area='all',stage='all',format='all',selected='R11'}=ui||{};
 const switcher='<div class="catalog-switch" role="group" aria-label="Resource stewardship view"><button type="button" class="secondary" data-resource-tab="inventory" aria-pressed="'+(tab==='inventory')+'">Inventory &amp; review</button><button type="button" class="secondary" data-resource-tab="gaps" aria-pressed="'+(tab==='gaps')+'">Gap-development queue</button></div>';
 const header='<h2>Resource stewardship</h2><p>Find what already exists. Review the exact asset, then curate, supplement or develop only where needed. A simulated approval never substitutes for scientific, rights, accessibility or institutional review.</p><div class="steward-metrics">'+[['Candidates',rs.items.filter(r=>r.stage==='candidate').length],['In review / revision',rs.items.filter(r=>['review','revision','due'].includes(r.stage)).length],['Reviewed in demo',rs.items.filter(r=>r.stage==='approved').length],['Identified gaps',rs.gaps.length]].map(([t,n])=>'<div><strong>'+n+'</strong><span>'+esc(t)+'</span></div>').join('')+'</div>'+switcher;
 if(tab==='gaps'){
 return header+'<p class="rule-note">Fictional practice signals only. Confirm alternatives first, record a disposition, then assign a development or review lead. Resource innovation is driven by school support needs.</p><div class="catalog-list">'+rs.gaps.map(g=>{
 let controls='';
 if(g.status==='discovered')controls='<form class="form-section gap-form" data-id="'+esc(g.id)+'"><div class="form-grid">'+select('gap-route-'+g.id,'Disposition',Object.entries(routes))+select('gap-owner-'+g.id,'Development / review lead',opts(owners))+'</div><label class="field-label"><input type="checkbox" name="alternatives" required/> Simulate checking existing resources first</label><div class="actions"><button type="submit">Record gap decision</button></div></form>';
 if(g.status==='development')controls='<div class="actions">'+actionButton('gap-ready',g.id,'Submit sample deliverable for review')+'</div>';
 if(g.status==='quality review')controls='<div class="actions"><button type="button" class="secondary" data-resource-open="'+esc(g.resource)+'">Open asset review</button></div>';
 if(g.status==='source review'){const eligible=rs.items.filter(r=>r.stage==='approved'&&source(r.id)[6].includes(g.area));controls=eligible.length?'<form class="form-section gap-source-form" data-id="'+g.id+'">'+select('gap-source-'+g.id,'Reviewed sample resource',eligible.map(r=>[r.id,name(r.id)]))+'<div class="actions"><button type="submit">Link reviewed sample</button></div></form>':'<p class="helper">No reviewed item tagged for this area yet. Complete item-level review first.</p>';}
 if(g.status==='linked in demo')controls='<p class="helper">Linked to '+esc(name(g.linked))+'; current status: '+esc(status(g.linked,rs))+'.</p>';
 if(g.status==='reviewed in demo')controls='<p class="helper">Current resource status: '+esc(status(g.resource,rs))+'.</p><button type="button" class="secondary" data-resource-open="'+esc(g.resource)+'">Open resource history</button>';
 return '<article><span class="tag">'+esc(g.status)+'</span><h3>'+esc(g.id+' · '+g.title)+'</h3><p><strong>Need signal:</strong> '+esc(g.signal)+'</p><p><strong>Check alternatives:</strong> '+esc(g.alternative)+'</p>'+(g.route?'<p><strong>Disposition:</strong> '+esc(routes[g.route])+' · '+esc(g.owner)+'</p>':'')+controls+'</article>';
 }).join('')+'</div>';
 }
 const visible=rs.items.filter(r=>{const s=source(r.id);return (area==='all'||s[6].includes(area))&&(stage==='all'||r.stage===stage)&&(format==='all'||s[3].includes(format))&&(!query||[s[0],s[1],s[2],s[7],s[6].map(areaName).join(' ')].join(' ').toLowerCase().includes(query.toLowerCase()));});
 const current=visible.find(r=>r.id===selected)||visible[0];
 const filters='<form id="resource-filter" class="steward-filters"><label>Search inventory<input id="resource-search" type="search" value="'+esc(query)+'" placeholder="Resource, topic or provider"/></label>'+select('resource-area','Practice area',[['all','All practice areas'],...C.areas],area,false)+select('resource-stage','Review status',[['all','All statuses'],...Object.entries(stages)],stage,false)+select('resource-format','Format',[['all','All formats'],...['Read','Listen','See','Try'].map(v=>[v,v])],format,false)+'<div class="actions"><button type="submit">Apply filters</button><button type="button" class="secondary" data-resource-clear>Clear</button></div></form>';
 return header+filters+'<p class="helper">'+visible.length+' of '+rs.items.length+' records shown</p><div class="queue" role="group" aria-label="Select resource">'+visible.map(r=>'<button type="button" data-resource-open="'+esc(r.id)+'" aria-pressed="'+String(current?.id===r.id)+'"><span><strong>'+esc(name(r.id))+'</strong><small>'+esc(r.id)+' · '+esc(source(r.id)[3])+' · v'+r.version+'</small></span><span class="tag">'+esc(stages[r.stage])+'</span></button>').join('')+'</div>'+(current?detail(current,rs):'<div class="empty">No matching resources. Try clearing filters.</div>');
}
function read(id){return document.getElementById(id)?.value||'';}
function formAction(form){if(form.id==='resource-review-form')return {type:'resource-submit',id:form.dataset.id,route:read('rr-route'),owner:read('rr-owner'),cadence:read('rr-cadence'),criteria:Object.fromEntries(criteria.map(c=>[c[0],read('rr-'+c[0])])),confirm:document.getElementById('rr-confirm').checked};if(form.classList.contains('gap-form'))return {type:'gap-route',id:form.dataset.id,route:read('gap-route-'+form.dataset.id),owner:read('gap-owner-'+form.dataset.id),alternatives:form.querySelector('[name=alternatives]').checked};if(form.classList.contains('gap-source-form'))return {type:'gap-source',id:form.dataset.id,resource:read('gap-source-'+form.dataset.id)};return null;}
return {initial,transition,entry,status,selectable,getRecommendations,held,render,formAction,criteria,stages};
})();
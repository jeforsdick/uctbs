/* UCTBS service operations prototype. Fixed fictional records only.
   No network, storage, real referral collection, or automated eligibility decisions. */
const UCTBS_DEMO_ENGINE=(()=>{
'use strict';
const leads=['Behavior specialist','Educational specialist','Interdisciplinary team','Operations / coordination'];
const levels={undecided:'Gather more context',universal:'Universal resources',targeted:'Targeted assistance',intensive:'Intensive partnership',connect:'Connect to existing provider'};
const reasons=['Need and local capacity support this route','Use existing supports before adding services','Partner preference and feasibility','More information or coordination needed','Capacity or access barrier needs team review'];
const timing=['Within 2 business days (illustrative)','This demo week','Next weekly team review'];
const sample=[
{id:'DEMO-01',title:'Strengthen a school team’s Tier 2 routines',org:'Example school A',role:'School team',path:'Request-driven',status:'review',need:'Improve an existing team decision routine and consistent staff practice.',capacity:'Established team and local coach; existing fidelity assessment is available.',barrier:'Need to clarify coaching time and implementation barriers.',coord:'Administrator awareness reported; coordination not yet confirmed.'},
{id:'DEMO-02',title:'Coaching for classroom routines',org:'Example school B',role:'Classroom teacher',path:'Request-driven',status:'review',need:'Teacher wants modeling and feedback for a chosen classroom practice.',capacity:'Local instructional coach available; behavior coaching experience uncertain.',barrier:'Teacher preference is clear; local authorization and schedule are unknown.',coord:'School leadership and local coach have not yet been contacted.'},
{id:'DEMO-03',title:'Map local coaching and resource gaps',org:'Example district C',role:'District leader',path:'Proactive relationship',status:'review',need:'Voluntary annual conversation identified interest in aligning behavior supports.',capacity:'Existing district support roles; capacity varies across sites.',barrier:'Need to understand district priorities and geographic access.',coord:'Liaison relationship initiated; service scope not agreed.'},
{id:'DEMO-04',title:'Help a coach practice performance feedback',org:'Example school D',role:'Coach',path:'Request-driven',status:'followup',need:'Strengthen a selected coaching competency.',capacity:'Existing coach with an agreed learning goal.',barrier:'Confirm protected time and local coordination.',coord:'Direct support not authorized yet.',level:'targeted',lead:'Educational specialist',reason:'Need and local capacity support this route',due:'This demo week',localReady:false,planReady:false},
{id:'DEMO-05',title:'Build a consistent classroom implementation routine',org:'Example school E',role:'Teacher and local coach',path:'Request-driven',status:'active',need:'Use a selected prevention practice during instruction.',capacity:'Local coach and participating educator; ongoing feedback needed.',barrier:'Implementation is inconsistent during transitions.',coord:'Illustrative local coordination and plan confirmed.',level:'targeted',lead:'Educational specialist',localReady:true,planReady:true,implementation:'Inconsistent implementation; reported feasibility barriers.',outcomes:'Little change in the selected classroom indicator.',localCapacity:'Local coach is participating but needs support to take over.',due:'Next weekly team review'},
{id:'DEMO-06',title:'Strengthen schoolwide support routines',org:'Example school F',role:'School team',path:'Request-driven',status:'active',need:'Support school team routines and local coaching.',capacity:'Local leadership and two participating support roles.',barrier:'Maintain practices across staffing changes.',coord:'Illustrative local coordination and plan confirmed.',level:'intensive',lead:'Interdisciplinary team',localReady:true,planReady:true,implementation:'Agreed practices consistently demonstrated in this fictional example.',outcomes:'Positive change in selected indicators.',localCapacity:'Local team can review data and provide follow-through.',due:'Next weekly team review'},
{id:'DEMO-07',title:'Review a practice with limited response',org:'Example school G',role:'School team',path:'Request-driven',status:'active',need:'Improve a selected educational outcome.',capacity:'Local team has established data-review routines.',barrier:'Current practice may not fit the underlying need.',coord:'Illustrative local coordination and plan confirmed.',level:'targeted',lead:'Behavior specialist',localReady:true,planReady:true,implementation:'Agreed practice implemented as planned in the sample review.',outcomes:'Limited change despite implementation.',localCapacity:'Local staff can participate in assessment and revisions.',due:'Next weekly team review'},
{id:'DEMO-08',title:'Maintain local coaching capacity',org:'Example district A',role:'District leadership',path:'Proactive relationship',status:'maintenance',need:'Keep local coaching routines working.',capacity:'Local leads established in the fictional partnership.',barrier:'Plan for new staff onboarding and changes in support needs.',coord:'Illustrative local plan confirmed.',level:'intensive',lead:'Interdisciplinary team',localReady:true,planReady:true,due:'Next scheduled check-in',localOwner:'Designated local coaching lead',reentry:'Return for review when agreed practice, outcomes or local capacity change.'},
{id:'DEMO-09',title:'Find accessible family learning materials',org:'Example family inquiry',role:'Family or caregiver',path:'Request-driven',status:'connected',need:'Understand school behavior support resources.',capacity:'Self-directed access with resource navigation.',barrier:'Plain-language access.',coord:'No direct school services in this example.',level:'universal',lead:'Operations / coordination',due:'Resource connection complete'}];
const partnerSeed=[{id:'P-A',name:'Example district A',liaison:'Interdisciplinary team',state:'Annual conversation completed',next:'Maintenance check-in',focus:'Sustain local coaching and onboarding.'},{id:'P-C',name:'Example district C',liaison:'Operations / coordination',state:'Annual conversation completed',next:'Follow up on interest in capacity mapping',focus:'Map existing supports and rural access.'},{id:'P-H',name:'Example charter network H',liaison:'Educational specialist',state:'Not yet contacted',next:'Offer a voluntary introductory conversation',focus:'Learn existing priorities; do not assume a need.'}];
const seededPlans={
'DEMO-04':{area:'coaching',audiences:['coach'],methods:['learning','mentor','coach'],services:['T05'],resources:['R08'],stance:'collaborate'},
'DEMO-05':{area:'classroom',audiences:['teacher','coach'],methods:['model','coach'],services:['T03','U01'],resources:['R01','R07'],stance:'collaborate'},
'DEMO-06':{area:'schoolwide',audiences:['team','admin'],methods:['systems','together','mentor'],services:['I01','I04'],resources:['R03','R10'],stance:'coach'},
'DEMO-07':{area:'individual',audiences:['team','specialist'],methods:['consult','together','review'],services:['T05'],resources:['R04'],stance:'collaborate'},
'DEMO-08':{area:'coaching',audiences:['district','coach'],methods:['review','mentor'],services:['I04','I02'],resources:['R08','R10'],stance:'sustain'},
'DEMO-09':{area:'family',audiences:['family'],methods:['resource','connect'],services:['U03'],resources:['R01'],stance:''}
};
function initial(){const cases=JSON.parse(JSON.stringify(sample));cases.forEach(c=>{if(seededPlans[c.id])c.supportPlan=UCTBS_PLANNER.normalize(c.level,seededPlans[c.id]);});return {cases,stewardship:UCTBS_RESOURCE.initial(),partners:JSON.parse(JSON.stringify(partnerSeed)),log:[{label:'Demo workspace initialized',detail:'All example records and plans are fictional; no actual requests are present.'}]};}
function requireRule(ok,msg){if(!ok)throw Error(msg);}
function transition(state,action){const a=action||{},next=JSON.parse(JSON.stringify(state));
const add=(label,detail)=>next.log.unshift({label,detail});
if(a.type.startsWith('resource-')||a.type.startsWith('gap-')){const result=UCTBS_RESOURCE.transition(next.stewardship,a);next.stewardship=result.state;add(result.label+' · Resource stewardship',result.detail);return next;}
const item=next.cases.find(c=>c.id===a.id);
const valid=(x,arr)=>arr.includes(x);
if(a.type==='outreach'||a.type==='conversation'||a.type==='partner-request'){
 const p=next.partners.find(x=>x.id===a.id);requireRule(p,'Choose a demo relationship.');
 if(a.type==='outreach'){p.state='Outreach recorded';p.next='Offer a mutually convenient conversation';add(p.name,'Voluntary outreach simulated.');}
 if(a.type==='conversation'){requireRule(p.state!=='Not yet contacted','Record the introductory outreach first.');p.state='Annual conversation completed';p.next='Agree on a follow-up priority';add(p.name,'Fictional annual needs-and-capacity conversation recorded.');}
 if(a.type==='partner-request'){requireRule(p.state==='Annual conversation completed','Complete the sample conversation first.');requireRule(!next.cases.some(c=>c.org===p.name&&['review','followup','active'].includes(c.status)),'This demo partner already has an open request.');
 const id='DEMO-'+String(10+next.cases.length-sample.length).padStart(2,'0');next.cases.push({id,title:'Explore local support priorities',org:p.name,role:'District or charter leader',path:'Proactive relationship',status:'review',need:'Partner expresses interest in exploring local implementation support.',capacity:'Existing capacity to clarify together.',barrier:'No assumptions about support level yet.',coord:'Voluntary sample request; scope and authorization not yet agreed.'});p.next='Weekly team review';add(p.name,'Simulated a voluntary request after a conversation: '+id+'.');}
 return next;
}
requireRule(item,'Choose a demo engagement.');
if(a.type==='match'){
 requireRule(item.status==='review','This item is not in team review.');
 requireRule(Object.hasOwn(levels,a.level)&&valid(a.lead,leads)&&valid(a.reason,reasons)&&valid(a.due,timing),'Choose a route, lead, rationale and follow-up timing.');
 item.supportPlan=UCTBS_PLANNER.normalize(a.level,a.supportPlan);requireRule(item.supportPlan.resources.every(id=>UCTBS_RESOURCE.entry(id,next.stewardship)?.stage!=='retired'),'Remove retired resources before recording the plan.');item.resourceRecommendations=UCTBS_RESOURCE.getRecommendations(item.supportPlan.resources,next.stewardship);item.level=a.level;item.lead=a.lead;item.reason=a.reason;item.due=a.due;item.status='followup';item.localReady=false;item.planReady=false;
 add(item.id+' · Team decision',levels[a.level]+'; '+a.reason+'. Lead: '+a.lead+'. Follow-up: '+a.due+'. Plan: '+UCTBS_PLANNER.describe(item.supportPlan)+'.');return next;
}
if(a.type==='coordinate'){
 requireRule(item.status==='followup'&&['targeted','intensive'].includes(item.level),'Only an assigned direct-support example can be coordinated.');
 item.localReady=true;item.coord='Simulated local coordination confirmed; no real authorization.';add(item.id+' · Coordination','Local contact, appropriate authorization and participant involvement simulated.');return next;
}
if(a.type==='plan'){
 requireRule(item.status==='followup'&&item.localReady&&['targeted','intensive'].includes(item.level),'Confirm local coordination before planning.');
 requireRule(item.supportPlan,'Record a modular support plan first.');requireRule(!UCTBS_RESOURCE.held(item.resourceRecommendations,next.stewardship).length,'A recommended resource is on hold. Return to team review first.');item.planReady=true;add(item.id+' · Plan','Illustrative goal, responsibilities, scope, measures and review schedule agreed.');return next;
}
if(a.type==='activate'){
 requireRule(item.status==='followup'&&['targeted','intensive'].includes(item.level)&&item.localReady&&item.planReady,'Confirm coordination and an agreed plan before activating.');
 requireRule(!UCTBS_RESOURCE.held(item.resourceRecommendations,next.stewardship).length,'A recommended resource is on hold. Return to team review first.');item.status='active';item.due='Next weekly team review';item.implementation='Baseline or implementation evidence to establish.';item.outcomes='Baseline or response evidence to establish.';item.localCapacity='Review local capacity at the first progress meeting.';
 add(item.id+' · Active support',levels[item.level]+' started in the simulation; review planned.');return next;
}
if(a.type==='connect'){
 requireRule(item.status==='followup'&&['universal','connect'].includes(item.level),'Choose a resource or existing-provider connection first.');
 requireRule(!UCTBS_RESOURCE.held(item.resourceRecommendations,next.stewardship).length,'A recommended resource is on hold. Return to team review first.');item.status='connected';item.due='Connection completed; re-entry available';add(item.id+' · Connection','Relevant resource/provider connection recorded; no direct school service initiated.');return next;
}
if(a.type==='return'){
 requireRule(['followup','active','maintenance','connected'].includes(item.status),'This item is already in team review.');
 item.status='review';item.due='Next weekly team review';add(item.id+' · Revisit','Returned to multidisciplinary review; no automatic increase in service intensity.');return next;
}
if(a.type==='progress'){
 requireRule(item.status==='active','Choose an active engagement.');
 requireRule(valid(a.decision,['maintain','adapt','intensify','fade'])&&valid(a.rationale,['Implementation barriers or feasibility','Limited outcome response despite implementation','Positive progress and local capacity','Insufficient evidence; gather more information']),'Select a decision and evidence rationale.');
 if(a.decision==='fade'){
  requireRule(a.sustain===true,'Confirm an illustrative sustainability plan first.');
  item.status='maintenance';item.localOwner='Designated local lead';item.reentry='Review again if implementation, outcomes or local capacity change.';item.due='Next scheduled maintenance check-in';
 }else if(a.decision==='intensify'){item.status='review';item.due='Next weekly team review';}
 else{item.due='Next weekly team review';}
 add(item.id+' · Progress decision',a.decision.toUpperCase()+': '+a.rationale+'. '+(a.decision==='fade'?'Local owner, data routines, check-in and re-entry simulated.':a.decision==='intensify'?'Team will reconsider matching and workload.':'Continue data collection and agreed follow-up.'));return next;
}
throw Error('Unknown demo action.');
}
return {initial,transition,levels,leads,reasons,timing};
})();
(function(){
'use strict';
if(typeof document==='undefined')return;
const engine=UCTBS_DEMO_ENGINE,content=document.getElementById('view-content'),metrics=document.getElementById('metrics'),feedback=document.getElementById('feedback');
if(!content||!metrics||!feedback)return;
let state=engine.initial(),view=location.hash==='#stewardship'?'stewardship':location.hash==='#catalog'?'catalog':'review',selected=null,catalogView='services',catalogFilter='all',resourceUI={tab:'inventory',query:'',area:'all',stage:'all',format:'all',selected:'R11'};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const statusName={review:'Team review',followup:'Follow-up',active:'Active support',maintenance:'Maintenance',connected:'Connected'};
const group=v=>v==='maintenance'?state.cases.filter(c=>['maintenance','connected'].includes(c.status)):state.cases.filter(c=>c.status===v);
const opt=(values,selected)=>values.map(v=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(v)+'</option>').join('');
const labelSelect=(id,label,values,selected)=>'<label>'+esc(label)+'<select id="'+id+'">'+opt(values,selected)+'</select></label>';
const levelSelect=current=>'<label>Proposed route<select id="route">'+Object.entries(engine.levels).map(([v,l])=>'<option value="'+esc(v)+'"'+(v===current?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
const field=(k,v)=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>';
function updateNav(){
 document.querySelectorAll('[data-view]').forEach(b=>{if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 document.querySelectorAll('[data-count]').forEach(el=>el.textContent=group(el.dataset.count).length);
 metrics.innerHTML=[['Awaiting team review','review'],['Assigned follow-up','followup'],['Active engagements','active'],['Maintenance / connections','maintenance']].map(([name,key])=>'<div class="metric-item"><strong class="metric">'+group(key).length+'</strong><span>'+name+'</span></div>').join('');
}
function details(c){
 const basics='<div class="case-detail"><div class="case-title"><h3>'+esc(c.id)+' · '+esc(c.title)+'</h3><span class="tag">'+esc(statusName[c.status])+'</span></div><dl class="profile">'+field('Request pathway',c.path)+field('Requester',c.role)+field('Need',c.need)+field('Existing capacity',c.capacity)+field('Barrier / information gap',c.barrier)+field('Local coordination',c.coord)+(c.lead?field('Assigned lead',c.lead):'')+(c.level?field('Proposed route',engine.levels[c.level]):'')+(c.reason?field('Team rationale',c.reason):'')+(c.due?field('Next follow-up',c.due):'')+'</dl>';
 let actions='';
 if(c.status==='review')actions='<form class="form-section" id="match-form"><h3>Record the team’s decision</h3><p class="helper">Discuss need, capacity, fit, existing providers, access and team workload. This is a team decision, not an automated score.</p><div class="form-grid">'+levelSelect(c.level||'undecided')+labelSelect('lead','Follow-up lead',engine.leads,c.lead)+labelSelect('reason','Decision rationale',engine.reasons,c.reason)+labelSelect('due','Follow-up timing',engine.timing,c.due)+'</div><div id="plan-composer">'+UCTBS_PLANNER.fields(c.level||'undecided',c.supportPlan,state.stewardship)+'</div><button type="submit">Record decision & assign follow-up</button></form>';
 if(c.status==='followup'){
 const direct=['targeted','intensive'].includes(c.level);
 actions='<div class="form-section"><h3>Follow through on the team decision</h3><p class="helper">Assigned lead: '+esc(c.lead)+'. Simulate the next steps without contacting anyone.</p>';
 if(direct)actions+='<p><strong>Local coordination:</strong> '+(c.localReady?'Simulated confirmation complete':'Not confirmed')+'</p><p><strong>Collaborative support plan:</strong> '+(c.planReady?'Simulated plan agreed':'Not agreed')+'</p><div class="rule-note">For direct school-based support, both checkpoints are required in this example. Confirm appropriate authority, participation, scope, goals, measures and review timing.</div><div class="actions"><button data-action="coordinate" '+(c.localReady?'disabled':'')+'>Simulate local coordination</button><button data-action="plan" '+(!c.localReady||c.planReady?'disabled':'')+'>Simulate agreed plan</button><button data-action="activate" '+(!c.localReady||!c.planReady?'disabled':'')+'>Start sample support</button></div>';
 else if(['universal','connect'].includes(c.level))actions+='<p>Connect the requester with relevant open resources or an appropriate existing provider, without initiating direct services.</p><button data-action="connect">Record sample connection</button>';
 else actions+='<p>Gather missing information through a collaborative conversation, then return the item to the next team review. No direct service has been assigned.</p>';
 actions+='<div class="actions"><button class="secondary" data-action="return">Return to weekly review</button></div></div>';
 }
 if(c.status==='active')actions='<div class="form-section"><h3>Review practice and outcomes</h3><dl class="profile">'+field('Implementation evidence',c.implementation)+field('Educational outcomes',c.outcomes)+field('Local capacity',c.localCapacity)+'</dl><p class="rule-note">If implementation is inconsistent, consider feasibility, fit and coaching before concluding that a practice does not work. If implementation is strong but response is limited, reassess the practice. Fading requires local capacity and an agreed follow-up plan.</p><form id="progress-form"><div class="form-grid">'+labelSelect('progress','Team decision',['maintain','adapt','intensify','fade'],'maintain')+labelSelect('progress-reason','Evidence rationale',['Implementation barriers or feasibility','Limited outcome response despite implementation','Positive progress and local capacity','Insufficient evidence; gather more information'])+'</div><label class="field-label"><input type="checkbox" id="sustain"/> Simulate agreement on local owner, data routines, next check-in and criteria for re-entry (required to fade)</label><div class="actions"><button type="submit">Record progress decision</button></div></form></div>';
 if(c.status==='maintenance')actions='<div class="form-section"><h3>Maintain local capacity</h3><p><strong>Local owner:</strong> '+esc(c.localOwner)+'</p><p><strong>Re-entry:</strong> '+esc(c.reentry)+'</p><p>Support intensity has decreased, but the relationship continues.</p><button class="secondary" data-action="return">Request renewed review</button></div>';
 if(c.status==='connected')actions='<div class="form-section"><h3>Connected, not permanently closed</h3><p>Open access and the opportunity to seek more assistance remain available.</p><button class="secondary" data-action="return">Return for more help</button></div>';
 return basics+(c.status!=='review'?UCTBS_PLANNER.summary(c.supportPlan,state.stewardship,c.resourceRecommendations):'')+actions+(c.status==='active'?'<div class="actions"><button class="secondary" data-action="return">Revisit support plan in team review</button></div>':'')+'</div>';
}
function render(){
 updateNav();
 if(view==='catalog'){content.innerHTML=UCTBS_PLANNER.catalog(catalogView,catalogFilter,state.stewardship);return;}
 if(view==='stewardship'){content.innerHTML=UCTBS_RESOURCE.render(state.stewardship,resourceUI);return;}
 if(view==='partners'){
 content.innerHTML='<h2>District and charter relationships</h2><p>Maintain contact before problems arise. The long-term vision is a designated liaison and voluntary annual needs-and-capacity conversation for every willing district or charter network.</p><div class="partner-grid">'+state.partners.map(p=>'<article class="partner"><div class="case-title"><h3>'+esc(p.name)+'</h3><span class="tag">'+esc(p.state)+'</span></div><p><strong>Liaison:</strong> '+esc(p.liaison)+'</p><p><strong>Focus:</strong> '+esc(p.focus)+'</p><p><strong>Next:</strong> '+esc(p.next)+'</p><div class="actions"><button class="secondary" data-partner="'+esc(p.id)+'" data-action="outreach">Record sample outreach</button><button class="secondary" data-partner="'+esc(p.id)+'" data-action="conversation" '+(p.state==='Not yet contacted'?'disabled':'')+'>Record sample conversation</button><button data-partner="'+esc(p.id)+'" data-action="partner-request" '+(p.state!=='Annual conversation completed'||state.cases.some(c=>c.org===p.name&&['review','followup','active'].includes(c.status))?'disabled':'')+'>Simulate voluntary request</button></div></article>').join('')+'</div>';return;
 }
 if(view==='capacity'){
 content.innerHTML='<h2>Team workload</h2><p>Review current commitments before accepting new work. Counts refer to assigned leads in the fictional workspace, not approved caseload limits or estimated staff hours.</p><div class="workload-row"><span>Lead role</span><span>Assigned follow-up</span><span>Active engagements</span></div>'+engine.leads.map(lead=>'<div class="workload-row"><strong>'+esc(lead)+'</strong><span>'+state.cases.filter(c=>c.lead===lead&&c.status==='followup').length+'</span><span>'+state.cases.filter(c=>c.lead===lead&&c.status==='active').length+'</span></div>').join('')+'<p class="rule-note">A future capacity view should distinguish direct contact, preparation, travel, documentation, resource development, supervision and protected time. Role-specific hours and staffing limits need validation before any operational deployment.</p>';return;
 }
 if(view==='log'){
 content.innerHTML='<h2>Decision history</h2><p>Illustrative session-only record of the team’s decisions and follow-up actions.</p><ol class="history">'+state.log.map(e=>'<li><strong>'+esc(e.label)+'</strong><small>'+esc(e.detail)+'</small></li>').join('')+'</ol>';return;
 }
 const rows=group(view);const headings={review:['Weekly team review','Review new requests and reconsider existing engagements together. Decide what to explore or offer, who follows up and when.'],followup:['Assigned follow-up','Move from a team decision to an agreed next step. Direct assistance requires local coordination and a collaborative plan.'],active:['Active assistance','Review practice implementation, educational outcomes and local capacity separately.'],maintenance:['Maintenance and connections','Maintain access and local relationships even when intensive assistance is no longer needed.']};
 if(!rows.some(c=>c.id===selected))selected=rows[0]?.id||null;
 const active=rows.find(c=>c.id===selected);
 content.innerHTML='<h2>'+headings[view][0]+'</h2><p>'+headings[view][1]+'</p>'+(rows.length?'<div class="queue" role="group" aria-label="Choose a fictional engagement">'+rows.map(c=>'<button type="button" data-case="'+esc(c.id)+'" aria-pressed="'+String(c.id===selected)+'"><span><strong>'+esc(c.title)+'</strong><small>'+esc(c.id)+' · '+esc(c.org)+' · '+esc(c.path)+'</small></span><span class="tag">'+esc(c.level?engine.levels[c.level]:statusName[c.status])+'</span></button>').join('')+'</div>'+details(active):'<div class="empty">No fictional engagements in this view. Other workspace views remain available.</div>');
}
function act(a,destination){
 try{state=engine.transition(state,a);feedback.textContent='Sample action recorded. '+state.log[0].label+'.';if(destination)view=destination;render();}
 catch(e){feedback.textContent=e.message;}
}
function val(id){return document.getElementById(id)?.value||'';}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;selected=null;feedback.textContent='';render();}));
document.getElementById('reset-demo').addEventListener('click',()=>{state=engine.initial();view='review';selected=null;resourceUI={tab:'inventory',query:'',area:'all',stage:'all',format:'all',selected:'R11'};feedback.textContent='Fictional demo reset.';render();});
content.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-open-stewardship')){view='stewardship';render();return;}if(b.dataset.resourceTab){resourceUI.tab=b.dataset.resourceTab;render();return;}if(b.hasAttribute('data-resource-clear')){resourceUI={tab:'inventory',query:'',area:'all',stage:'all',format:'all',selected:'R11'};render();return;}if(b.dataset.resourceOpen){resourceUI=resourceUI.tab==='inventory'?{...resourceUI,selected:b.dataset.resourceOpen}:{tab:'inventory',query:'',area:'all',stage:'all',format:'all',selected:b.dataset.resourceOpen};render();return;}if(b.dataset.resourceAction){act({type:b.dataset.resourceAction,id:b.dataset.resourceId});return;}if(b.dataset.catalogView){catalogView=b.dataset.catalogView;catalogFilter='all';render();return;}if(b.dataset.case){selected=b.dataset.case;feedback.textContent='';render();return;}const type=b.dataset.action;if(!type)return;const dest={activate:'active',connect:'maintenance',return:'review','partner-request':'review'}[type];act({type,id:b.dataset.partner||selected},dest);});
content.addEventListener('change',e=>{if(e.target.id==='route'){const p={area:val('plan-area'),audiences:[val('plan-aud1'),val('plan-aud2')],methods:[val('plan-method1'),val('plan-method2'),val('plan-method3')],services:[val('plan-service1'),val('plan-service2'),val('plan-service3')],resources:[1,2,3,4].map(i=>val('plan-resource'+i)),stance:val('plan-stance')};document.getElementById('plan-composer').innerHTML=UCTBS_PLANNER.fields(val('route'),p,state.stewardship);}if(e.target.id==='catalog-filter'){catalogFilter=e.target.value||'all';render();}});
content.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='resource-filter'){resourceUI={...resourceUI,query:val('resource-search'),area:val('resource-area')||'all',stage:val('resource-stage')||'all',format:val('resource-format')||'all'};render();return;}const resourceAction=UCTBS_RESOURCE.formAction(e.target);if(resourceAction){act(resourceAction);return;}if(e.target.id==='match-form'){try{const level=val('route');const supportPlan=UCTBS_PLANNER.read(level);act({type:'match',id:selected,level,lead:val('lead'),reason:val('reason'),due:val('due'),supportPlan},'followup');}catch(err){feedback.textContent=err.message;}}if(e.target.id==='progress-form'){const decision=val('progress');act({type:'progress',id:selected,decision,rationale:val('progress-reason'),sustain:document.getElementById('sustain').checked},decision==='fade'?'maintenance':decision==='intensify'?'review':'active');}});
render();
})();

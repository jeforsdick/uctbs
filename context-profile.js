/* Getting to Know You: fictional, conversational context profiles.
   No scores, automatic eligibility, uploads, real names or persistent records. */
const UCTBS_CONTEXT=(()=>{
'use strict';
const scopeLabels={educator:'Educator / classroom',coach:'Coach / specialist',school:'School / team',district:'District / charter network',family:'Family / caregiver'};
const statuses={new:'Not yet discussed',draft:'Conversation in progress',reviewed:'Context reviewed'};
const dispositions={more:'More context needed',enough:'Sufficient context for the next planning step'};
const unknown='unknown';
const fields=[
 {id:'priority',group:'Priorities and strengths',label:'What matters most to the partner?',help:'Start with the participant’s own goals, not a predetermined intervention.',options:[['foundations','Build foundational behavior knowledge'],['practice','Improve a selected practice or routine'],['skills','Strengthen student skill development'],['team','Improve teaming or data routines'],['coaching','Develop local coaching or specialist expertise'],['system','Coordinate or strengthen support systems'],['family','Improve family-school communication or access']]},
 {id:'strength',group:'Priorities and strengths',label:'What is already working?',help:'Identify assets that support the next step.',options:[['relationship','Engaged educators or existing supportive relationships'],['routines','Established practices or team routines'],['expertise','Existing local expertise or coaching role'],['resources','Useful materials or professional learning already in place'],['leadership','Leadership commitment and local ownership'],['emerging','Strengths are emerging; explore further']]},
 {id:'implementation',group:'Current practice and evidence',label:'Where is implementation right now?',help:'Describe what is happening; do not interpret lack of data as poor implementation.',options:[['exploring','Exploring or selecting a practice'],['starting','Preparing or beginning to implement'],['variable','Implementation is inconsistent or varies across settings'],['stable','Agreed practice appears established'],['maintenance','Maintaining or generalizing established practice'],['notapp','Not relevant to this information request']]},
 {id:'response',group:'Current practice and evidence',label:'What do we know about response so far?',help:'Keep outcomes separate from how consistently the practice is implemented.',options:[['baseline','Baseline or outcome information is still being established'],['positive','Partner reports positive change'],['limited','Partner reports limited or variable change'],['mixed','Different experiences or results across settings'],['notapp','No outcome review is needed for this inquiry']]},
 {id:'localroles',group:'Local capacity',label:'Who is already available to help?',help:'Map existing supports, including instructional coaches, specialists, teams and leaders.',options:[['coach','A local coach or specialist is available'],['team','An established school or district team is available'],['multiple','Multiple existing support roles are available'],['limited','Local support is limited or inconsistently available'],['family','Family / community partners or existing school contacts'],['notapp','No local staffing involvement needed for this inquiry']]},
 {id:'competence',group:'Local capacity',label:'What expertise can the partner build on?',help:'Consider both behavior knowledge and ability to support implementation.',options:[['foundation','Foundational knowledge is present; applied practice needs support'],['strong','Existing relevant expertise and coaching skills'],['mixed','Expertise varies across staff, teams or sites'],['develop','Foundational or applied expertise needs development'],['notapp','Not relevant to this inquiry']]},
 {id:'time',group:'Local capacity',label:'What time and resources are available?',help:'Capacity includes time, protected responsibilities and materials, not just headcount.',options:[['protected','Dedicated time and resources are available'],['some','Some capacity; scheduling or workload needs coordination'],['limited','Significant time, staffing or resource barriers'],['varies','Availability varies by setting or site'],['notapp','Not relevant to this inquiry']]},
 {id:'alignment',group:'Local capacity',label:'How does this fit existing work?',help:'Consider local leadership, existing initiatives, district supports and role clarity.',options:[['aligned','Existing priorities and local roles appear aligned'],['clarify','Coordination or role clarity needs further discussion'],['competing','Competing initiatives or expectations need reconciliation'],['notapp','Open information or self-directed learning only']]},
 {id:'barrier',group:'Implementation barriers',label:'Primary barrier to explore',help:'A working hypothesis, not a diagnosis or an automatic tier assignment.',options:[['knowledge','Knowledge or understanding'],['skill','Skill fluency or opportunities to practice'],['fit','Contextual fit, preferences or feasibility'],['time','Time, workload or staffing'],['resources','Materials, technology or access'],['coordination','Leadership, roles or coordination'],['data','Measurement or feedback routines'],['none','No specific barrier identified yet']]},
 {id:'barrier2',group:'Implementation barriers',label:'Additional barrier (if relevant)',help:'Capture interacting barriers without requiring a single explanation.',optional:true,options:[['knowledge','Knowledge or understanding'],['skill','Skill fluency or opportunities to practice'],['fit','Contextual fit, preferences or feasibility'],['time','Time, workload or staffing'],['resources','Materials, technology or access'],['coordination','Leadership, roles or coordination'],['data','Measurement or feedback routines'],['none','No additional barrier identified']]},
 {id:'preference',group:'Access and coordination',label:'Preferred way to engage',help:'Discuss the partner’s preference; offer accessible formats and alternative pathways.',options:[['self','Self-directed resources or introductory learning'],['virtual','Virtual consultation or coaching'],['onsite','In-person modeling or collaborative work'],['blend','Blended or flexible support'],['conversation','Conversation first; decide together']]},
 {id:'access',group:'Access and coordination',label:'Accessibility and participation considerations',help:'Consider language, disability access, geography, schedule and technology without collecting personal details.',options:[['flex','Flexible format, schedule or delivery needed'],['language','Language or accessible-format options to discuss'],['travel','Travel, distance or technology access to consider'],['none','No additional access need reported'],['notapp','Not relevant to the immediate inquiry']]},
 {id:'coord',group:'Access and coordination',label:'Current coordination context',help:'This describes awareness or involvement only. It is not authorization to deliver services.',options:[['none','Local contacts / coordination not yet clarified'],['reported','Requester reports local leader or team awareness'],['discussed','Simulated local planning conversation has occurred'],['liaison','Existing district / charter liaison relationship'],['family','Family participation and school contacts to clarify'],['open','Open resources only; no direct school work proposed']]}
];
const evidenceTypes=[
 {id:'voice',label:'Partner perspectives',help:'Conversation, priorities, preferences or educator/family feedback',scopes:Object.keys(scopeLabels)},
 {id:'practice',label:'Existing practice / implementation information',help:'Routine observation, implementation check, local practice review',scopes:['educator','coach','school','district']},
 {id:'outcomes',label:'Existing local outcome information',help:'Relevant aggregate student, educator or system indicators; no individual records here',scopes:Object.keys(scopeLabels)},
 {id:'tfi',label:'Tiered Fidelity Inventory (TFI)',help:'Existing schoolwide fidelity results if appropriate',scopes:['school','district']},
 {id:'set',label:'School-wide Evaluation Tool (SET) or other school assessment',help:'Reuse a relevant existing assessment where appropriate',scopes:['school','district']},
 {id:'dsfi',label:'District Systems Fidelity Inventory or local district assessment',help:'Existing district systems information, not a new mandatory assessment',scopes:['district']},
 {id:'workforce',label:'Local workforce / support inventory',help:'Existing staffing, roles, time and coaching infrastructure',scopes:['coach','school','district']},
 {id:'prior',label:'Previous supports and response',help:'Existing learning, coaching, interventions or local services',scopes:Object.keys(scopeLabels)}
];
const evidenceOptions=[['unknown','Not yet discussed'],['reported','Reported available; clarify existing summary'],['reviewed','Existing summary reviewed in simulation'],['unavailable','Not available / not yet collected'],['notapp','Not needed for this purpose']];
const sourceOptions=[['unknown','Source not yet established'],['partner','Partner conversation'],['local','Existing local records / summary'],['observation','Authorized observation or practice review (simulated)'],['multiple','Multiple sources considered (simulated)']];
const nextActions=[['voice','Clarify partner priorities and preferences'],['data','Review relevant existing information'],['roles','Clarify local roles, expertise or capacity'],['barrier','Explore barriers, feasibility and access'],['coord','Coordinate with local leaders and support personnel'],['planning','Discuss next-step support together'],['connection','Connect to open resources or an existing provider']];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getLabel=(options,value)=>options.find(x=>x[0]===value)?.[1]||'Not yet discussed';
const fieldLabel=(id,v)=>getLabel([[unknown,'Not yet discussed'],...fields.find(x=>x.id===id).options],v);
const allowed=(opts,v)=>opts.some(x=>x[0]===v);
function infer(record,partner=false){
 if(partner)return 'district';
 const role=record.role.toLowerCase();
 if(role.includes('family')||role.includes('caregiver'))return 'family';
 if(role.includes('district')||role.includes('charter'))return 'district';
 if(role.includes('team')&&!role.includes('teacher and'))return 'school';
 if(role.includes('coach')&&!role.includes('teacher'))return 'coach';
 if(role.includes('specialist'))return 'coach';
 if(role.includes('administrator'))return 'school';
 return 'educator';
}
function applicable(scope){return evidenceTypes.filter(x=>x.scopes.includes(scope));}
function base(record,partner=false){
 const scope=infer(record,partner);
 return {scope,status:'new',version:0,values:Object.fromEntries(fields.map(f=>[f.id,unknown])),evidence:Object.fromEntries(applicable(scope).map(e=>[e.id,unknown])),source:unknown,disposition:'more',nextAction:'voice',history:[]};
}
const seed={
 'DEMO-01':{priority:'team',strength:'routines',localroles:'team',alignment:'clarify',implementation:'variable',barrier:'coordination',coord:'reported',source:'partner',evidence:{voice:'reviewed',tfi:'reported',prior:'reported'},nextAction:'roles'},
 'DEMO-02':{priority:'practice',strength:'relationship',localroles:'coach',competence:'mixed',barrier:'skill',preference:'onsite',coord:'none',source:'partner',evidence:{voice:'reviewed',practice:'unknown'},nextAction:'coord'},
 'DEMO-03':{priority:'system',strength:'expertise',localroles:'multiple',competence:'mixed',time:'varies',access:'travel',alignment:'clarify',coord:'liaison',source:'partner',evidence:{voice:'reviewed',workforce:'reported',dsfi:'unknown'},nextAction:'data'},
 'DEMO-04':{priority:'coaching',strength:'expertise',localroles:'coach',competence:'foundation',time:'some',barrier:'skill',coord:'none',preference:'blend',source:'partner',evidence:{voice:'reviewed',prior:'reported'},nextAction:'coord'},
 'DEMO-05':{priority:'practice',strength:'relationship',localroles:'coach',competence:'foundation',time:'some',alignment:'aligned',implementation:'variable',response:'limited',barrier:'fit',preference:'blend',coord:'discussed',source:'multiple',evidence:{voice:'reviewed',practice:'reviewed',outcomes:'reviewed'},nextAction:'planning'},
 'DEMO-06':{priority:'system',strength:'leadership',localroles:'multiple',competence:'strong',time:'protected',alignment:'aligned',implementation:'stable',response:'positive',barrier:'none',coord:'discussed',source:'multiple',evidence:{voice:'reviewed',practice:'reviewed',outcomes:'reviewed',workforce:'reported'},nextAction:'planning'},
 'DEMO-07':{priority:'practice',strength:'routines',localroles:'team',competence:'mixed',time:'some',alignment:'aligned',implementation:'stable',response:'limited',barrier:'fit',coord:'discussed',source:'multiple',evidence:{voice:'reviewed',practice:'reviewed',outcomes:'reviewed'},nextAction:'barrier'},
 'DEMO-08':{priority:'coaching',strength:'leadership',localroles:'multiple',competence:'strong',time:'protected',alignment:'aligned',implementation:'maintenance',response:'positive',barrier:'none',coord:'liaison',source:'multiple',evidence:{voice:'reviewed',workforce:'reviewed',prior:'reviewed'},nextAction:'planning'},
 'DEMO-09':{priority:'family',strength:'relationship',implementation:'notapp',response:'notapp',localroles:'notapp',competence:'notapp',time:'notapp',alignment:'notapp',preference:'self',coord:'open',source:'partner',evidence:{voice:'reviewed',outcomes:'notapp',prior:'notapp'},nextAction:'connection'}
};
function initial(record,partner=false){
 const p=base(record,partner);
 if(partner){
   if(record.state==='Not yet contacted')return p;
   p.values={...p.values,priority:record.id==='P-A'?'coaching':'system',strength:'expertise',coord:'liaison',localroles:'multiple'};
   p.evidence.voice='reported';p.source='partner';p.status='draft';p.version=1;p.nextAction='data';p.history=[{version:1,event:'Illustrative relationship context opened'}];return p;
 }
 const s=seed[record.id];if(!s)return p;
 fields.forEach(f=>{if(s[f.id])p.values[f.id]=s[f.id];});
 applicable(p.scope).forEach(e=>{if(s.evidence?.[e.id])p.evidence[e.id]=s.evidence[e.id];});
 p.source=s.source||unknown;p.nextAction=s.nextAction||'voice';p.version=1;
 const existing=['active','maintenance','connected'].includes(record.status);
 p.status=existing?'reviewed':'draft';p.disposition=existing?'enough':'more';
 p.history=[{version:1,event:existing?'Existing fictional engagement: context reviewed':'Initial fictional request context recorded'}];
 return p;
}
function ready(p){return !!p&&p.status==='reviewed'&&p.disposition==='enough';}
function save(old,input){
 if(!old)throw Error('Open a context profile first.');
 const valid=(ok,msg)=>{if(!ok)throw Error(msg);};
 const p=JSON.parse(JSON.stringify(old));const incoming=input||{};
 valid(['draft','reviewed'].includes(incoming.status),'Choose a draft or reviewed disposition.');
 for(const f of fields){const v=incoming.values?.[f.id]||unknown;valid(v===unknown||allowed(f.options,v),'Choose a valid response for '+f.label);p.values[f.id]=v;}
 if(p.values.barrier!=='none'&&p.values.barrier!==unknown&&p.values.barrier===p.values.barrier2)p.values.barrier2=unknown;
 for(const e of applicable(p.scope)){const v=incoming.evidence?.[e.id]||unknown;valid(allowed(evidenceOptions,v),'Choose an existing-information status.');p.evidence[e.id]=v;}
 valid(allowed(sourceOptions,incoming.source),'Choose the basis for the context discussion.');
 valid(Object.hasOwn(dispositions,incoming.disposition),'Choose a team planning disposition.');
 valid(allowed(nextActions,incoming.nextAction),'Choose a next step.');
 p.source=incoming.source;p.disposition=incoming.disposition;p.nextAction=incoming.nextAction;p.status=incoming.status;
 if(p.status==='reviewed'){
   valid(incoming.confirm===true,'Confirm the fictional collaborative review before marking this profile reviewed.');
   valid(p.source!==unknown,'Identify the source of the information; use a draft if it is not yet known.');
   if(p.disposition==='enough'){
     valid(p.values.priority!==unknown,'Clarify the partner’s priority before marking context sufficient for planning.');
     valid(p.scope==='family'||p.values.localroles!==unknown,'Clarify available local support, or select not relevant, before marking context sufficient for planning.');
   }
 }else p.disposition='more';
 p.version=old.version+1;
 p.history.unshift({version:p.version,event:p.status==='draft'?'Context draft saved':dispositions[p.disposition]+'; collaborative review simulated',next:getLabel(nextActions,p.nextAction)});
 return p;
}
function optionSelect(id,title,options,value,extra=''){
 return '<label for="'+id+'">'+esc(title)+'<select id="'+id+'" '+extra+'>'+options.map(([v,l])=>'<option value="'+esc(v)+'"'+(value===v?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
}
function statusText(p){return statuses[p?.status]||statuses.new;}
function summary(p,version,linked){
 if(!p)return '<p class="helper">No contextual profile yet.</p>';
 const items=[['Partner priority',fieldLabel('priority',p.values.priority)],['Existing strengths',fieldLabel('strength',p.values.strength)],['Local support',fieldLabel('localroles',p.values.localroles)],['Primary barrier',fieldLabel('barrier',p.values.barrier)]];
 const stale=Number.isInteger(version)&&version!==p.version;
 return '<div class="context-summary"><div class="case-title"><h4>Getting to Know You</h4><span class="tag">'+esc(statusText(p))+(p.version?' · v'+p.version:'')+'</span></div><dl class="profile">'+items.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p class="helper"><strong>Next:</strong> '+esc(getLabel(nextActions,p.nextAction))+'. '+esc(p.status==='reviewed'?dispositions[p.disposition]:'Preliminary context; clarify through follow-up.')+'</p>'+(stale?'<p class="rule-note">The context has changed since the last agreed plan (v'+version+'). Revisit scope and fit before making a new commitment. Existing assistance is not automatically withdrawn.</p>':'')+(linked?'<p class="helper">Linked district / charter profile: '+esc(linked.name)+' · '+esc(statusText(linked.context))+' (separate relationship context; not a substitute for this engagement profile).</p>':'')+'</div>';
}
const groupHelp={'Priorities and strengths':'Start by listening and identifying assets.','Current practice and evidence':'What is already being implemented? What is known about its results?','Local capacity':'Understand expertise, existing people, time and alignment.','Implementation barriers':'Identify hypotheses to explore collaboratively.','Access and coordination':'Understand preferences and local connections; formal authorization is a separate checkpoint.'};
function detail(record,kind,partners){
 const p=record.context;
 const linked=kind==='engagement'?partners.find(x=>x.name===record.org):null;
 const title=kind==='relationship'?record.name:record.id+' · '+record.title;
 const info=kind==='relationship'?[['Existing relationship',record.state],['Liaison',record.liaison],['Current focus',record.focus],['Next contact',record.next]]:[['Request pathway',record.path],['Requester',record.role],['Requested need',record.need],['Initial capacity information',record.capacity],['Initial information gap',record.barrier],['Local coordination context',record.coord]];
 const detailRows=info.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('');
 const groups=[...new Set(fields.map(f=>f.group))];
 const form=groups.map((g,i)=>'<details class="context-group"'+(i===0?' open':'')+'><summary>'+esc(g)+'</summary><p class="helper">'+esc(groupHelp[g])+'</p><div class="form-grid">'+fields.filter(f=>f.group===g).map(f=>'<div class="context-field">'+optionSelect('ctx-'+f.id,f.label,[[unknown,'Not yet discussed'],...f.options],p.values[f.id])+'<p class="helper">'+esc(f.help)+'</p></div>').join('')+'</div></details>').join('');
 const evidence=applicable(p.scope).map(e=>'<div class="quality-row"><div><strong>'+esc(e.label)+'</strong><p>'+esc(e.help)+'</p></div>'+optionSelect('ctx-e-'+e.id,'Information status',evidenceOptions,p.evidence[e.id])+'</div>').join('');
 return '<div class="case-detail"><div class="case-title"><h3>'+esc(title)+'</h3><span class="tag">'+esc(scopeLabels[p.scope])+'</span></div><p class="helper">Use fictional options only. This is an example of a staff-facilitated conversation, not an application, fidelity assessment or score. No student records, files, or personal information.</p><dl class="profile">'+detailRows+'</dl>'+summary(p,record.planContextVersion,linked)+'<form id="context-form" data-id="'+esc(record.id)+'" data-kind="'+esc(kind)+'" class="form-section"><h3>Collaborative context conversation</h3><p class="helper">Open only the topics relevant to the partner. Unknown or not applicable is acceptable. Save a partial draft anytime.</p>'+form+'<details class="context-group"><summary>Existing information and assessment inventory</summary><p class="helper">Use summaries of what already exists; do not request another assessment by default. No scores or raw records are collected. These options do not establish assessment validity or evidence of effectiveness.</p>'+evidence+'</details><div class="context-review"><h4>What do we know, and what happens next?</h4><div class="form-grid">'+optionSelect('ctx-source','Primary information source',sourceOptions,p.source)+optionSelect('ctx-disposition','Team planning disposition',Object.entries(dispositions),p.disposition)+optionSelect('ctx-next','Next contextual follow-up',nextActions,p.nextAction)+'</div><label class="field-label"><input type="checkbox" id="ctx-confirm"/> Confirm that a collaborative discussion with appropriate participants has been simulated. This does not establish local authorization.</label><div class="actions"><button type="submit" class="secondary" name="save" value="draft">Save sample draft</button><button type="submit" name="save" value="reviewed">Record collaborative review</button></div><p class="helper">A reviewed profile can still identify more information needed. The team decides whether it knows enough for the next step; no scoring or automatic recommendation is used.</p></div></form><h4 class="history-heading">Profile history</h4>'+(p.history.length?'<ol class="history">'+p.history.map(h=>'<li><strong>Version '+h.version+'</strong><small>'+esc(h.event)+(h.next?' · Next: '+esc(h.next):'')+'</small></li>').join('')+'</ol>':'<p class="helper">No discussion recorded yet.</p>')+(kind==='engagement'?'<div class="actions"><button type="button" class="secondary" data-context-return="'+esc(record.id)+'">Return to engagement</button></div>':'<div class="actions"><button type="button" class="secondary" data-context-return-partners>Return to district relationships</button></div>')+'</div>';
}
function render(cases,partners,ui){
 const kind=ui.kind||'engagement';
 const records=kind==='relationship'?partners:cases;
 const visible=records.filter(r=>(ui.filter==='all'||!ui.filter||r.context.status===ui.filter)&&(ui.scope==='all'||!ui.scope||r.context.scope===ui.scope));
 const current=visible.find(r=>r.id===ui.selected)||visible[0];
 const counts=[['Not yet discussed','new'],['In progress','draft'],['Reviewed','reviewed']].map(([l,k])=>'<div><strong>'+records.filter(r=>r.context.status===k).length+'</strong><span>'+esc(l)+'</span></div>').join('');
 return '<h2>Getting to Know You</h2><p>Understand the context before matching support. Keep relationship-level knowledge separate from the specific request; record existing assets, information gaps and agreed next steps, not a readiness score.</p><div class="catalog-switch" role="group" aria-label="Profile scope"><button type="button" class="secondary" data-context-kind="engagement" aria-pressed="'+(kind==='engagement')+'">Engagement profiles</button><button type="button" class="secondary" data-context-kind="relationship" aria-pressed="'+(kind==='relationship')+'">District / charter profiles</button></div><div class="context-metrics">'+counts+'</div><div class="form-grid context-filters">'+optionSelect('context-status-filter','Review status',[['all','All statuses'],...Object.entries(statuses)],ui.filter||'all')+optionSelect('context-scope-filter','Partner context',[['all','All contexts'],...Object.entries(scopeLabels)],ui.scope||'all')+'</div><p class="helper">'+visible.length+' of '+records.length+' fictional profiles shown</p><div class="queue" role="group" aria-label="Choose a context profile">'+visible.map(r=>'<button type="button" data-context-select="'+esc(r.id)+'" aria-pressed="'+String(r.id===current?.id)+'"><span><strong>'+esc(kind==='relationship'?r.name:r.title)+'</strong><small>'+esc(r.id+' · '+scopeLabels[r.context.scope])+'</small></span><span class="tag">'+esc(statusText(r.context))+'</span></button>').join('')+'</div>'+(current?detail(current,kind,partners):'<div class="empty">No matching profiles.</div>');
}
function read(form,record,status){
 const read=id=>document.getElementById(id)?.value||unknown;
 return {status,values:Object.fromEntries(fields.map(f=>[f.id,read('ctx-'+f.id)])),evidence:Object.fromEntries(applicable(record.context.scope).map(e=>[e.id,read('ctx-e-'+e.id)])),source:read('ctx-source'),disposition:read('ctx-disposition'),nextAction:read('ctx-next'),confirm:document.getElementById('ctx-confirm').checked};
}
return {initial,ready,save,summary,render,read,statusText,scopeLabels,statuses,dispositions,fields,applicable,nextActions};
})();

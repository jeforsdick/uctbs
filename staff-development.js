/* Fictional staff development and supervision. No real personnel, licensure,
   HR decisions, employee rankings, recordings, sensitive notes or persistence. */
const UCTBS_STAFF=(()=>{
'use strict';
const shared=[
 ['C1','Collaborative relationships','Establish shared purpose, clarify roles, seek preferences and preserve educator and family agency.','Intake or goal-setting observation; collaborative goal and feedback'],
 ['C2','Contextual assessment','Use multiple sources, distinguish practice and implementation barriers and identify who can address them.','Context map and justified implementation hypothesis'],
 ['C3','Evidence-informed practice selection','Identify meaningful practices, essential components, evidence and scope limits.','Practice selection and scope rationale'],
 ['C4','Individualized support design','Match components and intensity to barriers, preferences, resources and feasible conditions.','Collaborative support plan and rationale'],
 ['C5','Performance-based coaching','Demonstrate instruction, modeling, rehearsal, feedback or other agreed strategies and adapt to context.','Observed or simulated coaching performance and feedback'],
 ['C6','Measurement and interpretation','Distinguish Center delivery, educator practice, feasibility and meaningful outcomes; interpret limitations.','Measure definitions, display and decision rationale'],
 ['C7','Adaptation and sustainability','Use evidence and context to adapt or fade support; plan maintenance and re-entry.','Adaptation decision and follow-up plan'],
 ['C8','Professional boundaries and capacity building','Work within authority, protect privacy and dignity, communicate concerns and build local ownership.','Scope and safeguard review; local capacity plan']
];
const strands={
 behavior:[['B1','Function-based assessment and support','Collaboratively assess relevant context and function; match feasible function-based supports and replacement skills within qualifications.','Simulated FBA/BSP reasoning and implementation review'],['B2','Behavioral measurement and intervention adjustment','Define behavior and implementation measures, interpret patterns and collaborate on appropriate support adjustments.','Measure definitions, sample graphs and scoped decision rationale']],
 education:[['ED1','Instructional integration and classroom systems','Model proactive practices that fit authentic classroom routines, instruction and learner needs.','Classroom routine model, rehearsal and contextual adaptation'],['ED2','Applied professional learning and educator support','Design clear objectives, examples, practice, feedback, accessible learning and transfer to daily instruction.','Applied learning design and demonstrated coaching sequence']]
};
const roles={behavior:'Behavior implementation specialist',education:'Educational implementation specialist'};
const supervisors=[['implementation','Implementation & innovation leadership'],['scientific','Scientific leadership'],['peer','Qualified peer / mentor']];
const evidenceTypes=[['self','Self-reflection (not a demonstrated competency judgment)'],['simulation','Observed rehearsal / simulation'],['authentic','Authorized authentic performance (fictional)'],['artifact','Approved work-sample review (fictional)']];
const levels={unknown:'Not assessed / no evidence',0:'0 · Skill not yet demonstrated in this sample',1:'1 · With guidance',2:'2 · Independent',3:'3 · Generalizes and adapts'};
const supports=[['instruction','Explicit instruction and examples'],['model','Modeling'],['rehearse','Rehearsal and performance feedback'],['observe','Observation and collaborative feedback'],['coplan','Co-planning and problem-solving'],['mentor','Peer mentoring / consultation'],['review','Data interpretation and reflection'],['learning','Reviewed resource or professional learning'],['workload','Protected time, role clarification or workload adjustment']];
const barriers=[['none','No additional barrier reported'],['time','Time / workload / competing responsibilities'],['practice','Limited opportunities to practice'],['skill','Knowledge or skill fluency'],['fit','Contextual fit or available resources'],['access','Access / participation / scheduling'],['coord','Role clarity or coordination'],['unknown','Explore further']];
const workloadLabels=[['unknown','Not discussed'],['manageable','Current commitments appear manageable'],['review','Review competing commitments together'],['adjust','Workload / protected-time adjustment requested']];
const cadence=[['weekly','Weekly'],['biweekly','Every two weeks'],['monthly','Monthly'],['agreed','Another mutually agreed check-in']];
const followups=[['practice','Continue supported practice'],['observe','Arrange an observation or work-sample review'],['learning','Identify an appropriate learning resource'],['feedback','Rehearse and provide specific feedback'],['workload','Review assignments, workload or protected time'],['scope','Consult qualified leadership / clarify scope'],['maintain','Maintain skill and revisit in another context']];
const goalDecisions=[['continue','Continue support'],['adapt','Adapt development support'],['complete','Complete this development goal; maintain touchpoint'],['pause','Pause goal and clarify support needs']];
const weeks=Array.from({length:12},(_,i)=>[i+1,'Demo week '+(i+1)]);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=(b,m)=>{if(!b)throw Error(m);};
const has=(list,v)=>list.some(x=>x[0]===v);
const label=(list,v)=>list.find(x=>x[0]===v)?.[1]||'Not recorded';
const comps=s=>[...shared,...strands[s.role]];
const comp=(s,id)=>comps(s).find(x=>x[0]===id);
const validWeek=w=>Number.isInteger(Number(w))&&Number(w)>=1&&Number(w)<=12;
const goal=(s,id)=>s.goals.find(g=>g.id===id);
const active=s=>s.goals.filter(g=>g.status==='open');
const validCase=(s,c)=>c&&['followup','active','maintenance'].includes(c.status)&&(c.lead==='Interdisciplinary team'||c.lead===(s.role==='behavior'?'Behavior specialist':'Educational specialist'));
const staffCases=(state,s)=>state.cases.filter(c=>s.assignments.includes(c.id));
const validResource=(state,id)=>!id||UCTBS_RESOURCE.entry(id,state.stewardship)?.stage==='approved';
const reviewedEvidence=e=>e.source!=='self'&&e.reviewed===true&&e.level!=='unknown';
function initial(){
 const make=(id,role,name,assignments)=>({id,role,name,assignments,goals:[],evidence:[],contacts:[],workload:[],history:[]});
 const a=make('STAFF-01','behavior','Sample behavior specialist A',['DEMO-07','DEMO-06']);
 const b=make('STAFF-02','education','Sample educational specialist A',['DEMO-04','DEMO-05','DEMO-06']);
 const c=make('STAFF-03','behavior','Sample behavior specialist B',['DEMO-08']);
 const d=make('STAFF-04','education','Sample educational specialist B',[]);
 function seed(s,code,support,level,source,barrier){
  s.goals.push({id:s.id+'-G01',code,target:2,support,owner:'implementation',cadence:'biweekly',barrier,status:'open',opened:1,resource:null,reviews:[]});
  s.evidence.push({id:s.id+'-E01',code,week:1,source,level,reviewed:source!=='self',reviewer:source==='self'?null:'implementation',second:false,goalId:s.goals[0].id,next:'practice'});
  s.workload.push({week:1,status:s.id==='STAFF-02'?'review':'manageable',barrier:s.id==='STAFF-02'?'time':'none',next:s.id==='STAFF-02'?'workload':'practice',owner:'implementation',cadence:'biweekly'});
  s.history.push({event:'Fictional development example opened',detail:code+'; all findings are invented.'});
 }
 seed(a,'C5','rehearse','1','simulation','practice');seed(b,'C6','mentor','unknown','self','time');seed(c,'B2','review','2','artifact','none');
 return {people:[a,b,c,d]};
}
function aggregate(state){
 const people=state.staffDevelopment.people;
 const allGoals=people.flatMap(s=>s.goals),allEvidence=people.flatMap(s=>s.evidence),allContacts=people.flatMap(s=>s.contacts);
 return {people:people.length,open:allGoals.filter(g=>g.status==='open').length,completed:allGoals.filter(g=>g.status==='completed').length,paused:allGoals.filter(g=>g.status==='paused').length,supervisionContacts:allContacts.length,reviewedSamples:allEvidence.filter(reviewedEvidence).length,workloadConversations:people.filter(s=>s.workload.length).length,workloadFollowups:people.filter(s=>['review','adjust'].includes(s.workload.at(-1)?.status)).length};
}
function transition(state,a){
 const s=state.staffDevelopment.people.find(p=>p.id===a.id);ok(s,'Choose a fictional specialist.');
 const record=(event,detail)=>{s.history.unshift({event,detail});return {label:'Staff development · '+event,detail:'Fictional staff workflow updated; see staff workspace for sample details.'};};
 if(a.type==='staff-assignment'){
  const c=state.cases.find(c=>c.id===a.caseId);
  ok(c,'Choose a sample engagement.');ok(a.confirm===true,'Confirm the simulated assignment review.');
  if(a.change==='add'){ok(validCase(s,c),'Choose an active, follow-up or maintenance engagement aligned with this role.');ok(!s.assignments.includes(c.id),'Already linked.');s.assignments.push(c.id);}
  else if(a.change==='remove'){ok(s.assignments.includes(c.id),'This engagement is not linked.');s.assignments=s.assignments.filter(id=>id!==c.id);}
  else throw Error('Choose add or remove.');
  return record('Workload link reviewed',a.change+' '+c.id+'; planning link only, not service authorization or staff-hours.');
 }
 if(a.type==='staff-goal'){
  ok(comp(s,a.code),'Choose a role-appropriate competency.');ok(!s.goals.some(g=>g.status!=='completed'&&g.code===a.code),'An open or paused development goal already exists for this competency.');
  ok(validWeek(a.week)&&[1,2,3].includes(Number(a.target))&&has(supports,a.support)&&has(supervisors,a.owner)&&has(cadence,a.cadence)&&has(barriers,a.barrier),'Choose goal criterion, development strategy, barrier, mentor and check-in cadence.');
  ok(validResource(state,a.resource),'Choose a reviewed-in-demo resource or no resource.');
  ok(a.confirm===true,'Confirm a collaborative fictional goal and protected learning discussion.');
  const id=s.id+'-G'+String(s.goals.length+1).padStart(2,'0');
  s.goals.push({id,code:a.code,target:Number(a.target),support:a.support,owner:a.owner,cadence:a.cadence,barrier:a.barrier,status:'open',opened:Number(a.week),resource:a.resource?{id:a.resource,version:UCTBS_RESOURCE.entry(a.resource,state.stewardship).version}:null,reviews:[]});
  return record('Development goal opened',id+' · '+comp(s,a.code)[1]+'.');
 }
 if(a.type==='staff-evidence'){
  ok(comp(s,a.code)&&validWeek(a.week)&&has(evidenceTypes,a.source)&&has(followups,a.next),'Choose competency, sample week, source and next step.');
  const g=a.goalId?goal(s,a.goalId):null;
  ok(!a.goalId||g&&g.code===a.code&&Number(a.week)>=g.opened,'Link evidence only to a matching goal and week.');
  const self=a.source==='self';
  ok(typeof a.level==='string','Choose a sample level.');
  ok(self?a.level==='unknown':Object.hasOwn(levels,a.level)&&a.level!=='unknown','Self-reflection is not a competency rating; choose a level only for observed or reviewed evidence.');
  ok(self||has(supervisors,a.reviewer),'Choose an appropriate reviewing role.');
  ok(a.confirm===true,'Confirm a simulated evidence review; no real personnel or school records.');
  const id=s.id+'-E'+String(s.evidence.length+1).padStart(2,'0');
  s.evidence.push({id,code:a.code,week:Number(a.week),source:a.source,level:a.level,reviewed:!self,reviewer:self?null:a.reviewer,second:!self&&a.second===true,goalId:g?.id||null,next:a.next});
  return record('Development evidence recorded',id+' · '+comp(s,a.code)[1]+' · '+label(evidenceTypes,a.source)+'.');
 }
 if(a.type==='staff-contact'){
  ok(validWeek(a.week)&&has(supervisors,a.owner)&&has(supports,a.support)&&has(followups,a.next)&&has(barriers,a.barrier),'Choose supervision contact, feedback, barrier and next action.');
  const g=a.goalId?goal(s,a.goalId):null;
  ok(!a.goalId||g&&Number(a.week)>=g.opened,'Choose an existing goal and valid week.');
  const min=Number(a.minutes);ok(a.minutes!==''&&a.minutes!=null&&Number.isInteger(min)&&min>=1&&min<=240,'Enter 1–240 elapsed supervision minutes.');
  ok(a.confirm===true,'Confirm a fictional developmental contact.');
  s.contacts.push({week:Number(a.week),owner:a.owner,support:a.support,next:a.next,barrier:a.barrier,minutes:min,goalId:g?.id||null});
  return record('Developmental supervision contact',label(supports,a.support)+'; '+min+' elapsed minutes; '+label(followups,a.next)+'.');
 }
 if(a.type==='staff-workload'){
  ok(validWeek(a.week)&&has(workloadLabels,a.status)&&has(barriers,a.barrier)&&has(followups,a.next)&&has(supervisors,a.owner)&&has(cadence,a.cadence),'Choose workload signal, contextual barrier and agreed next step.');
  ok(a.confirm===true,'Confirm the sample workload conversation.');
  s.workload.push({week:Number(a.week),status:a.status,barrier:a.barrier,next:a.next,owner:a.owner,cadence:a.cadence});
  return record('Workload support discussed',label(workloadLabels,a.status)+'; '+label(followups,a.next)+'.');
 }
 if(a.type==='staff-review'){
  const g=goal(s,a.goalId);ok(g&&['open','paused'].includes(g.status),'Choose an open or paused goal.');
  ok(validWeek(a.week)&&Number(a.week)>=Math.max(g.opened,...g.reviews.map(r=>r.week))&&has(goalDecisions,a.decision)&&has(supports,a.support)&&has(followups,a.next)&&has(supervisors,a.owner)&&has(cadence,a.cadence),'Choose a review decision and next support.');
  ok(a.confirm===true,'Confirm the collaborative development review.');
  const ev=a.evidenceId?s.evidence.find(e=>e.id===a.evidenceId):null;
  ok(!a.evidenceId||ev&&ev.code===g.code&&ev.goalId===g.id&&ev.week<=Number(a.week),'Choose a linked, same-competency sample recorded by the review week.');
  if(a.decision==='complete'){
   ok(!a.replaceResource,'Update learning-resource links in a separate development review before completing the goal.');
   ok(ev&&reviewedEvidence(ev)&&Number(ev.level)>=g.target,'Goal completion needs a reviewed performance sample at the agreed illustrative criterion. Self-reflection or attendance alone is not sufficient.');
   ok(a.maintenance===true,'Confirm a continued learning touchpoint.');
   if(g.target===3){ok(ev.second===true&&ev.source==='authentic','Generalization target requires a simulated authentic performance sample with a second-review check.');ok(s.evidence.some(x=>x.id!==ev.id&&x.goalId===g.id&&x.code===g.code&&x.source==='authentic'&&reviewedEvidence(x)&&Number(x.level)>=2&&x.week<ev.week),'Generalization requires another reviewed authentic practice sample from an earlier demo week.');}
   ok(!g.resource||!UCTBS_RESOURCE.held([g.resource],state.stewardship).length,'A linked reviewed resource is on hold. Revisit the resource before completing this goal.');
  }
  g.reviews.push({week:Number(a.week),decision:a.decision,support:a.support,next:a.next,owner:a.owner,cadence:a.cadence,evidence:ev?JSON.parse(JSON.stringify(ev)):null,maintenance:a.maintenance===true});
  if(a.replaceResource===true){ok(validResource(state,a.resource),'Choose a currently reviewed resource or remove the link.');g.resource=a.resource?{id:a.resource,version:UCTBS_RESOURCE.entry(a.resource,state.stewardship).version}:null;}
  g.support=a.support;g.owner=a.owner;g.cadence=a.cadence;g.status=a.decision==='complete'?'completed':a.decision==='pause'?'paused':'open';
  return record('Development goal reviewed',g.id+' · '+label(goalDecisions,a.decision)+'; '+label(followups,a.next)+'.');
 }
 throw Error('Unknown staff development action.');
}
function select(id,title,opts,v='',optional=false){return '<label for="'+id+'">'+esc(title)+'<select id="'+id+'"'+(optional?'':' required')+'><option value="">'+(optional?'None / not selected':'Choose…')+'</option>'+opts.map(([k,n])=>'<option value="'+esc(k)+'"'+(String(v)===String(k)?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';}
const grid=x=>'<div class="form-grid">'+x+'</div>';
const field=(k,v)=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>';
const cards=rows=>'<div class="steward-metrics">'+rows.map(([n,t])=>'<div><strong>'+esc(n)+'</strong><span>'+esc(t)+'</span></div>').join('')+'</div>';
const confirm=(t)=>'<label class="field-label"><input type="checkbox" id="staff-confirm" required/> '+esc(t)+'</label>';
const form=(type,s,body,submit)=>'<form class="form-section staff-form" data-type="'+esc(type)+'" data-id="'+esc(s.id)+'">'+body+'<div class="actions"><button type="submit">'+esc(submit)+'</button></div></form>';
const goalOpts=s=>s.goals.filter(g=>g.status!=='completed').map(g=>[g.id,g.id+' · '+comp(s,g.code)[1]]);
const compOpts=s=>comps(s).map(x=>[x[0],x[0]+' · '+x[1]]);
const resourceOpts=state=>UCTBS_CATALOG.resources.filter(r=>validResource(state,r[0])).map(r=>[r[0],r[1]+' · reviewed in demo']);
const nameResource=id=>UCTBS_CATALOG.resources.find(r=>r[0]===id)?.[1]||id;
const latestEvidence=(s,code)=>s.evidence.filter(e=>e.code===code&&reviewedEvidence(e)).slice().sort((a,b)=>a.week-b.week).at(-1);
function competencyView(state,s){
 const rows=comps(s).map(x=>{const e=latestEvidence(s,x[0]);return '<details class="context-group"><summary>'+esc(x[0]+' · '+x[1])+' <span class="tag">'+esc(e?levels[e.level]:'Not assessed')+'</span></summary><p>'+esc(x[2])+'</p><p><strong>Possible evidence:</strong> '+esc(x[3])+'</p><p class="helper">'+esc(e?'Latest reviewed sample: W'+e.week+' · '+label(evidenceTypes,e.source)+' · '+label(supervisors,e.reviewer):'No reviewed performance sample. Missing evidence does not mean lack of skill.')+'</p>'+s.evidence.filter(y=>y.code===x[0]).slice().reverse().map(y=>'<p class="helper">'+esc(y.id+' · W'+y.week+' · '+label(evidenceTypes,y.source)+(y.source==='self'?' · Reflection only':' · '+levels[y.level])+(y.second?' · Second-review check recorded':''))+'</p>').join('')+'</details>';}).join('');
 return '<h3>Role-appropriate competency framework</h3><p class="helper">C1–C8 reuse the proposed Coaching Academy framework. B / ED strands are proposed additions for staff roles. The sample 0–3 rubric is developmental, with missing evidence shown separately. Do not average across domains or use ratings for employment, licensure or authorization decisions.</p>'+rows+form('staff-evidence',s,'<h3>Record sample competency evidence</h3><p class="helper">Self-reflection is recorded without a level. Performance observations and work-sample reviews must be within authorized scope; this demo uses only fictional selections. Link to a goal when appropriate.</p>'+grid(select('staff-week','Demo week',weeks)+select('staff-code','Competency',compOpts(s))+select('staff-goal','Linked goal',goalOpts(s),'',true)+select('staff-source','Evidence source',evidenceTypes)+select('staff-level','Sample level',Object.entries(levels),'unknown')+select('staff-reviewer','Reviewer role (not for self-reflection)',supervisors,'',true)+select('staff-next','Feedback / next action',followups))+'<label class="field-label"><input type="checkbox" id="staff-second"/> Simulate an additional independent review of the sample.</label>'+confirm('Simulate evidence review only; no actual personnel records.'),'Record sample evidence');
}
function goalsView(state,s,ui){
 const cardsHtml=s.goals.map(g=>{const held=g.resource&&UCTBS_RESOURCE.held([g.resource],state.stewardship).length;return '<article class="partner"><div class="case-title"><h3>'+esc(g.id+' · '+comp(s,g.code)[1])+'</h3><span class="tag">'+esc(g.status)+'</span></div><dl class="profile">'+field('Illustrative criterion',levels[g.target])+field('Development support',label(supports,g.support))+field('Contextual barrier',label(barriers,g.barrier))+field('Mentor / check-in',label(supervisors,g.owner)+' · '+label(cadence,g.cadence))+(g.resource?field('Learning resource',nameResource(g.resource.id)+' · v'+g.resource.version+(held?' · HOLD':' · reviewed in demo')):'')+'</dl>'+g.reviews.slice().reverse().map(r=>'<p class="helper">'+esc('W'+r.week+' · '+label(goalDecisions,r.decision)+' · '+label(followups,r.next)+(r.evidence?' · evidence '+r.evidence.id:''))+'</p>').join('')+(held?'<p class="rule-note">Resource recommendation is held. Review before relying on it.</p>':'')+'</article>';}).join('');
 const candidates=s.goals.filter(g=>['open','paused'].includes(g.status));const g=candidates.find(x=>x.id===ui.goalId)||candidates[0];
 const rf=g?form('staff-review',s,'<h3>Review a development goal</h3>'+grid(select('staff-review-goal','Goal to review',candidates.map(x=>[x.id,x.id+' · '+comp(s,x.code)[1]]),g.id)+select('staff-week','Demo week',weeks)+select('staff-evidence','Linked evidence sample',s.evidence.filter(e=>e.goalId===g.id&&e.code===g.code).map(e=>[e.id,e.id+' · W'+e.week+' · '+label(evidenceTypes,e.source)+(e.source==='self'?'':' · '+levels[e.level])]),'',true)+select('staff-decision','Development decision',goalDecisions)+select('staff-support','Next development support',supports,g.support)+select('staff-next','Next action',followups)+select('staff-owner','Mentor / lead',supervisors,g.owner)+select('staff-cadence','Next check-in',cadence,g.cadence)+select('staff-resource','Replacement learning resource (optional)',resourceOpts(state),'',true))+'<label class="field-label"><input type="checkbox" id="staff-replace-resource"/> Change the learning-resource link in this review (leave resource empty to remove it).</label><label class="field-label"><input type="checkbox" id="staff-maintenance"/> Agree to a continued learning touchpoint if completing this goal.</label>'+confirm('Simulate collaborative review, including evidence limitations.'),'Record sample goal review'):'<p class="helper">No open or paused goals to review.</p>';
 return '<h3>Individualized professional learning</h3><p>Choose goals with the specialist, match learning support to need, rehearse and review evidence. Completing a goal is not certification or graduation from supervision.</p>'+cardsHtml+(s.goals.length?'':'<p class="helper">No development goals recorded yet.</p>')+'<div class="actions"><button type="button" class="secondary" data-staff-goal-form="new">Open new goal</button><button type="button" class="secondary" data-staff-goal-form="review">Review existing goal</button></div>'+(ui.goalForm==='review'?rf:form('staff-goal',s,'<h3>Open a collaborative development goal</h3>'+grid(select('staff-week','Demo week',weeks)+select('staff-code','Competency',compOpts(s))+select('staff-target','Illustrative demonstration criterion',[[1,levels[1]],[2,levels[2]],[3,levels[3]]],2)+select('staff-support','Development strategy',supports)+select('staff-barrier','Contextual barrier',barriers)+select('staff-owner','Development mentor',supervisors)+select('staff-cadence','Check-in cadence',cadence)+select('staff-resource','Reviewed-in-demo learning resource',resourceOpts(state),'',true))+confirm('Simulate agreement on the skill, practice opportunity, support and protected time.'),'Open sample development goal'));
}
function supervisionView(s){
 return '<h3>Developmental supervision and feedback</h3><p class="helper">These are not clinical supervision hours, credential records, disciplinary notes or actual employee evaluations. Use appropriate qualified supervision and host procedures for real services.</p>'+(s.contacts.length?'<ol class="history">'+s.contacts.slice().reverse().map(x=>'<li><strong>W'+x.week+' · '+esc(label(supports,x.support))+' · '+x.minutes+' elapsed min</strong><small>'+esc(label(supervisors,x.owner)+' · '+label(barriers,x.barrier)+' · '+label(followups,x.next))+'</small></li>').join('')+'</ol>':'<p class="helper">No sample contacts recorded.</p>')+form('staff-contact',s,'<h3>Log a sample supervision contact</h3>'+grid(select('staff-week','Demo week',weeks)+select('staff-goal','Development goal',goalOpts(s),'',true)+select('staff-owner','Mentor / supervisor role',supervisors)+select('staff-support','Support provided',supports)+select('staff-barrier','Barrier discussed',barriers)+select('staff-next','Feedback / next action',followups)+'<label>Elapsed supervision minutes<input id="staff-minutes" type="number" min="1" max="240" step="1" value="30" required/></label>')+confirm('Simulate a developmental supervision contact.'),'Record sample contact');
}
function workloadView(state,s,ui){
 const linked=staffCases(state,s);
 const addable=state.cases.filter(c=>validCase(s,c)&&!s.assignments.includes(c.id));
 const remove=ui.assignment==='remove';const options=remove?linked:addable;
 const list=linked.map(c=>'<div class="case-title"><span><strong>'+esc(c.id+' · '+c.title)+'</strong><p class="helper">'+esc(c.status+' · '+c.lead+(validCase(s,c)?'':' · Revisit assignment alignment'))+'</p></span><span class="tag">Planning link</span></div>').join('');
 return '<h3>Engagement commitments and workload support</h3><p class="helper">These are explicit fictional planning links, not assignments of real personnel, service permissions or staff-hour estimates. Multiple specialists may be linked to interdisciplinary work; do not sum these links as distinct engagements. Role-level contact and workload records remain in the organizational analytics workspace.</p>'+(linked.length?list:'<p class="helper">No linked sample engagements.</p>')+'<div class="actions"><button type="button" class="secondary" data-staff-assignment="add">Add planning link</button><button type="button" class="secondary" data-staff-assignment="remove">Remove planning link</button><button type="button" class="secondary" data-staff-analytics>View role-level analytics</button></div>'+(options.length?form('staff-assignment',s,'<h4>'+ (remove?'Remove':'Add')+' sample engagement link</h4><input type="hidden" id="staff-change" value="'+(remove?'remove':'add')+'"/>'+grid(select('staff-case','Engagement',options.map(c=>[c.id,c.id+' · '+c.title])))+confirm('Simulate an explicit workload planning conversation.'),'Record planning link'):'<p class="helper">No eligible engagements for this action.</p>')+'<h3>Workload and protected learning conversations</h3>'+(s.workload.length?'<ol class="history">'+s.workload.slice().reverse().map(x=>'<li><strong>W'+x.week+' · '+esc(label(workloadLabels,x.status))+'</strong><small>'+esc(label(barriers,x.barrier)+' · '+label(followups,x.next)+' · '+label(supervisors,x.owner)+' · '+label(cadence,x.cadence))+'</small></li>').join('')+'</ol>':'<p class="helper">Not yet discussed.</p>')+form('staff-workload',s,'<h4>Record sample workload support</h4>'+grid(select('staff-week','Demo week',weeks)+select('staff-status','Workload conversation',workloadLabels)+select('staff-barrier','Barrier / protected-time need',barriers)+select('staff-next','Next step',followups)+select('staff-owner','Responsible leadership role',supervisors)+select('staff-cadence','Follow-up',cadence))+confirm('Simulate a supportive workload discussion, not an employment judgment.'),'Record workload conversation');
}
function render(state,ui={}){
 const people=state.staffDevelopment.people,stats=aggregate(state);
 const visible=people.filter(s=>!ui.role||ui.role==='all'||s.role===ui.role);
 const s=visible.find(x=>x.id===ui.id)||visible[0];const tab=ui.tab||'goals';
 const tabs=[['goals','Development goals'],['competencies','Competency evidence'],['supervision','Supervision & feedback'],['workload','Workload & support']];
 return '<h2>Staff supervision &amp; development</h2><p>Apply the same collaborative implementation-support principles to our own specialists. Develop role-appropriate competencies, create protected practice opportunities, provide observation and feedback, and review barriers to high-quality service.</p><p class="rule-note"><strong>Public fictional prototype.</strong> All people, evidence and assignments are invented. No personnel files, employee rankings, automated employment decisions, licensure or BCBA supervision hours. A real staff workspace requires separate authorized access, confidential records and host personnel/supervision policies.</p>'+cards([[stats.people,'Fictional specialists'],[stats.open,'Open development goals'],[stats.reviewedSamples,'Reviewed performance samples'],[stats.workloadFollowups,'Workload conversations needing follow-up']])+'<p class="helper">Whole-workspace activity counts only; not performance scores or staffing commitments.</p>'+grid(select('staff-role-filter','Specialist role',[['all','All roles'],...Object.entries(roles)],ui.role||'all'))+'<div class="queue" role="group" aria-label="Choose fictional specialist">'+visible.map(x=>'<button type="button" data-staff-select="'+esc(x.id)+'" aria-pressed="'+String(x.id===s?.id)+'"><span><strong>'+esc(x.name)+'</strong><small>'+esc(roles[x.role])+'</small></span><span class="tag">'+active(x).length+' open goal'+(active(x).length===1?'':'s')+'</span></button>').join('')+'</div>'+(s?'<div class="case-detail"><h3>'+esc(s.name)+'</h3><p class="helper">'+esc(roles[s.role])+' · '+esc(s.id)+'</p><div class="catalog-switch" role="group" aria-label="Staff development sections">'+tabs.map(([id,t])=>'<button type="button" class="secondary" data-staff-tab="'+id+'" aria-pressed="'+String(tab===id)+'">'+esc(t)+'</button>').join('')+'</div>'+({goals:()=>goalsView(state,s,ui),competencies:()=>competencyView(state,s),supervision:()=>supervisionView(s),workload:()=>workloadView(state,s,ui)}[tab]||(()=>goalsView(state,s,ui)))()+'<details class="context-group"><summary>Development decision history</summary>'+(s.history.length?'<ol class="history">'+s.history.map(x=>'<li><strong>'+esc(x.event)+'</strong><small>'+esc(x.detail)+'</small></li>').join('')+'</ol>':'<p class="helper">No sample history.</p>')+'</details></div>':'<div class="empty">No sample specialists match.</div>');
}
function read(form){
 const v=k=>document.getElementById('staff-'+k)?.value||'';
 const checked=k=>!!document.getElementById('staff-'+k)?.checked;
 return {type:form.dataset.type,id:form.dataset.id,week:v('week'),code:v('code'),target:v('target'),support:v('support'),barrier:v('barrier'),owner:v('owner'),cadence:v('cadence'),resource:v('resource'),goalId:v('review-goal')||v('goal'),source:v('source'),level:v('level'),reviewer:v('reviewer'),second:checked('second'),next:v('next'),minutes:v('minutes'),status:v('status'),evidenceId:v('evidence'),decision:v('decision'),maintenance:checked('maintenance'),replaceResource:checked('replace-resource'),caseId:v('case'),change:v('change'),confirm:checked('confirm')};
}
return {initial,aggregate,transition,render,read,comps,validCase};
})();

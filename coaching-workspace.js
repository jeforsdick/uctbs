/* Coaching workspace: fictional support cycles, no student-level records or persistence.
   One open cycle per engagement; completed cycles remain in history. */
const UCTBS_COACH=(()=>{
'use strict';
const C=UCTBS_CATALOG;
const goals={
 foundations:[['explain','Explain a selected behavior-support principle using an applied example','accurate responses out of agreed practice examples'],['apply','Select a feasible preventive strategy for a case example','accurate decisions out of agreed examples']],
 classroom:[['routine','Teach and prompt the agreed classroom routine during selected opportunities','agreed practice steps implemented out of applicable steps'],['reinforce','Deliver agreed acknowledgement and feedback during the selected routine','agreed implementation opportunities completed out of opportunities observed']],
 schoolwide:[['teamroutine','Use the agreed schoolwide team decision routine','agreed team process steps completed out of applicable steps'],['prevention','Support staff implementation of the agreed preventive practice','agreed implementation steps completed out of applicable steps']],
 targeted:[['targetroutine','Implement the agreed targeted intervention routine','agreed steps implemented out of applicable steps'],['monitor','Use the agreed intervention review and adjustment process','agreed review steps completed out of applicable steps']],
 individual:[['plan','Implement the agreed function-based support plan during a selected routine','agreed plan steps implemented out of applicable steps'],['review','Collaboratively assess and revise a selected function-based support component','agreed assessment or planning steps completed out of applicable steps']],
 skills:[['teach','Teach and prompt a selected communication, regulation or independence skill','agreed instructional steps implemented out of applicable steps'],['generalize','Arrange opportunities for skill practice across agreed settings','agreed practice opportunities arranged out of planned opportunities']],
 data:[['decision','Use an agreed data-based team decision routine','agreed decision-process steps completed out of applicable steps'],['measure','Use the agreed measurement and review procedure','agreed measurement steps completed out of applicable steps']],
 coaching:[['feedback','Deliver collaborative, specific performance feedback using an agreed rubric','agreed feedback steps demonstrated out of applicable steps'],['cycle','Lead an agreed coaching cycle with planning, observation and feedback','agreed coaching steps completed out of applicable steps']],
 district:[['roles','Implement the agreed local support coordination routine','agreed coordination steps completed out of applicable steps'],['capacity','Establish agreed local coaching and onboarding procedures','agreed system-development steps completed out of applicable steps']],
 family:[['communication','Implement the jointly agreed family-school communication routine','agreed communication steps completed out of applicable steps'],['shared','Use a jointly selected collaborative planning process','agreed collaboration steps completed out of applicable steps']]
};
const strategies=[
 ['learn','Explicit instruction and examples','learning'],
 ['rehearse','Rehearsal with performance feedback','coach'],
 ['model','Live or video modeling','model'],
 ['observe','Observation and specific feedback','coach'],
 ['coplan','Co-assessment or co-planning','together'],
 ['prompt','Prompts, visuals or job aids','resource'],
 ['consult','Collaborative barrier problem-solving','consult'],
 ['systems','Systems design and action planning','systems'],
 ['mentor','Mentoring the local coach','mentor'],
 ['data','Joint review of practice and outcomes','review'],
 ['connect','Connection to an existing provider','connect']
];
const barriers=[['knowledge','Knowledge or understanding'],['skill','Skill fluency / practice'],['fit','Contextual fit or feasibility'],['time','Time or workload'],['resources','Materials or access'],['coordination','Roles or coordination'],['data','Measurement or feedback'],['unknown','Explore further; no conclusion yet']];
const owners=[['educator','Participating educator'],['coach','Designated local coach / specialist'],['team','Designated school team lead'],['admin','Designated administrator'],['district','District / charter lead'],['family','Participating family-school team']];
const cadence=[['weekly','Weekly check-in'],['biweekly','Every two weeks'],['monthly','Monthly'],['agreed','Other mutually agreed timing']];
const modes=[['onsite','In person'],['virtual','Virtual'],['async','Asynchronous / indirect support']];
const staff=[['behavior','Behavior specialist'],['education','Educational specialist'],['team','Interdisciplinary team'],['local','Local coach only (local record)']];
const contacts=[['delivered','Delivered as planned'],['adapted','Delivered with adaptation'],['missed','Not delivered / reschedule']];
const feedback=[['strength','Identify a specific strength and reinforce effective practice'],['model','Model or rehearse the agreed practice again'],['adjust','Collaboratively adjust a barrier or feasibility issue'],['data','Review implementation evidence together'],['local','Local lead practices or takes the next step'],['followup','Clarify or reschedule the next contact']];
const sources=[['direct','Authorized observation / practice demonstration (simulated)'],['local','Existing local implementation summary (simulated)'],['report','Partner self-report (simulated)']];
const phases=[['baseline','Initial practice sample'],['followup','Follow-up practice sample']];
const outcomeSignals=[['unknown','No relevant outcome evidence yet'],['positive','Positive change reported / observed'],['variable','Variable or mixed response'],['limited','Limited change reported / observed'],['notapp','Not an outcome review for this contact']];
const capacitySignals=[['unknown','Capacity not yet assessed'],['lead','Center still leads substantial work'],['together','Local staff implement with support'],['local','Local staff demonstrate agreed practice independently'],['vary','Capacity varies by setting or person']];
const decisions=[['continue','Continue current cycle'],['adapt','Adapt methods within agreed scope'],['transfer','Shift more responsibility to local personnel'],['review','Request team review of scope / intensity'],['complete','Complete this cycle and retain the relationship']];
const rationales=[['practice','Implementation evidence and feasibility'],['response','Outcome response and context'],['capacity','Local competency and independence'],['preference','Partner preference and access'],['insufficient','Insufficient evidence; gather more information']];
const maintenanceRoutines=[['data','Local lead reviews agreed practice and outcome information'],['coaching','Local coach provides periodic practice feedback'],['onboard','Local team maintains onboarding and team routines'],['family','Family-school team reviews agreed routines and communication']];
const touchpoints=[['2weeks','In two demo weeks'],['month','In one demo month'],['quarter','In one demo quarter'],['agreed','At another mutually agreed check-in']];
const reentry=[['fidelity','Agreed practice becomes inconsistent'],['outcomes','Relevant outcomes change or support is no longer a fit'],['capacity','Staffing, capacity or priorities change'],['any','Partner requests help or any of the above changes']];
const touchpointSignals=[['none','No new re-entry concern reported'],...reentry];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=(list,key)=>list.find(x=>x[0]===key)?.[1]||'Not selected';
const ok=(cond,msg)=>{if(!cond)throw Error(msg);};
const has=(list,key)=>list.some(x=>x[0]===key);
const choices=c=>goals[c.supportPlan?.area]||[];
const methods=c=>strategies.filter(s=>c.supportPlan?.methods?.includes(s[2]));
const roles=C.roles;
const phaseLabel={open:'Open cycle',completed:'Completed cycle',archived:'Archived cycle'};
const eligible=c=>!!c?.supportPlan&&['targeted','intensive'].includes(c.level);
const activeCycle=c=>(c.coachingCycles||[]).find(x=>x.status==='open');
const currentRevision=c=>c.supportRevision||1;
const current=(c,cycle)=>cycle.area===c.supportPlan?.area&&cycle.planRevision===currentRevision(c)&&cycle.contextVersion===c.planContextVersion&&cycle.contextVersion===c.context?.version&&UCTBS_CONTEXT.ready(c.context);
const mutable=(c,cycle)=>c.status==='active'&&c.localReady&&c.planReady&&current(c,cycle);
const goalFor=cycle=>(goals[cycle.area]||[]).find(g=>g[0]===cycle.goal);
const pct=o=>Math.round(o.correct/o.total*1000)/10;
function seed(c){
 if(!eligible(c)||!['DEMO-05','DEMO-06','DEMO-07','DEMO-08'].includes(c.id))return [];
 const defs={
 'DEMO-05':{goal:'routine',strategy:'model',barrier:'fit',owner:'coach',stance:'collaborate',samples:[[4,10],[6,10],[7,10]],capacity:'together',outcome:'limited'},
 'DEMO-06':{goal:'teamroutine',strategy:'systems',barrier:'coordination',owner:'team',stance:'coach',samples:[[5,10],[8,10],[9,10]],capacity:'local',outcome:'positive'},
 'DEMO-07':{goal:'plan',strategy:'coplan',barrier:'fit',owner:'team',stance:'collaborate',samples:[[8,10],[9,10],[9,10]],capacity:'together',outcome:'limited'},
 'DEMO-08':{goal:'cycle',strategy:'mentor',barrier:'coordination',owner:'district',stance:'sustain',samples:[[6,10],[9,10],[9,10]],capacity:'local',outcome:'positive'}
 };
 const d=defs[c.id];const finished=c.status==='maintenance';
 const cycle={id:c.id+'-C01',status:finished?'completed':'open',area:c.supportPlan.area,planRevision:currentRevision(c),contextVersion:c.planContextVersion,goal:d.goal,strategy:d.strategy,barrier:d.barrier,owner:d.owner,stance:d.stance,target:80,cadence:'weekly',contacts:[{week:1,strategy:d.strategy,mode:'onsite',staff:'team',status:'delivered',minutes:45,feedback:'strength'},{week:2,strategy:d.strategy,mode:'virtual',staff:'team',status:'delivered',minutes:30,feedback:'data'}],observations:d.samples.map(([correct,total],i)=>({week:i+1,phase:i===0?'baseline':'followup',source:'direct',correct,total})),reviews:[{week:3,outcome:d.outcome,capacity:d.capacity,decision:finished?'complete':'continue',rationale:finished?'capacity':'practice',stance:d.stance,strategy:d.strategy}],sustain:finished?{owner:d.owner,routine:'onboard',touchpoint:'month',reentry:'any',confirmed:true}:null,touchpoints:[],history:[{event:finished?'Fictional completed cycle with continuing touchpoint':'Fictional coaching cycle opened',detail:'Sample contact and observation records; not real data.'}]};
 return [cycle];
}
function normalizeGoal(c,a){
 ok(choices(c).some(g=>g[0]===a.goal),'Choose a goal aligned with the agreed practice area.');
 ok(has(methods(c),a.strategy),'Choose a strategy within the agreed delivery methods.');
 ok(has(barriers,a.barrier)&&has(owners,a.owner)&&has(roles,a.stance)&&has(cadence,a.cadence),'Choose barrier, local owner, implementation role and cadence.');
 ok([70,80,90,100].includes(Number(a.target)),'Choose an illustrative goal criterion.');
 ok(a.confirm===true,'Confirm that the goal and plan were collaboratively agreed in the simulation.');
 return {goal:a.goal,strategy:a.strategy,barrier:a.barrier,owner:a.owner,stance:a.stance,cadence:a.cadence,target:Number(a.target)};
}
function validWeek(w){return Number.isInteger(Number(w))&&Number(w)>=1&&Number(w)<=12;}
function transition(c,a,registry){
 ok(eligible(c),'Coaching is available for agreed direct-support engagements only.');
 c.coachingCycles=c.coachingCycles||[];
 let cycle=c.coachingCycles.find(x=>x.id===a.cycleId);
 const log=(event,detail)=>{cycle.history.unshift({event,detail});return {label:c.id+' · '+event,detail:cycle.id+': '+detail};};
 if(a.type==='coach-start'){
  ok(c.status==='active'&&c.localReady&&c.planReady&&UCTBS_CONTEXT.ready(c.context)&&c.planContextVersion===c.context.version,'Start a cycle only after the context, authorization and support agreement are in place.');
  ok(!activeCycle(c),'Complete or archive the open cycle before opening another.');
  ok(!UCTBS_RESOURCE.held(c.resourceRecommendations,registry).length,'Revisit held resource recommendations before beginning a new cycle.');
  const config=normalizeGoal(c,a);
  cycle={id:c.id+'-C'+String(c.coachingCycles.length+1).padStart(2,'0'),status:'open',area:c.supportPlan.area,planRevision:currentRevision(c),contextVersion:c.planContextVersion,...config,contacts:[],observations:[],reviews:[],sustain:null,touchpoints:[],history:[]};
  c.coachingCycles.push(cycle);return log('Coaching cycle opened',goalFor(cycle)[1]+'. Initial role: '+label(roles,cycle.stance)+'.');
 }
 ok(cycle,'Choose a coaching cycle.');
 if(a.type==='coach-touchpoint'){
  ok(c.status==='maintenance'&&cycle.status==='completed'&&cycle.sustain,'Maintenance touchpoints require a completed cycle with an agreed sustainability plan.');
  ok(validWeek(a.week)&&has(outcomeSignals,a.outcome)&&has(capacitySignals,a.capacity)&&has(touchpointSignals,a.signal),'Choose a sample week, response, capacity and re-entry condition.');
  cycle.touchpoints.push({week:Number(a.week),outcome:a.outcome,capacity:a.capacity,signal:a.signal,request:a.request===true});
  return log('Maintenance touchpoint',label(outcomeSignals,a.outcome)+'; '+label(capacitySignals,a.capacity)+(a.request?' · Partner requests renewed team review.':' · Continue the agreed relationship.'));
 }
 ok(cycle.status==='open','Completed or archived cycles are read-only apart from agreed maintenance touchpoints.');
 if(a.type==='coach-archive'){
  ok(c.status==='active'&&c.localReady&&c.planReady,'Archive or replace an open cycle after the engagement has an active agreement.');
  ok(a.confirm===true,'Confirm that the sample cycle is archived, not evidence of success.');
  cycle.status='archived';return log('Cycle archived','Retain historical records; no claim that the goal was achieved.');
 }
 if(a.type==='coach-align'){
  ok(c.status==='active'&&c.localReady&&c.planReady&&UCTBS_CONTEXT.ready(c.context)&&c.planContextVersion===c.context.version,'Confirm the current direct-support agreement first.');
  ok(cycle.area===c.supportPlan.area,'Practice area changed; archive this cycle and open a newly aligned one.');
  ok(has(methods(c),cycle.strategy),'Current strategy is outside the new scope; archive and open an aligned cycle.');
  ok(a.confirm===true,'Confirm that the original goal and measures still fit the updated scope.');
  ok(!UCTBS_RESOURCE.held(c.resourceRecommendations,registry).length,'Resolve held recommendations before aligning a cycle.');
  cycle.planRevision=currentRevision(c);cycle.contextVersion=c.planContextVersion;cycle.sustain=null;return log('Cycle alignment confirmed','Goal and measures retained under the current agreed context and plan; transition readiness reset.');
 }
 ok(mutable(c,cycle),'The engagement or context changed. Reconfirm the support agreement and cycle alignment before recording new coaching work.');
 if(a.type==='coach-contact'){
  ok(validWeek(a.week)&&has(methods(c),a.strategy)&&has(modes,a.mode)&&has(staff,a.staff)&&has(contacts,a.status)&&has(feedback,a.feedback),'Choose a valid fictional contact and next step.');
  const minutes=Number(a.minutes);ok(a.minutes!==''&&a.minutes!=null&&Number.isInteger(minutes)&&minutes>=0&&minutes<=240&&(a.status==='missed'?minutes===0:minutes>0),'Enter actual simulated contact minutes (1–240 for delivered, 0 if missed).');
  cycle.contacts.push({week:Number(a.week),strategy:a.strategy,mode:a.mode,staff:a.staff,status:a.status,minutes,feedback:a.feedback});return log('Contact recorded',label(strategies,a.strategy)+'; '+label(contacts,a.status)+'; '+minutes+' minutes.');
 }
 if(a.type==='coach-observe'){
  ok(validWeek(a.week)&&has(phases,a.phase)&&has(sources,a.source),'Choose a week, measure phase and information source.');
  const total=Number(a.total),correct=Number(a.correct);
  ok(a.correct!==''&&a.correct!=null&&Number.isInteger(total)&&total>=1&&total<=100&&Number.isInteger(correct)&&correct>=0&&correct<=total,'Use whole counts: 1–100 applicable opportunities and 0–total implemented.');
  if(a.phase==='baseline')ok(!cycle.observations.some(o=>o.phase==='followup'&&o.week<=Number(a.week)),'Initial samples must precede follow-up samples in the demo timeline.');
  if(a.phase==='followup')ok(!cycle.observations.some(o=>o.phase==='baseline'&&o.week>=Number(a.week)),'Follow-up samples must follow initial samples in the demo timeline.');
  cycle.observations.push({week:Number(a.week),phase:a.phase,source:a.source,correct,total});return log('Practice sample recorded',correct+'/'+total+' applicable opportunities; '+pct({correct,total})+'% ('+label(sources,a.source)+').');
 }
 if(a.type==='coach-sustain'){
  ok(has(owners,a.owner)&&has(maintenanceRoutines,a.routine)&&has(touchpoints,a.touchpoint)&&has(reentry,a.reentry)&&a.confirm===true,'Agree on local responsibility, data or coaching routine, next touchpoint and re-entry conditions.');
  cycle.sustain={owner:a.owner,routine:a.routine,touchpoint:a.touchpoint,reentry:a.reentry,confirmed:true};return log('Sustainability plan recorded',label(owners,a.owner)+'; '+label(touchpoints,a.touchpoint)+'; '+label(reentry,a.reentry)+'.');
 }
 if(a.type==='coach-review'){
  ok(validWeek(a.week)&&has(outcomeSignals,a.outcome)&&has(capacitySignals,a.capacity)&&has(decisions,a.decision)&&has(rationales,a.rationale)&&has(roles,a.stance)&&has(methods(c),a.strategy),'Choose a review decision, rationale, next strategy and role.');
  ok(a.confirm===true,'Confirm the collaborative review, including any limitations in the evidence.');
  if(a.decision==='complete'){
   ok(cycle.sustain?.confirmed,'Record a sustainability plan before completing a cycle.');
   ok(a.capacity==='local'||a.capacity==='vary','Confirm local capacity or variable capacity with an agreed continuing support plan; otherwise continue or request review.');
  }
  cycle.reviews.push({week:Number(a.week),outcome:a.outcome,capacity:a.capacity,decision:a.decision,rationale:a.rationale,stance:a.stance,strategy:a.strategy});
  cycle.stance=a.stance;cycle.strategy=a.strategy;
  if(a.decision==='complete')cycle.status='completed';
  return log('Coaching review recorded',label(decisions,a.decision)+'; '+label(rationales,a.rationale)+'. '+(a.decision==='review'?'Bring this to weekly team review; no automatic intensity change.':a.decision==='complete'?'Relationship and agreed touchpoint continue.':'Adjust only within agreed scope.'));
 }
 throw Error('Unknown coaching action.');
}
function sustainReady(c){const cycles=c.coachingCycles||[];if(!cycles.length)return true;if(activeCycle(c))return false;const latest=cycles[cycles.length-1];return latest.status==='archived'||(latest.status==='completed'&&latest.sustain?.confirmed&&current(c,latest));}
function workload(c){return (c.coachingCycles||[]).reduce((sum,cy)=>sum+cy.contacts.filter(x=>x.status!=='missed'&&x.staff!=='local').reduce((n,x)=>n+x.minutes,0),0);}
function select(id,title,options,value='',placeholder=true){return '<label for="'+id+'">'+esc(title)+'<select id="'+id+'"'+(placeholder?' required':'')+'>'+(placeholder?'<option value="">Choose…</option>':'')+options.map(x=>'<option value="'+esc(x[0])+'"'+(String(x[0])===String(value)?' selected':'')+'>'+esc(x[1])+'</option>').join('')+'</select></label>';}
const weekOpts=Array.from({length:12},(_,i)=>[i+1,'Demo week '+(i+1)]);
const targets=[70,80,90,100].map(x=>[x,x+'% illustrative criterion']);
const button=(a,c,cycle,label,secondary=false)=>'<button type="button" data-coach-action="'+esc(a)+'" data-coach-id="'+esc(c.id)+'" data-coach-cycle="'+esc(cycle.id)+'"'+(secondary?' class="secondary"':'')+'>'+esc(label)+'</button>';
const form=(type,c,cycle,body,submit)=>'<form class="form-section coach-form" data-type="'+esc(type)+'" data-id="'+esc(c.id)+'" data-cycle="'+esc(cycle?.id||'')+'">'+body+'<div class="actions"><button type="submit">'+esc(submit)+'</button></div></form>';
const grid=body=>'<div class="form-grid">'+body+'</div>';
const confirm=(id,msg)=>'<label class="field-label"><input type="checkbox" id="'+id+'" required/> '+esc(msg)+'</label>';
const field=(k,v)=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>';
function brief(c){
 const cy=activeCycle(c)||(c.coachingCycles||[]).at(-1);
 if(!cy)return '<p class="helper">No coaching cycle recorded. Use a cycle where ongoing practice support is appropriate; direct assistance need not always involve coaching.</p>';
 const last=cy.observations.filter(o=>o.phase==='followup').slice().sort((a,b)=>a.week-b.week).at(-1);
 const review=cy.reviews.at(-1);
 return '<div class="context-summary"><div class="case-title"><h4>Coaching cycle</h4><span class="tag">'+esc(phaseLabel[cy.status])+'</span></div><dl class="profile">'+field('Collaborative goal',goalFor(cy)?.[1])+field('Latest follow-up practice sample',last?last.correct+'/'+last.total+' · '+pct(last)+'%':'Not recorded')+field('Latest outcome signal',review?label(outcomeSignals,review.outcome):'Not reviewed')+field('Latest local capacity signal',review?label(capacitySignals,review.capacity):'Not reviewed')+'</dl>'+(review?.decision==='review'?'<p class="rule-note">Cycle review requests a multidisciplinary decision on scope or intensity.</p>':'')+(!current(c,cy)&&cy.status==='open'?'<p class="rule-note">Cycle needs alignment with current agreement before new coaching work.</p>':'')+'</div>';
}
function chart(cycle){
 const rows=cycle.observations.map((o,i)=>({...o,seq:i+1})).sort((a,b)=>a.week-b.week||a.seq-b.seq);
 if(!rows.length)return '<p class="helper">No practice samples yet. Record applicable opportunities and implemented steps using the agreed measure.</p>';
 const follow=rows.filter(o=>o.phase==='followup'),base=rows.filter(o=>o.phase==='baseline');
 const series=rows.map(o=>'<div class="coach-bar-row"><span>W'+o.week+' · '+(o.phase==='baseline'?'Initial':'Follow-up')+'</span><div class="coach-track"><div class="coach-fill '+(o.phase==='baseline'?'baseline':'followup')+'" style="width:'+pct(o)+'%"></div><i style="left:'+cycle.target+'%" aria-hidden="true"></i></div><strong>'+pct(o)+'%</strong></div>').join('');
 const table='<div class="coach-scroll"><table class="coach-table"><thead><tr><th scope="col">Week</th><th scope="col">Phase</th><th scope="col">Count</th><th scope="col">Percent</th><th scope="col">Source</th></tr></thead><tbody>'+rows.map(o=>'<tr><td>'+o.week+'</td><td>'+esc(label(phases,o.phase))+'</td><td>'+o.correct+'/'+o.total+'</td><td>'+pct(o)+'%</td><td>'+esc(label(sources,o.source))+'</td></tr>').join('')+'</tbody></table></div>';
 return '<p class="helper">Practice implementation, not student outcomes. Dashed marker = selected illustrative criterion ('+cycle.target+'%). Each bar is a separate sample, not an average. Interpret sample size, source and context; no automatic mastery or service decision.</p><div class="coach-chart">'+series+'</div>'+table;
}
function startForm(c){
 const methodsAllowed=methods(c);
 if(!methodsAllowed.length)return '<p class="rule-note">No compatible delivery method. Revisit the support plan.</p>';
 return form('coach-start',c,null,'<h3>Open a collaborative cycle</h3><p class="helper">Select a defined adult practice within the agreed support plan, and choose an illustrative measurement criterion. Actual goals must be collaboratively individualized and operationally defined before use.</p>'+grid(select('cc-goal','Practice goal',choices(c))+select('cc-strategy','Initial implementation strategy',methodsAllowed)+select('cc-barrier','Barrier hypothesis',barriers)+select('cc-owner','Local partner / owner',owners)+select('cc-stance','Initial Center role',roles,c.supportPlan.stance)+select('cc-target','Illustrative practice criterion',targets,80)+select('cc-cadence','Contact cadence',cadence))+confirm('cc-confirm','Simulate agreement on the goal, practice definition, measure, local responsibility and schedule.'),'Open sample cycle');
}
function contactForm(c,cy){return form('coach-contact',c,cy,'<h3>Record a support contact</h3>'+grid(select('cc-week','Demo week',weekOpts)+select('cc-strategy','Strategy used',methods(c),cy.strategy)+select('cc-mode','Delivery mode',modes)+select('cc-staff','Who delivered support?',staff)+select('cc-contact-status','Delivery status',contacts,'delivered')+'<label>Actual simulated minutes<input id="cc-minutes" type="number" min="0" max="240" step="1" required value="30"/></label>'+select('cc-feedback','Feedback / next action',feedback))+'<p class="helper">Contact minutes exclude preparation, travel and documentation. For a missed contact, record zero minutes; local-coach-only time is not counted as Center contact time.</p>','Record sample contact');}
function observeForm(c,cy){return form('coach-observe',c,cy,'<h3>Record a practice sample</h3><p class="helper">Measure: '+esc(goalFor(cy)?.[2])+'. No student-level data.</p>'+grid(select('cc-week','Demo week',weekOpts)+select('cc-phase','Phase',phases)+select('cc-source','Information source',sources)+'<label>Applicable opportunities / steps<input id="cc-total" type="number" min="1" max="100" step="1" required value="10"/></label><label>Implemented as agreed<input id="cc-correct" type="number" min="0" max="100" step="1" required value="8"/></label>'),'Record practice sample');}
function reviewForm(c,cy){return form('coach-review',c,cy,'<h3>Collaborative cycle review</h3><p class="helper">Interpret implementation separately from educational outcomes and local capacity. Review decisions do not automatically change Center assistance intensity.</p>'+grid(select('cc-week','Demo week',weekOpts)+select('cc-outcome','Educational outcome signal',outcomeSignals)+select('cc-capacity','Local capacity signal',capacitySignals)+select('cc-decision','Cycle decision',decisions)+select('cc-rationale','Decision rationale',rationales)+select('cc-stance','Next Center role',roles,cy.stance)+select('cc-strategy','Next strategy within scope',methods(c),cy.strategy))+confirm('cc-confirm','Simulate a collaborative review of evidence, preferences, limitations and the next step.'),'Record sample review');}
function sustainForm(c,cy){return form('coach-sustain',c,cy,'<h3>Plan for sustained local implementation</h3>'+grid(select('cc-owner','Responsible local role',owners,cy.sustain?.owner||cy.owner)+select('cc-routine','Ongoing local routine',maintenanceRoutines,cy.sustain?.routine)+select('cc-touchpoint','Next Center touchpoint',touchpoints,cy.sustain?.touchpoint)+select('cc-reentry','When to seek more help',reentry,cy.sustain?.reentry))+confirm('cc-confirm','Simulate agreement on ownership, continuing data or support routines, touchpoint and re-entry.'),'Record sustainability plan');}
function touchpointForm(c,cy){return form('coach-touchpoint',c,cy,'<h3>Record a maintenance touchpoint</h3>'+grid(select('cc-week','Demo week',weekOpts)+select('cc-outcome','Educational outcome signal',outcomeSignals)+select('cc-capacity','Local capacity signal',capacitySignals)+select('cc-reentry','Re-entry consideration',touchpointSignals))+'<label class="field-label"><input id="cc-request" type="checkbox"/> Partner requests renewed team review (return via the engagement; no automatic intensification).</label>','Record sample touchpoint');}
function detail(c,ui,registry){
 const cycles=c.coachingCycles||[];
 const cy=cycles.find(x=>x.id===ui.cycleId)||activeCycle(c)||cycles.at(-1);
 const tab=ui.tab||'overview';
 const open=activeCycle(c);
 const status=c.status==='active'?'Active assistance':c.status==='maintenance'?'Maintenance':c.status==='connected'?'Connected':c.status==='review'?'Team review':'Follow-up';
 let html='<div class="case-detail"><div class="case-title"><h3>'+esc(c.id+' · '+c.title)+'</h3><span class="tag">'+esc(status)+'</span></div><dl class="profile">'+field('Center lead',c.lead)+field('Practice area',label(C.areas,c.supportPlan.area))+field('Agreed delivery methods',c.supportPlan.methods.map(m=>label(C.methods,m)).join('; '))+field('Initial role',label(roles,c.supportPlan.stance))+'</dl>'+UCTBS_PLANNER.summary(c.supportPlan,registry,c.resourceRecommendations)+'<div class="actions"><button type="button" class="secondary" data-coach-return="'+esc(c.id)+'">Return to engagement</button><button type="button" class="secondary" data-context-open="'+esc(c.id)+'" data-context-kind-open="engagement">Open context profile</button></div>';
 if(c.status==='active'&&eligible(c)&&!open&&(!cy||ui.newCycle)){html+=startForm(c);if(!cycles.length)return html+'</div>';}
 if(!cy)return html+'<p class="helper">No cycle history for this engagement.</p></div>';
 html+='<div class="form-grid">'+select('coach-cycle-filter','Coaching cycle',cycles.map(x=>[x.id,x.id+' · '+phaseLabel[x.status]]),cy.id,false)+'</div>';
 const editable=cy.status==='open'&&eligible(c)&&mutable(c,cy);
 const active=c.status==='active';
 if(cy.status==='open'&&!editable){html+='<p class="rule-note">This cycle is paused for new coaching records until the current engagement, context and agreed scope are aligned. Historical records remain available.</p>';if(active&&eligible(c)&&c.localReady&&c.planReady){html+='<div class="actions">'+button('coach-align',c,cy,'Confirm cycle still fits',true)+button('coach-archive',c,cy,'Archive cycle without claiming success',true)+'</div>';}}
 if(active&&eligible(c)&&!open&&!ui.newCycle)html+='<div class="actions"><button type="button" data-coach-new>Open another cycle</button></div>';
 const tabs=[['overview','Cycle & contacts'],['practice','Practice samples'],['review','Review & decisions'],['sustain','Sustain & touchpoints']];
 html+='<div class="coach-tabs catalog-switch" role="group" aria-label="Coaching cycle sections">'+tabs.map(([id,title])=>'<button type="button" class="secondary" data-coach-tab="'+id+'" aria-pressed="'+(tab===id)+'">'+esc(title)+'</button>').join('')+'</div>';
 const g=goalFor(cy),lastReview=cy.reviews.at(-1);
 if(tab==='overview'){
  const minutes=cy.contacts.filter(x=>x.status!=='missed'&&x.staff!=='local').reduce((n,x)=>n+x.minutes,0);
  html+='<h3>Collaborative practice goal</h3><dl class="profile">'+field('Goal',g?.[1])+field('Measure',g?.[2])+field('Criterion',cy.target+'% (illustrative, not a universal threshold)')+field('Barrier to explore',label(barriers,cy.barrier))+field('Current implementation strategy',label(strategies,cy.strategy))+field('Current Center role',label(roles,cy.stance))+field('Local owner',label(owners,cy.owner))+field('Contact cadence',label(cadence,cy.cadence))+'</dl><h3>Contact history</h3><p class="helper">'+cy.contacts.length+' contacts logged · '+minutes+' Center-attributed contact minutes (interdisciplinary counts elapsed time only; not staff-hours).</p>';
  html+=cy.contacts.length?'<ol class="history">'+cy.contacts.slice().reverse().map(x=>'<li><strong>Week '+x.week+' · '+esc(label(strategies,x.strategy))+' · '+x.minutes+' min</strong><small>'+esc(label(modes,x.mode)+' · '+label(staff,x.staff)+' · '+label(contacts,x.status))+'</small><small>'+esc(label(feedback,x.feedback))+'</small></li>').join('')+'</ol>':'<p class="helper">No contacts recorded.</p>';
  if(editable)html+=contactForm(c,cy);
 }else if(tab==='practice'){
  html+='<h3>Implementation evidence</h3><p><strong>'+esc(g?.[1])+'</strong></p>'+chart(cy);
  if(editable)html+=observeForm(c,cy);
 }else if(tab==='review'){
  html+='<h3>Review practice, outcomes and local capacity</h3>'+chart(cy);
  html+=cy.reviews.length?'<ol class="history">'+cy.reviews.slice().reverse().map(x=>'<li><strong>Week '+x.week+' · '+esc(label(decisions,x.decision))+'</strong><small>Outcome: '+esc(label(outcomeSignals,x.outcome))+' · Capacity: '+esc(label(capacitySignals,x.capacity))+'</small><small>'+esc(label(rationales,x.rationale)+' · '+label(roles,x.stance)+' · '+label(strategies,x.strategy))+'</small></li>').join('')+'</ol>':'<p class="helper">No collaborative reviews recorded.</p>';
  if(lastReview?.decision==='review')html+='<p class="rule-note">Bring this scope or intensity question back to weekly team review. No automatic intensity change.</p>'+(c.status==='active'?'<div class="actions"><button type="button" class="secondary" data-coach-team-review="'+esc(c.id)+'">Return engagement to weekly review</button></div>':'');
  if(editable)html+=reviewForm(c,cy);
 }else{
  html+='<h3>Sustain the relationship</h3>';
  html+=cy.sustain?'<dl class="profile">'+field('Local owner',label(owners,cy.sustain.owner))+field('Ongoing routine',label(maintenanceRoutines,cy.sustain.routine))+field('Next touchpoint',label(touchpoints,cy.sustain.touchpoint))+field('Re-entry conditions',label(reentry,cy.sustain.reentry))+'</dl>':'<p class="helper">No agreed sustainability plan yet.</p>';
  if(editable)html+=sustainForm(c,cy);
  if(cy.touchpoints.length)html+='<h3>Maintenance touchpoint history</h3><ol class="history">'+cy.touchpoints.slice().reverse().map(x=>'<li><strong>Week '+x.week+' · '+esc(label(outcomeSignals,x.outcome))+'</strong><small>'+esc(label(capacitySignals,x.capacity)+' · '+label(touchpointSignals,x.signal)+(x.request?' · Renewed team review requested':''))+'</small></li>').join('')+'</ol>';
  if(c.status==='maintenance'&&eligible(c)&&cy.status==='completed'&&cy.sustain){html+=touchpointForm(c,cy);if(cy.touchpoints.at(-1)?.request)html+='<div class="actions"><button type="button" class="secondary" data-coach-team-review="'+esc(c.id)+'">Return engagement to weekly review</button></div>';}
 }
 html+='<details class="context-group"><summary>Cycle decision history</summary><ol class="history">'+cy.history.map(x=>'<li><strong>'+esc(x.event)+'</strong><small>'+esc(x.detail)+'</small></li>').join('')+'</ol></details>';
 return html+'</div>';
}
function render(cases,ui,registry){
 const all=cases.filter(c=>(c.coachingCycles||[]).length||(eligible(c)&&['active','maintenance'].includes(c.status)));
 const visible=all.filter(c=>!ui.filter||ui.filter==='all'||(ui.filter==='active'?c.status==='active':ui.filter==='maintenance'?c.status==='maintenance':!['active','maintenance'].includes(c.status)));
 const c=visible.find(x=>x.id===ui.id)||visible[0];
 const open=all.filter(x=>activeCycle(x)&&mutable(x,activeCycle(x))).length,paused=all.filter(x=>activeCycle(x)&&!mutable(x,activeCycle(x))).length;
 const stats=[['Open & aligned cycles',open],['Awaiting alignment',paused],['Completed cycles',all.reduce((n,x)=>n+(x.coachingCycles||[]).filter(y=>y.status==='completed').length,0)],['Center contact minutes',all.reduce((n,x)=>n+workload(x),0)]];
 return '<h2>Coaching workspace</h2><p>Work alongside educators, teams and local coaches. Set a collaborative practice goal, select feasible implementation strategies, record contact and practice evidence, then adapt and transfer responsibility. Direct assistance does not always require a cycle.</p><div class="steward-metrics">'+stats.map(([t,n])=>'<div><strong>'+n+'</strong><span>'+esc(t)+'</span></div>').join('')+'</div><p class="rule-note">All cases, weeks, minutes and findings are fictional. This is not an observation instrument, staffing estimate, clinical record or evidence of Center effectiveness. Practice in Motion remains a separate research/development candidate; no live integration.</p><div class="form-grid">'+select('coach-engagement-filter','Filter engagements',[['all','All eligible engagements'],['active','Active assistance'],['maintenance','Maintenance'],['paused','Returned for review / follow-up']],ui.filter||'all',false)+'</div><div class="queue" role="group" aria-label="Choose coaching engagement">'+visible.map(x=>'<button type="button" data-coach-select="'+esc(x.id)+'" aria-pressed="'+String(x.id===c?.id)+'"><span><strong>'+esc(x.title)+'</strong><small>'+esc(x.id+' · '+x.org)+'</small></span><span class="tag">'+esc(x.status==='active'?(activeCycle(x)?mutable(x,activeCycle(x))?'Open cycle':'Alignment needed':'Ready to plan'):x.status==='maintenance'?'Maintenance':'Paused')+'</span></button>').join('')+'</div>'+(c?detail(c,ui,registry):'<div class="empty">No eligible engagements in this view.</div>');
}
function read(form){
 const v=id=>document.getElementById('cc-'+id)?.value||'';
 const checked=id=>!!document.getElementById('cc-'+id)?.checked;
 return {type:form.dataset.type,id:form.dataset.id,cycleId:form.dataset.cycle,goal:v('goal'),strategy:v('strategy'),barrier:v('barrier'),owner:v('owner'),stance:v('stance'),target:v('target'),cadence:v('cadence'),week:v('week'),mode:v('mode'),staff:v('staff'),status:v('contact-status'),minutes:v('minutes'),feedback:v('feedback'),phase:v('phase'),source:v('source'),total:v('total'),correct:v('correct'),outcome:v('outcome'),capacity:v('capacity'),decision:v('decision'),rationale:v('rationale'),routine:v('routine'),touchpoint:v('touchpoint'),reentry:v('reentry'),signal:v('reentry'),confirm:checked('confirm'),request:checked('request')};
}
return {seed,eligible,activeCycle,current,mutable,transition,sustainReady,workload,brief,render,read};
})();

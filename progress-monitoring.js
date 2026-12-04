/* UCTBS progress monitoring: fictional, session-only engagement evidence.
   No actual records, predictive decisions, causal attribution or composite scores. */
const UCTBS_MONITOR=(()=>{
'use strict';
const C=UCTBS_CATALOG;
const metric=(id,label,num,den,direction='up',unit='%')=>({id,label,num,den,direction,unit,scale:100});
const metrics={
 foundations:[metric('knowledge','Applied knowledge checks','Accurate responses','Agreed examples attempted'),metric('application','Use of selected practice after learning','Opportunities with the agreed practice','Applicable opportunities')],
 classroom:[metric('engagement','Student engagement during sampled routines','Engaged aggregate opportunities','Aggregate opportunities observed'),metric('disruption','Interfering behavior occurrence during sampled routines','Aggregate intervals with occurrence','Aggregate intervals observed','down')],
 schoolwide:[metric('attendance','School attendance','Student-days present','Possible student-days'),metric('odr','Office discipline referral rate','Recorded referrals','Student-days of exposure','down','per 100 student-days')],
 targeted:[metric('goal','Targeted support goal attainment','Aggregate opportunities meeting the agreed goal','Aggregate opportunities measured'),metric('participation','Participation in agreed educational routines','Aggregate participation opportunities met','Aggregate opportunities sampled')],
 individual:[metric('replacement','Use of agreed replacement skill','Aggregate opportunities with replacement skill','Relevant aggregate opportunities'),metric('interference','Occurrence of interfering behavior','Aggregate intervals with occurrence','Aggregate intervals sampled','down')],
 skills:[metric('skill','Independent use of selected skill','Independent skill opportunities completed','Relevant opportunities sampled'),metric('engagement','Participation in agreed learning activities','Aggregate participation opportunities met','Aggregate opportunities sampled')],
 data:[metric('actions','Completion of agreed team actions','Agreed actions completed','Agreed actions due'),metric('timeliness','Timely team follow-through','Agreed actions completed on schedule','Agreed actions due')],
 coaching:[metric('independent','Independent local coaching performance','Agreed coaching tasks demonstrated independently','Applicable coaching tasks'),metric('access','Local coaching access','Educators reached in agreed group','Educators in agreed group')],
 district:[metric('access','Access to agreed local support','Sites with the agreed support available','Sites in agreed scope'),metric('continuity','Local service continuity','Agreed local support commitments met','Agreed local support commitments due')],
 family:[metric('communication','Completion of jointly agreed communication routines','Agreed communication opportunities completed','Agreed communication opportunities'),metric('access','Access to agreed support or learning','Agreed access steps completed','Agreed access steps')]
};
const localMetric=metric('implementation','Local practice implementation','Steps or opportunities implemented as agreed','Applicable steps or opportunities');
const deliveryMetric=metric('delivery','Center support delivery fidelity','Agreed Center support components delivered as planned or appropriately adapted','Applicable agreed Center support components reviewed');
const owners=[['educator','Participating educator'],['coach','Local coach / specialist'],['team','School team lead'],['district','District / charter lead'],['family','Family-school team']];
const cadences=[['weekly','Weekly'],['biweekly','Every two weeks'],['monthly','Monthly'],['agreed','Other mutually agreed cadence']];
const modes=[['coach','Reuse a specific coaching-cycle measure'],['local','Separate local practice implementation sample'],['none','No separate implementation measure for this scope']];
const sources=[['local','Existing authorized aggregate summary (simulated)'],['direct','Agreed structured observation or practice sample (simulated)'],['report','Partner-reported aggregate summary (simulated)']];
const phases=[['baseline','Initial / baseline sample'],['followup','Follow-up sample']];
const capacity=[['unknown','Not assessed'],['lead','Center still leads substantial work'],['together','Local personnel implement with support'],['local','Local personnel demonstrate agreed practice independently'],['vary','Varies by role or setting']];
const experience=[['unknown','Not assessed / not available'],['positive','Partner reports acceptable / useful'],['mixed','Mixed or conditional feedback'],['concern','Partner reports a concern']];
const feasibility=[['unknown','Not assessed / not available'],['feasible','Feasible within current setting'],['mixed','Feasible with adaptations'],['difficult','Significant feasibility barriers']];
const access=[['unknown','Not assessed / not available'],['met','Access needs addressed in this example'],['mixed','Some access needs still being addressed'],['barrier','Unresolved access or participation barrier']];
const workTypes=[['noncoach','Non-coaching direct assistance (not a coaching contact)'],['prep','Preparation and resource adaptation'],['travel','Travel'],['doc','Documentation and coordination'],['supervision','Supervision / consultation about the engagement']];
const deliveryStatuses=[['delivered','Delivered as planned'],['adapted','Delivered with adaptation'],['missed','Not delivered / reschedule']];
const reviewReasons=['Implementation barriers or feasibility','Limited outcome response despite implementation','Positive progress and local capacity','Insufficient evidence; gather more information'];
const reviewDecisions=[['maintain','Maintain current assistance / collect more evidence'],['adapt','Adapt within agreed scope'],['intensify','Return to team review to reconsider intensity / scope'],['fade','Reduce intensity and maintain a relationship']];
const nextSteps=[['measure','Clarify measures, source or comparison conditions'],['barrier','Explore barriers and adapt implementation support'],['practice','Review practice selection and contextual fit'],['capacity','Support local skill and independent implementation'],['access','Address partner experience or access concerns'],['delivery','Review Center delivery and resource requirements'],['sustain','Confirm maintenance and local responsibilities'],['team','Bring scope or intensity to weekly team review']];
const weeks=Array.from({length:12},(_,i)=>[i+1,'Demo week '+(i+1)]);
const quality=[['adequate','Sufficient for this next-step decision'],['limited','Limited; interpret cautiously and gather more'],['insufficient','Insufficient for a stronger conclusion']];
const comparability=[['same','Same definition and comparable conditions reported'],['changed','Conditions or source differ; interpret separately'],['unknown','Comparability not established']];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=(x,m)=>{if(!x)throw Error(m);};
const has=(opts,x)=>opts.some(a=>a[0]===x);
const label=(opts,x)=>opts.find(a=>a[0]===x)?.[1]||'Not recorded';
const currentRevision=c=>c.supportRevision||1;
const direct=c=>!!c.supportPlan&&['targeted','intensive'].includes(c.level);
const available=c=>direct(c)&&['active','maintenance'].includes(c.status);
const aligned=(c,p)=>p.area===c.supportPlan?.area&&p.revision===currentRevision(c);
const plans=c=>c.monitoring||[];
const current=c=>plans(c).filter(p=>aligned(c,p)).at(-1);
const validWeek=w=>Number.isInteger(Number(w))&&Number(w)>=1&&Number(w)<=12;
const getMetric=(p,kind)=>kind==='delivery'?deliveryMetric:kind==='implementation'?localMetric:(metrics[p.area]||[]).find(m=>m.id===p.metric);
const value=(s,m)=>Math.round(s.num/s.den*m.scale*10)/10;
const fmt=(v,m)=>v==null?'Not available':String(v)+(m.unit==='%'?'%':' '+m.unit);
const snap=x=>JSON.parse(JSON.stringify(x));
function makePlan(c,opts){
 return {id:c.id+'-M'+String(plans(c).length+1).padStart(2,'0'),area:c.supportPlan.area,revision:currentRevision(c),contextVersion:c.planContextVersion??c.context.version,metric:opts.metric,mode:opts.mode,cycleId:opts.cycleId||null,owner:opts.owner,cadence:opts.cadence,target:opts.target,implementationTarget:opts.implementationTarget,samples:[],experience:[],work:[],reviews:[]};
}
function seed(c){
 if(!['DEMO-05','DEMO-06','DEMO-07','DEMO-08'].includes(c.id))return [];
 const defs={
 'DEMO-05':{metric:'engagement',owner:'coach',samples:[[12,20],[13,20],[13,20]],capacity:'together',exp:'mixed',feas:'mixed',target:85},
 'DEMO-06':{metric:'odr',owner:'team',samples:[[9,300],[6,300],[4,300]],capacity:'local',exp:'positive',feas:'feasible',target:1.5},
 'DEMO-07':{metric:'replacement',owner:'team',samples:[[4,20],[5,20],[5,20]],capacity:'together',exp:'mixed',feas:'mixed',target:70},
 'DEMO-08':{metric:'access',owner:'district',samples:[[2,5],[4,5],[4,5]],capacity:'local',exp:'positive',feas:'feasible',target:80}
 };
 const d=defs[c.id],p=makePlan(c,{metric:d.metric,mode:'coach',cycleId:c.coachingCycles[0].id,owner:d.owner,cadence:'weekly',target:d.target,implementationTarget:null});
 p.samples=d.samples.map(([num,den],i)=>({kind:'outcome',week:i+1,phase:i===0?'baseline':'followup',num,den,source:'local',comparison:i===0?'unknown':'same'}));
 p.samples.push({kind:'delivery',week:3,phase:'followup',num:4,den:5,source:'direct',comparison:'unknown'});
 p.experience=[{week:3,capacity:d.capacity,acceptability:d.exp,feasibility:d.feas,access:'met'}];
 p.work=[{week:2,type:'prep',minutes:30,status:null},{week:3,type:'doc',minutes:20,status:null}];
 return [p];
}
function coaching(c,p){
 if(p.mode!=='coach')return null;
 return (c.coachingCycles||[]).find(x=>x.id===p.cycleId)||null;
}
function ordered(samples){return samples.map((s,i)=>({...s,seq:i})).sort((a,b)=>a.week-b.week||a.seq-b.seq);}
function evidence(c,p,registry){
 const cy=coaching(c,p),out=ordered(p.samples.filter(x=>x.kind==='outcome')),delivery=ordered(p.samples.filter(x=>x.kind==='delivery'));
 const practice=p.mode==='coach'&&cy?ordered(cy.observations.map(o=>({week:o.week,phase:o.phase,num:o.correct,den:o.total,source:o.source,comparison:'unknown'}))):p.mode==='local'?ordered(p.samples.filter(x=>x.kind==='implementation')):[];
 const latest=(rows)=>rows.filter(x=>x.phase==='followup').at(-1)||null;
 const initial=(rows)=>rows.filter(x=>x.phase==='baseline').at(0)||null;
 const contacts=cy?cy.contacts:[], delivered=contacts.filter(x=>x.status!=='missed'),center=delivered.filter(x=>x.staff!=='local'),extra=p.work.filter(x=>x.type==='noncoach');
 const exp=p.experience.slice().sort((a,b)=>a.week-b.week).at(-1)||null;
 const gaps=[];
 if(p.metric!=='none'){if(!initial(out)||!latest(out))gaps.push('Outcome initial and follow-up samples are not both available.');if(out.some(x=>x.phase==='followup'&&x.comparison!=='same')||new Set(out.map(x=>x.source)).size>1)gaps.push('Outcome source or comparison conditions need clarification.');}
 if(p.mode!=='none'){if(!initial(practice)||!latest(practice))gaps.push('Practice initial and follow-up samples are not both available.');if(p.mode==='coach'&&(!cy||!UCTBS_COACH.current(c,cy)))gaps.push('Selected coaching cycle is not aligned with the current agreement.');if(p.mode==='coach'&&practice.length)gaps.push('Coaching samples retain their original information source; compare conditions before interpreting change.');if((p.mode==='local'&&practice.some(x=>x.phase==='followup'&&x.comparison!=='same'))||new Set(practice.map(x=>x.source)).size>1)gaps.push('Practice source or comparison conditions need clarification.');}
 if(!exp||exp.capacity==='unknown')gaps.push('Local capacity evidence is missing or not yet assessed.');
 if(!exp||[exp.acceptability,exp.feasibility,exp.access].includes('unknown'))gaps.push('Some partner experience or access evidence is missing.');
 if(!contacts.length&&!extra.length)gaps.push('No direct delivery contacts recorded for this measurement plan.');
 if(!delivery.length)gaps.push('No separate check of Center support delivery fidelity recorded.');
 if(!aligned(c,p)||p.contextVersion!==c.context.version||!UCTBS_CONTEXT.ready(c.context))gaps.push('Context or support agreement has changed; review scope and measurement fit.');
 if(registry&&UCTBS_RESOURCE.held(c.resourceRecommendations,registry).length)gaps.push('A resource recommendation is on hold; review before continuing that recommendation.');
 const service={contacts:contacts.length,delivered:delivered.length,centerContacts:contacts.filter(x=>x.staff!=='local').length,centerDelivered:center.length,centerMinutes:center.reduce((n,x)=>n+x.minutes,0),noncoach:extra.length,noncoachDelivered:extra.filter(x=>x.status!=='missed').length,otherPersonMinutes:p.work.reduce((n,x)=>n+x.minutes,0)};
 return {out,practice,delivery,deliveryLatest:delivery.at(-1)||null,outInitial:initial(out),outLatest:latest(out),practiceInitial:initial(practice),practiceLatest:latest(practice),exp,service,gaps,cycle:cy?{id:cy.id,status:cy.status,target:cy.target,goal:cy.goal}:null};
}
function create(c,a){
 ok(available(c)&&c.localReady&&c.planReady&&UCTBS_CONTEXT.ready(c.context)&&c.planContextVersion===c.context.version,'Confirm the direct-support agreement and context before defining a measurement plan.');
 ok(a.metric==='none'||(metrics[c.supportPlan.area]||[]).some(m=>m.id===a.metric),'Choose a meaningful outcome indicator for the agreed practice area, or not applicable.');
 ok(has(modes,a.mode)&&has(owners,a.owner)&&has(cadences,a.cadence),'Choose implementation evidence, local data owner and cadence.');
 const cy=(c.coachingCycles||[]).find(x=>x.id===a.cycleId);
 if(a.mode==='coach')ok(cy&&UCTBS_COACH.current(c,cy),'Choose an aligned coaching cycle; use a separate local measure if appropriate.');
 const parseTarget=(raw,max)=>{if(raw===''||raw==null)return null;const n=Number(raw);ok(Number.isFinite(n)&&n>=0&&n<=max,'Use a nonnegative illustrative target within the measure range.');return n;};
 const m=(metrics[c.supportPlan.area]||[]).find(x=>x.id===a.metric);
 const target=m?parseTarget(a.target,m.unit==='%'?100:10000):null;
 const implementationTarget=a.mode==='local'?parseTarget(a.implementationTarget,100):null;
 ok(a.confirm===true,'Simulate agreement on indicator definitions, data source, cadence, interpretation and local responsibility.');
 c.monitoring=c.monitoring||[];
 const p=makePlan(c,{metric:a.metric,mode:a.mode,cycleId:a.mode==='coach'?a.cycleId:null,owner:a.owner,cadence:a.cadence,target,implementationTarget});c.monitoring.push(p);
 return {label:c.id+' · Measurement plan defined',detail:p.id+'; '+(m?.label||'No outcome indicator for this scope')+'; '+label(modes,a.mode)+'. Prior measurement plans retained separately.'};
}
function transition(c,a,registry){
 if(a.type==='monitor-create')return create(c,a);
 const p=plans(c).find(x=>x.id===a.planId);ok(p,'Choose a measurement plan.');
 ok(available(c)&&p===current(c),'Only the current measurement plan in active assistance or maintenance can receive new records.');
 const log=(event,detail)=>({label:c.id+' · '+event,detail:p.id+': '+detail});
 if(a.type==='monitor-sample'){
  ok(validWeek(a.week)&&has(phases,a.phase)&&has(sources,a.source)&&has(comparability,a.comparison),'Choose a valid week, phase, source and comparison status.');
  ok(a.kind==='delivery'||a.kind==='outcome'&&p.metric!=='none'||a.kind==='implementation'&&p.mode==='local','This sample is outside the measurement plan. Reuse coaching evidence rather than duplicate it.');
  const m=getMetric(p,a.kind),num=Number(a.num),den=Number(a.den);
  ok(a.num!==''&&a.num!=null&&a.den!==''&&a.den!=null&&Number.isInteger(num)&&Number.isInteger(den)&&num>=0&&num<=100000&&den>=1&&den<=100000&&(m.unit!=='%'||num<=den),'Use whole nonnegative counts and a positive denominator. Percentage numerators cannot exceed the denominator.');
  const rows=p.samples.filter(x=>x.kind===a.kind);
  if(a.phase==='baseline')ok(!rows.some(x=>x.phase==='followup'&&x.week<=Number(a.week)),'Initial samples must precede follow-up samples in this example.');
  if(a.phase==='followup')ok(!rows.some(x=>x.phase==='baseline'&&x.week>=Number(a.week)),'Follow-up samples must follow initial samples in this example.');
  const x={kind:a.kind,week:Number(a.week),phase:a.phase,num,den,source:a.source,comparison:a.comparison};p.samples.push(x);
  return log('Monitoring sample recorded',m.label+'; '+num+'/'+den+' = '+fmt(value(x,m),m)+'. No causal inference.');
 }
 if(a.type==='monitor-experience'){
  ok(validWeek(a.week)&&has(capacity,a.capacity)&&has(experience,a.acceptability)&&has(feasibility,a.feasibility)&&has(access,a.access),'Choose sample experience and capacity findings.');
  p.experience.push({week:Number(a.week),capacity:a.capacity,acceptability:a.acceptability,feasibility:a.feasibility,access:a.access});
  return log('Partner and capacity evidence recorded',label(capacity,a.capacity)+'; '+label(experience,a.acceptability)+'; '+label(feasibility,a.feasibility)+'.');
 }
 if(a.type==='monitor-work'){
  ok(validWeek(a.week)&&has(workTypes,a.workType),'Choose a sample week and work type.');
  const minutes=Number(a.minutes),non=a.workType==='noncoach';
  ok(a.minutes!==''&&a.minutes!=null&&Number.isInteger(minutes)&&minutes>=0&&minutes<=1440,'Enter simulated person-minutes (0–1440).');
  if(non)ok(has(deliveryStatuses,a.deliveryStatus)&&(a.deliveryStatus==='missed'?minutes===0:minutes>0),'Record delivery status; missed commitments have zero minutes.');
  else ok(minutes>0,'Record positive person-minutes for work performed.');
  ok(a.confirm===true,'Confirm this time is not already logged as a coaching contact or another work entry.');
  p.work.push({week:Number(a.week),type:a.workType,minutes,status:non?a.deliveryStatus:null});
  return log('Service effort recorded',label(workTypes,a.workType)+'; '+minutes+' person-minutes.');
 }
 throw Error('Unknown monitoring action.');
}
function review(c,a,registry){
 const p=current(c);ok(p&&p.id===a.planId&&available(c),'Choose the current measurement plan for review.');
 ok(validWeek(a.week)&&has(reviewDecisions,a.decision)&&reviewReasons.includes(a.rationale)&&has(quality,a.quality)&&has(nextSteps,a.nextStep)&&has(owners,a.owner)&&has(cadences,a.cadence),'Record review timing, evidence judgment, decision, rationale, follow-up and owner.');
 ok(a.confirm===true,'Confirm collaborative interpretation, limitations and the next action.');
 if(c.status==='maintenance')ok(['maintain','intensify'].includes(a.decision),'Maintain the relationship or return to review; do not initiate new direct support here.');
 if(a.decision==='fade'){ok(p.contextVersion===c.context.version&&UCTBS_CONTEXT.ready(c.context),'Review the changed context and confirm the current measurement plan before fading.');ok(a.quality==='adequate','Confirm sufficient evidence for this fading decision; otherwise gather more or reconsider scope.');ok(a.sustain===true,'Confirm ongoing local responsibility, review routines and re-entry.');}
 const e=evidence(c,p,registry);
 const latestWeek=Math.max(0,...e.out.map(x=>x.week),...e.practice.map(x=>x.week),...e.delivery.map(x=>x.week),...p.experience.map(x=>x.week),...p.work.map(x=>x.week),...(coaching(c,p)?.contacts||[]).map(x=>x.week),...p.reviews.map(x=>x.week));
 ok(Number(a.week)>=latestWeek,'Choose a review week at or after the latest evidence and prior decision.');
 const record={week:Number(a.week),decision:a.decision,rationale:a.rationale,quality:a.quality,nextStep:a.nextStep,owner:a.owner,cadence:a.cadence,contextVersion:c.context.version,planRevision:currentRevision(c),snapshot:snap(e)};
 p.reviews.push(record);
 return {label:c.id+' · Integrated evidence review',detail:p.id+'; '+label(reviewDecisions,a.decision)+'; '+label(quality,a.quality)+'; '+label(nextSteps,a.nextStep)+'; '+label(owners,a.owner)+' · '+label(cadences,a.cadence)+'. '+e.gaps.length+' evidence caveats recorded.',record};
}
function select(id,title,opts,v='',placeholder=true){return '<label for="'+id+'">'+esc(title)+'<select id="'+id+'"'+(placeholder?' required':'')+'>'+(placeholder?'<option value="">Choose…</option>':'')+opts.map(([key,name])=>'<option value="'+esc(key)+'"'+(String(v)===String(key)?' selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>';}
const grid=s=>'<div class="form-grid">'+s+'</div>';
const field=(k,v)=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>';
const form=(type,c,p,html,submit)=>'<form class="form-section monitor-form" data-type="'+esc(type)+'" data-id="'+esc(c.id)+'" data-plan="'+esc(p?.id||'')+'">'+html+'<div class="actions"><button type="submit">'+esc(submit)+'</button></div></form>';
const confirm=(id,t)=>'<label class="field-label"><input id="'+id+'" type="checkbox" required/> '+esc(t)+'</label>';
const input=(id,t,min,max,step,val='',required=true)=>'<label for="'+id+'">'+esc(t)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(val)+'"'+(required?' required':'')+'/></label>';
function sampleSummary(s,m){return s?fmt(value(s,m),m)+' ('+s.num+'/'+s.den+') · W'+s.week:'Not recorded';}
function chart(rows,m,target){
 if(!rows.length)return '<p class="helper">No samples recorded. Missing evidence is not zero.</p>';
 const max=m.unit==='%'?100:Math.max(1,...rows.map(x=>value(x,m)),target??0);
 return '<p class="helper">'+esc(m.num)+' / '+esc(m.den)+' × 100. '+esc(m.direction==='up'?'Higher values generally desired for this illustrative indicator.':'Lower values generally desired for this illustrative indicator.')+' '+(target==null?'No numerical target set.':'Dashed marker = sample target '+esc(fmt(target,m))+'.')+' Interpret source, timing and denominator; no automatic conclusion.</p><div class="coach-chart">'+rows.map(o=>'<div class="coach-bar-row"><span>W'+o.week+' · '+(o.phase==='baseline'?'Initial':'Follow-up')+'</span><div class="coach-track"><div class="coach-fill '+(o.phase==='baseline'?'baseline':'followup')+'" style="width:'+Math.min(100,value(o,m)/max*100)+'%"></div>'+(target!=null?'<i style="left:'+Math.min(100,target/max*100)+'%" aria-hidden="true"></i>':'')+'</div><strong>'+esc(String(value(o,m))+(m.unit==='%'?'%':''))+'</strong></div>').join('')+'</div><div class="coach-scroll"><table class="coach-table"><thead><tr><th scope="col">Week</th><th scope="col">Phase</th><th scope="col">Count</th><th scope="col">Value</th><th scope="col">Source / comparison</th></tr></thead><tbody>'+rows.map(o=>'<tr><td>'+o.week+'</td><td>'+esc(label(phases,o.phase))+'</td><td>'+o.num+'/'+o.den+'</td><td>'+esc(fmt(value(o,m),m))+'</td><td>'+esc(label(sources,o.source)+' · '+label(comparability,o.comparison))+'</td></tr>').join('')+'</tbody></table></div>';
}
function planForm(c){
 const cycleOpts=(c.coachingCycles||[]).filter(x=>UCTBS_COACH.current(c,x)).map(x=>[x.id,x.id+' · '+x.goal]);
 const ms=metrics[c.supportPlan.area]||[];
 return form('monitor-create',c,null,'<h3>Agree on a measurement plan</h3><p class="helper">Choose an illustrative measure, not a universal metric. Each new definition has its own history. The prototype stores aggregate counts only, not student records.</p>'+grid(select('mon-metric','Educational / system outcome indicator',[...ms.map(m=>[m.id,m.label]),['none','No outcome measure needed for this scope']])+select('mon-mode','Implementation evidence',modes,cycleOpts.length?'coach':'local')+select('mon-cycle','Specific coaching cycle (if using coaching evidence)',[['','Not selected'],...cycleOpts],cycleOpts[0]?.[0]||'',false)+select('mon-owner','Local data owner',owners)+select('mon-cadence','Review cadence',cadences)+input('mon-target','Outcome target, in selected indicator units (optional)',0,10000,0.1,'',false)+input('mon-implementation-target','Separate local practice target % (optional)',0,100,0.1,'',false))+confirm('mon-confirm','Simulate agreement on definitions, source, data routines and interpretation.'),'Define sample measurement plan');
}
function sampleForm(c,p,kind){
 const m=getMetric(p,kind);
 return form('monitor-sample',c,p,'<h4>Record '+(kind==='outcome'?'outcome':kind==='delivery'?'Center delivery fidelity':'separate local practice')+' evidence</h4><input type="hidden" id="mon-kind" value="'+kind+'"/>'+grid(select('mon-week','Demo week',weeks)+select('mon-phase','Measurement phase',phases)+select('mon-source','Information source',sources)+select('mon-comparison','Comparison conditions',comparability)+input('mon-num',m.num,0,100000,1)+input('mon-den',m.den,1,100000,1)),'Record aggregate sample');
}
function expForm(c,p){return form('monitor-experience',c,p,'<h4>Record partner and capacity feedback</h4>'+grid(select('mon-week','Demo week',weeks)+select('mon-capacity','Local capacity',capacity)+select('mon-acceptability','Partner acceptability / usefulness',experience)+select('mon-feasibility','Feasibility',feasibility)+select('mon-access','Access and participation',access)),'Record sample feedback');}
function workForm(c,p){return form('monitor-work',c,p,'<h4>Record separate Center work</h4><p class="helper">Do not re-enter coaching contact time. Non-coaching direct commitments and indirect work are logged as person-minutes, distinct from elapsed coaching contact minutes. No financial estimate is inferred.</p>'+grid(select('mon-week','Demo week',weeks)+select('mon-work-type','Work type',workTypes)+input('mon-minutes','Actual simulated person-minutes',0,1440,1)+select('mon-delivery-status','Delivery status (non-coaching direct only)',[['','Not applicable'],...deliveryStatuses],'',false))+confirm('mon-confirm','Confirm this time is not recorded elsewhere.'),'Record sample service effort');}
function reviewForm(c,p){
 const opts=c.status==='maintenance'?reviewDecisions.filter(x=>['maintain','intensify'].includes(x[0])):reviewDecisions;
 return form('monitor-review',c,p,'<h3>Make a collaborative team decision</h3><p class="helper">Review evidence, uncertainty, partner preferences and available capacity. A score does not decide assistance intensity.</p>'+grid(select('mon-week','Demo week',weeks)+select('mon-quality','Evidence sufficiency for this decision',quality)+select('mon-decision','Decision',opts)+select('mon-rationale','Rationale',reviewReasons.map(x=>[x,x]))+select('mon-next-step','Specific next action',nextSteps)+select('mon-owner','Local follow-up owner',owners,p.owner)+select('mon-cadence','Next review cadence',cadences,p.cadence))+'<label class="field-label"><input id="mon-sustain" type="checkbox"/> For fading: confirm ongoing ownership, data routines, Center touchpoint and re-entry (existing coaching safeguards also apply).</label>'+confirm('mon-confirm','Simulate a collaborative review of evidence, limitations, partner input and next steps.'),'Record team decision');
}
function overview(c,p,e){
 const m=getMetric(p,'outcome'),pm=p.mode==='coach'?{...localMetric}:localMetric;
 const fields=[['Outcome indicator',m?.label||'Not applicable'],['Initial outcome',m?sampleSummary(e.outInitial,m):'Not applicable'],['Latest outcome',m?sampleSummary(e.outLatest,m):'Not applicable'],['Implementation evidence',label(modes,p.mode)],['Initial practice sample',p.mode==='none'?'Not applicable':sampleSummary(e.practiceInitial,pm)],['Latest practice sample',p.mode==='none'?'Not applicable':sampleSummary(e.practiceLatest,pm)],['Local capacity',label(capacity,e.exp?.capacity)],['Partner experience',label(experience,e.exp?.acceptability)],['Feasibility',label(feasibility,e.exp?.feasibility)],['Access',label(access,e.exp?.access)],['Center coaching contacts delivered',e.service.centerContacts?e.service.centerDelivered+' / '+e.service.centerContacts:'No Center contacts logged'],['Other direct commitments delivered',e.service.noncoach?e.service.noncoachDelivered+' / '+e.service.noncoach:'No commitments logged'],['Center delivery fidelity check',sampleSummary(e.deliveryLatest,deliveryMetric)]];
 return '<dl class="profile">'+fields.map(([k,v])=>field(k,v)).join('')+'</dl><h4>Evidence caveats for team discussion</h4>'+(e.gaps.length?'<ul class="monitor-caveats">'+e.gaps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p class="helper">No automatically identified evidence gaps. Still review quality and context; this is not a validation result.</p>');
}
function snapshotHtml(r,p){
 const e=r.snapshot,m=getMetric(p,'outcome');
 return '<details class="context-group"><summary>Week '+r.week+' · '+esc(label(reviewDecisions,r.decision))+'</summary><p><strong>Evidence judgment:</strong> '+esc(label(quality,r.quality))+'</p><p>'+esc(r.rationale)+'</p><dl class="profile">'+field('Initial outcome',m?sampleSummary(e.outInitial,m):'Not applicable')+field('Latest outcome',m?sampleSummary(e.outLatest,m):'Not applicable')+field('Latest practice',p.mode==='none'?'Not applicable':sampleSummary(e.practiceLatest,localMetric))+field('Local capacity',label(capacity,e.exp?.capacity))+field('Partner feedback',label(experience,e.exp?.acceptability))+field('Feasibility',label(feasibility,e.exp?.feasibility))+field('Access',label(access,e.exp?.access))+field('Center delivery fidelity',sampleSummary(e.deliveryLatest,deliveryMetric))+field('Center contact minutes (elapsed)',e.service.centerMinutes)+field('Separate work (person-minutes)',e.service.otherPersonMinutes)+field('Next action',label(nextSteps,r.nextStep))+field('Follow-up',label(owners,r.owner)+' · '+label(cadences,r.cadence))+'</dl><p class="helper">Recorded context v'+r.contextVersion+' · agreement revision '+r.planRevision+'. Snapshot retains '+e.out.length+' outcome and '+e.practice.length+' practice samples as of this decision.</p><details class="context-group"><summary>Recorded outcome samples</summary>'+(m?chart(e.out,m,p.target):'<p>Not applicable.</p>')+'</details><details class="context-group"><summary>Recorded practice samples</summary>'+chart(e.practice,localMetric,p.mode==='coach'?e.cycle?.target??null:p.implementationTarget)+ '</details><details class="context-group"><summary>Recorded Center delivery fidelity checks</summary>'+chart(e.delivery,deliveryMetric,null)+'</details>'+(e.gaps.length?'<ul class="monitor-caveats">'+e.gaps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'</details>';
}
function detail(c,ui,registry){
 const ps=plans(c),p=ps.find(x=>x.id===ui.planId)||current(c)||ps.at(-1);
 const editable=p&&available(c)&&p===current(c);
 const canPlan=available(c)&&c.localReady&&c.planReady&&UCTBS_CONTEXT.ready(c.context)&&c.planContextVersion===c.context.version;
 let h='<div class="case-detail"><div class="case-title"><h3>'+esc(c.id+' · '+c.title)+'</h3><span class="tag">'+esc(c.status)+'</span></div><dl class="profile">'+field('Center lead',c.lead)+field('Practice area',label(C.areas,c.supportPlan?.area))+field('Agreement revision',currentRevision(c))+'</dl><div class="actions"><button type="button" class="secondary" data-monitor-return="'+esc(c.id)+'">Return to engagement</button><button type="button" class="secondary" data-coach-open="'+esc(c.id)+'">Open coaching workspace</button></div>';
 if(canPlan&&(!current(c)||ui.newPlan))h+=planForm(c);
 if(!p)return h+'<p class="helper">No monitoring history yet. Agree on meaningful evidence before reviewing progress.</p></div>';
 h+='<div class="form-grid">'+select('monitor-plan-filter','Measurement plan',ps.map(x=>[x.id,x.id+' · agreement v'+x.revision+(x===current(c)?' · current':' · historical')]),p.id,false)+'</div>';
 if(!editable)h+='<p class="rule-note">Historical measurement plan. Retain evidence; do not mix incompatible definitions or record new samples here.</p>';
 if(canPlan&&!ui.newPlan&&current(c))h+='<div class="actions"><button type="button" class="secondary" data-monitor-new>Define a new measurement plan</button></div>';
 const e=evidence(c,p,registry),m=getMetric(p,'outcome');
 const tab=ui.tab||'overview';
 const tabs=[['overview','Evidence overview'],['outcome','Outcomes & practice'],['delivery','Experience & delivery'],['review','Team review & history']];
 h+='<div class="catalog-switch" role="group" aria-label="Monitoring sections">'+tabs.map(([id,t])=>'<button type="button" class="secondary" data-monitor-tab="'+id+'" aria-pressed="'+(id===tab)+'">'+esc(t)+'</button>').join('')+'</div><p class="helper">Local data owner: '+esc(label(owners,p.owner))+' · '+esc(label(cadences,p.cadence))+' · Definition based on context v'+p.contextVersion+'.</p>';
 if(tab==='overview')h+=overview(c,p,e);
 if(tab==='outcome'){
  h+='<h3>Educational / system outcomes</h3>'+(m?'<p><strong>'+esc(m.label)+'</strong></p>'+chart(e.out,m,p.target):'<p class="helper">No outcome indicator for this agreed scope.</p>');
  if(editable&&m&&ui.sampleKind!=='implementation')h+=sampleForm(c,p,'outcome');
  h+='<h3>Practice implementation</h3>';
  if(p.mode==='coach')h+='<p class="helper">Reuses exact samples from '+esc(p.cycleId)+'. This series is not combined with unrelated local measures.</p>'+chart(e.practice,localMetric,e.cycle?.target??null);
  else if(p.mode==='local'){h+=chart(e.practice,localMetric,p.implementationTarget);if(editable){h+='<div class="actions"><button type="button" class="secondary" data-monitor-sample-kind="implementation">Record separate local practice sample</button>'+(m?'<button type="button" class="secondary" data-monitor-sample-kind="outcome">Record outcome sample</button>':'')+'</div>';if(ui.sampleKind==='implementation'||!m)h+=sampleForm(c,p,'implementation');}}
  else h+='<p class="helper">No separate implementation measure specified.</p>';
 }
 if(tab==='delivery'){
  h+='<h3>Local capacity and partner experience</h3>'+ (p.experience.length?'<ol class="history">'+p.experience.slice().reverse().map(x=>'<li><strong>Week '+x.week+'</strong><small>'+esc(label(capacity,x.capacity)+' · '+label(experience,x.acceptability))+'</small><small>'+esc(label(feasibility,x.feasibility)+' · '+label(access,x.access))+'</small></li>').join('')+'</ol>':'<p class="helper">Not yet recorded.</p>');
  if(editable&&(!ui.deliveryForm||ui.deliveryForm==='experience'))h+=expForm(c,p);
  h+='<h3>Center delivery and resource effort</h3><dl class="profile">'+field('Center coaching contacts delivered',e.service.centerContacts?e.service.centerDelivered+' / '+e.service.centerContacts:'None logged')+field('Center coaching elapsed minutes',e.service.centerMinutes)+field('Non-coaching commitments delivered',e.service.noncoach?e.service.noncoachDelivered+' / '+e.service.noncoach:'None logged')+field('Separately recorded person-minutes',e.service.otherPersonMinutes)+'</dl><p class="helper">Elapsed coaching time and staff person-time have different units; do not add them. Center contact counts exclude local-coach-only records and reflect logged records, not all scheduled contacts. Local-only records remain in the coaching workspace. No cost-effectiveness or service-quality claim is inferred.</p>';
  h+=p.work.length?'<ol class="history">'+p.work.slice().reverse().map(x=>'<li><strong>Week '+x.week+' · '+esc(label(workTypes,x.type))+' · '+x.minutes+' person-min</strong>'+(x.status?'<small>'+esc(label(deliveryStatuses,x.status))+'</small>':'')+'</li>').join('')+'</ol>':'<p class="helper">No separate work records.</p>';
  h+='<h3>Center support delivery fidelity</h3><p class="helper">Review whether the agreed support components were actually delivered, including appropriate adaptations. This is not educator fidelity or evidence of impact; define the applicable components for the engagement.</p>'+chart(e.delivery,deliveryMetric,null);
  if(editable){h+='<div class="actions"><button type="button" class="secondary" data-monitor-delivery-form="work">Record separate work</button><button type="button" class="secondary" data-monitor-delivery-form="experience">Record partner feedback</button><button type="button" class="secondary" data-monitor-delivery-form="fidelity">Record Center delivery fidelity</button></div>';if(ui.deliveryForm==='work')h+=workForm(c,p);if(ui.deliveryForm==='fidelity')h+=sampleForm(c,p,'delivery');}
 }
 if(tab==='review'){h+=overview(c,p,e);if(editable)h+=reviewForm(c,p);h+='<h3>Decision history · preserved evidence snapshots</h3>'+(p.reviews.length?p.reviews.slice().reverse().map(r=>snapshotHtml(r,p)).join(''):'<p class="helper">No integrated reviews recorded yet.</p>');}
 return h+'</div>';
}
function brief(c){
 const p=current(c)||plans(c).at(-1);
 if(!p)return '<p class="helper">No integrated measurement plan yet.</p>';
 const r=p.reviews.at(-1);
 return '<div class="context-summary"><h4>Integrated progress monitoring</h4><p class="helper">'+esc(p.id)+' · '+(p===current(c)?'Current measurement plan':'Historical plan; review scope')+' · '+p.reviews.length+' recorded team reviews.</p>'+(r?'<p><strong>Latest next action:</strong> '+esc(label(nextSteps,r.nextStep))+' · '+esc(label(owners,r.owner))+' · '+esc(label(cadences,r.cadence))+'</p>':'')+'</div>';
}
function render(cases,ui,registry){
 const all=cases.filter(c=>available(c)||plans(c).length);
 const visible=all.filter(c=>!ui.filter||ui.filter==='all'||(ui.filter==='history'?!available(c):c.status===ui.filter));
 const c=visible.find(x=>x.id===ui.id)||visible[0];
 const stats=[['Active engagements with current plan',all.filter(c=>c.status==='active'&&current(c)).length],['Maintenance engagements with plan',all.filter(c=>c.status==='maintenance'&&current(c)).length],['Recorded integrated decisions',all.reduce((n,c)=>n+plans(c).reduce((a,p)=>a+p.reviews.length,0),0)],['Current plans with evidence caveats',all.filter(c=>available(c)&&current(c)&&evidence(c,current(c),registry).gaps.length).length]];
 return '<h2>Progress monitoring &amp; data-based decisions</h2><p>Review educational outcomes, implementation, local capacity, partner experience and Center delivery separately. Collaboratively select the next action and retain the evidence available at the time of decision.</p><p><a href="evaluation-framework.html#protocols">Consult the proposed evaluation protocols</a> · <a href="evaluation-framework.html#inventory">Browse the measurement inventory</a>. This fictional workspace still uses aggregate examples; original assessment instruments and their scoring are not implemented here.</p><div class="steward-metrics">'+stats.map(([t,n])=>'<div><strong>'+n+'</strong><span>'+esc(t)+'</span></div>').join('')+'</div><p class="rule-note">Fictional aggregate sample records only. Measures and criteria are examples, not validated instruments, evidence of effectiveness or a cost analysis. Missing evidence is not zero. No student data, external connections or persistent records.</p><div class="form-grid">'+select('monitor-engagement-filter','Engagements',[['all','All monitoring engagements'],['active','Active assistance'],['maintenance','Maintenance'],['history','Other / historical']],ui.filter||'all',false)+'</div><div class="queue" role="group" aria-label="Choose engagement">'+visible.map(x=>'<button type="button" data-monitor-select="'+esc(x.id)+'" aria-pressed="'+String(x.id===c?.id)+'"><span><strong>'+esc(x.title)+'</strong><small>'+esc(x.id+' · '+x.org)+'</small></span><span class="tag">'+esc(current(x)?x.status+' · measurement plan':plans(x).length?'Historical':'Define plan')+'</span></button>').join('')+'</div>'+(c?detail(c,ui,registry):'<div class="empty">No matching engagements.</div>');
}
function read(form){
 const v=k=>document.getElementById('mon-'+k)?.value||'';
 const checked=k=>!!document.getElementById('mon-'+k)?.checked;
 return {type:form.dataset.type,id:form.dataset.id,planId:form.dataset.plan,metric:v('metric'),mode:v('mode'),cycleId:v('cycle'),owner:v('owner'),cadence:v('cadence'),target:v('target'),implementationTarget:v('implementation-target'),week:v('week'),kind:v('kind'),phase:v('phase'),source:v('source'),comparison:v('comparison'),num:v('num'),den:v('den'),capacity:v('capacity'),acceptability:v('acceptability'),feasibility:v('feasibility'),access:v('access'),workType:v('work-type'),minutes:v('minutes'),deliveryStatus:v('delivery-status'),quality:v('quality'),decision:v('decision'),rationale:v('rationale'),nextStep:v('next-step'),confirm:checked('confirm'),sustain:checked('sustain')};
}
return {seed,available,plans,current,evidence,transition,review,brief,render,read,metrics,value};
})();

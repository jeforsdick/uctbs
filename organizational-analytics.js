/* Organizational analytics: fictional session snapshot, not real statewide reporting.
   Derive metrics from existing records. Never pool unlike outcomes or mix time units. */
const UCTBS_ANALYTICS=(()=>{
'use strict';
const C=UCTBS_CATALOG,M=UCTBS_MONITOR;
const contextLabels={urban:'Urban example',suburban:'Suburban example',rural:'Rural example',unknown:'Not classified',na:'Not applicable'};
const kinds={school:'School',lea:'District / charter network',family:'Family inquiry',unknown:'Unclassified'};
const statuses={review:'Awaiting team review',followup:'Assigned follow-up',active:'Active assistance',maintenance:'Maintenance',connected:'Resource / provider connection'};
const routeLabels={undecided:'Gather context',universal:'Universal resources',targeted:'Targeted assistance',intensive:'Intensive partnership',connect:'Existing provider connection',unknown:'Not yet matched'};
const eligibilityLabels={unknown:'Not assessed / not documented',eligible:'Within sample eligibility criteria',outside:'Outside sample scope',withdrawn:'Withdrawn'};
const accessLabels={flex:'Flexible format / schedule',language:'Language / accessible format',travel:'Distance / technology',none:'No additional need reported',notapp:'Not applicable',unknown:'Not discussed'};
const workLabels={noncoach:'Non-coaching direct assistance',prep:'Preparation / adaptation',travel:'Travel',doc:'Documentation / coordination',supervision:'Supervision'};
const groups=['urban','suburban','rural','unknown','na'];
const seedMeta={
 'DEMO-01':{key:'S-A',kind:'school',geo:'suburban',received:1,due:3,eligibility:'eligible',match:null},
 'DEMO-02':{key:'S-B',kind:'school',geo:'urban',received:2,due:4,eligibility:'unknown',match:null},
 'DEMO-03':{key:'L-C',kind:'lea',geo:'rural',received:2,due:4,eligibility:'eligible',match:null},
 'DEMO-04':{key:'S-D',kind:'school',geo:'rural',received:1,due:3,eligibility:'eligible',match:null},
 'DEMO-05':{key:'S-E',kind:'school',geo:'suburban',received:1,due:2,eligibility:'eligible',match:2},
 'DEMO-06':{key:'S-F',kind:'school',geo:'urban',received:1,due:3,eligibility:'eligible',match:2},
 'DEMO-07':{key:'S-G',kind:'school',geo:'rural',received:1,due:2,eligibility:'eligible',match:3},
 'DEMO-08':{key:'L-A',kind:'lea',geo:'rural',received:1,due:2,eligibility:'eligible',match:2},
 'DEMO-09':{key:'F-1',kind:'family',geo:'na',received:3,due:4,eligibility:'eligible',match:3}
};
const partnerMeta={'P-A':{key:'L-A',kind:'lea',geo:'rural'},'P-C':{key:'L-C',kind:'lea',geo:'rural'},'P-H':{key:'L-H',kind:'lea',geo:'suburban'}};
const ok=(b,m)=>{if(!b)throw Error(m);};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=(o,k)=>o[k]||'Unknown';
const listLabel=(xs,k)=>xs.find(x=>x[0]===k)?.[1]||'Not selected';
const count=(xs,p)=>xs.filter(p).length;
const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0);
const ratio=(n,d)=>d?((100*n/d).toFixed(1).replace(/\.0$/,'')+'%'):'Not available';
const fraction=(n,d)=>d?n+' / '+d+' ('+ratio(n,d)+')':'Not available (0 denominator)';
const unique=(xs)=>[...new Set(xs.filter(Boolean))];
const direct=c=>['active','maintenance'].includes(c.status)&&['targeted','intensive'].includes(c.level);
function initCase(c,partner){
 const m=seedMeta[c.id];
 const pm=partner?partnerMeta[partner.id]:null;
 return {orgKey:m?.key||pm?.key||null,kind:m?.kind||pm?.kind||'unknown',geo:m?.geo||pm?.geo||'unknown',directStarted:direct(c),confirmedMatch:!!(c.planReady||c.status==='connected'||direct(c)),audit:{received:m?.received??null,due:m?.due??null,eligibility:m?.eligibility||'unknown',firstMatch:m?.match??null}};
}
function initPartner(p){return {...(partnerMeta[p.id]||{key:null,kind:'lea',geo:'unknown'})};}
function meta(c){return c.analytics||{orgKey:null,kind:'unknown',geo:'unknown',directStarted:direct(c),confirmedMatch:!!c.planReady,audit:{received:null,due:null,eligibility:'unknown',firstMatch:null}};}
function auditSave(c,a){
 const before=meta(c),p=before.audit||{};
 const week=(v)=>{if(v===null||v===''||v===undefined)return null;const n=Number(v);ok(Number.isInteger(n)&&n>=1&&n<=12,'Use a sample week from 1 to 12 or leave it unknown.');return n;};
 ok(Object.hasOwn(eligibilityLabels,a.eligibility),'Choose a sample eligibility disposition.');
 const received=week(a.received),due=week(a.due),firstMatch=week(a.firstMatch);
 ok(due===null||received!==null&&due>=received,'A review deadline requires a received week and cannot precede it.');
 ok(firstMatch===null||received!==null&&firstMatch>=received,'A first match week requires a received week and cannot precede it.');
 ok(firstMatch===null||before.confirmedMatch,'Confirm an agreed direct plan or a completed resource/provider connection in the engagement before recording its first match.');
 ok(a.confirm===true,'Confirm that these are fictional audit facts, not an eligibility determination or real dates.');
 c.analytics={...before,audit:{received,due,eligibility:a.eligibility,firstMatch}};
 return {label:c.id+' · Access audit updated',detail:'Sample receipt '+(received??'unknown')+'; review due '+(due??'unknown')+'; first match '+(firstMatch??'not recorded')+'; '+label(eligibilityLabels,a.eligibility)+'.'};
}
function scoped(state,ui={}){
 return state.cases.filter(c=>(!ui.geo||ui.geo==='all'||meta(c).geo===ui.geo)&&(!ui.path||ui.path==='all'||c.path===ui.path)&&(!ui.kind||ui.kind==='all'||meta(c).kind===ui.kind));
}
function accessAudit(cases,cutoff){
 const result={eligibleDue:0,matchedByDue:0,notMatchedByDue:0,unknownMatchTiming:0,notYetDue:0,unknownDue:0,unknownEligibility:0,outside:0,withdrawn:0,details:[]};
 for(const c of cases){
  const a=meta(c).audit;let status='';
  if(a.eligibility==='unknown'){result.unknownEligibility++;status='Eligibility not documented';}
  else if(a.eligibility==='outside'){result.outside++;status='Outside sample scope';}
  else if(a.eligibility==='withdrawn'){result.withdrawn++;status='Withdrawn';}
  else if(a.due==null){result.unknownDue++;status='Review deadline unknown';}
  else if(a.due>cutoff){result.notYetDue++;status='Review deadline after selected cutoff';}
  else{
   result.eligibleDue++;
   if(a.firstMatch!=null&&a.firstMatch<=a.due){result.matchedByDue++;status='Matched by review deadline';}
   else if(a.firstMatch==null&&meta(c).confirmedMatch){result.unknownMatchTiming++;status='Match confirmed; timing missing';}
   else{result.notMatchedByDue++;status=a.firstMatch!=null?'First match after deadline':'No confirmed match recorded by deadline';}
  }
  result.details.push({id:c.id,status,a:{...a}});
 }
 return result;
}
function outcomeRows(cases,registry){
 return cases.filter(c=>M.available(c)).map(c=>{
  const p=M.current(c);
  if(!p)return {id:c.id,title:c.title,plan:null};
  const e=M.evidence(c,p,registry),m=(M.metrics[p.area]||[]).find(x=>x.id===p.metric);
  const aligned=p.contextVersion===c.context?.version&&UCTBS_CONTEXT.ready(c.context);
  const usableOutcome=!!(m&&e.outInitial&&e.outLatest&&e.outLatest.week>e.outInitial.week&&e.out.every(x=>x.phase==='baseline'||x.comparison==='same')&&new Set(e.out.map(x=>x.source)).size===1&&aligned);
  const localComparable=p.mode==='local'&&e.practiceInitial&&e.practiceLatest&&e.practiceLatest.week>e.practiceInitial.week&&e.practice.every(x=>x.phase==='baseline'||x.comparison==='same')&&new Set(e.practice.map(x=>x.source)).size===1&&aligned;
  const b=m&&e.outInitial?M.value(e.outInitial,m):null,l=m&&e.outLatest?M.value(e.outLatest,m):null;
  const change=usableOutcome?Math.round(((e.outLatest.num/e.outLatest.den)-(e.outInitial.num/e.outInitial.den))*m.scale*10)/10:null;
  const pct=s=>s?Math.round(s.num/s.den*1000)/10:null;
  return {id:c.id,title:c.title,area:p.area,plan:p.id,metric:m?.label||'Not applicable',metricId:m?.id,unit:m?.unit,direction:m?.direction,initial:b,latest:l,outInitial:e.outInitial,outLatest:e.outLatest,change,outComparable:usableOutcome,practiceMode:p.mode,practiceInitial:pct(e.practiceInitial),practiceLatest:pct(e.practiceLatest),practiceCounts:e.practiceLatest,practiceComparable:!!localComparable,deliveryLatest:pct(e.deliveryLatest),deliveryCounts:e.deliveryLatest,experience:e.exp,gaps:e.gaps,reviewCount:p.reviews.length,latestReview:p.reviews.at(-1)||null,aligned};
 });
}
function aggregate(state,ui={}){
 const cases=scoped(state,ui),registry=state.stewardship,cutoff=Number(ui.cutoff)||4;
 const reach=cases.filter(c=>meta(c).directStarted);
 const schools=unique(reach.filter(c=>meta(c).kind==='school').map(c=>meta(c).orgKey));
 const leas=unique(reach.filter(c=>meta(c).kind==='lea').map(c=>meta(c).orgKey));
 const status=Object.keys(statuses).map(k=>({key:k,label:statuses[k],n:count(cases,c=>c.status===k)}));
 const geo=groups.map(k=>({key:k,label:contextLabels[k],n:count(cases,c=>meta(c).geo===k),started:count(reach,c=>meta(c).geo===k),pending:count(cases,c=>meta(c).geo===k&&['review','followup'].includes(c.status))}));
 const route=Object.keys(routeLabels).map(k=>({key:k,label:routeLabels[k],n:count(cases,c=>(c.level||'unknown')===k)}));
 const area=C.areas.map(([key,name])=>({key,label:name,n:count(cases,c=>c.supportPlan?.area===key)}));area.push({key:'unknown',label:'Not yet assigned a practice area',n:count(cases,c=>!c.supportPlan?.area)});
 const services=C.services.map(x=>({key:x[0],label:x[2],n:count(cases,c=>c.supportPlan?.services?.includes(x[0]))}));
 const cycles=cases.flatMap(c=>(c.coachingCycles||[]).map(x=>({...x,engagement:c.id})));
 const contacts=cycles.flatMap(c=>c.contacts||[]).filter(x=>x.staff!=='local');
 const delivered=contacts.filter(x=>x.status!=='missed');
 const work=cases.flatMap(c=>M.plans(c).flatMap(p=>p.work||[]));
 const noncoach=work.filter(x=>x.type==='noncoach');
 const workBreakdown=Object.keys(workLabels).map(k=>({key:k,label:workLabels[k],minutes:sum(work.filter(x=>x.type===k),x=>x.minutes)}));
 const monitoring=outcomeRows(cases,registry);
 const plans=monitoring.filter(r=>r.plan);
 const reviewed=cases.flatMap(c=>M.plans(c).flatMap(p=>p.reviews.map(r=>({...r,id:c.id,plan:p.id}))));
 const access=Object.keys(accessLabels).map(k=>({key:k,label:accessLabels[k],n:count(cases,c=>(c.context?.values?.access||'unknown')===k)}));
 const relation=state.partners||[];
 return {cases,reach,schools,leas,unknownOrganizations:count(reach,c=>!meta(c).orgKey||meta(c).kind==='unknown'),status,geo,route,area,services,cycles,contacts,delivered,coachingMinutes:sum(delivered,x=>x.minutes),work,workBreakdown,personMinutes:sum(work,x=>x.minutes),noncoach,noncoachDelivered:count(noncoach,x=>x.status!=='missed'),monitoring,plans,reviewed,access,relation,audit:accessAudit(cases,cutoff),cutoff,resources:registry.items,gaps:registry.gaps};
}
const kpiRows=[
 ['R1','Reach','Unique organizations receiving scoped assistance; schools and LEAs separately','Service register · quarterly','Operations manager','r1'],
 ['R2','Access and unmet need','Eligible requests not matched by agreed review date / eligible requests due','Intake register · monthly','Operations manager','r2'],
 ['D1','Delivery','Completed agreed service milestones / milestones due; revisions separate','Service plans · monthly','Implementation co-director','d1'],
 ['D2','Coaching quality','Observed coaching components implemented / applicable observed components','Sampled coaching checklist · quarterly','Peer reviewer and implementation co-director','d2'],
 ['E1','Educator competence','Participants demonstrating prespecified skills / participants assessed; report assessment coverage','Demonstration rubric · baseline and completion','Implementation specialists','e1'],
 ['E2','Educator implementation','Correctly implemented applicable opportunities / observed applicable opportunities; practice-specific definitions','Direct observation or verified records · baseline, support and follow-up','Local coach and specialist','e2'],
 ['E3','Educator experience','Matched change in confidence, feasibility or well-being; report attrition','Approved surveys / interviews · baseline, completion and follow-up','Evaluation lead','e3'],
 ['S1','Student outcomes','Change in prespecified meaningful student or group outcome relative to baseline; measure and direction separately','Authorized local progress monitoring · agreed schedule','School team; evaluation lead','s1'],
 ['F1','Family partnership','Respondents reporting meaningful opportunities to collaborate / valid respondents; report response rate','Voluntary accessible feedback · after service and annually','Designated family liaison or specialist','f1'],
 ['C1','Systems implementation','Change on appropriate systems measure, retaining tier-specific scores','Team assessment · baseline and at least annually','Local team and specialist','c1'],
 ['C2','Local coaching competence','Local coaches demonstrating all required competencies independently / assessed coaches','Competency rubric · baseline, completion and follow-up','Mentor and independent reviewer where feasible','c2'],
 ['C3','Maintenance','Agreed practices or goals maintained / eligible practices or goals assessed; report missing follow-ups','Follow-up observation or team review · 3 and 6 months where feasible','Local coach and specialist','c3'],
 ['P1','Capacity','Booked and actual service hours / available bookable hours, by specialist role','Time and workload logs · monthly and quarterly','Operations manager and co-directors','p1'],
 ['P2','Financial stewardship','Actual expenditure versus approved phased budget; explain variances','Reconciled financial reports · monthly and annually','Operations manager and host fiscal office','p2'],
 ['P3','Economic value','Economic cost per completed service unit; incremental cost-effectiveness only with credible comparative outcomes','Resource ledger and evaluation data · annually','Scientific co-director and fiscal lead','p3']
];
function indicatorStatus(a){
 const v=a.audit;const s=a.plans;
 return {
 r1:['Demo calculation',a.schools.length+' distinct school IDs; '+a.leas.length+' distinct LEA IDs; '+a.reach.length+' started direct-support engagements.','Sample only; statewide eligible population not loaded. Unknown identifiers: '+a.unknownOrganizations+'.'],
 r2:[v.eligibleDue&&!v.unknownMatchTiming&&!v.unknownDue&&!v.unknownEligibility?'Demo calculation':'Partial / not available',v.eligibleDue?(v.unknownMatchTiming?v.notMatchedByDue+' known unmatched by deadline; '+v.unknownMatchTiming+' unresolved of '+v.eligibleDue+' due':fraction(v.notMatchedByDue,v.eligibleDue)+' not matched by deadline'):'No documented eligible requests due in this sample.', 'Sample eligibility and weeks only; '+v.unknownEligibility+' eligibility unknown, '+v.unknownDue+' eligible deadline unknown, '+v.notYetDue+' eligible not yet due. Not an approved eligibility or waiting-list policy.'],
 d1:['Partial',a.contacts.length?'Center coaching contact records: '+fraction(a.delivered.length,a.contacts.length):'No Center coaching contacts logged.','Contacts are not agreed milestones due. Complete milestone register and revision history needed.'],
 d2:['Partial',count(s,r=>r.deliveryCounts!=null)+' measurement plans with a separate delivery fidelity check.','General service delivery check is not a validated observed coaching-quality checklist; independent observation needed.'],
 e1:['Not measured','No participant-level competency assessment register.','Define skill rubric, eligible participants, completion and coverage.'],
 e2:['Partial',count(s,r=>r.practiceCounts!=null)+' measurement plans with latest practice counts.','Inspect per-plan numerators and denominators; no pooling across practices; not restricted to unique educators.'],
 e3:['Partial',count(s,r=>r.experience&&r.experience.acceptability!=='unknown')+' current measurement plans with partner feedback.','Not matched survey change; no respondent cohort or attrition denominator.'],
 s1:['Partial',count(s,r=>r.outComparable)+' plans with comparable initial/follow-up outcome samples; see individual indicators.','Includes educator and systems indicators; not a student-only aggregate or causal effect.'],
 f1:['Not measured','No family respondent denominator.','Collect voluntary, accessible family feedback and response coverage.'],
 c1:['Not measured','No tier-specific systems assessment scores in this prototype.','Reuse approved TFI or other relevant existing system assessment; retain tiers and versions.'],
 c2:['Partial',count(s,r=>r.experience?.capacity==='local')+' current plans report local independent practice.','Not a count of unique coaches meeting a full rubric; independent competency evidence needed.'],
 c3:['Partial',a.cycles.filter(x=>x.status==='completed'&&x.sustain).length+' completed cycles with maintenance arrangements; '+sum(a.cycles,x=>(x.touchpoints||[]).length)+' touchpoint records.','Not measured maintained-goal rate; define eligible practices, assessment and follow-up coverage.'],
 p1:['Partial',a.coachingMinutes+' Center coaching elapsed min; '+a.personMinutes+' other logged person-min.','Cannot add different units; role-specific staff effort, scheduled/booked time and bookable denominators required.'],
 p2:['Not measured','No actual finance ledger.','Use reconciled actual expenditures and approved budget; planning estimates remain separate.'],
 p3:['Not measured','No actual cost per completed service unit.','Need defined units, allocated costs, comparison outcomes and appropriate evaluation design.']
 };
}
function select(id,title,opts,v){return '<label for="'+id+'">'+esc(title)+'<select id="'+id+'">'+opts.map(([k,n])=>'<option value="'+esc(k)+'"'+(String(v)===String(k)?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';}
const field=(k,v)=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>';
const table=(headers,rows)=>'<div class="coach-scroll"><table class="analytics-table"><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const bar=(rows,max,title)=>'<div class="analytics-bars" aria-label="'+esc(title)+'">'+rows.map(r=>'<div class="analytics-bar-row"><span>'+esc(r.label)+'</span><div class="coach-track"><div class="coach-fill" style="width:'+Math.min(100,max?100*r.n/max:0)+'%"></div></div><strong>'+r.n+'</strong></div>').join('')+'</div>';
const cards=rows=>'<div class="steward-metrics">'+rows.map(([n,t])=>'<div><strong>'+esc(n)+'</strong><span>'+esc(t)+'</span></div>').join('')+'</div>';
function overview(a){
 return cards([[a.cases.length,'Distinct sample requests'],[a.schools.length,'School IDs served'],[a.leas.length,'LEA IDs served'],[a.cases.filter(c=>c.status==='active').length,'Currently active engagements']])+
 '<h3>Current request pipeline</h3><p class="helper">Each engagement is counted once in its current state. Returning to review does not create a new request. This is a snapshot, not a conversion funnel or historical cohort.</p>'+bar(a.status,a.cases.length,'Current request status')+
 '<h3>Coverage of evaluation</h3>'+table(['Evidence','Covered / relevant engagements'],[
 ['Current measurement plan',fraction(a.plans.length,a.monitoring.length)],
 ['Comparable initial / follow-up outcome',fraction(count(a.plans,r=>r.outComparable),count(a.plans,r=>r.metricId))],
 ['Latest practice sample',fraction(count(a.plans,r=>r.practiceCounts!=null),count(a.plans,r=>r.practiceMode!=='none'))],
 ['Partner experience recorded',fraction(count(a.plans,r=>r.experience&&r.experience.acceptability!=='unknown'),a.plans.length)],
 ['Separate Center delivery check',fraction(count(a.plans,r=>r.deliveryCounts!=null),a.plans.length)]
 ])+'<p class="helper">Coverage reflects the selected current active/maintenance engagements and applicable measurement plans. Not performance rates.</p>'+
 '<h3>Whole-workspace stewardship and relationships</h3>'+cards([[a.relation.length,'Fictional LEA relationships'],[count(a.relation,p=>p.state==='Annual conversation completed'),'Annual conversations recorded'],[count(a.resources,r=>r.stage==='approved'),'Resources reviewed in simulation'],[a.gaps.length,'Sample resource gaps']])+
 '<p class="helper">These four figures are whole-workspace totals and do not change with engagement filters. Reviewed-in-demo resources are not actually approved.</p>';
}
function auditForm(a,ui){
 const c=a.cases.find(c=>c.id===ui.auditId)||a.cases[0];if(!c)return '';
 const d=meta(c).audit;const weeks=[['','Unknown'],...Array.from({length:12},(_,i)=>[i+1,'Demo week '+(i+1)])];
 return '<form class="form-section analytics-audit-form" data-id="'+esc(c.id)+'"><h4>Update fictional access audit</h4><p class="helper">Enter sample facts only. Eligibility is not automatically assigned. A confirmed match is an agreed direct-support plan or recorded resource/provider connection; merely assigning a follow-up lead does not count. The first match date is manually recorded, never inferred from status.</p><div class="form-grid">'+select('analytics-audit-case','Request',a.cases.map(x=>[x.id,x.id+' · '+x.title]),c.id)+select('analytics-audit-eligibility','Sample eligibility disposition',Object.entries(eligibilityLabels),d.eligibility)+select('analytics-audit-received','Request received week',weeks,d.received??'')+select('analytics-audit-due','Agreed review deadline',weeks,d.due??'')+select('analytics-audit-match','First confirmed match week',weeks,d.firstMatch??'')+'</div><label class="field-label"><input type="checkbox" id="analytics-audit-confirm" required/> Confirm that these are fictional audit facts.</label><div class="actions"><button type="submit">Record sample access audit</button></div></form>';
}
function reachView(a,ui){
 const q=a.audit;
 return '<h3>Access and reach by sample context</h3><p class="helper">Urban, suburban and rural categories are invented labels attached to fictional records; not actual Utah geography. No statewide population denominators or individual demographic data are available. Do not infer equity or representativeness.</p>'+table(['Context','Requests','Direct support started','Awaiting review / follow-up'],a.geo.map(g=>[g.label,g.n,g.started,g.pending]))+
 '<h3>Request pathways and proposed assistance</h3>'+table(['Pathway','Requests'],[['Request-driven',count(a.cases,c=>c.path==='Request-driven')],['Proactive relationship',count(a.cases,c=>c.path==='Proactive relationship')]])+bar(a.route,a.cases.length,'Proposed route')+
 '<h3>Unmet need and review timeliness (R2)</h3><p class="helper">Deadline cohort through demo week '+a.cutoff+' using current audit facts; not a reconstructed historical status. Withdrawn and out-of-scope requests are separate. Eligibility and dates are fictional.</p>'+cards([[q.eligibleDue,'Documented eligible requests due'],[q.notMatchedByDue,'Known not matched by deadline'],[q.unknownMatchTiming,'Confirmed match date unknown'],[q.unknownEligibility,'Eligibility not documented']])+
 '<p><strong>R2:</strong> '+esc(q.eligibleDue?(q.unknownMatchTiming?'Incomplete: '+q.notMatchedByDue+' known not matched by deadline of '+q.eligibleDue+' due, '+q.unknownMatchTiming+' unresolved.':fraction(q.notMatchedByDue,q.eligibleDue)+' not matched by deadline among documented eligible requests due'):'Not available (no documented eligible requests due)')+'</p>'+table(['Other dispositions','Requests'],[['Eligible, not yet due',q.notYetDue],['Eligible, deadline unknown',q.unknownDue],['Outside sample scope',q.outside],['Withdrawn',q.withdrawn]])+
 '<details class="context-group"><summary>Request audit details</summary>'+table(['Request','Received week','Due week','First match week','Current audit interpretation'],q.details.map(x=>[x.id,x.a.received??'Unknown',x.a.due??'Unknown',x.a.firstMatch??'Not recorded',x.status]))+'</details>'+auditForm(a,ui)+
 '<h3>Access needs raised during context conversations</h3>'+table(['Reported consideration','Engagements'],a.access.map(x=>[x.label,x.n]))+'<p class="helper">An unknown or not-discussed response is not evidence of no barrier. This is a single selected consideration per profile, not a complete access survey.</p>';
}
function deliveryView(a){
 const roles=['Behavior specialist','Educational specialist','Interdisciplinary team','Operations / coordination'];
 return '<h3>Current assistance and demand</h3><p class="helper">Primary areas and service components are the team’s current plan selections, not service completion counts. Service-component selections may overlap.</p>'+bar(a.area,a.cases.length,'Primary practice areas')+
 '<details class="context-group"><summary>Service components selected</summary>'+table(['Code','Component','Engagements with selection'],a.services.map(x=>[x.key,x.label,x.n]))+'</details>'+
 '<h3>Assigned workload</h3>'+table(['Assigned lead role','Follow-up','Active','Maintenance'],roles.map(role=>[role,...['followup','active','maintenance'].map(k=>count(a.cases,c=>c.lead===role&&c.status===k))]))+
 '<h3>Service delivery records</h3>'+cards([[a.delivered.length+' / '+a.contacts.length,'Center coaching contacts delivered / logged'],[a.coachingMinutes,'Center coaching elapsed minutes'],[a.noncoachDelivered+' / '+a.noncoach.length,'Other direct commitments delivered / logged'],[a.personMinutes,'Separate logged person-minutes']])+
 '<p class="helper">Contacts exclude local-coach-only records; elapsed time for interdisciplinary contacts is counted once. Separate person-minutes come from all measurement-plan work records. Do not add these units or infer total staff costs. Missed contacts contribute zero minutes. Counts include historical records for selected engagements, not just currently active cycles.</p>'+bar(a.workBreakdown.map(x=>({label:x.label,n:x.minutes})),Math.max(0,...a.workBreakdown.map(x=>x.minutes)),'Other recorded person-minutes')+
 '<h3>What we still need for capacity and cost reporting</h3><p>Approved role-specific bookable hours, simultaneous staffing effort, actual finance records, defined completed service units and validated cost allocation. <a href="detail-funding.html">Review illustrative phased budget and capacity assumptions</a>. No utilization, actual expenditure, savings or cost-effectiveness is calculated here.</p>';
}
function val(v,u){return v==null?'Not recorded':v+(u==='%'?'%':' '+u);}
function outcomeView(a){
 const rows=a.monitoring;
 return '<h3>Outcome evidence by engagement</h3><p class="helper">Keep different indicators and units separate. Change is calculated only when the recorded initial and follow-up samples share a source, follow-up comparison conditions are marked comparable, and context is current. That does not establish measurement validity or causal impact.</p>'+table(['Engagement','Outcome indicator','Initial','Latest','Descriptive change'],rows.map(r=>[r.id,r.plan?r.metric:'No current plan',r.plan?(r.metricId?val(r.initial,r.unit):'Not applicable'):'Not recorded',r.plan?(r.metricId?val(r.latest,r.unit):'Not applicable'):'Not recorded',r.plan&&r.change!=null?(r.change>0?'+':'')+r.change+(r.unit==='%'?' pp':' per 100 student-days'):'Not comparable / not available']))+
 '<h3>Practice and Center delivery evidence</h3>'+table(['Engagement','Initial local practice','Latest local practice','Center delivery fidelity','Evidence caveats'],rows.map(r=>[r.id,r.plan?(r.practiceMode==='none'?'Not applicable':val(r.practiceInitial,'%')):'No plan',r.plan?(r.practiceMode==='none'?'Not applicable':val(r.practiceLatest,'%')+(r.practiceCounts?' ('+r.practiceCounts.num+'/'+r.practiceCounts.den+')':'')):'No plan',r.plan?val(r.deliveryLatest,'%')+(r.deliveryCounts?' ('+r.deliveryCounts.num+'/'+r.deliveryCounts.den+')':''):'No plan',r.plan?r.gaps.length:'Not assessed']))+
 '<p class="helper">Coaching-cycle samples are reused; comparison conditions may not be established. Local and Center fidelity are distinct, with differing components and denominators. No mean or composite success score across engagements.</p>'+
 '<h3>Capacity, experience and maintenance</h3>'+table(['Reported local capacity (latest)','Measurement plans'],[['Center leads substantial work',count(a.plans,r=>r.experience?.capacity==='lead')],['Local personnel implement with support',count(a.plans,r=>r.experience?.capacity==='together')],['Local independent practice reported',count(a.plans,r=>r.experience?.capacity==='local')],['Varies by setting or role',count(a.plans,r=>r.experience?.capacity==='vary')],['Not assessed / missing',count(a.plans,r=>!r.experience||r.experience.capacity==='unknown')]])+
 table(['Partner acceptability / usefulness','Measurement plans'],[['Positive',count(a.plans,r=>r.experience?.acceptability==='positive')],['Mixed',count(a.plans,r=>r.experience?.acceptability==='mixed')],['Concern',count(a.plans,r=>r.experience?.acceptability==='concern')],['Not assessed / missing',count(a.plans,r=>!r.experience||r.experience.acceptability==='unknown')]])+
 '<p><strong>Completed cycles with continuing arrangements:</strong> '+count(a.cycles,x=>x.status==='completed'&&x.sustain)+'. <strong>Recorded maintenance touchpoints:</strong> '+sum(a.cycles,x=>(x.touchpoints||[]).length)+'. Neither count is a sustained-practice rate.</p>'+
 '<h3>Evidence and decision coverage</h3><p>'+a.reviewed.length+' integrated decisions recorded across selected current and historical measurement plans. '+count(a.plans,r=>r.gaps.length>0)+' current plans have evidence caveats.</p>'+
 '<div class="queue" role="group" aria-label="Open engagement monitoring">'+rows.map(r=>'<button type="button" data-monitor-open="'+esc(r.id)+'"><span><strong>'+esc(r.id+' · '+r.title)+'</strong><small>'+esc(r.plan?r.gaps.join(' ')||'No automatically identified caveats':'No current measurement plan')+'</small></span><span class="tag">Open evidence</span></button>').join('')+'</div>';
}
function reportingView(a){
 const values=indicatorStatus(a);
 const counts={demo:count(kpiRows,r=>values[r[5]][0]==='Demo calculation'),partial:count(kpiRows,r=>values[r[5]][0].startsWith('Partial')),missing:count(kpiRows,r=>values[r[5]][0]==='Not measured')};
 return '<h3>Proposed core indicator register</h3><p class="helper">Aligned with the 15 proposed indicators in <a href="detail-impact.html">the detailed impact and evaluation chapter</a>. Definitions, responsible roles and reporting schedules are proposals, not approved targets. Status indicates available prototype evidence, not results.</p>'+cards([[counts.demo,'Demo calculations'],[counts.partial,'Partial evidence'],[counts.missing,'Not measured'],[kpiRows.length,'Proposed indicators']])+
 '<div class="analytics-indicators">'+kpiRows.map(r=>{const v=values[r[5]];return '<details class="context-group"><summary>'+esc(r[0]+' · '+r[1])+' <span class="tag">'+esc(v[0])+'</span></summary><p><strong>Proposed definition:</strong> '+esc(r[2])+'</p><p><strong>Source / cadence:</strong> '+esc(r[3])+'</p><p><strong>Accountable role:</strong> '+esc(r[4])+'</p><p><strong>Current sample evidence:</strong> '+esc(v[1])+'</p><p class="rule-note">'+esc(v[2])+'</p></details>';}).join('')+'</div>'+
 '<h3>Future public accountability report</h3><p>Report approved reach and unmet demand, service quality, educator/student/family outcomes, local capacity and spending, with definitions, denominators, missingness and uncertainty. Review privacy and small-cell suppression before release; do not publish school rankings or identify participants. No public-report approval or official statewide figures are implied.</p>';
}
function render(state,ui={}){
 const a=aggregate(state,ui),tab=ui.tab||'overview';
 const filters='<div class="form-grid analytics-filters">'+select('analytics-geo','Fictional setting',[['all','All settings'],...Object.entries(contextLabels)],ui.geo||'all')+select('analytics-kind','Partner type',[['all','All partner types'],...Object.entries(kinds)],ui.kind||'all')+select('analytics-path','Request pathway',[['all','All pathways'],['Request-driven','Request-driven'],['Proactive relationship','Proactive relationship']],ui.path||'all')+select('analytics-cutoff','Review deadline cohort',Array.from({length:12},(_,i)=>[i+1,'Through demo week '+(i+1)]),ui.cutoff||4)+'</div>';
 const tabs=[['overview','Overview'],['reach','Reach & access'],['delivery','Delivery & workload'],['outcomes','Evidence & outcomes'],['reporting','Accountability indicators']];
 return '<h2>Organizational analytics</h2><p>Connect the service register, partner profiles, coaching, monitoring and resource stewardship to organizational learning and future accountability. The current view updates as fictional workspace records change.</p><p class="rule-note"><strong>Fictional session snapshot, not Utah statewide data.</strong> No actual partner populations, geography, eligible student counts, staffing capacity, expenditures or validated effectiveness data. Do not use for real reporting or decisions.</p>'+filters+'<p class="helper">'+a.cases.length+' of '+state.cases.length+' sample engagements selected. Filters apply to engagement data; relationship and resource totals remain whole-workspace. Deadline cutoff affects only the access audit.</p><div class="catalog-switch" role="group" aria-label="Organizational analytics sections">'+tabs.map(([id,t])=>'<button type="button" class="secondary" data-analytics-tab="'+id+'" aria-pressed="'+String(id===tab)+'">'+esc(t)+'</button>').join('')+'</div>'+({overview:overview,reach:x=>reachView(x,ui),delivery:deliveryView,outcomes:outcomeView,reporting:reportingView}[tab]||overview)(a);
}
function read(form){
 const val=id=>document.getElementById(id)?.value||'';
 return {type:'analytics-audit',id:form.dataset.id,eligibility:val('analytics-audit-eligibility'),received:val('analytics-audit-received'),due:val('analytics-audit-due'),firstMatch:val('analytics-audit-match'),confirm:!!document.getElementById('analytics-audit-confirm')?.checked};
}
return {initCase,initPartner,meta,auditSave,scoped,accessAudit,outcomeRows,aggregate,kpiRows,indicatorStatus,render,read};
})();

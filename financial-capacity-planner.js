/* UCTBS annual planning scenarios. Source: detail-funding.html,
   capacity-model.js, financial-model.js and coaching-academy.html.
   Hypothetical annual planning only; no service authorization, actual financial
   records, revenue promises, persistent storage or automatic resource allocation. */
const UCTBS_FINANCE=(()=>{
'use strict';
const base=6036030;
const pro=[330000,455000,650000,767500,852500],grad=[25000,35000,45000,55000,60000],ops=[60000,95000,140000,170000,200000];
const staffing=[[1,0],[1,1],[2,2],[3,2],[3,3]];
const baseline=[640475,897215,1280455,1519320,1698565];
const roleSalary=[95000,85000];
/* Each role array = contact, case preparation/records/review, travel person-hours.
   Last entry is the original Year 2 portfolio quantity. */
const units=[
 ["T01","Focused consultation","One consultation and follow-up",[1,1,0],[0,0,0],10],
 ["T02","Practice-focused learning","One workshop; shared preparation",[2,2,0],[3,4,1],4],
 ["T03","Educator coaching","One educator, eight-week cycle",[4,3,1],[12,7,5],4],
 ["T04","School-team cohort","One team, semester; allocated shared delivery",[10,10,4],[14,14,8],2],
 ["T05","Specialist consultation","One bounded consultation series",[6,7,3],[2,1,1],4],
 ["T06","Family-school collaboration","One agreed short series",[2,1,1],[4,3,1],4],
 ["I01","Schoolwide systems partnership","One school, one school year",[100,70,30],[116,74,30],1],
 ["I02","District / regional capacity partnership","One LEA lead team and up to two named sites; annual scope",[116,94,50],[84,62,34],1],
 ["I03","Intensive implementation coaching","One classroom/team, 16-week cycle",[40,28,12],[48,36,16],1],
 ["I04","Local workforce development","One local coach/team, semester cycle",[20,14,6],[30,20,10],1],
 ["CA01","Coaching Academy cohort package","One 12-person cohort; recurring delivery and first follow-up",[38,76,12],[38,76,12],0]
];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=(b,m)=>{if(!b)throw Error(m);};
const sum=xs=>xs.reduce((n,x)=>n+x,0);
const num=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:1});
const money=n=>Number(n).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const pct=(n,d)=>d>0?num(n/d*100)+'%':'Not applicable (no capacity)';
const max0=n=>Math.max(0,n);
const snap=x=>JSON.parse(JSON.stringify(x));
const close=(a,b)=>Math.abs(a-b)<1e-7;
function portfolio(y){return Object.fromEntries(units.map(u=>[u[0],y===1?0:u[5]*(y===2?1:y===5?3:2)+(y===4?(u[0]==='T01'?20:u[0]==='T05'?10:0):0)]));}
function initial(year=2){return {year,weeks:44,share:50,travel:1,demand:1,extraB:0,extraE:0,benefits:50,gradBenefits:9,overhead:10,escalation:0,allowance:0,extraDirect:0,stateFunding:baseline[year-1],otherCore:0,supplemental:0,paidUnits:0,contribution:0,collection:100,academyDev:false,quantities:portfolio(year)};}
function normalize(raw){
 const p={};const bounded=(key,lo,hi,step=0)=>{const v=raw[key];ok(v!==''&&v!==null&&v!==undefined&&Number.isFinite(Number(v)),'Enter a value for '+key+'.');const n=Number(v);ok(n>=lo&&n<=hi&&(!step||close(n/step,Math.round(n/step))),'Invalid '+key+'; use '+lo+'–'+hi+(step?' in increments of '+step:'')+'.');return n;};
 p.year=bounded('year',1,5,1);p.weeks=bounded('weeks',40,46,1);p.share=bounded('share',40,60,5);p.travel=bounded('travel',0.5,2,0.5);p.demand=bounded('demand',0,3,0.25);
 p.extraB=bounded('extraB',0,12,0.5);p.extraE=bounded('extraE',0,12,0.5);
 p.benefits=bounded('benefits',0,100);p.gradBenefits=bounded('gradBenefits',0,100);p.overhead=bounded('overhead',0,100);p.escalation=bounded('escalation',0,15);p.allowance=bounded('allowance',0,100);p.extraDirect=bounded('extraDirect',0,10000000);
 for(const k of ['stateFunding','otherCore','supplemental','contribution'])p[k]=bounded(k,0,k==='contribution'?1000000:100000000);
 p.paidUnits=bounded('paidUnits',0,15000,1);p.collection=bounded('collection',0,100);
 p.academyDev=raw.academyDev===true;p.quantities={};
 for(const u of units){const v=raw.quantities?.[u[0]];ok(v!==''&&v!=null&&Number.isInteger(Number(v))&&Number(v)>=0&&Number(v)<=500,'Enter a whole service quantity 0–500 for '+u[0]+'.');p.quantities[u[0]]=Number(v);}
 const eligible=sum(units.filter(u=>u[0]!=='CA01').map(u=>Math.ceil(p.quantities[u[0]]*p.demand)));
 ok(p.paidUnits<=eligible,'Contributing units cannot exceed the proposed targeted/intensive workload units. Universal resources and Academy enrollment are excluded from this fee example.');
 return p;
}
function annual(i,p,extras=[0,0],directGap=0){
 const professional=pro[i]+extras[0]*roleSalary[0]+extras[1]*roleSalary[1];
 const wages=professional+grad[i],benefits=professional*p.benefits/100+grad[i]*p.gradBenefits/100;
 const operations=ops[i]*(1+p.allowance/100)+directGap;
 const direct=wages+benefits+operations,overhead=direct*p.overhead/100,escalation=(1+p.escalation/100)**i;
 return {professional:professional*escalation,graduate:grad[i]*escalation,wages:wages*escalation,benefits:benefits*escalation,operations:operations*escalation,overhead:overhead*escalation,total:(direct+overhead)*escalation};
}
function compute(raw){
 const p=normalize(raw),i=p.year-1,net=p.weeks*40;
 const fte=[staffing[i][0]+p.extraB,staffing[i][1]+p.extraE];
 const caps=fte.map(n=>p.year===1?0:n*net*p.share/100);
 const allocation=fte.map((n,j)=>{const h=n*net;return {net:h,bookable:caps[j],resource:p.year===1?0:h*(70-p.share)/100,evaluation:p.year===1?0:h*.1,coordination:p.year===1?0:h*.1,reserve:p.year===1?0:h*.1,founding:p.year===1?h:0};});
 const rows=units.map(u=>{
  const q=u[0]==='CA01'?p.quantities[u[0]]:Math.ceil(p.quantities[u[0]]*p.demand);
  const hours=[u[3],u[4]].map(a=>a.map((h,j)=>h*q*(j===2?p.travel:1)));
  return {id:u[0],name:u[1],scope:u[2],q,behavior:sum(hours[0]),education:sum(hours[1]),contact:hours[0][0]+hours[1][0],prep:hours[0][1]+hours[1][1],travel:hours[0][2]+hours[1][2]};
 });
 const used=[sum(rows.map(r=>r.behavior)),sum(rows.map(r=>r.education))];
 const ceilings=caps.map(n=>n*.85);
 const remaining=ceilings.map((n,j)=>n-used[j]);
 const bookableDeficit=caps.map((n,j)=>max0(used[j]-n));
 const deficit=remaining.map(n=>max0(-n));
 const requiredExtraFTE=deficit.map(n=>p.year===1?null:n/(net*p.share/100*.85));
 const additionalUnits=units.filter(u=>u[0]!=='CA01').map(u=>{const hours=[u[3],u[4]].map(x=>x[0]+x[1]+x[2]*p.travel);const limits=hours.map((h,j)=>h>0?remaining[j]/h:Infinity);return {id:u[0],name:u[1],n:p.year===1||deficit.some(n=>n>1e-7)?0:Math.max(0,Math.floor(Math.min(...limits)+1e-9))};});
 const academy=rows.find(x=>x.id==='CA01').q;
 const dev=p.academyDev?[120,120]:[0,0];
 const devDeficit=dev.map((n,j)=>max0(n-allocation[j].resource));
 const academyOther={scientific:p.academyDev?16:0,implementation:p.academyDev?24:0,operations:40*academy+(p.academyDev?16:0)};
 const fits=deficit.every(n=>n<1e-7)&&devDeficit.every(n=>n<1e-7);
 const costs=annual(i,p,[p.extraB,p.extraE],p.extraDirect);
 const unmodified=Array.from({length:5},(_,j)=>annual(j,p));
 const fiveYear=sum(unmodified.map(x=>x.total));
 const potentialFees=p.paidUnits*p.contribution*p.collection/100;
 const coreFunds=p.stateFunding+p.otherCore;
 const gapNoFees=max0(costs.total-coreFunds),gapWithFees=max0(costs.total-coreFunds-potentialFees);
 const publicNeedNoFees=max0(costs.total-p.otherCore),publicNeedWithFees=max0(costs.total-p.otherCore-potentialFees);
 const revenueBalance=coreFunds+potentialFees-costs.total;
 const baselineDelta=costs.total-baseline[i];
 const addedStaffCost=costs.total-annual(i,p,[0,0],p.extraDirect).total;
 return {p,fte,caps,ceilings,bookableDeficit,allocation,rows,used,remaining,deficit,requiredExtraFTE,additionalUnits,addedStaffCost,academy,dev,devDeficit,academyOther,fits,costs,unmodified,fiveYear,potentialFees,coreFunds,gapNoFees,gapWithFees,publicNeedNoFees,publicNeedWithFees,revenueBalance,baselineDelta,contact:sum(rows.map(x=>x.contact)),prep:sum(rows.map(x=>x.prep)),travelHours:sum(rows.map(x=>x.travel)),eligibleUnits:sum(rows.filter(x=>x.id!=='CA01').map(x=>x.q))};
}
function select(id,title,vals,v){return '<label for="'+id+'">'+esc(title)+'<select id="'+id+'">'+vals.map(([k,t])=>'<option value="'+esc(k)+'"'+(String(k)===String(v)?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';}
function input(id,title,v,min,max,step=1){return '<label for="'+id+'">'+esc(title)+'<input id="'+id+'" type="number" required value="'+esc(v)+'" min="'+min+'" max="'+max+'" step="'+step+'"/></label>';}
const grid=x=>'<div class="form-grid">'+x+'</div>';
const field=(k,v)=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>';
const cards=xs=>'<div class="steward-metrics finance-metrics">'+xs.map(([n,t])=>'<div><strong>'+esc(n)+'</strong><span>'+esc(t)+'</span></div>').join('')+'</div>';
const table=(heads,rows)=>'<div class="coach-scroll"><table class="analytics-table"><thead><tr>'+heads.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const roleNames=['Behavior specialists','Educational specialists'];
const years=Array.from({length:5},(_,i)=>[i+1,'Year '+(i+1)+' · '+['Establish','Launch','Evaluate and expand','Strengthen reach','Sustain'][i]]);
function render(state,raw){
 const r=compute(raw),p=r.p,a=UCTBS_ANALYTICS.aggregate(state);
 const rowInputs=units.map(u=>'<tr><th scope="row"><strong>'+esc(u[0]+' · '+u[1])+'</strong><small>'+esc(u[2])+'</small></th><td><input aria-label="'+esc(u[0]+' base service units')+'" id="fp-q-'+u[0]+'" type="number" min="0" max="500" step="1" required value="'+p.quantities[u[0]]+'"/></td><td>'+num(r.rows.find(x=>x.id===u[0]).q)+'</td><td>'+num(r.rows.find(x=>x.id===u[0]).behavior)+'</td><td>'+num(r.rows.find(x=>x.id===u[0]).education)+'</td></tr>').join('');
 const roleBars=roleNames.map((name,i)=>'<article class="finance-role"><div class="case-title"><strong>'+name+'</strong><span class="tag">'+(r.bookableDeficit[i]>0?'Over bookable capacity':r.deficit[i]>0?'Over scheduling ceiling':r.caps[i]===0?'No bookable capacity':'Within provisional ceiling')+'</span></div><p><strong>'+num(r.used[i])+' / '+num(r.caps[i])+' h bookable</strong> · '+num(r.ceilings[i])+' h scheduling ceiling · '+esc(pct(r.used[i],r.caps[i]))+'</p><div class="coach-track"><div class="coach-fill'+(r.deficit[i]>0?' finance-over':'')+'" style="width:'+Math.min(100,r.caps[i]?100*r.used[i]/r.caps[i]:r.used[i]?100:0)+'%"></div></div><p class="helper">'+(r.deficit[i]>0?num(r.deficit[i])+' h over provisional ceiling'+(r.requiredExtraFTE[i]===null?' (Year 1 has no bookable service allocation).':' · '+r.requiredExtraFTE[i].toFixed(2)+' additional full-year FTE-equivalent at this allocation, before rounding to a feasible appointment.') :num(r.remaining[i])+' h scheduling headroom; no substitution across qualifications.')+'</p></article>').join('');
 const financing=cards([[money(r.costs.total),'Selected-year modeled gross cost'],[money(r.publicNeedNoFees),'State funding needed if no fees'],[money(r.gapNoFees),'Gap after assumed core funds'],[money(r.gapWithFees),'Gap if modeled contributions collected']]);
 const yearRows=r.unmodified.map((x,i)=>['Year '+(i+1),money(baseline[i]),money(x.total)]);
 return '<h2>Financial &amp; capacity planning</h2><p>Test an annual, separately scoped portfolio against qualified staff capacity, protected time and potential funding. Keep proposed commitments separate from existing service records.</p><p class="rule-note"><strong>Illustrative planning only.</strong> No appropriations, actual payroll, service fees, real demand forecasts or commitments. This calculator retains the original $6,036,030 constant-2026-dollar comparator. It does not reproduce the separate $7,045,118 nominal state-led hybrid scenario. No unrestricted grant income is assumed.</p>'+cards([[money(r.costs.total),'Last calculated annual cost'],[num(r.used[0])+' / '+num(r.caps[0]),'Behavior h: demand / bookable'],[num(r.used[1])+' / '+num(r.caps[1]),'Educational h: demand / bookable'],[money(r.gapNoFees),'Gap without fees']])+ '<p class="helper">Edit the controls and calculate to update these results.</p>'+
 '<form id="finance-form"><div class="form-section"><h3>01 · Choose a founding year and workload scenario</h3>'+grid(select('fp-year','Founding year (loads published example)',years,p.year)+input('fp-weeks','Net working weeks per FTE',p.weeks,40,46)+select('fp-share','Bookable service share',[40,45,50,55,60].map(n=>[n,n+'%']),p.share)+select('fp-travel','Travel hour multiplier',[[.5,'0.5×'],[1,'1×'],[1.5,'1.5×'],[2,'2×']],p.travel)+input('fp-demand','Demand multiplier (T / I units only)',p.demand,0,3,.25)+input('fp-extraB','Additional behavior specialist FTE',p.extraB,0,12,.5)+input('fp-extraE','Additional educational specialist FTE',p.extraE,0,12,.5))+'<p class="helper">Role staffing starts from the funded-year assumption. Additional FTE is a selected-year sensitivity only. Year 1 reserves all specialist hours for founding work, regardless of the service share control. Additional demand rounds each separately scoped T/I unit up to a whole unit; Academy cohorts are entered directly.</p><div class="actions"><button type="button" class="secondary" data-finance-preset="double">Test doubled demand</button><button type="button" class="secondary" data-finance-preset="baseline">Restore selected-year baseline</button></div></div>'+
 '<div class="form-section"><h3>02 · Assemble the annual service portfolio</h3><p class="helper">These quantities are bounded service workload units, not unique schools. Only enter additional work not already included in another unit. Universal services use protected resource/learning time. The Academy recurring package is optional and must not be double-counted.</p><div class="coach-scroll"><table class="analytics-table finance-units"><thead><tr><th scope="col">Service component / unit</th><th scope="col">Base units</th><th scope="col">Scenario units</th><th scope="col">Behavior h</th><th scope="col">Education h</th></tr></thead><tbody>'+rowInputs+'</tbody></table></div><label class="field-label"><input id="fp-academyDev" type="checkbox"'+(p.academyDev?' checked':'')+'/> Include one-time Academy curriculum development and setup in this year</label></div>'+
 '<div class="form-section"><h3>03 · Cost and funding assumptions</h3>'+grid(input('fp-benefits','Professional fringe (%)',p.benefits,0,100,.1)+input('fp-gradBenefits','Research wage fringe (%)',p.gradBenefits,0,100,.1)+input('fp-overhead','Modeled overhead on direct costs (%)',p.overhead,0,100,.1)+input('fp-escalation','Annual escalation after Year 1 (%)',p.escalation,0,15,.1)+input('fp-allowance','Allowance on original operations (%)',p.allowance,0,100,.1)+input('fp-extraDirect','Additional selected-year direct expense (2026 dollars)',p.extraDirect,0,10000000,1)+input('fp-stateFunding','Assumed state core funding (selected-year dollars)',p.stateFunding,0,100000000)+input('fp-otherCore','Other assumed funds eligible for core expenses',p.otherCore,0,100000000)+input('fp-supplemental','Restricted supplemental funds (excluded from core)',p.supplemental,0,100000000)+input('fp-paidUnits','T/I units assumed to contribute',p.paidUnits,0,15000)+input('fp-contribution','Hypothetical average contribution per paying unit ($)',p.contribution,0,1000000)+input('fp-collection','Assumed collection rate (%)',p.collection,0,100,.1))+'<p class="helper">State funding defaults to the published annual baseline as a hypothetical full-funding scenario, not an award. Other core funds must be allowable for this same scope. Restricted supplemental funds are not subtracted. No universal resource charges or Academy tuition assumed. Contributions are hypothetical receipts conditional on delivery, approval and collection; paying units are not unique organizations. No fee policy is set.</p><div class="actions"><button type="submit">Calculate and record scenario</button><button type="button" class="secondary" data-finance-preset="nominal">Use 3% escalation + 10% operating allowance</button></div></div></form>'+
 '<section class="form-section"><h3>04 · Annual capacity and protected time</h3><p class="helper">Results reflect the last calculated scenario. Annual totals are necessary, not sufficient: validate calendars, travel, qualifications, supervision, access and local agreement before commitments.</p><p class="rule-note">'+(r.fits?'Illustrative provisional 85% role-specific scheduling ceilings fit. Other staffing, cash and calendar checks remain.':'The portfolio exceeds one or more provisional scheduling ceilings or Academy development allocations. Rescope, defer or obtain funded qualified capacity; do not automatically accept requests.')+'</p>'+cards([[num(r.fte[0]),'Behavior FTE'],[num(r.fte[1]),'Educational FTE'],[num(sum(r.used)),'Demanded service person-hours'],[num(sum(r.caps)),'Bookable service person-hours']])+roleBars+
 table(['Protected allocation','Behavior h','Education h'],[['Net work',...r.allocation.map(x=>num(x.net))],['Bookable service',...r.allocation.map(x=>num(x.bookable))],['Provisional scheduling ceiling (85% of bookable)',...r.ceilings.map(num)],['Universal resources / learning',...r.allocation.map(x=>num(x.resource))],['Center-wide research / evaluation',...r.allocation.map(x=>num(x.evaluation))],['Coordination / supervision / staff learning',...r.allocation.map(x=>num(x.coordination))],['Protected reserve',...r.allocation.map(x=>num(x.reserve))],['Year 1 founding work',...r.allocation.map(x=>num(x.founding))]])+
 '<p class="helper">The original model reserves 10% each for evaluation, coordination/professional development and reserve in Years 2–5; moving bookable share changes universal/resource time inversely. Year 1 uses a separate founding allocation. The 15% of bookable hours above the provisional scheduling ceiling is headroom, distinct from the 10% net-hour reserve. No routine service is charged against reserve. Supervision and staff development must fit the protected coordination envelope; the model does not establish individual availability.</p>'+table(['Service effort','Staff-person-hours'],[['Direct contact',num(r.contact)],['Case preparation / records / review',num(r.prep)],['Travel',num(r.travelHours)]])+
 '<details class="context-group"><summary>Additional standalone units that could fit below the scheduling ceiling</summary><p class="helper">One service type at a time, not additive across rows. Assumes the current portfolio fits both provisional role-specific scheduling ceilings, the same unit effort, and no overlap. Not a school-count promise; no calendar or staffing authorization implied. Academy development and other obligations need separate review.</p>'+table(['Service','Additional units (ceiling only)'],r.additionalUnits.map(x=>[x.id+' · '+x.name,num(x.n)]))+'</details><h4>Coaching Academy · separate obligations</h4><p>'+num(r.academy)+' recurring cohort package(s) included in bookable service hours. '+(p.academyDev?'120 behavior + 120 educational development hours are drawn from resource/learning allocations. Remaining resource hours after Academy development: '+num(r.allocation[0].resource-r.dev[0])+' behavior / '+num(r.allocation[1].resource-r.dev[1])+' education.':'No one-time curriculum development selected; verify prior development and approval before any cohort.')+'</p><p class="helper">Additional protected leadership and operations effort: '+r.academyOther.scientific+' scientific, '+r.academyOther.implementation+' implementation and '+r.academyOther.operations+' operations-manager hours. These are not specialist hours and are not tested against approved leadership/operations schedules. Year 4/5 cash allowances in original operations are not additional cash automatically available. Validate other incremental expense and annual follow-up timing.</p></section>'+
 '<section class="form-section"><h3>05 · Funding feasibility</h3>'+financing+table(['Selected-year cost / funding','Amount'],[['Professional and research wages',money(r.costs.wages)],['Modeled benefits',money(r.costs.benefits)],['Operations, allowance and incremental expense',money(r.costs.operations)],['Modeled overhead',money(r.costs.overhead)],['Gross annual cost',money(r.costs.total)],['Included added specialist payroll, fringe and overhead',money(r.addedStaffCost)],['Assumed state core funding',money(p.stateFunding)],['Other eligible core funds (assumed)',money(p.otherCore)],['Restricted supplemental funding (excluded)',money(p.supplemental)],['Potential collected contributions (conditional)',money(r.potentialFees)],['State funding needed if contributions received',money(r.publicNeedWithFees)]])+
 '<p class="rule-note">'+(!r.fits?'Capacity does not fit. Do not rely on modeled contributions from this portfolio until the scope and staffing are feasible. ': '')+(r.gapNoFees>0?'The assumed core funds do not fully cover modeled costs without additional funding or changes in scope.':'Assumed core funds cover the modeled annual cost without fees. This is a scenario, not cash availability or a guarantee of free services.')+'</p><p class="helper">Paying units: '+p.paidUnits+' of '+r.eligibleUnits+' T/I units. No one is automatically billed. Actual cost-sharing would require equitable access, waiver policy, approved agreements and review of payer capacity. A potential funding balance is not cash flow or spending authority. Supplemental grants must have their own approved scope and budget.</p><h4>Five-year reference · unchanged planned staffing</h4>'+table(['Year','Original constant-dollar baseline','Selected rates / unchanged FTE'],yearRows)+cards([[money(base),'Published baseline total'],[money(r.fiveYear),'Five-year rate sensitivity']])+'<p class="helper">Five-year sensitivity applies selected rates and allowance to the original staffing and original operating envelopes only. Added specialist FTE and additional direct expense affect only the selected-year calculation above, not this five-year reference. Escalation compounds from Year 1; nominal and constant-dollar totals are not like-for-like.</p></section>'+
 '<section class="form-section"><h3>06 · Connect planning to operational demand</h3>'+cards([[a.cases.length,'Fictional requests'],[a.status.find(x=>x.key==='review')?.n||0,'Awaiting review'],[a.status.find(x=>x.key==='active')?.n||0,'Active engagements'],[a.audit.notMatchedByDue,'Known not matched by demo deadline']])+'<p class="helper">Current sample register only; not an annual forecast. Service selections are not automatically converted into completed workload units. The team must bound scope, allocate shared time once, avoid double counting services already included in partnerships, and confirm each role’s actual availability. Logged elapsed coaching time and separately recorded person-time are not interchangeable with the prospective staff-person-hour estimates above.</p><div class="actions"><button type="button" class="secondary" data-finance-analytics>Open organizational analytics</button><button type="button" class="secondary" data-finance-workload>Open team workload</button></div></section>'+
 '<p class="helper">Planning sources: <a href="detail-funding.html">detailed funding and capacity assumptions</a> · <a href="coaching-academy.html">Academy workload</a> · <a href="detail-our-model.html">proposed service catalog</a>. The model does not establish actual hiring, affordability, fees, cash flow or cost-effectiveness.</p>';
}
function read(){
 const v=k=>document.getElementById('fp-'+k)?.value??'';
 const keys=['year','weeks','share','travel','demand','extraB','extraE','benefits','gradBenefits','overhead','escalation','allowance','extraDirect','stateFunding','otherCore','supplemental','paidUnits','contribution','collection'];
 return Object.fromEntries([...keys.map(k=>[k,v(k)]),['academyDev',!!document.getElementById('fp-academyDev')?.checked],['quantities',Object.fromEntries(units.map(u=>[u[0],v('q-'+u[0])]))]]);
}
function preset(current,kind){const p=snap(current);if(kind==='baseline')return initial(p.year);if(kind==='double')return {...p,demand:2};if(kind==='nominal')return {...p,escalation:3,allowance:10};throw Error('Unknown scenario preset.');}
return {initial,normalize,compute,annual,portfolio,units,baseline,preset,render,read};
})();

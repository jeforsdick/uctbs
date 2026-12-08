/* UCTBS founding-partner role designer. Illustrative comparisons only.
   All submissions require explicit sharing and confirmation in the existing form. */
(function(){
  'use strict';
  const root=document.querySelector('[data-faculty-planner]');
  if(!root)return;
  const homes={university:{name:'University-first',type:'faculty'},balanced:{name:'Balanced partnership',type:'faculty'},transition:{name:'Gradual transition',type:'faculty'},affiliated:{name:'Center-first with academic affiliation',type:'center'},center:{name:'Full-time Scientific Director',type:'center'},undecided:{name:'Still exploring',type:'unknown'}};
  const options={A:{title:'Academic-year focus',ay:.25,summer:0},B:{title:'Light year-round role',ay:.25,summer:1},C:{title:'Summer emphasis',ay:.30,summer:2},D:{title:'Expanded scientific leadership',ay:.50,summer:1.5}};
  const facultyBasis=112500,centerBasis=150000,escalation=.03;
  const effort=[.5,.5,.6,.75,.75],behavior=[1,1,2,3,3],education=[0,1,2,2,3],manager=[.5,1,1,1,1];
  const grad=[25000,35000,45000,55000,60000],gradExtra=[15000,20000,25000,30000,30000],operating=[60000,95000,140000,170000,200000],evaluation=[8000,10000,18000,11000,24000];
  const facultyLoaded=s=>s*1.45*1.10,centerLoaded=s=>s*1.50*1.05;
  function annual(i,facultySalary,centerSalary=0){
    const state=(120000*1.5+(95000*behavior[i]+85000*education[i]+80000*manager[i])*1.55+(operating[i]+evaluation[i])*1.10+centerSalary*1.50)*1.05;
    const university=(facultySalary*1.45+grad[i]*1.09+gradExtra[i])*1.10;
    return (state+university)*(1+escalation)**(2+i);
  }
  const reference=effort.map((f,i)=>annual(i,150000*f)),referenceTotal=reference.reduce((a,b)=>a+b,0);
  function scenario(home,option){
    const isCenter=homes[home].type==='center';
    if(isCenter){const yearly=effort.map((_,i)=>annual(i,0,centerBasis));return {isCenter:true,salary:centerBasis,months:12,fte:1,facultyCost:centerLoaded(centerBasis)*(1+escalation)**2,year1:yearly[0],total:yearly.reduce((a,b)=>a+b,0)};}
    if(!option||!options[option])return null;
    const o=options[option],aySalary=facultyBasis*o.ay,summerSalary=facultyBasis/9*o.summer,salary=aySalary+summerSalary,months=9*o.ay+o.summer;
    const yearly=effort.map((_,i)=>annual(i,salary));
    return {isCenter:false,aySalary,summerSalary,months,fte:months/12,facultyCost:facultyLoaded(salary)*(1+escalation)**2,year1:yearly[0],total:yearly.reduce((a,b)=>a+b,0)};
  }
  const money=n=>'$'+Math.round(n).toLocaleString('en-US'),fmt=n=>Number(n.toFixed(2)).toString();
  const $=id=>document.getElementById(id),title=$('faculty-estimate-title'),content=$('faculty-estimate-content'),share=$('faculty-share'),status=$('faculty-feedback-status'),other=$('faculty-other'),buyout=$('faculty-buyout-options'),center=$('faculty-center-options'),help=$('faculty-workload-help');
  let home='',option='';
  function el(tag,text,cls){const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;}
  function metric(dl,label,value){const row=el('div');row.append(el('dt',label),el('dd',value));dl.append(row);}
  function render(){
    const h=homes[home];status.textContent='';buyout.hidden=!h||h.type!=='faculty';center.hidden=!h||h.type!=='center';share.disabled=!h||(h.type==='faculty'&&!option);
    help.textContent=!h?'Choose a professional home to explore the financial options.':h.type==='faculty'?'Choose the academic-year and summer effort that feels sustainable.':h.type==='center'?'This sensitivity assumes full-time Center employment. Research and academic affiliations need separate arrangements.':'No cost is assumed until we have an arrangement to price.';
    title.textContent=h?h.name:'Choose an arrangement';
    if(!h||h.type==='unknown'||(h.type==='faculty'&&!option)){content.replaceChildren(el('p',!h?'Start with a professional home above.':h.type==='unknown'?'No need to decide now. You can share your interests or questions for our meeting.':'Select a buyout option to see the estimated cost.'));return;}
    const v=scenario(home,option),dl=el('dl',null,'faculty-metrics');
    if(!v)return;
    if(v.isCenter)metric(dl,'Annual Center salary assumption (2026 dollars)',money(v.salary));
    else{metric(dl,'Academic-year reimbursement (2026 dollars)',money(v.aySalary));metric(dl,'Funded summer salary (2026 dollars)',money(v.summerSalary));}
    metric(dl,'Funded time (calendar-equivalent)',fmt(v.months)+' months');metric(dl,'Annual-equivalent effort',fmt(v.fte*100)+'%');metric(dl,'FY2029 scientific leadership cost, including modeled benefits and host costs',money(v.facultyCost));
    const total=el('div',null,'faculty-total');total.append(el('span','Illustrative total FY2029 Center cost'),el('strong',money(v.year1)));
    const delta=Math.round(v.year1-reference[0]);total.append(el('span',delta===0?'Matches the current FY2029 reference':money(Math.abs(delta))+(delta<0?' below':' above')+' the current FY2029 reference'));
    const long=el('dl',null,'faculty-metrics');metric(long,'Five years at this unchanged effort',money(v.total));
    const note=home==='transition'?'Initial buyout scenario held constant; later transition is not priced. ':v.isCenter?'Additional research infrastructure and affiliation costs are not included. ':'';
    content.replaceChildren(dl,total,long,el('p',note+'Current five-year reference: '+money(referenceTotal)+'. Other budget assumptions remain unchanged. No official budget is selected.','overview-small'));
  }
  root.querySelectorAll('input[name="faculty-home"]').forEach(input=>input.addEventListener('change',()=>{if(input.checked){home=input.value;render();}}));
  root.querySelectorAll('input[name="faculty-effort-option"]').forEach(input=>input.addEventListener('change',()=>{if(input.checked){option=input.value;render();}}));
  function open(otherChoice){
    if(!document.getElementById('uctbs-review-launch')){status.textContent='The feedback form is loading. Please try again or use Leave feedback.';return;}
    const h=homes[home],o=options[option],interests=Array.from(root.querySelectorAll('input[name="faculty-interest"]:checked'),x=>x.value);
    let choice=otherChoice?'Other arrangement / still deciding':h.name;
    if(!otherChoice&&h.type==='faculty'&&o)choice+='; '+Math.round(o.ay*100)+'% academic year, '+fmt(o.summer)+' summer months';
    const quote=interests.length?'Work priorities I selected: '+interests.join('; '):'';
    status.textContent='Your chosen arrangement is included in the feedback section. Review it and add a note before sending.';
    window.dispatchEvent(new CustomEvent('uctbs:faculty-preference',{detail:{section:'Scientific Director preference: '+choice,quote}}));
  }
  share.addEventListener('click',()=>{if(!share.disabled)open(false);});other.addEventListener('click',()=>open(true));
  home=root.querySelector('input[name="faculty-home"]:checked')?.value||'';option=root.querySelector('input[name="faculty-effort-option"]:checked')?.value||'';render();
})();

/* Faculty effort scenarios, based on the published December 5 hybrid reference.
   Keep this separate from the official working budget. No automatic writes. */
(function(){
  'use strict';
  const root=document.querySelector('[data-faculty-planner]');
  if(!root)return;
  const options={
    A:{title:'Academic-year focus',ay:.25,summer:0},
    B:{title:'Light year-round role',ay:.25,summer:1},
    C:{title:'Summer emphasis',ay:.30,summer:2},
    D:{title:'Expanded scientific leadership',ay:.50,summer:1.5}
  };
  const salaryBasis=112500,fringe=.45,fa=.10,escalation=.03;
  const effort=[.5,.5,.6,.75,.75],behavior=[1,1,2,3,3],education=[0,1,2,2,3],opsManager=[.5,1,1,1,1];
  const grad=[25000,35000,45000,55000,60000],gradNonwage=[15000,20000,25000,30000,30000];
  const operating=[60000,95000,140000,170000,200000],evaluation=[8000,10000,18000,11000,24000];
  function loadedFaculty(salary){return salary*(1+fringe)*(1+fa);}
  function annual(i,facultySalary){
    const state=(120000*1.5+(95000*behavior[i]+85000*education[i]+80000*opsManager[i])*1.55+(operating[i]+evaluation[i])*1.10)*1.05;
    const university=(facultySalary*(1+fringe)+grad[i]*1.09+gradNonwage[i])*(1+fa);
    return (state+university)*(1+escalation)**(2+i);
  }
  const reference=effort.map((f,i)=>annual(i,150000*f)), referenceTotal=reference.reduce((a,b)=>a+b,0);
  function scenario(o){
    const aySalary=salaryBasis*o.ay,summerSalary=salaryBasis/9*o.summer,salary=aySalary+summerSalary;
    const months=9*o.ay+o.summer,year1Faculty=loadedFaculty(salary)*(1+escalation)**2;
    const yearly=effort.map((_,i)=>annual(i,salary));
    return {aySalary,summerSalary,months,fte:months/12,year1Faculty,year1:yearly[0],total:yearly.reduce((a,b)=>a+b,0)};
  }
  const money=n=>'$'+Math.round(n).toLocaleString('en-US');
  const fmt=n=>Number(n.toFixed(2)).toString();
  const $=id=>document.getElementById(id);
  const title=$('faculty-estimate-title'),content=$('faculty-estimate-content'),share=$('faculty-share'),status=$('faculty-feedback-status'),other=$('faculty-other');
  let selected=null;
  function el(tag,text,cls){const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;}
  function metric(dl,label,value){const row=el('div');row.append(el('dt',label),el('dd',value));dl.append(row);}
  function render(id){
    const o=options[id];if(!o)return;
    selected=id;share.disabled=false;status.textContent='';
    title.textContent=id+'. '+o.title;
    const v=scenario(o),dl=el('dl',null,'faculty-metrics');
    metric(dl,'Academic-year salary reimbursement (2026 dollars)',money(v.aySalary));
    metric(dl,'Summer salary (2026 dollars)',money(v.summerSalary));
    metric(dl,'Funded time (calendar-equivalent)',fmt(v.months)+' months');
    metric(dl,'Annual-equivalent effort',fmt(v.fte*100)+'%');
    metric(dl,'FY2029 faculty cost, including modeled benefits and university costs',money(v.year1Faculty));
    const total=el('div',null,'faculty-total');
    total.append(el('span','Illustrative total FY2029 Center cost'),el('strong',money(v.year1)));
    const delta=Math.round(v.year1-reference[0]);
    total.append(el('span',delta===0?'Matches the existing FY2029 reference':money(Math.abs(delta))+(delta<0?' below':' above')+' the existing FY2029 reference'));
    const long=el('dl',null,'faculty-metrics');
    metric(long,'Five years if this effort remains constant',money(v.total));
    const foot=el('p','Current five-year reference: '+money(referenceTotal)+'. This comparison holds other costs unchanged and does not select an official budget.','overview-small');
    content.replaceChildren(dl,total,long,foot);
  }
  root.querySelectorAll('input[name="faculty-effort-option"]').forEach(input=>input.addEventListener('change',()=>{if(input.checked)render(input.value);}));
  function open(section){
    if(!document.getElementById('uctbs-review-launch')){
      status.textContent='The feedback form is still loading. Please try again, or use Leave feedback.';
      return;
    }
    status.textContent='Your selection is included in the feedback form section. Add a quick note and send it when you are ready.';
    window.dispatchEvent(new CustomEvent('uctbs:faculty-preference',{detail:{section}}));
  }
  share.addEventListener('click',()=>{
    if(!selected)return;
    const o=options[selected];
    open('Scientific Director preference: '+selected+' - '+o.title+' ('+Math.round(o.ay*100)+'% academic year, '+fmt(o.summer)+' summer months)');
  });
  other.addEventListener('click',()=>open('Scientific Director preference: Other arrangement / still deciding'));
  // Keep browser-restored form state and the estimate synchronized.
  const checked=root.querySelector('input[name="faculty-effort-option"]:checked');
  if(checked)render(checked.value);
})();

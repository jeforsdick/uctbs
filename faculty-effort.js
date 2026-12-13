/* UCBS founding-partner faculty effort planner. Illustrative comparisons only.
   All submissions require explicit sharing and confirmation in the existing form. */
(function(){
  'use strict';
  const root=document.querySelector('[data-faculty-planner]');
  if(!root)return;
  const options={A:{title:'Academic-year focus',ay:.25,summer:0},B:{title:'Light year-round role',ay:.25,summer:1},C:{title:'Summer emphasis',ay:.30,summer:2},D:{title:'Expanded scientific leadership',ay:.40,summer:2}};
  const escalation=.03;
  const effort=Array(5).fill(4.7/12),behavior=[1,2,2,2,2],education=[1,2,2,2,2],manager=[.5,1,1,1,1];
  const grad=[0,0,0,0,0],gradExtra=[0,0,0,0,0],operating=[60000,95000,140000,170000,200000],evaluation=[8000,10000,18000,11000,24000];
  const facultyLoaded=s=>s*1.45*1.10;
  function annual(i,facultySalary){
    const state=(120000*1.5+(90000*behavior[i]+90000*education[i]+80000*manager[i])*1.55+(operating[i]+evaluation[i])*1.10)*1.05;
    const university=(facultySalary*1.45+grad[i]*1.09+gradExtra[i])*1.10;
    return (state+university)*(1+escalation)**(2+i);
  }
  const reference=effort.map((_,i)=>annual(i,140000*.30+140000/9*2)),referenceTotal=reference.reduce((a,b)=>a+b,0);
  function scenario(option,basis){
    if(!option||!options[option])return null;
    const o=options[option],aySalary=basis*o.ay,summerSalary=basis/9*o.summer,salary=aySalary+summerSalary,months=9*o.ay+o.summer;
    const yearly=effort.map((_,i)=>annual(i,salary));
    return {aySalary,summerSalary,months,fte:months/12,facultyCost:facultyLoaded(salary)*(1+escalation)**2,year1:yearly[0],total:yearly.reduce((a,b)=>a+b,0)};
  }
  const money=n=>'$'+Math.round(n).toLocaleString('en-US'),fmt=n=>Number(n.toFixed(2)).toString();
  const $=id=>document.getElementById(id),title=$('faculty-estimate-title'),content=$('faculty-estimate-content'),share=$('faculty-share'),status=$('faculty-feedback-status'),other=$('faculty-other'),basisSelect=$('faculty-salary-basis');
  let option='';
  function el(tag,text,cls){const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;}
  function metric(dl,label,value){const row=el('div');row.append(el('dt',label),el('dd',value));dl.append(row);}
  function render(){
    status.textContent='';share.disabled=!option;
    title.textContent=option?options[option].title:'Choose a protected-time option';
    if(!option){content.replaceChildren(el('p','Select a workload to see the estimated cost.'));return;}
    const v=scenario(option,Number(basisSelect.value)),dl=el('dl',null,'faculty-metrics');
    if(!v)return;
    metric(dl,'Academic-year salary replacement (2026 dollars)',money(v.aySalary));
    metric(dl,'Potential funded summer salary (2026 dollars)',money(v.summerSalary));
    metric(dl,'Funded time (calendar-equivalent)',fmt(v.months)+' months');
    metric(dl,'Annual-equivalent effort',fmt(v.fte*100)+'%');
    metric(dl,'FY2029 scientific leadership cost, including modeled benefits and host costs',money(v.facultyCost));
    const total=el('div',null,'faculty-total');total.append(el('span','Illustrative total FY2029 Center cost'),el('strong',money(v.year1)));
    const delta=Math.round(v.year1-reference[0]);total.append(el('span',delta===0?'Matches the current FY2029 reference':money(Math.abs(delta))+(delta<0?' below':' above')+' the current FY2029 reference'));
    const long=el('dl',null,'faculty-metrics');metric(long,'Five years at this unchanged effort',money(v.total));
    content.replaceChildren(dl,total,long,el('p','Current five-year reference: '+money(referenceTotal)+'. Other budget assumptions remain unchanged. Summer salary is not guaranteed; actual incremental earnings depend on other summer work and approval.','overview-small'));
  }
  root.querySelectorAll('input[name="faculty-effort-option"]').forEach(input=>input.addEventListener('change',()=>{if(input.checked){option=input.value;render();}}));
  basisSelect.addEventListener('change',render);
  function open(otherChoice){
    if(!document.getElementById('uctbs-review-launch')){status.textContent='The feedback form is loading. Please try again or use Leave feedback.';return;}
    const o=options[option],interests=Array.from(root.querySelectorAll('input[name="faculty-interest"]:checked'),x=>x.value);
    let choice=otherChoice?'Different faculty workload / still deciding':'University of Utah faculty partnership';
    if(!otherChoice&&o)choice+='; '+Math.round(o.ay*100)+'% academic year, '+fmt(o.summer)+' summer months';
    const quote=interests.length?'Work priorities I selected: '+interests.join('; '):'';
    status.textContent='Your illustrative preference is included in the feedback section. Review it and add a note before sending; this is not a commitment.';
    window.dispatchEvent(new CustomEvent('uctbs:faculty-preference',{detail:{section:'Exploratory scientific leadership preference (not a commitment): '+choice,quote}}));
  }
  share.addEventListener('click',()=>{if(!share.disabled)open(false);});other.addEventListener('click',()=>open(true));
  option=root.querySelector('input[name="faculty-effort-option"]:checked')?.value||'';render();
})();

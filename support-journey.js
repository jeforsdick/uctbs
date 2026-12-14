/* Public model explorer. No personal data, network requests or eligibility decisions. */
(function(){
'use strict';
const root=document.querySelector('[data-journey]'),roles=window.UCTBS_JOURNEYS;
if(!root||!Array.isArray(roles)||!roles.length)return;
const $=s=>root.querySelector(s);
const roleBox=$('[data-roles]'),goal=$('[data-goal]'),pathway=$('[data-pathway]'),steps=$('[data-steps]');
let role=roles[0],scenario=role.scenarios[0],step=0;
const stages=['Connect','Understand','Match & coordinate','Support','Review & sustain'];
function button(label,handler){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',handler);return b;}
roles.forEach(r=>{const b=button(r.name,()=>{role=r;fillGoals();render();});b.dataset.role=r.role;roleBox.appendChild(b);});
stages.forEach((s,i)=>{const b=button('',()=>{step=i;render();});const n=document.createElement('span');n.textContent=String(i+1).padStart(2,'0');const t=document.createElement('span');t.textContent=s;b.append(n,t);steps.appendChild(b);});
function fillGoals(){goal.replaceChildren();role.scenarios.forEach((s,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=s.title;goal.appendChild(o);});scenario=role.scenarios[0];step=0;}
function render(){
 const s=scenario;
 [...roleBox.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.role===role.role)));
 $('[data-role-intro]').textContent=role.intro;
 const proactive=pathway.value==='proactive';
 const details=[
 {heading:proactive?'Start with a relationship':'Start with a connection',text:proactive?'Voluntary outreach or a partner conversation opens the door. You choose whether to explore further.':s.level==='Universal'?'Start by browsing open resources or asking a general question. No formal partnership is required for open learning.':'You can request help with a specific priority. A short request identifies your goal and current support network without committing you to services.'},
 {heading:'Get to know the context',text:s.context+' '+s.capacity},
 {heading:'Match the support and coordinate',text:(s.level==='Universal'?'We would connect you with relevant open learning or resource options. ':'The team would review needs, existing capacity and feasible options; a designated lead would follow up. ')+s.coordinate},
 {heading:'Put the plan into practice',text:s.plan},
 {heading:'Review progress and build independence',text:s.review}
 ];
 [...steps.children].forEach((b,i)=>{if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
 const levels={Universal:'Level 01 · Universal access',Targeted:'Level 02 · Targeted assistance',Intensive:'Level 03 · Intensive partnerships'};
 $('[data-level]').textContent=levels[s.level]||s.level;
 $('[data-match]').dataset.tier=s.level;
 $('[data-deliverable]').textContent=s.deliverable;
 $('[data-catalog]').href='supports.html#'+s.catalog;
 $('[data-service]').textContent=s.service;
 $('[data-need]').textContent=s.need;
 $('[data-capacity]').textContent=s.capacity;
 $('[data-step-number]').textContent='Step '+(step+1)+' of '+stages.length;
 $('[data-step-title]').textContent=details[step].heading;
 $('[data-step-text]').textContent=details[step].text;
 $('[data-prev]').disabled=step===0;
 $('[data-next]').disabled=step===stages.length-1;
 $('[data-next]').textContent=step===stages.length-1?'Journey complete':'Next step →';
}
goal.addEventListener('change',()=>{scenario=role.scenarios[Number(goal.value)]||role.scenarios[0];step=0;render();});
pathway.addEventListener('change',()=>{step=0;render();});
$('[data-prev]').addEventListener('click',()=>{step=Math.max(0,step-1);render();});
$('[data-next]').addEventListener('click',()=>{step=Math.min(stages.length-1,step+1);render();});
fillGoals();render();$('[data-journey-controls]').hidden=false;$('[data-journey-results]').hidden=false;$('[data-journey-fallback]').hidden=true;
})();
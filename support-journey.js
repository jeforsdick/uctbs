/* Public support explorer: two selectors, a match bubble above them, optional journey dialog. No personal data or network requests. */
(function(){
'use strict';
const root=document.querySelector('[data-journey]'),roles=window.UCTBS_JOURNEYS;
if(!root||!Array.isArray(roles)||!roles.length)return;
const $=s=>root.querySelector(s),roleSelect=$('[data-role]'),goal=$('[data-goal]'),pathway=$('[data-pathway]'),timeline=$('[data-timeline]');
if(!roleSelect||!goal||!pathway||!timeline)return;
let role=roles[0],scenario=role.scenarios[0];
const dialog=$('[data-journey-dialog]'),match=$('[data-match]');
const open=$('[data-open-journey]');
const levels={Universal:'Level 01 · Universal access',Targeted:'Level 02 · Targeted assistance',Intensive:'Level 03 · Intensive partnerships'};
function option(value,label){const o=document.createElement('option');o.value=value;o.textContent=label;return o;}
roles.forEach(r=>roleSelect.appendChild(option(r.role,r.name)));
function fillGoals(){goal.replaceChildren();role.scenarios.forEach((s,i)=>goal.appendChild(option(String(i),s.title)));scenario=role.scenarios[0];}
function details(){const s=scenario,proactive=pathway.value==='proactive';return [
[proactive?'Start with a relationship':'Connect',proactive?'Voluntary outreach or a partner conversation opens the door. You choose whether to explore further.':s.level==='Universal'?'Browse open resources or ask a general question. No formal partnership is required for open learning.':'Request help with a specific priority. Share your goal and current support network without committing to services.'],
['Understand your context',s.context],
['Match and coordinate',(s.level==='Universal'?'Connect to relevant open learning or resources. ':'Review the need, available local support and feasible options. ')+s.coordinate],
['Put support into practice',s.plan],
['Review and sustain',s.review]
];}
function renderTimeline(){timeline.replaceChildren();details().forEach(([heading,body],i)=>{const li=document.createElement('li'),num=document.createElement('span'),wrap=document.createElement('div'),title=document.createElement('h4'),p=document.createElement('p');num.className='journey-timeline-num';num.textContent=String(i+1).padStart(2,'0');num.setAttribute('aria-hidden','true');title.textContent=heading;p.textContent=body;wrap.append(title,p);li.append(num,wrap);timeline.appendChild(li);});}
function render(){const s=scenario;$('[data-level]').textContent=levels[s.level]||s.level;$('[data-match]').dataset.tier=s.level;$('[data-service]').textContent=s.service;$('[data-need]').textContent=s.need;$('[data-deliverable]').textContent=s.deliverable;$('[data-catalog]').href='supports.html#'+s.catalog;$('[data-dialog-title]').textContent=s.service;renderTimeline();}
function refresh(){render();match.classList.remove('is-updating');void match.offsetWidth;match.classList.add('is-updating');}
roleSelect.addEventListener('change',()=>{role=roles.find(r=>r.role===roleSelect.value)||roles[0];fillGoals();refresh();});
goal.addEventListener('change',()=>{scenario=role.scenarios[Number(goal.value)]||role.scenarios[0];refresh();});
pathway.addEventListener('change',renderTimeline);
open.addEventListener('click',()=>{if(typeof dialog.showModal==='function'){dialog.showModal();}else{dialog.setAttribute('open','');}});
function closeDialog(){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');open.focus();}
$('[data-close-journey]').addEventListener('click',closeDialog);
$('[data-close-footer]').addEventListener('click',closeDialog);
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDialog();}});
fillGoals();render();$('[data-journey-controls]').hidden=false;$('[data-journey-results]').hidden=false;$('[data-journey-fallback]').hidden=true;
})();
/* UCBS active December 2026 workbook reference. Values are planning assumptions, not approved appropriations. Shared by public calculators and the fictional operations workspace. */
const UCBS_REFERENCE=(function makeReference(){
 const staffing=[[1,1],[2,2],[2,2],[2,2],[2,2]],manager=[.5,1,1,1,1],ops=[60000,95000,140000,170000,200000],evaluation=[8000,10000,18000,11000,24000],facultySalary=140000*.3+140000/9*2;
 const scenarios={hybrid:{label:'Stable state-led hybrid',director:120000,bSalary:90000,eSalary:90000,mSalary:80000,dFringe:.5,fFringe:.45,otherFringe:.55,stateAllowance:.05,universityAllowance:.1,routing:0,escalation:3,allowance:10},university:{label:'University-routed additional staff',director:120000,bSalary:90000,eSalary:90000,mSalary:80000,dFringe:.5,fFringe:.45,otherFringe:.6,stateAllowance:.05,universityAllowance:.1,routing:1,escalation:3,allowance:10},pressure:{label:'Recruitment and cost pressure',director:135000,bSalary:100000,eSalary:100000,mSalary:90000,dFringe:.55,fFringe:.5,otherFringe:.6,stateAllowance:.075,universityAllowance:.1,routing:0,escalation:4,allowance:15}};
 function annual(i,settings={}){
  const p=scenarios[settings.costScenario||'hybrid'];if(!p||!Number.isInteger(i)||i<0||i>4)throw Error('Unknown fiscal scenario or year');
  const faculty=settings.facultySalary??facultySalary,b=(staffing[i][0]+(settings.extraB??0))*p.bSalary,e=(staffing[i][1]+(settings.extraE??0))*p.eSalary,m=manager[i]*p.mSalary,other=b+e+m,d=p.director,db=d*p.dFringe,fb=faculty*p.fFringe,ob=other*p.otherFringe;
  const operating=(ops[i]+evaluation[i])*(1+(settings.allowance??p.allowance)/100)+(settings.extraDirect??0),stateDirect=d+db+(other+ob)*(1-p.routing)+operating,universityDirect=faculty+fb+(other+ob)*p.routing,stateHost=stateDirect*p.stateAllowance,universityHost=universityDirect*p.universityAllowance,q=(1+(settings.escalation??p.escalation)/100)**(i+2),wages=d+faculty+other,benefits=db+fb+ob,host=stateHost+universityHost;
  return {wages:wages*q,professional:wages*q,graduate:0,benefits:benefits*q,operations:operating*q,overhead:host*q,stateHost:stateHost*q,universityHost:universityHost*q,total:(stateDirect+universityDirect+host)*q,constant:stateDirect+universityDirect+host,fte:1+4.7/12+staffing[i][0]+staffing[i][1]+manager[i]};
 }
 function five(settings={}){return Array.from({length:5},(_,i)=>annual(i,settings));}
 const quantities={"T01":[90,80,80,80],"T07":[90,120,120,120],"T08":[12,16,16,16],"T02":[8,8,8,8],"T03":[8,8,8,8],"T04":[0,0,0,0],"T05":[0,0,0,0],"T06":[0,0,0,0],"I01":[0,0,0,0],"I02":[2,3,3,3],"I03":[0,0,0,0],"I04":[4,6,6,6],"M01":[3,3,3,3]};
 function portfolio(y){return Object.fromEntries(Object.entries(quantities).map(([id,q])=>[id,y===1?0:q[y-2]]));}
 return {staffing,manager,ops,evaluation,facultySalary,scenarios,annual,five,portfolio,baseline:five().map(x=>x.total),base:five().reduce((n,x)=>n+x.total,0)};
})();

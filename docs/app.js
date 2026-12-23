'use strict';
const state = {
  ready:'', concerns:[], mode:'points', moved:false, training:false, joined:false,
  goals:[],nickname:'',baseline:false,proofType:'Preventive exam',featured:true,proof:'', privacy:false, seconds:0, playing:false
};
const $ = selector => document.querySelector(selector);
const link = (label, route, cls='') => `<a href="#${route}" class="${cls}">${label}</a>`;
const btn = (label, action, cls='') => `<button data-act="${action}" class="${cls}">${label}</button>`;
const paths = {
  food:'M4 3v6a3 3 0 0 0 6 0V3M7 3v18m12 0V3q-5 3-4 11h4',
  metrics:'M4 20V10h3v10zM11 20V4h3v16zM18 20v-7h3v7z',
  home:'M3 10 12 2l9 8v11h-6v-7H9v7H3z',
  programs:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8l6 4-6 4z',
  connect:'M3 4h18v13H9l-6 4ZM8 10h8m-4-4v8',
  health:'M12 21 4 13C-3 6 6-1 12 6c6-7 15 0 8 7Z',
  plan:'m2 6 2 2 4-5M11 6h10M2 16l2 2 4-5m3 3h10',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  flag:'M5 22V3c5-4 9 4 15 0v11c-6 4-10-4-15 0',
  rewards:'M3 8h18v4H3zM5 12v9h14v-9M12 21V8C2 8 6-4 12 8c6-12 10 0 0 0'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const tabs = {home:'Home', programs:'Programs',connect:'Connect',health:'My Health'};
const menus = {
  home:{home:'My Day',plan:'My Plan',programs:'Programs'},
  programs:{programs:'Library',challenges:'Challenges',progress:'Progress'},
  connect:{connect:'Care team',visits:'Visits',messages:'Messages'},
  health:{health:'Overview',journal:'Journal',metrics:'Metrics',forms:'Forms'},
  rewards:{rewards:'Rewards',history:'History',proof:'Proof',guide:'Guide'}
};
const routeNow = () => location.hash.slice(1) || 'home';
function go(route){
  if(routeNow()===route) render();
  else location.hash=route;
}
function render(){
  let route=routeNow(), root=route.split(/[-/]/)[0];
  if(!/^[a-z0-9-]+$/.test(route)){location.replace('#home');return;}
  const group=Object.keys(menus).find(k => k===root) ||
    Object.keys(menus).find(k => Object.hasOwn(menus[k],root)) ||
    ({injury:'connect',check:'home',saved:'home',move:'programs',training:'programs',preferences:'health',assessment:'health',devices:'health'})[root] || 'home';
  if(group==='rewards' && state.mode==='off'){
    history.replaceState({step:depth},'', '#home');
    navigate();
    return;
  }
  if(!['home','programs','move'].includes(route)) state.playing=false;

  if(route==='connect')state.met=true;
  const content = ownPage(route) ?? healthPage(route) ?? carePage(route);
  if(!content){location.replace('#home');return;}
  const links = obj=>Object.entries(obj).map(([key,label])=>{
    const main=obj===tabs;
    const active=main ? group===key || (group==='rewards' && key==='home') : root===key;
    const symbol=main ? key : group==='home' ? key==='home'?'sun':key : '';
    return `<a href="#${key}"${active?' aria-current="page"':''}>${symbol?icon(symbol):''}${label}</a>`;
  }).join('');
  const opened=$('#tools details')?.open;
  $('#bell span').textContent=careUnread()||'';
  $('#bell').setAttribute('aria-label','Notifications, '+careUnread()+' new');
  $('#tools').innerHTML=`<details ${opened?'open':''}><summary>Fictional preview · Scenarios</summary><div class="row">${link('First visit','welcome')}<select aria-label="Incentives">${Object.entries({points:'Points',completion:'Completion only',off:'No rewards'}).map(([k,v])=>`<option value="${k}" ${state.mode===k?'selected':''}>${v}</option>`).join('')}</select>${careTools()}${healthTools()}${proofTools()}${btn(state.failCheck?'Restore check-in':'Fail next check-in','failCheck')}${btn(state.mediaFailure?'Restore session':'Session unavailable','mediaFailure')}${btn(state.featured?'Try unenrolled':'Restore enrollment','featured')}${btn('Reset','reset')}</div></details>`;
  $('nav').innerHTML='<div class="bar">'+links(tabs)+'</div>';
  $('main').innerHTML=`${group==='home'||!Object.hasOwn(menus[group],route)?'':'<div class="sub">'+links(menus[group])+'</div>'}${route!=='home'?btn('‹ Back','back','text back'):''}<div class="stack">${content}</div>`;
  paint();
  document.title=($('h1')?.textContent||'My Day')+' · MuuvWell';
}
let depth=0;
function navigate(){
  if(history.state?.step!=null) depth=history.state.step;
  else history.replaceState({step:++depth},'');
  if($("#tools details"))$("#tools details").open=false;
  render();
  $('main').focus({preventScroll:true});
  window.scrollTo(0,0);
}
history.replaceState({step:0},'');
window.addEventListener('hashchange',navigate);
document.addEventListener('change',e=>{
  if(e.target.id==='proofType')state.proofType=e.target.value;
  if(e.target.id==='library')document.querySelectorAll('[data-category]').forEach(el=>el.hidden=e.target.value!=='All'&&e.target.value!==el.dataset.category);
  if(e.target.matches('#tools select[aria-label=Incentives]')){
    state.mode=e.target.value; render(); $('#tools select').focus();
  }
});
function homePage(){
  return `<div class="between hello"><h1>Good morning, Alex.</h1>${link('My Plan','plan','text')}</div>
  <div class="grid home"><div class="stack">${checkCard()}${daily()}${challengeCard()}</div>
  <div class="stack">${careHome()}${state.mode!=='off'?rewardCard():''}
  <div class="shortcuts">${link(icon('food')+'Food journal','journal')}${link(icon('metrics')+'My metrics','metrics')}</div>
  ${link('Report an injury','injury','danger')}${!state.baseline?link('Personal assessment','welcome','text'):''}</div></div>`;
}
function challengeCard(){
  const n=2+Number(state.moved);
  return `<a class="card sky featured" href="#challenges">${icon('flag')}<div><small>Quarterly challenge</small><h2>Strive for Five</h2><b>${state.featured?'View challenge':'Join challenge'}</b></div><strong>${state.featured?n+' of 5 ':''}›</strong></a>`;
}
function records(){
  return [
    ['New member orientation','Oct 1',50],['Wellness assessment','Oct 2',50],
    ['Daily Muuv','Dec 18',5],['Daily Muuv','Dec 21',5],
    ...[ [state.ready,'Daily check-in',5],[state.moved,'Daily Muuv',5],[state.training,'Plan a break',10],[state.proof==='Approved',state.proofType,75] ]
      .filter(([done])=>done).map(([,label,pts])=>[label,'Today',pts])
  ].reverse();
}
function rewardCard(){
  const pts=state.mode==='points', n=pts?records().reduce((s,r)=>s+r[2],0):records().length;
  const detail=routeNow()==='rewards';
  const heading=pts?'Your points':'Your rewards';
  const label=pts?n+' points':n>6?n+' completed · goal 6':n+' of 6 completed';
  if(!detail)return `<a class="card points" href="#rewards"><div class="between"><b>${icon('rewards')} ${heading}</b><strong>${label}</strong></div>View progress &amp; submit proof ›</a>`;
  return `<section class="card stack"><b>2026 rewards program</b><h2>${label}</h2><progress aria-label="Reward progress" value="${Math.min(n,pts?200:6)}" max="${pts?200:6}"></progress>
  <div>${pts?(n>=200?'Wellness bonus earned':(200-n)+' points to the wellness bonus'):n>=6?'Goal reached':'Goal · 6 activities'}</div></section>`;
}
function proofTools(){
  if(state.mode==='off')return '';
  return (state.proof==='In review'?btn('Request correction','correction'):'') + (['In review','Resubmitted'].includes(state.proof)?btn('Approve proof','approve'):'');
}
function proofPage(){
  const status=state.proof;
  const steps={
    '':btn('Start proof submission','receipt','primary'),
    'Choose proof':'<p>Choose a legible receipt or document showing the activity and date. Leave out medical details. JPG, PNG or PDF.</p>'+btn('Use sample receipt','review','primary'),
    'Review': '<p>${state.proofType} · Dec 14<br>Sample receipt · Date missing</p>'+btn('Submit for review','submit','primary'),
    'Correction needed':'<p>The visit date is missing from your receipt.</p>'+btn('Use dated sample receipt','replace','primary'),
    'Review replacement':'<p>${state.proofType} · Dec 14<br>Sample receipt with visit date</p>'+btn('Resubmit','resubmit','primary'),
    'Approved':link('View history','history','primary')
  };
  return `<h1>Submit proof</h1><div class="card stack"><label>Activity <select id="proofType" ${status?'disabled':''}>${['Preventive exam','Employer activity'].map(v=>'<option '+(v===state.proofType?'selected':'')+'>'+v+'</option>').join('')}</select></label><p>Try the review process with a sample receipt. No files are uploaded.</p><b>${status}</b>${steps[status]?.replace('${state.proofType}',state.proofType)||'<p>Waiting for review. No credit has been added yet.</p>'}${link('My rewards','rewards','text')}</div>`;
}
function task(label,route,done){
  return link((done?'✓ ':'')+label+' ›',route,done?'success':'');
}
function ownPage(r){
  if(['welcome','baseline','baseline-routine','next'].includes(r))return onboarding(r);
  switch(r){
    case 'check-details':return state.draftTopics?detailPage():checkPage();
    case 'home':return homePage();
    case 'check':return checkPage();
    case 'saved':return state.ready?afterCheck():checkPage();
    case 'plan':return `<h1>My Plan</h1><section class="card stack"><div class="eyebrow">Getting started</div><h2>Get to know your benefits</h2>
      ${task('Review privacy choices','preferences',state.privacy)}${task('Personal assessment',state.baseline?'next':'baseline',state.baseline)}${task('Quarterly review','assessment',state.assessed)}${task('Meet your care team','connect',state.met)}</section>
      <section class="card stack"><h2>Today’s activities</h2>${task('Daily check-in','check',state.ready)}${task('Desk reset','move',state.moved)}${task('Plan a break','training',state.training)}</section>`;
    case 'programs':return '<h1>Programs</h1><label>Find a program <select id="library"><option>All</option><option>Movement</option><option>Recovery</option><option>Nutrition</option><option>Assigned</option></select></label>'+challengeCard()+
      [['Daily Muuv','move','Movement'],['Quarterly training','training','Assigned'],['Injury prevention','prevention','Movement'],['Nutrition and recovery','nutrition','Nutrition'],['Recovery break','move','Recovery'],['My assigned programs','assigned','Assigned']].map(([v,k,c])=>'<a class="card between" data-category="'+c+'" href="#'+k+'"><b>'+v+'</b>›</a>').join('');
    case 'assigned':return '<h1>My assigned programs</h1>'+task('Plan a break','training',state.training)+task('Daily Muuv','move',state.moved);
    case 'prevention':return '<h1>Injury prevention</h1><p>Talk through your routine with a specialist or try a seated movement break.</p>'+link('Message my specialist','messages-jordan')+link('Desk reset','move');
    case 'nutrition':return '<h1>Nutrition and recovery</h1><p>Plan a lunch for your shift or get help with meal ideas.</p>'+link('Plan with a dietitian','messages-sam')+link('Open journal','journal');
    case 'move':return '<h1>Today’s session</h1>'+daily()+challengeCard();
    case 'training':return `<h1>Plan a break</h1><div class="card stack"><h2>Pair it with a routine</h2><p>Choose an existing part of your day as a reminder to take a movement break.</p>${['Before my shift','After lunch','After my shift'].map((v,i)=>btn(v,'train'+i,state.training===v?'selected':'')).join('')}${state.training?'<p class="success">✓ Lesson complete · '+state.training+'</p>'+link('See progress','progress'):''}</div>`;
    case 'challenges':return `<h1>Challenges</h1><section class="card stack"><span class="pill">${state.featured?"Joined":"Open"}</span><h2>Strive for Five</h2><p>Finish Daily Muuv on five separate days this quarter. Repeat sessions count once.</p>${state.featured?`<h3>${2+Number(state.moved)} of 5 days</h3><p>Dec 18 · Dec 21${state.moved?' · Today':''}</p>${link('Continue challenge','move','primary')}${btn(state.nickname?'Remove nickname · '+state.nickname:'Opt into standings as Bluebird','nickname')}<p>${state.nickname?'Standings · '+state.nickname+' · '+(2+Number(state.moved))+' days':'Private progress · nickname optional'}</p>`:btn('Join challenge','featured','primary')}</section>
    <section class="card stack"><h2>Start strong</h2><p>Check in on three days this week.</p>${state.joined?'<b>Joined · '+Number(!!state.ready)+' of 3 days</b>'+link('Daily check-in','check'):btn('Join challenge','join')}</section>`;
    case 'progress':return '<h1>My progress</h1>'+challengeCard()+historyList(false);
    case 'rewards':return `<h1>${state.mode==='points'?'Your points':'Your rewards'}</h1>${rewardCard()}${task('Daily check-in','check',state.ready)}${task('Daily Muuv','move',state.moved)}${task('Quarterly training','training',state.training)}${link(state.proofType+' · '+(state.proof||'Not started'),'proof')}<div class="card stack"><h2>${state.mode==='points'?'Reward tiers':'Completion goal'}</h2><p>${state.mode==='points'?'100 points · Premium credit earned<br>200 points · Wellness bonus':'Complete six eligible activities this year.'}</p>${link('Submit proof','proof','primary')}${link('Program guide','guide')}</div>`;
    case 'history':return '<h1>Activity history</h1>'+historyList(state.mode==='points');
    case 'proof':return proofPage();
    case 'guide':return `<h1>Program guide</h1><div class="card stack"><h2>Ways to earn</h2><p>Activities count once each day. Training and preventive visits count once this year.</p>${[['Daily check-in','check',5],['Daily Muuv','move',5],['Plan a break','training',10],['Preventive visit','proof',75]].map(([v,k,p])=>link(v+(state.mode==='points'?' · '+p+' points':''),k)).join('')}</div>`;
  }
}
function historyList(pts){
  return '<section class="card stack"><h2>Recent activity</h2>'+records().map(([label,date,n])=>`<div class="between"><div><b>${label}</b><div class="muted">${date}</div></div><span class="success">${pts?'+'+n:'✓ Complete'}</span></div>`).join('')+'</section>';
}
document.addEventListener('click',event=>{
  const target=event.target.closest('[data-act]');
  if(!target)return;
  const a=target.dataset.act;
  if(a==='reset'){history.replaceState(null,'','#home');location.reload();return;}
  if(a==='back'){if(depth>0)history.back();else go('home');return;}
  if(a.startsWith('mood-')||['continueCheck','changeMood','save','baselineDone'].includes(a))return intakeAction(a);
  if(['play','cc','expand','mediaRetry'].includes(a))return playerAction(a);
  if(['failCheck','mediaFailure','featured'].includes(a)){
    state[a]=!state[a];
    if(a==='mediaFailure')state.playing=false;
    render();return;
  }
  if(a==='nickname'){state.nickname=state.nickname?'':'Bluebird';render();return;}
  const proofSteps={receipt:'Choose proof',review:'Review',submit:'In review',correction:'Correction needed',replace:'Review replacement',resubmit:'Resubmitted',approve:'Approved'};
  if(a in proofSteps)state.proof=proofSteps[a];
  else if(a==='join')state.joined=true;
  else if(/^train[012]$/.test(a))state.training=target.textContent;
  else {if(!healthAction(a))careAction(a);return;}
  render();
});
navigate();

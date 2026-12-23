'use strict';
const state = {
  ready:'', concerns:[], mode:'points', moved:false, training:false, joined:false,
  proof:'', privacy:false, seconds:0, playing:false
};
const $ = selector => document.querySelector(selector);
const link = (label, route, cls='') => `<a href="#${route}" class="${cls}">${label}</a>`;
const btn = (label, action, cls='') => `<button data-act="${action}" class="${cls}">${label}</button>`;
const paths = {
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
  if(route==='preferences')state.privacy=true;
  if(route==='connect')state.met=true;
  const content = ownPage(route) ?? carePage(route);
  if(!content){location.replace('#home');return;}
  const links = obj=>Object.entries(obj).map(([key,label])=>{
    const main=obj===tabs;
    const active=main ? group===key || (group==='rewards' && key==='home') : root===key;
    const symbol=main ? key : group==='home' ? key==='home'?'sun':key : '';
    return `<a href="#${key}"${active?' aria-current="page"':''}>${symbol?icon(symbol):''}${label}</a>`;
  }).join('');
  $('#tools').innerHTML=`<b>Fictional preview</b><select aria-label="Incentives">${Object.entries({points:'Points',completion:'Completion only',off:'No rewards'}).map(([k,v])=>`<option value="${k}" ${state.mode===k?'selected':''}>${v}</option>`).join('')}</select>${careTools()}${proofTools()}${btn('Reset','reset')}`;
  $('nav').innerHTML='<div class="bar">'+links(tabs)+'</div>';
  $('main').innerHTML=`<div class="sub">${links(menus[group])}</div>${route!=='home'?btn('‹ Back','back','text back'):''}<div class="stack">${content}</div>`;
  paint();
  document.title=($('h1')?.textContent||'My Day')+' · MuuvWell';
}
let depth=0;
function navigate(){
  if(history.state?.step!=null) depth=history.state.step;
  else history.replaceState({step:++depth},'');
  render();
  $('main').focus({preventScroll:true});
  window.scrollTo(0,0);
}
history.replaceState({step:0},'');
window.addEventListener('hashchange',navigate);
document.addEventListener('change',e=>{
  if(e.target.matches('#tools select[aria-label=Incentives]')){
    state.mode=e.target.value; render(); $('#tools select').focus();
  }
});
const moods={good:'Feeling good',okay:'Getting by',tough:'Struggling'};
const topics=['Pain or discomfort','Nutrition','Stress or sleep','Low energy'];
function checkCard(){
  return state.ready ? `<div class="card between"><div><b class="success">✓ Checked in today</b><div class="muted">${state.ready}</div></div>${link('Edit','check')}${state.concerns.length?link('Talk to your care team','connect','text'):''}</div>` :
    `<section class="hero"><div class="eyebrow">Daily check-in</div><h2>How are you feeling today?</h2>${$('#faces').innerHTML}</section>`;
}
function checkPage(){
  const choices=(values,selected,type)=>values.map(v=>`<label class="choice"><input type="${type}" name="${type}" value="${v}" ${selected.includes(v)?'checked':''}> ${v}</label>`).join('');
  return `<h1>Daily check-in</h1><section class="card stack"><fieldset><legend>How are you feeling?</legend>${choices(Object.values(moods),[state.draft||state.ready],'radio')}</fieldset>
  <fieldset><legend>Anything affecting you today?</legend><p>Optional · Choose all that apply.</p>${choices(topics,state.concerns,'checkbox')}</fieldset>
  <p>Checking in doesn’t send a message or report an injury.</p><div role="alert"></div>${btn('Save check-in','save','primary')}${link('Report an injury','injury','text')}</section>`;
}
function afterCheck(){
  const id=state.concerns.includes('Nutrition')?'sam':'jordan';
  return `<h1>Check-in saved</h1><section class="card stack"><b>${[state.ready,...state.concerns].join(' · ')}</b>
  ${state.concerns.length||state.ready===moods.tough?`<p>Want to talk with ${id==='sam'?'a dietitian':'an Injury Prevention Specialist'}? No one has been contacted.</p>${link('Message a specialist','messages-'+id,'primary')}${link('Schedule a visit','visits-'+id)}${link('Report an injury','injury','text')}`:link('Open Daily Muuv','move','primary')}
  ${link('Back to My Day','home')}</section>`;
}
function homePage(){
  return `<div><div class="muted">Wednesday, December 23 · Harborline Marine</div><h1>Good morning, Alex</h1></div>
  <div class="grid"><div class="stack">${checkCard()}${daily()}${challengeCard()}</div>
  <div class="stack">${careHome()}${state.mode!=='off'?rewardCard():''}
  <section class="card stack"><h2>My Health</h2><div class="row">${link('Food journal','journal')}${link('My metrics','metrics')}</div></section>
  ${link('Report an injury','injury','danger')}</div></div>`;
}
const instructions=['Sit comfortably with both feet on the floor.','Relax your shoulders and breathe slowly.','Gently open and close your hands.'];
function daily(){
  return `<section class="card stack daily"><div class="between"><h2>Daily Muuv</h2><span class="pill">${state.moved?'✓ Done today':'30 sec'}</span></div>
    <div class="desk"><div><div class="eyebrow">Seated break</div><h3>Desk reset</h3><p>3 guided steps</p></div>${$('#art').innerHTML}</div>
    <div class="caption" aria-live="polite"></div>
    <progress aria-label="Seconds completed" max="30"></progress>
    <div class="between">${btn('Start','play','primary')}<span class="timer"></span>${routeNow()==='programs'?link('Progress','progress','text'):link('All programs','programs','text')}</div></section>`;
}
function paint(){
  if(!$('.daily'))return;
  const seconds=state.seconds;
  const caption=seconds===30?'✓ Session complete. Today’s movement counts once.':instructions[Math.floor(seconds/10)];
  if($('.caption').textContent!==caption) $('.caption').textContent=caption;
  $('.daily progress').value=seconds;
  $('.timer').textContent='0:'+String(seconds).padStart(2,'0')+' / 0:30';
  $('[data-act=play]').textContent=state.playing?'Pause':seconds===30?'Replay':seconds?'Resume':'Start';
}
setInterval(()=>{
  if(!state.playing||document.hidden)return;
  if(++state.seconds===30){
    state.playing=false; state.moved=true;render(); $('[data-act=play]').focus({preventScroll:true});
  }
  paint();
},1000);
function challengeCard(){
  const count=2+Number(state.moved);
  return `<a class="card sky stack" href="#challenges"><div class="between"><div><div class="eyebrow">Quarterly challenge</div><h2>Strive for Five</h2></div><b>${count} of 5 ›</b></div><progress aria-label="Days completed" value="${count}" max="5"></progress></a>`;
}
function records(){
  return [
    ['New member orientation','Oct 1',50],['Wellness assessment','Oct 2',50],
    ['Daily Muuv','Dec 18',5],['Daily Muuv','Dec 21',5],
    ...[ [state.ready,'Daily check-in',5],[state.moved,'Daily Muuv',5],[state.training,'Plan a break',10],[state.proof==='Approved','Preventive visit',75] ]
      .filter(([done])=>done).map(([,label,pts])=>[label,'Today',pts])
  ].reverse();
}
function rewardCard(){
  const pts=state.mode==='points', n=pts?records().reduce((s,r)=>s+r[2],0):records().length;
  const detail=routeNow()==='rewards';
  return `<${detail?'section':'a href="#rewards"'} class="card navy stack"><div class="between"><div class="eyebrow">Your rewards</div>${icon('rewards')}</div>
  <h2>${pts?n+' points':n+' activities complete'}</h2><progress aria-label="Reward progress" value="${n}" max="${pts?200:6}"></progress>
  <div>${pts?(n>=200?'Wellness bonus earned':(200-n)+' points to the wellness bonus'):n>=6?'Goal reached':'Goal · 6 activities'}${detail?'':' ›'}</div></${detail?'section':'a'}>`;
}
function proofTools(){
  if(state.mode==='off')return '';
  return (state.proof==='In review'?btn('Request correction','correction'):'') + (['In review','Resubmitted'].includes(state.proof)?btn('Approve proof','approve'):'');
}
function proofPage(){
  const status=state.proof;
  const steps={
    '':btn('Start proof submission','receipt','primary'),
    'Choose proof':btn('Use sample receipt','review','primary'),
    'Review': '<p>Preventive visit · Dec 14<br>Sample receipt · Date missing</p>'+btn('Submit for review','submit','primary'),
    'Correction needed':'<p>The visit date is missing from your receipt.</p>'+btn('Use dated sample receipt','replace','primary'),
    'Review replacement':'<p>Preventive visit · Dec 14<br>Sample receipt with visit date</p>'+btn('Resubmit','resubmit','primary'),
    'Approved':link('View history','history','primary')
  };
  return `<h1>Submit proof</h1><div class="card stack"><h2>Preventive visit</h2><p>Try the review process with a sample receipt. No files are uploaded.</p><b>${status}</b>${steps[status]||'<p>Waiting for review. No credit has been added yet.</p>'}${link('My rewards','rewards','text')}</div>`;
}
function task(label,route,done){
  return link((done?'✓ ':'')+label+' ›',route,done?'success':'');
}
function ownPage(r){
  switch(r){
    case 'home':return homePage();
    case 'check':return checkPage();
    case 'saved':return state.ready?afterCheck():checkPage();
    case 'plan':return `<h1>My Plan</h1><section class="card stack"><div class="eyebrow">Getting started</div><h2>Get to know your benefits</h2>
      ${task('Review privacy choices','preferences',state.privacy)}${task('Review your assessment','assessment',state.assessed)}${task('Meet your care team','connect',state.met)}</section>
      <section class="card stack"><h2>Today’s activities</h2>${task('Daily check-in','check',state.ready)}${task('Desk reset','move',state.moved)}${task('Plan a break','training',state.training)}</section>`;
    case 'programs':return `<h1>Programs & Daily Muuv</h1><div class="grid">${daily()}<div class="stack">${challengeCard()}<div class="card stack"><div class="eyebrow">Quarterly training</div><h2>Make room for movement</h2><p>Build a short movement break into your workday.</p>${link(state.training?'Review lesson':'Start lesson','training','primary')}</div></div></div>`;
    case 'move':return '<h1>Today’s session</h1>'+daily()+challengeCard();
    case 'training':return `<h1>Plan a break</h1><div class="card stack"><h2>Pair it with a routine</h2><p>Choose an existing part of your day as a reminder to take a movement break.</p>${['Before my shift','After lunch','After my shift'].map((v,i)=>btn(v,'train'+i,state.training===v?'selected':'')).join('')}${state.training?'<p class="success">✓ Lesson complete · '+state.training+'</p>'+link('See progress','progress'):''}</div>`;
    case 'challenges':return `<h1>Challenges</h1><section class="card stack"><span class="pill">Joined</span><h2>Strive for Five</h2><p>Finish Daily Muuv on five separate days this quarter. Repeat sessions count once.</p><h3>${2+Number(state.moved)} of 5 days</h3><p>Dec 18 · Dec 21${state.moved?' · Today':''}</p>${link('Open Daily Muuv','move','primary')}</section>
    <section class="card stack"><h2>Start strong</h2><p>Check in on three days this week.</p>${state.joined?'<b>Joined · '+Number(!!state.ready)+' of 3 days</b>'+link('Daily check-in','check'):btn('Join challenge','join')}</section>`;
    case 'progress':return '<h1>My progress</h1>'+challengeCard()+historyList(false);
    case 'rewards':return `<h1>My incentives</h1>${rewardCard()}<div class="card stack"><h2>${state.mode==='points'?'Reward tiers':'Completion goal'}</h2><p>${state.mode==='points'?'100 points · Premium credit earned<br>200 points · Wellness bonus':'Complete six eligible activities this year.'}</p>${link('Submit proof','proof','primary')}${link('Program guide','guide')}</div>`;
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
  if(a.startsWith('mood-')){state.draft=moods[a.slice(5)];go('check');return;}
  if(a==='save'){
    const choice=$('input[type=radio]:checked');
    if(!choice){$('[role=alert]').textContent='Choose how you feel first.';return;}
    state.ready=choice.value;
    state.draft='';
    state.concerns=Array.from(document.querySelectorAll('input[type=checkbox]:checked'),e=>e.value);
    go('saved');return;
  }
  if(a==='play'){
    if(state.seconds===30)state.seconds=0;
    state.playing=!state.playing;paint();return;
  }
  const proofSteps={receipt:'Choose proof',review:'Review',submit:'In review',correction:'Correction needed',replace:'Review replacement',resubmit:'Resubmitted',approve:'Approved'};
  if(a in proofSteps)state.proof=proofSteps[a];
  else if(a==='join')state.joined=true;
  else if(/^train[012]$/.test(a))state.training=target.textContent;
  else {careAction(a);return;}
  render();
});
navigate();

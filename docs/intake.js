'use strict';
const moods={good:'Feeling good',okay:'Getting by',tough:'Struggling'};
const topics=['None','Pain or discomfort','Tired or low energy','Stress or recovery','Nutrition','Health habits','Not feeling well','Other'];
const roles={jordan:'Injury Prevention Specialist',sam:'Registered Dietitian',taylor:'Health Coach'};
const goalOptions=['Pain or mobility','Energy and recovery','Nutrition and healthy habits','Managing a chronic condition','Other goals','Not sure yet'];
const choices=(name,values,selected,multi=false)=>values.map(v=>'<label class="choice"><input type="'+(multi?'checkbox':'radio')+'" name="'+name+'" value="'+v+'" '+(selected.includes(v)?'checked':'')+'> '+v+'</label>').join('');
const valuesFor=name=>Array.from(document.querySelectorAll('input[name="'+name+'"]:checked'),e=>e.value);
function supportCards(ids){
  return ids.map(id=>'<section class="card stack"><h2>'+roles[id]+'</h2>'+link('Message my '+(id==='jordan'?'specialist':id==='sam'?'dietitian':'coach'),'messages-'+id,'primary')+link('Schedule a visit','visits-'+id)+'</section>').join('');
}
function goalIds(){
  const g=state.goals;
  return ['jordan','sam','taylor'].filter((_,i)=>[g.includes(goalOptions[0]),g.includes(goalOptions[2]),g.some(x=>![goalOptions[0],goalOptions[2]].includes(x))][i]);
}
function onboarding(r){
  if(r==='welcome')return '<h1>Welcome to MuuvWell</h1><p>Our team is here to help you feel and perform your best.</p><section class="card sky stack"><h2>Start with your health goals</h2><p>A short personal assessment helps you find support.</p></section><section class="card stack"><h2>Your health is personal</h2><p>Your employer doesn’t see your private answers. A work injury report shares limited incident details with site safety.</p>'+link('Privacy and choices','preferences')+'</section>'+link('Start personal assessment','baseline','primary')+link('Go to Home','home')+link('Connect with care or report an injury','connect','text');
  if(r==='baseline')return '<h1>Personal assessment</h1><section class="card stack"><fieldset><legend>What would you like help with?</legend><p>Choose all that apply.</p>'+choices('goals',goalOptions,state.goals,true)+'</fieldset><p class="note">Use the sample choices. You can skip questions and still get care.</p>'+link('Continue','baseline-routine','primary')+link('Save and finish later','home')+'</section>';
  if(r==='baseline-routine')return '<h1>Your routine</h1><section class="card stack">'+
  [['energy','Energy at work'],['mobility','Moving comfortably'],['recovery','Rest and recovery']].map(([name,label])=>'<fieldset><legend>'+label+'</legend>'+choices(name,['Going well','Could use help','Skip'],[state[name]])+'</fieldset>').join('')+
  btn('Finish assessment','baselineDone','primary')+link('Save and finish later','home')+'</section>';
  if(r==='next'&&!state.baseline)return onboarding('welcome');
  if(r==='next')return '<h1>Your next steps</h1><h2 class="success">✓ Assessment complete</h2><p>Based on your goals and routine</p>'+supportCards(state.support||[])+link('Daily Muuv','move')+link('Go to Home','home','primary');
}
function checkCard(){
  return state.ready ? '<div class="card between"><b class="success">✓ Checked in today</b>'+link('Review','saved','text')+link('Edit','check','text')+'</div>' :
    '<section class="hero"><h2>How are you showing up today?</h2>'+$('#faces').innerHTML+'</section>';
}
function checkPage(){
  const mood=state.draft||state.ready;
  return '<h1>Daily check-in</h1><section class="card stack">'+
    (mood?'<div class="between"><b>'+mood+'</b>'+btn('Change','changeMood','text')+'</div>':'')+
    '<fieldset id="mood" '+(mood?'hidden':'')+'><legend>How are you showing up today?</legend>'+choices('mood',Object.values(moods),[mood])+'</fieldset>'+
    '<fieldset><legend>Anything affecting you today?</legend><p>Choose all that apply.</p>'+choices('topic',topics,state.draftTopics||state.concerns,true)+'</fieldset>'+
    '<p>This private check-in can suggest support. It never files an injury report or notifies your employer.</p><div role="alert"></div>'+btn('Continue','continueCheck','primary')+link('Report an injury','injury','text')+'</section>';
}
const urgentNote='<div class="danger note"><b>Need immediate help?</b> Follow your site’s emergency procedure or contact local emergency services now. Don’t wait for a reply or clearance.</div>';
function detailPage(){
  const pain=state.draftTopics.includes(topics[1]);
  return '<h1>'+(pain?'Pain or discomfort':'Support today')+'</h1><section class="card stack">'+
  (pain?[['region','Where are you experiencing pain?',['Shoulder','Back','Hand or wrist','Knee','Other area']],['onset','Did it begin or get worse while working?',['Yes','No','I’m not sure']],['impact','How is it affecting your routine?',['No change','Recurring or worsening','Limits my activities']]].map(([name,q,list])=>'<fieldset><legend>'+q+'</legend>'+choices(name,list,[state[name]])+'</fieldset>').join(''):'')+
  '<fieldset><legend>Do you need immediate help?</legend>'+choices('urgent',['Yes','No'],[state.urgent])+'</fieldset><div id="urgentHelp" '+(state.urgent==='Yes'?'':'hidden')+'>'+urgentNote+'</div>'+
  '<p class="note">This is a private check-in. Use Report an injury separately for workplace reporting.</p><div role="alert"></div>'+btn('Submit check-in','save','primary')+link('Report an injury','injury')+'</section>';
}
function afterCheck(){
  return '<h1>Check-in complete</h1>'+(state.wasUrgent?urgentNote:'')+'<section class="card stack"><b>'+[state.ready,...state.concerns,state.painRegion].filter(Boolean).join(' · ')+'</b><p>No injury report was filed. No employer notice was sent.</p></section>'+
  (state.followup.length?'<h2>Your care team</h2><p>Explore a private follow-up for each concern. Automated messages are labeled.</p>'+supportCards(state.followup):link('Open Daily Muuv','move','primary'))+
  link('Report an injury','injury','danger')+link('Return to Home','home');
}
document.addEventListener('change',e=>{
  const input=e.target;
  if(!input.matches('main input'))return;
  const name=input.name;
  if(['topic','goals'].includes(name)){
    const exclusive=name==='topic'?'None':'Not sure yet';
    if(input.checked)document.querySelectorAll('input[name="'+name+'"]').forEach(el=>{
      if(el!==input&&(input.value===exclusive||el.value===exclusive))el.checked=false;
    });
    state[name==='topic'?'draftTopics':'goals']=valuesFor(name);
  }
  if(['energy','mobility','recovery','region','onset','impact','urgent'].includes(name))state[name]=input.value;
  if(name==='urgent')$('#urgentHelp').hidden=input.value!=='Yes';
  if(name==='mood')state.draft=input.value;
});
function intakeAction(a){
  if(a==='baselineDone'){
    state.baseline=true;
    const support=new Set(goalIds());
    if(state.mobility==='Could use help')support.add('jordan');
    if([state.energy,state.recovery].includes('Could use help'))support.add('taylor');
    state.support=[...support];careOutreach(state.support);go('next');return;
  }
  if(a==='changeMood'){$('#mood').hidden=false;$('#mood').previousElementSibling.hidden=true;$('#mood input').focus();return;}
  if(a.startsWith('mood-')){state.draft=moods[a.slice(5)];go('check');return;}
  const error=msg=>{$('main [role=alert]').textContent=msg;};
  if(a==='continueCheck'){
    state.draft=valuesFor('mood')[0];
    state.draftTopics=valuesFor('topic');
    if(!state.draft||!state.draftTopics.length)return error('Choose how you feel and select a concern or None.');
    if(state.draftTopics[0]!=='None'||state.draft===moods.tough){go('check-details');return;}
  }
  const t=state.draftTopics, pain=t.includes(topics[1]);
  if(a==='save'&&(!state.urgent||(pain&&(!state.region||!state.onset||!state.impact))))return error('Choose one answer for each question.');
  if(state.failCheck){state.failCheck=false;return error('Check-in not saved. Try again when ready.');}
  state.ready=state.draft;state.concerns=t.filter(x=>x!=='None');state.painRegion=pain?state.region:'';
  state.wasUrgent=a==='save'&&state.urgent==='Yes';
  state.followup=Object.keys(roles).filter(id=>id==='jordan'?pain:id==='sam'?t.includes('Nutrition'):
    state.ready===moods.tough||state.concerns.some(v=>!['Nutrition',topics[1]].includes(v)));
  if(state.followup.length)careOutreach(state.followup);
  state.draft='';state.draftTopics=null;go('saved');
}

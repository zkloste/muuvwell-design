const $ = id => document.getElementById(id);
const modal = document.querySelector('dialog');
const state = {ready:'', concerns:[], joined:false, moved:false, points:false, meal:'', request:false};
function render(){
  $('headline').innerHTML = state.ready ? 'Check-in<br>complete' : 'How are you<br>feeling today?';
  $('check').textContent = state.ready ? 'Edit check-in' : 'Check in →';
  $('movement').textContent = state.moved ? 'Completed today · Review' : '3 moves · Seated';
  $('progress').textContent = state.joined ? (state.moved ? '1 of 20 days' : '0 of 20 days') : 'Join the team challenge';
  $('benefits').textContent = state.points ? 'Points on' : 'Points off';
  $('benefits').setAttribute('aria-pressed',state.points);
  $('points').hidden = !state.points;
  $('points').textContent = 'Today’s rewards · '+(Number(!!state.ready)+Number(state.moved))*5+' points';
  $('status').textContent = state.request ? 'Conversation requested · Pending reply' : state.ready ? (state.concerns.length ? 'Check-in saved. Open Care to request a conversation.' : 'Check-in saved. Ready for today’s movement?') : '';
}
function show(title,html){
  $('title').textContent=title;
  $('body').innerHTML=html;
  if(!modal.open) modal.showModal();
  modal.querySelector('.close').focus();
  modal.scrollTop=0;
}
const button=(label,act)=>'<button class="primary" data-act="'+act+'">'+label+'</button>';
const options=(values,type,selected)=>values.map(v=>'<label><input type="'+type+'" name="'+type+'" value="'+v+'" '+(selected.includes(v)?'checked':'')+'> '+v+'</label>').join('');
const actions={
  check(){
    show('How are you feeling?', '<fieldset><legend>Choose one</legend>'+options(['Feeling good','Doing okay','Having a tough day'],'radio',[state.ready])+'</fieldset><fieldset><legend>Anything on your mind?</legend>'+options(['Pain or discomfort','Nutrition','Stress or sleep'],'checkbox',state.concerns)+'</fieldset><p id="error" role="alert"></p>'+button('Save check-in','save'));
  },
  save(){
    const choice=modal.querySelector('input[type=radio]:checked');
    if(!choice){$('error').textContent='Choose how you feel to continue.';return;}
    state.ready=choice.value;
    state.concerns=Array.from(modal.querySelectorAll('input[type=checkbox]:checked'),i=>i.value);
    if(state.concerns.length) show('Check-in saved','<p>'+state.concerns.join(' · ')+'</p><p>Would you like to talk with your care team? Your check-in alone doesn’t send a message or file an injury report.</p>'+button('Explore care','care')+button('Maybe later','done'));
    else modal.close();
  },
  care(){show('Your care team','<p><b>Jordan Reed</b><br>Injury Prevention Specialist</p><p><b>Sam Lee</b><br>Registered dietitian</p><p>This demo never contacts a provider.</p>'+(state.request?'<p>Conversation requested · Pending reply</p>':button('Request a conversation','request'))+button('Report an injury','injury'));},
  request(){state.request=true;actions.care();},
  injury(){show('Report an injury','<p>Practice only. This site cannot report an injury or contact anyone. Use your workplace reporting process for a real incident.</p>'+button('Work-related','work')+button('Personal','personal')+button('I’m unsure','unsure'));},
  work(){show('Work-related injury','<p>Review who would receive the workplace report before submitting. No supervisor or safety team has been notified.</p>'+button('Back to My Day','done'));},
  personal(){show('Personal injury','<p>Explore a private conversation with your care team. No workplace report has been created.</p>'+button('View care team','care'));},
  unsure(){show('Talk it through','<p>Ask an Injury Prevention Specialist about next steps. No report has been filed.</p>'+button('View care team','care'));},
  challenge(){show('Move more days','<p>Complete Daily Muuv on 20 different days this quarter. Each day counts once.</p>'+(state.joined?'<p>'+ $('progress').textContent+'</p>'+button('Open Daily Muuv','move'):button('Join challenge','join')));},
  join(){state.joined=true;render();actions.challenge();},
  move(){show('Desk reset','<p>Daily Muuv · Seated</p><ol><li>Settle into a comfortable position.</li><li>Relax your shoulders.</li><li>Open and close your hands.</li></ol>'+button(state.moved?'Completed today':'Mark complete','complete'));},
  complete(){state.moved=true;modal.close();},
  journal(){show('Food journal','<p>'+(state.meal?'Lunch · '+state.meal:'Choose a sample lunch.')+'</p>'+button('Vegetable wrap','wrap')+button('Rice bowl','rice'));},
  wrap(){state.meal='Vegetable wrap';actions.journal();},
  rice(){state.meal='Rice bowl';actions.journal();},
  done(){modal.close();}
};
document.addEventListener('click',event=>{
  const target=event.target.closest('button');
  if(!target)return;
  const action=target.dataset.open||target.dataset.act;
  if(action){actions[action]();render();}
});
modal.querySelector('.close').onclick=()=>modal.close();
$('home').onclick=()=>window.scrollTo(0,0);
$('benefits').onclick=()=>{state.points=!state.points;render();};
$('reset').onclick=()=>location.reload();
render();

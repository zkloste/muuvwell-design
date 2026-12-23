// A fictional employee's session. The only editable values are fixed choices.
const {careHome, careTools, carePage, careAction} = (() => {
  const team = {
    jordan: {
      name:'Jordan Reed', initials:'JR', role:'Injury Prevention Specialist',
      prompt:'How are your breaks going on longer shifts?',
      outgoing:'Could we talk about staying comfortable at work?',
      reply:'Of course, Alex. Let’s look at your work routine together. Which shift would suit you for a visit?'
    },
    sam: {
      name:'Sam Lee', initials:'SL', role:'Registered Dietitian',
      prompt:'How did packing a lunch go this week?',
      outgoing:'Could we plan some lunches for my shift?',
      reply:'Let’s do that. Bring a favorite lunch idea to our visit and we can build a plan around it.'
    }
  };
  const ids = Object.keys(team);
  const c = {
    chats:{}, visit:null, past:[], incident:0, journalFilter:'All', reading:0,
    entries:[
      ['Food','Breakfast','Oatmeal with berries','1 bowl'],
      ['Workout','Morning walk','Walking','15 min'],
      ['Note','Yesterday','Packing lunch the night before helped.','']
    ],
    prefs:[false,true], focus:'', review:'', mealslot:1, food:0, portions:1
  };
  const reviewSteps = ['Not started','Awaiting site acknowledgment','Site acknowledged','Sample report recorded'];
  const actions = new Map();
  const pages = new Map();
  const card = content => '<section class="card stack careBox">'+content+'</section>';
  const row = content => '<div class="row">'+content+'</div>';
  const grid = content => '<div class="grid">'+content+'</div>';
  const heading = (title, text='') => '<h1>'+title+'</h1>'+(text?'<p class="muted">'+text+'</p>':'');
  const hint = text => '<p class="muted">'+text+'</p>';
  const action = (label,key,run,cls='secondary') => {
    actions.set('care-'+key,run);
    return btn(label,'care-'+key,cls);
  };
  const select = (label,key,active,run) => action(label,key,run,active?'careChosen':'secondary');
  const line = (name,detail) => '<div class="careLine"><strong>'+name+'</strong>'+hint(detail)+'</div>';
  const person = id => row('<span class="careFace">'+team[id].initials+'</span><div><strong>'+team[id].name+'</strong>'+hint(team[id].role)+'</div>');
  const status = id => c.chats[id] === 'pending' ? 'Pending reply' : c.chats[id]==='new' ? 'New reply' : 'Message';
  const schedule = id => link('Schedule','visits-'+id,'primary');
  const message = id => link(status(id),'messages-'+id,'secondary');
  const teamCards = () => grid(ids.map(id=>card(person(id)+row(message(id)+schedule(id)))).join(''));
  const visitLine = v => line(v.time,team[v.id].name+' · '+v.type+' · 20 min');
  const injuryLink = () => link('Report an injury','injury','danger');
  function careHome(){
    const update = ids.find(id=>c.chats[id]==='new') || ids.find(id=>c.chats[id]==='pending');
    return card('<h2>Your care team</h2>'+person(update || 'jordan')+
      (c.visit? visitLine(c.visit):'')+row(link(c.visit?'View visit':'Schedule a visit',c.visit?'visits':'visits-book','primary')+
      link(update?status(update):'Messages',update?'messages-'+update:'messages','secondary')));
  }
  function careTools(){
    const id=ids.find(key=>c.chats[key]==='pending');
    const reply=id?action('Simulate reply','reply',()=>{c.chats[id]='new';render()},''):'';
    return reply+(c.incident===1?action('Simulate acknowledgment','ack',()=>{c.incident=2;render()},''):'');
  }
  pages.set('connect',()=>heading('Connect','Meet your team, send a message or plan your next visit.')+
    card(row(injuryLink())+hint('For real incidents, follow your workplace reporting process.'))+
    (c.visit?card('<h2>Up next</h2>'+visitLine(c.visit)+link('Manage visit','visits')):'')+teamCards());
  pages.set('messages',()=>heading('Messages')+ids.map(id=>card(person(id)+
    '<p>'+(['new','read'].includes(c.chats[id])?team[id].reply:c.chats[id]?team[id].outgoing:team[id].prompt)+'</p>'+
    link(c.chats[id]==='new'?'Read new reply':'Open conversation','messages-'+id,'secondary'))).join(''));
  const times=['Tomorrow · 9:00 AM','Tomorrow · 1:30 PM','Friday · 10:00 AM'];
  const formats=['Onsite · Room 2','Virtual'];
  const draft={type:0,slot:0};
  pages.set('visits',()=>heading('1-on-1 visits')+'<h2>Upcoming</h2>'+
    card(c.visit?visitLine(c.visit)+row(link('Reschedule','visits-'+c.visit.id,'primary')+link('Cancel visit','visits-cancel','secondary')+message(c.visit.id)):
      hint('No upcoming visits. Choose a time with your care team.')+link('Book a visit','visits-book','primary'))+
    '<h2>Past visits</h2>'+card(c.past.map(v=>line(v.time+' · '+v.status,team[v.id].name+' · '+v.type)).join('')+
      line('Dec 12 · Nutrition coaching','Sam Lee · Virtual · Completed')+link('View care plan','forms','text')+
      line('Nov 8 · Injury prevention','Jordan Reed · Onsite · Completed')));
  pages.set('visits-cancel',()=>!c.visit?pages.get('visits')():heading('Cancel this visit?')+card(visitLine(c.visit)+
    row(action('Yes, cancel','cancel',()=>{c.past.unshift({...c.visit,status:'Canceled'});c.visit=null;go('visits')},'danger')+link('Keep visit','visits'))));
  pages.set('visits-book',()=>heading('Book a visit','Choose a specialist to see times.')+teamCards());
  for (const id of ids){
    const p=team[id];
    pages.set('messages-'+id,()=>{
      const chat=c.chats[id];
      return heading('Messages')+card(person(id)+
        '<div class="careChat"><small>Yesterday</small><p>'+p.prompt+'</p>'+
        (chat?'<small>Today</small><p class="sent">'+p.outgoing+'</p>':'')+
        (chat==='pending'?hint('Pending reply'):chat?'<p>'+p.reply+'</p>':'')+'</div>'+
        (!chat?'<h2>Suggested message</h2><p>'+p.outgoing+'</p>'+action('Send sample message','send-'+id,()=>{c.chats[id]='pending';render()},'primary'):
          chat==='new'?action('Mark as read','read-'+id,()=>{c.chats[id]='read';render()}):'')+
        row(schedule(id)+link('All messages','messages'))+hint('Fictional conversation. Nobody is contacted.'));
    });
    pages.set('visits-'+id,()=>{
      const time=times[draft.slot],type=formats[draft.type];
      const unchanged = c.visit?.id===id && c.visit.time===time && c.visit.type===type;
      return heading(c.visit?'Reschedule visit':'Schedule a visit')+card(person(id)+
        (c.visit?'<h2>Current visit</h2>'+visitLine(c.visit):'')+
        '<h2>How would you like to meet?</h2>'+row(formats.map((f,i)=>select(f,'format'+i,draft.type===i,()=>{draft.type=i;render()})).join(''))+
        '<h2>Available times</h2>'+hint('20 minutes · Central time')+times.map((t,i)=>select(t,'time'+i,draft.slot===i,()=>{draft.slot=i;render()})).join('')+
        (unchanged?hint('This is your current visit. Choose another time or format.'):
          action(c.visit?'Replace current visit':'Confirm visit','book-'+id,()=>{
            if(c.visit)c.past.unshift({...c.visit,status:'Rescheduled'});
            c.visit={id,time,type};go('visits');
          },'primary'))+link('Back to visits','visits','text')+hint('Practice booking only. No appointment will be made.'));
    });
  }
  const injuryNote = '<div class="careWarning"><strong>Practice only</strong><p>No report or notice is sent. For a real incident, use your workplace process. Don’t wait here for urgent help.</p></div>';
  pages.set('injury',()=>heading('Report an injury')+injuryNote+card(
    '<h2>Is this related to work?</h2>'+hint('The work-related example starts with a site safety notice. You can review the recipient first.')+
    link(c.incident?'Work-related · '+reviewSteps[c.incident]:'Work-related','injury-work','primary')+
    link('Personal','injury-personal')+link('I’m unsure','injury-unsure')));
  for(const unsure of [true,false]){
    pages.set(unsure?'injury-unsure':'injury-personal',()=>heading(unsure?'Talk it through':'Personal injury')+
      card('<p>Ask your Injury Prevention Specialist for guidance. This path does not start a workplace notice.</p>'+person('jordan')+
        row(message('jordan')+schedule('jordan'))+link('Back to injury options','injury','text')));
  }
  pages.set('injury-work',()=>heading('Work-related injury')+injuryNote+card(
    '<small class="eyebrow">Example status</small><h2>'+reviewSteps[c.incident]+'</h2>'+
    line('Recipient','Harborline Marine · Site safety lead')+
    line('Sample notice','Alex Morgan · Dock 2 · Work-related incident')+
    (c.incident===1?hint('The site has not acknowledged this example yet.'): '')+
    (c.incident>=2?line('Example incident details','Dec 23 · 8:30 AM · Dock 2 · Tripped on a loose mat.'): '')+
    (c.incident===1?'':c.incident<3?action(c.incident===0?'Start sample notice':'Record sample report',
      'incident',()=>{c.incident++;render()},'primary'):line('Clearance not established','A report and a site acknowledgment do not grant clearance.'))+
    link('Back to injury options','injury','text')));

  const foods=['Vegetable wrap','Rice bowl','Oatmeal with berries','Apple'];
  const slots=['Breakfast','Lunch','Dinner','Snack'];
  const readings=[
    {name:'Steps',unit:'steps',values:[4200,5400,5150,6600],choices:[5300,7200,8100]},
    {name:'Sleep',unit:'hours',values:[6,7,6.5,7.5],choices:[6.5,7,8]},
    {name:'Weight',unit:'lb',values:[146,145.5,146.1,144.8],choices:[144,145,146]}
  ];
  const focus=['Movement','Nutrition','Sleep & recovery'];
  const nextStep=()=>c.focus==='Movement'?link('Browse programs','programs','primary'):
    c.focus==='Nutrition'?link('Plan meals with Sam','messages-sam','primary'):link('Track sleep','metrics','primary');
  pages.set('health',()=>heading('My Health')+grid(
    card('<small class="eyebrow">Personal performance</small><h2>'+(c.focus||'Quarterly check-in')+'</h2>'+
      hint(c.focus?'Your focus this quarter':'Set a focus for the next three months.')+
      link(c.focus?'Review assessment':'Start assessment','assessment','primary')+link('Plans & forms','forms'))+
    card('<h2>Daily tracking</h2>'+line(c.entries[0][1],c.entries[0][2])+
      row(link('Food journal','journal')+link('My metrics','metrics')))+
    card('<h2>Account</h2>'+link('Connected devices','devices')+link('Privacy & reminders','preferences'))));
  pages.set('journal',()=>heading('Food & activity journal')+
    row(action('Log food','log',()=>{c.edit=null;c.mealslot=1;c.food=0;c.portions=1;go('journal-food')},'primary')+
    link('Add activity','journal-workout'))+
    card('<h2>Journal history</h2>'+row(['All','Food','Workout','Note'].map(f=>select(f,'filter'+f,c.journalFilter===f,()=>{c.journalFilter=f;render()})).join(''))+
      c.entries.map(([kind,slot,name,size],i)=> c.journalFilter==='All'||kind===c.journalFilter?
        '<div class="between">'+line(slot,name+(size?' · '+size:''))+
        (kind==='Food'?action('Edit','edit'+i,()=>{
          c.edit=i;c.mealslot=slots.indexOf(slot);c.food=foods.indexOf(name);c.portions=parseInt(size,10);go('journal-food');
        }):'')+'</div>':'').join('')));
  pages.set('journal-workout',()=>heading('Add activity')+card(
    ['Stretching','Walking','Cycling'].map((type,i)=>action(type+' · 10 min','workout'+i,()=>{
      c.entries.unshift(['Workout','Today',type,'10 min']);c.journalFilter='Workout';go('journal');
    })).join('')+link('Cancel','journal','text')));
  pages.set('journal-food',()=>heading(c.edit==null?'Log food':'Edit meal')+card(
    '<h2>Meal</h2>'+row(slots.map((s,i)=>select(s,'slot'+i,c.mealslot===i,()=>{c.mealslot=i;render()})).join(''))+
    '<h2>Recent foods</h2>'+foods.map((f,i)=>select(f,'food'+i,c.food===i,()=>{c.food=i;render()})).join('')+
    '<h2>Servings</h2>'+row([1,2,3].map(n=>select(n,'portion'+n,c.portions===n,()=>{c.portions=n;render()})).join(''))+
    action('Save meal','meal',()=>{
      const entry=['Food',slots[c.mealslot],foods[c.food],c.portions===1?'1 serving':c.portions+' servings'];
      if(c.edit==null)c.entries.unshift(entry);else c.entries[c.edit]=entry;
      c.edit=null;c.journalFilter='Food';go('journal');
    },'primary')+action('Cancel','discard',()=>{c.edit=null;go('journal')},'text')));
  pages.set('metrics',()=>{
    const m=readings[c.reading], a=m.today?[...m.values,m.today]:m.values;
    const delta=+(a.at(-1)-a[0]).toFixed(1),low=Math.min(...a),range=Math.max(...a)-low;
    const dates=['Dec 2','Dec 9','Dec 16','Dec 22','Today'];
    const points=a.map((n,i)=>[10+i*280/(a.length-1),95-(n-low)*80/range]);
    return heading('Readings')+row(readings.map((r,i)=>select(r.name,'metric'+i,c.reading===i,()=>{c.reading=i;render()})).join(''))+
      grid(card('<h2>'+m.name+'</h2>'+row(line(a.at(-1)+' '+m.unit,'Latest · '+dates[a.length-1])+line((delta>0?'+':'')+delta,'Since Dec 2'))+
        '<svg class="careChart" aria-hidden="true" viewBox="0 0 300 110"><path d="M0 15H300M0 55H300M0 95H300" stroke="#dce7ee"/><polyline points="'+points.join(' ')+'" stroke="#0875ae" stroke-width="3" fill="none"/>'+
        points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#0875ae"/>').join('')+'</svg>'+
        '<div class="between muted">Dec 2<span>'+dates[a.length-1]+'</span></div>'+link(m.today?'Edit today’s reading':'Add a reading','metrics-add','primary'))+
      card('<h2>All readings</h2>'+a.map((n,i)=>line(dates[i],n+' '+m.unit)).reverse().join('')));
  });
  pages.set('metrics-add',()=>{
    const m=readings[c.reading];
    return heading(m.name+' · Today','Choose a sample reading.')+card(m.choices.map((n,i)=>action('Save '+n+' '+m.unit,'reading'+i,()=>{m.today=n;go('metrics')})).join('')+link('Cancel','metrics','text'));
  });
  pages.set('forms',()=>heading('Plans & forms')+grid(
    card('<h2>Care plan</h2>'+line('Lunch on shift','Dec 12 · Sam Lee, Registered Dietitian')+
      '<p>Pack lunch before two shifts this week and note which meals fit your schedule.</p>'+row(link('Log a meal','journal')+message('sam')))+
    card('<h2>Personal performance</h2>'+line('Quarterly review',c.focus?'Completed · '+c.focus:'Ready to begin')+
      link(c.focus?'Review your answers':'Start assessment','assessment','primary')+
      '<h2>History</h2>'+line('Oct 6 · Previous assessment','Focus on movement · 87 out of 100')+
      '<label>Movement capacity <progress value="16" max="20"></progress> 16 / 20</label>')));
  pages.set('assessment',()=>heading('Quarterly check-in')+(c.focus?card(
    line('Your focus',c.focus)+line('Since last quarter',c.review)+nextStep()+link('View history','forms')+
    action('Change focus','redo',()=>{c.focus='';state.assessed=false;render()},'text')):card(
    '<h2>How are things going since last quarter?</h2>'+
    ['Improved','About the same','More challenging'].map((r,i)=>select(r,'review'+i,c.review===r,()=>{c.review=r;render()})).join('')+
    (c.review?'<h2>Choose your focus to finish</h2>'+focus.map((f,i)=>action(f,'focus'+i,()=>{
      c.focus=f;state.assessed=true;if(i===2)c.reading=1;render();
    })).join(''):'')+link('Maybe later','health','text'))));
  pages.set('devices',()=>heading('Connected devices')+card(line('Apple Health','Not connected')+line('Health Connect','Not connected')+
    hint('Device syncing is unavailable in this preview. You can still add a sample reading.')+link('View readings','metrics','primary')));
  pages.set('preferences',()=>heading('Privacy & reminders')+card(
    '<h2>Alex Morgan</h2>'+hint('Harborline Marine · All choices reset on refresh. No reminders or messages are sent.')+
    ['SMS reminders','Challenge reminders'].map((name,i)=>action(name+' · '+(c.prefs[i]?'On':'Off'),'pref'+i,()=>{c.prefs[i]=!c.prefs[i];render()},c.prefs[i]?'careChosen':'secondary')).join('')+
    '<h2>Privacy</h2>'+hint('Sample messages and readings stay in this tab. An injury report is a separate step from your check-in.')+link('Review injury options','injury')));
  function carePage(route){
    return pages.has(route)?'<div class="carePages stack">'+pages.get(route)()+'</div>':null;
  }
  function careAction(key){
    if(!actions.has(key))return false;
    actions.get(key)();
    return true;
  }
  return {carePage,careAction,careTools,careHome};
})();

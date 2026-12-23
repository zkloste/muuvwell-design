// A fictional employee's session. The only editable values are fixed choices.
const {careHome, careTools, carePage, careAction,careOutreach,careFollowup,careUnread,careNotifications} = (() => {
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
    },
    taylor:{name:'Taylor Green',initials:'TG',role:'Health Coach',
      outgoing:'Can we work on sleep and everyday habits?',
      reply:'Hi Alex, let’s look at your routine together. What time works best for you?'}
  };
  const ids=Object.keys(team), actions=new Map(), pages=new Map();
  const c={automated:new Set(),chats:{},past:[],visits:{},coverage:'Hybrid',sms:false,failed:false,unavailable:false};
  const incident={started:false,direct:false,ack:false,approval:'Pending',strict:false,notice:'Sent',report:'',revision:0,uncertain:false};
  const ready=()=>incident.started && incident.direct && incident.ack && (!incident.strict || incident.approval==='Approved');
  const card=body=>'<section class="card stack careBox">'+body+'</section>';
  const row=body=>'<div class="row">'+body+'</div>';
  const grid=body=>'<div class="grid">'+body+'</div>';
  const heading=t=>'<h1>'+t+'</h1>';
  const hint=t=>'<p class="muted">'+t+'</p>';
  const line=(name,detail)=>'<div class="careLine"><strong>'+name+'</strong>'+hint(detail)+'</div>';
  const note=body=>'<div class="careNote">'+body+'</div>';
  const action=(label,key,run,cls='secondary')=>{
    actions.set('care-'+key,run);
    return btn(label,'care-'+key,cls);
  };
  const change=(label,key,run,cls)=>action(label,key,()=>{
    run(); render();
    document.querySelector('[data-act="care-'+key+'"]')?.focus({preventScroll:true});
  },cls);
  const choice=(label,key,selected,run)=>change(label,key,run,selected?'careChosen':'secondary')
    .replace('<button ','<button aria-pressed="'+selected+'" ');
  const tools=(label,key,run)=>change(label,key,run,'');
  const notice=()=>incident.started?link('Work injury · IR-1042','injury-work'): '';
  const reportLink=()=>link(incident.report?'Report status':'Site injury report',incident.report?'injury-receipt':'injury-details');
  const urgent='<div class="careWarning"><b>Need immediate help?</b> Follow your site’s emergency procedures or seek immediate care. Don’t wait for a reply or approval.</div>';
  const injuryHeading=t=>heading(t)+urgent;
  const fallback=()=>link('Can’t reach your contact?','injury-help','text');
  const warning=()=>hint('Practice only. Use your workplace process for a real incident. This preview cannot notify anyone.');
  const visitStatus=()=>ready()?'Routine visit available':'Routine visit locked';
  const name='Harborline Marine · Site safety lead';
  const access=()=>ready()?link('Schedule for this injury','visits-work','primary'):
    '<button disabled>Schedule for this injury · Locked</button>';
  const status=id=>({pending:'Pending reply',new:'New reply',auto:'Team follow-up',failed:'Check delivery'}[c.chats[id]]||'Message');
  const mode=id=>c.coverage==='Hybrid'?(id==='jordan'?['Onsite','Virtual']:['Virtual']):[c.coverage];
  const person=id=>'<div class="carePerson"><span class="avatar">'+team[id].initials+'</span><div><b>'+team[id].name+'</b>'+hint(team[id].role+' · '+mode(id).join(' or '))+'</div></div>';
  const schedule=id=>link('Schedule','visits-'+id,'primary');
  const message=id=>link(status(id),'messages-'+id);
  const teamCards=()=>ids.map(id=>card(person(id)+row(message(id)+schedule(id)))).join('');
  const visitLine=v=>line(v.time,team[v.id].name+' · '+v.type+' · 20 min'+(v.work?' · IR-1042':''));
  const appointment=()=>Object.values(c.visits)[0];
  function careOutreach(selected){
    for(let id of selected){
      if(id==='coach')id='taylor';
      if(ids.includes(id))c.automated.add(id);
      if(ids.includes(id)&&(!c.chats[id]||c.chats[id]==='read'))c.chats[id]='auto';
    }
  }
  const updates=()=>ids.filter(id=>['new','auto','failed'].includes(c.chats[id]));
  const careUnread=()=>updates().length;
  function careHome(){
    const v=appointment(),id=updates()[0]||ids.find(k=>c.chats[k]==='pending');
    return '<div class="careSlate"><h2>Your care team</h2>'+row(link('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v16H3zM8 2v6m8-6v6M3 10h18m-12 5 2 2 4-4"/></svg>Schedule a visit','visits-book')+
      link(icon('connect')+(id?status(id):'Messages'),id?'messages-'+id:'messages'))+
      (v?link(v.time+' · '+team[v.id].name,'visits','text'):'')+'</div>';
  }
  function careNotifications(){
    return heading('Notifications')+
      (updates().length?updates().map(id=>link(status(id)+' · '+team[id].name,'messages-'+id)).join(''):hint('No new messages.'))+
      (appointment()?card('<h2>Upcoming visits</h2>'+Object.values(c.visits).map(visitLine).join('')+link('View visit details','visits')):'')+
      notice()+link('Manage reminders','preferences');
  }
  function careTools(){
    const pending=ids.find(id=>c.chats[id]==='pending');
    const i=incident;
    return tools('Care · '+c.coverage,'coverage',()=>{c.coverage={Hybrid:'Onsite',Onsite:'Virtual',Virtual:'Hybrid'}[c.coverage]})+
      tools('Times · '+(c.unavailable?'Full':'Available'),'slots',()=>c.unavailable=!c.unavailable)+
      tools('Messaging · '+(c.failed?'Uncertain':'Normal'),'delivery',()=>c.failed=!c.failed)+
      (pending?tools('Simulate reply · '+team[pending].name,'reply',()=>c.chats[pending]='new'):'')+
      tools('Site · '+(i.strict?'Approval required':'Acknowledgment'),'policy',()=>i.strict=!i.strict)+
      (i.started&&!i.ack?tools('Simulate acknowledgment','ack',()=>{i.ack=true;i.notice='Delivered'})+
        tools('Notice · '+i.notice,'notice',()=>i.notice={Sent:'Uncertain',Uncertain:'Failed',Failed:'Queued',Queued:'Delivered',Delivered:'Sent'}[i.notice]):'')+
      (i.strict&&i.ack?tools('Approve visit','approve',()=>i.approval='Approved')+tools('Deny visit','deny',()=>i.approval='Not approved'):'')+
      (i.started?tools('Report delivery · '+(i.uncertain?'Uncertain':'Normal'),'uncertain',()=>{
        i.uncertain=!i.uncertain;
        if(!i.uncertain&&i.report==='Uncertain')i.report='Recorded';
      }):'');
  }
  pages.set('notifications',careNotifications);
  pages.set('connect',()=>heading('Connect')+link('Report an injury','injury','danger')+notice()+
    '<h2>Your care team</h2>'+hint('Included through Harborline Marine · '+c.coverage+' coverage')+
    grid(teamCards()+card('<h2>Upcoming visits</h2>'+(appointment()?visitLine(appointment()):hint('No upcoming visits.'))+link('View visits','visits'))));
  pages.set('messages',()=>heading('Messages')+ids.map(id=>card(person(id)+link(c.chats[id]?status(id):'Open conversation','messages-'+id))).join(''));
  for(const id of ids){
    pages.set('messages-'+id,()=>{
      const p=team[id],stage=c.chats[id];
      const auto=stage==='auto';
      return heading(p.name)+card(person(id)+
        (c.automated.has(id)?note(line('Automated follow-up','Thanks for checking in. Would you like to tell '+p.name+' more or schedule a visit? This initial message was automated.')):'')+
        (stage&&!auto?'<p class="careBubble">'+p.outgoing+'</p>':'')+
        (stage==='pending'?hint('Pending reply · Your sample message is waiting for a team member.'):
          stage==='failed'?note(line('Delivery uncertain','Check with your care team before sending again.'))+link('Other contacts','connect'):
          ['new','read'].includes(stage)?note(line(p.name+' · Human reply',p.reply))+
            (stage==='new'?change('Mark as read','read-'+id,()=>c.chats[id]='read'):''):
            '<b>Suggested message</b>'+hint(p.outgoing)+change('Send sample message','send-'+id,()=>c.chats[id]=c.failed?'failed':'pending','primary'))+
        row(schedule(id)+link('All messages','messages'))+hint('Private example. Nobody is contacted. For urgent help, do not wait for a message.'));
    });
  }
  const times=['Tomorrow · 9:30 AM','Tomorrow · 1:30 PM','Friday · 10:00 AM'];
  const draft={type:0,slot:0};
  pages.set('visits',()=>heading('Upcoming visits')+
    (appointment()?Object.entries(c.visits).map(([key,v])=>card('<b>Sample booking</b>'+visitLine(v)+
      (v.work&&!ready()?note('Routine visit on hold until both steps are confirmed.')+notice():'')+
      row(link('Reschedule','visits-'+key)+link('Cancel visit','visits-cancel-'+key,'danger')))).join(''):hint('No upcoming visits.'))+
    link('Book a visit','visits-book','primary')+link('Reminder preferences','preferences')+
    '<h2>Past visits</h2>'+card(c.past.map(v=>line(v.time+' · '+v.status,team[v.id].name+' · '+v.type)).join('')+
      line('Dec 12 · Nutrition coaching','Sam Lee · Virtual · Completed')+link('View care plan','forms')));
  pages.set('visits-book',()=>heading('Choose a specialist')+(incident.started?notice():'')+grid(teamCards()));
  for(const key of [...ids,'work']){
    const work=key==='work',id=work?'jordan':key;
    pages.set('visits-cancel-'+key,()=>!c.visits[key]?pages.get('visits')():heading('Cancel this visit?')+card(visitLine(c.visits[key])+
      row(action('Yes, cancel','cancel',()=>{c.past.unshift({...c.visits[key],status:'Canceled'});delete c.visits[key];go('visits')},'danger')+link('Keep visit','visits'))));
    pages.set('visits-'+key,()=>{
      if(work&&!ready())return injuryHeading('Routine visit locked')+notice()+link('View injury options','injury');
      const types=mode(id),type=types[draft.type]||types[0],time=times[draft.slot],v=c.visits[key];
      const other=Object.entries(c.visits).some(([k,item])=>k!==key&&item.time===time);
      return heading(v?'Reschedule visit':'Schedule a visit')+
        (id==='jordan'&&incident.started&&!work?note('For personal or unrelated care only. '+link('For work injury IR-1042','injury-work')):'')+
        card(person(id)+hint((work?'Work injury IR-1042':id==='jordan'?'Private injury prevention':team[id].role)+' · 20 minutes')+
        (v?visitLine(v):'')+(c.unavailable?note('No availability right now.')+message(id)+link('Other contacts','connect'):
        '<h2>Choose a visit</h2>'+row(types.map((t,i)=>choice(t==='Onsite'?'Onsite · Room 2':t,'format'+i,t===type,()=>draft.type=i)).join(''))+
        '<h2>Available times · Central</h2>'+times.map((t,i)=>choice(t,'time'+i,draft.slot===i,()=>draft.slot=i)).join('')+
        (other?hint('You already have a visit at this time.'):v&&v.type===type&&v.time===time?hint('This is your current visit.'):
        action(v?'Replace current visit':'Confirm visit','book-'+key,()=>{
          if((work&&!ready())||c.unavailable||!mode(id).includes(type))return render();
          if(v)c.past.unshift({...v,status:'Rescheduled'});
          c.visits[key]={id,time,type,work};go('visits');
        },'primary')))+hint('Practice booking only. No appointment will be made.'));
    });
  }
  pages.set('injury',()=>injuryHeading('Report an injury')+card('<h2>Is your injury or discomfort related to work?</h2>'+
    warning()+(incident.started?note('Work notice IR-1042 already started. Private choices below do not withdraw it.')+notice():
      note(line('Before you choose','Work-related immediately starts a sample notice to the Harborline Marine site safety lead with your name, site, time, reference and work-related status. Private care details stay out.'))+
      action('Work-related · Start sample notice','start',()=>{incident.started=true;go('injury-work')},'danger'))+
    action('Personal · Private care','personal',()=>{careOutreach(['jordan']);go('injury-personal')})+link('I’m unsure · Get guidance','injury-unsure')));
  for(const unsure of [true,false]){
    pages.set(unsure?'injury-unsure':'injury-personal',()=>injuryHeading(unsure?'Not sure?':'Personal injury')+
      card('<h2>'+(unsure?'We can help you decide':'Let’s connect you to care')+'</h2>'+
        hint('This choice stays private and starts no site notice. Follow your site’s reporting requirements.')+
        person('jordan')+row(message('jordan')+schedule('jordan'))+link('View site reporting guidance','injury-help')+
        link('Review work-related reporting','injury','text')));
  }
  pages.set('injury-help',()=>injuryHeading('Need help notifying safety?')+
    card(line('Primary contact','Tell your site safety lead directly in person or via the site safety line.')+
      line('Alternate contact','If unavailable, go to the shift supervisor or safety office. Follow your site escalation procedure without waiting here.')+
      hint('Use your approved workplace reporting channel now. Reference IR-1042 is fictional.')+
      (incident.started?reportLink()+notice():link('See reporting options','injury'))));
  pages.set('injury-work',()=>{
    const i=incident;
    if(!i.started)return pages.get('injury')();
    return injuryHeading('Work-related injury')+card(
      '<b class="'+(ready()?'success':'careRust')+'">'+visitStatus()+' · IR-1042</b>'+
      '<h2>'+(ready()?'Ready for routine care':'Notify your site safety lead directly')+'</h2>'+
      hint('Tell the lead in person or use your site safety line. The app notice is separate. A notice or report receipt does not determine the cause or decide a claim.')+
      note(line('Sample notice · '+i.notice,name)+
        line('Your direct notification',i.direct?'Confirmed':'Waiting for you')+
        line('Site acknowledgment',i.ack?'Received':'Pending')+
        (i.strict?line('Required visit approval',i.approval):''))+
      (i.direct?'':change('I have notified my site contact','direct',()=>i.direct=true,'primary'))+
      row(reportLink()+fallback())+access()+
      hint('Only the routine visit for IR-1042 requires these steps. Unrelated care remains available.')+
      link('Other care','connect','text'))+warning();
  });
  const fields=[
    ['Date and time','Today · 8:35 AM','Yesterday · 3:10 PM'],
    ['Worksite location','Dock 2','Packaging'],
    ['Body area','Shoulder','Hand'],
    ['Brief incident description','Discomfort while moving materials','Slipped on a loose mat']
  ];
  const details=[1,1,1,1];
  const recipient=()=>note(line('Authorized recipient',name+'. Only the incident fields shown here are shared in this example. Private messages, journal and check-in answers stay separate.'));
  const reportBlocked=()=>!incident.started||incident.report==='Uncertain';
  const routeReceipt=()=>incident.started?pages.get('injury-receipt')():pages.get('injury')();
  pages.set('injury-details',()=>reportBlocked()?routeReceipt():injuryHeading('Work injury report')+
    card(hint('IR-1042 · Choose sample details.')+
      fields.map(([title,...options],n)=>'<b>'+title+'</b>'+row(options.map((t,k)=>choice(t,'field'+n+'-'+k,details[n]===k+1,()=>details[n]=k+1)).join(''))).join('')+
      recipient()+link('Review report','injury-review','primary')+notice()));
  pages.set('injury-review',()=>reportBlocked()?routeReceipt():injuryHeading('Review and submit')+
    card('<h2>Work-related incident · IR-1042</h2>'+
      fields.map((f,n)=>line(f[0],f[details[n]])).join('')+link('Edit report','injury-details')+
      recipient()+action(incident.revision?'Submit sample correction':'Submit sample report','submit',()=>{
        if(reportBlocked())return;
        incident.revision++;incident.report=incident.uncertain?'Uncertain':'Recorded';
        incident.receipt=fields.map((f,n)=>line(f[0],f[details[n]])).join('');
        go('injury-receipt');
      },'primary')+hint('This is separate from routine visit approval. No real incident is submitted.')));
  pages.set('injury-receipt',()=>!incident.report?pages.get('injury-work')():injuryHeading('Injury report')+card(
    (incident.report==='Uncertain'?'<h2>Submission not confirmed</h2>'+hint('Delivery uncertain. Contact your site now. Do not submit again while status is unknown.')+
      link('View site reporting contact','injury-help','primary'):
      '<h2 class="success">Sample report submitted</h2>'+line('Receipt IR-1042 · Version '+incident.revision,name+' · Recorded today')+
      '<details><summary>View recorded details</summary>'+incident.receipt+'</details>'+link('Correct report','injury-details'))+
    note(line(visitStatus(),'The receipt does not determine the cause, decide a claim or approve a visit.'))+notice()+link('Return to Home','home')));
  pages.set('preferences',()=>heading('Privacy & preferences')+card(
    line('Privacy notice · December 2026',state.privacy?'Acknowledged':'Review requested')+
    link('Review notice','preferences-notice')+
    line('SMS reminders',c.sms?'Opted in · Turn off at any time.':'Optional · Receive neutral appointment reminders. No texts are sent here.')+
    choice(c.sms?'Opt out of SMS':'Opt in to SMS','sms',c.sms,()=>c.sms=!c.sms)+
    line('Challenge standings',state.nickname?'Visible as '+state.nickname:'Private participation. Only a nickname appears if you join standings.')+
    row(['','Bluebird','Trailblazer'].map((n,i)=>choice(n||'Private','alias'+i,(state.nickname||'')===n,()=>state.nickname=n)).join(''))+
    hint('Your choices apply immediately and reset on refresh.')+link('View upcoming visits','visits')));
  pages.set('preferences-notice',()=>heading('Privacy notice')+card(
    line('December 2026 · Sample','Your care information stays with authorized care staff. Reports to site safety are separate and exclude private check-ins, messages and journal entries.')+
    hint('Text reminders and sharing a challenge nickname are optional. Acknowledging this notice does not enable either.')+
    (state.privacy?'<b class="success">Acknowledged</b>':action('Acknowledge notice','privacy',()=>{state.privacy=true;go('preferences')},'primary'))+
    link('Back to preferences','preferences')));
  function carePage(route){
    route=route.replace(/-coach$/,'-taylor');
    return pages.has(route)?'<div class="carePages stack">'+pages.get(route)()+'</div>':null;
  }
  function careAction(key){
    if(!actions.has(key))return false;
    actions.get(key)();
    return true;
  }
  return {carePage,careAction,careTools,careHome,careOutreach,careFollowup:careOutreach,careUnread,careNotifications};
})();

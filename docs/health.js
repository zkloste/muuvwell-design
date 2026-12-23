'use strict';
const {healthPage,healthTools,healthAction}=(()=>{
  const pages=new Map(), actions=new Map();
  function button(label,id,fn,cls=''){
    actions.set('hx-'+id,fn);
    return btn(label,'hx-'+id,cls);
  }
  const card=html=>'<section class="card stack">'+html+'</section>';
  const row=html=>'<div class="row">'+html+'</div>';
  const hint=html=>'<p class="hxHint">'+html+'</p>';
  const line=(title,detail)=>'<div><b>'+title+'</b><p>'+detail+'</p></div>';
  const tile=(title,detail,target)=>link(line(title,detail)+'<span aria-hidden="true">›</span>',target,'hxTile');
  const select=(label,id,items,index)=>'<label class="hxSelect">'+label+'<select id="hx-'+id+'">'+items.map((v,i)=>'<option '+(index===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
  const h={nutrition:true,scan:0,fail:false,day:0,metric:0,quarter:[],help:[],devices:[false,false],filter:'All'};
  const deviceNames=['Apple Health','Health Connect'];
  const scans=['Match','Permission denied','No match','Unavailable'];
  const healthTools=()=>button(h.nutrition?'Hide nutrients':'Show nutrients','nutrition',()=>{h.nutrition=!h.nutrition;render()})+
    button(h.fail?'Restore meal save':'Fail next meal save','fail',()=>{h.fail=!h.fail;render()})+
    button('Scan · '+scans[h.scan],'scenario',()=>{h.scan=(h.scan+1)%4;render()});
  pages.set('health',()=>'<h1>My Health</h1><div class="hxMenu">'+
    tile('Personal assessment',state.baseline?'Review your goals':'View or complete your baseline','baseline')+
    tile('Quarterly check-in',state.assessed?'View your review':'Due this month','assessment')+
    tile('Performance history','View your check-ins and progress','forms-history')+
    tile('My Metrics','Track your health information','metrics')+
    tile('Food Journal','Log your meals','journal')+
    tile('Connected Devices','Manage device connections','devices')+
    tile('Privacy & preferences','Consent and reminders','preferences')+'</div>');
  pages.set('devices',()=>'<h1>Connected Devices</h1>'+card('<h2>Available connections</h2><p>Practice with a sample device. No permissions or data are exchanged.</p>'+
    deviceNames.map((name,i)=>line(name,h.devices[i]?'Sample connection active':'Not connected')+
      button(h.devices[i]?'Disconnect '+name:'Connect '+name,'device'+i,()=>{h.devices[i]=!h.devices[i];render()})).join(''))+
    hint('Your choice · You can disconnect at any time.'));
  const foods=[
    ['Plain oatmeal','package (50 g)',190,5,32,4],['Banana','medium fruit',105,1,27,0],
    ['Rice bowl','bowl',390,12,65,9],['Vegetable wrap','wrap',320,10,44,12],
    ['Chicken sandwich','sandwich',410,29,42,14],['Apple','medium fruit',95,1,25,0],
    ['Homemade soup','cup'],['Homemade salad','plate'],['Mixed leftovers','bowl']
  ];
  const mealNames=['Breakfast','Lunch','Dinner','Snack'],times=['7:45 AM','12:15 PM','6:30 PM','3:00 PM'];
  const fresh=()=>({slot:1,time:1,items:[],photo:false,note:false});
  const meal=(slot,id)=>({...fresh(),slot,time:slot,items:[{id,count:1}]});
  const days=[[meal(0,0),meal(1,4),{kind:'Workout',text:'Walking · 15 min'}],[meal(0,1),meal(2,2),{kind:'Note',text:'Packing lunch the night before helped.'}]];
  let draft=fresh(),edit=null,pick={id:0,count:1},matched=false,error=false;
  const summary=m=>m.items.map(i=>foods[i.id][0]+' × '+i.count).join(', ');
  const privacy=hint('Your journal is private to you and your authorized care team.');
  function begin(route,m=fresh(),original=null){
    draft=JSON.parse(JSON.stringify(m));edit=original;error=false;go(route);
  }
  const photo='<svg class="hxPhoto" aria-label="Sample fruit bowl" role="img" viewBox="0 0 160 90"><rect width="160" height="90" fill="#f7dcb6"/><ellipse cx="80" cy="44" rx="57" ry="42" fill="#fff"/><ellipse cx="80" cy="44" rx="48" ry="35" fill="#e4c08c"/><circle cx="53" cy="47" r="14" fill="#ab4246"/><circle cx="87" cy="53" r="19" fill="#d99b20"/><path d="M65 20Q94 37 106 19Q107 56 65 20" fill="#fff2b1"/><circle cx="112" cy="41" r="8" fill="#364c7d"/></svg>';
  const extras=m=>(m.photo?photo:'')+(m.note?'<p>Prepared before my shift.</p>':'');
  const launch=()=>row(button('Log food','log',()=>begin('journal-food'),'primary')+button('Scan barcode','scan',()=>begin('journal-scan')))+
    button('Add a photo or note','quick',()=>begin('journal-note'),'hxTile');
  pages.set('journal',()=>'<h1>Food Journal</h1><div class="between">'+
    button('Yesterday','yesterday',()=>{h.day=1;render()},h.day?'selected':'')+
    button('Today','today',()=>{h.day=0;render()},!h.day?'selected':'')+'</div>'+
    launch()+'<h2>'+(h.day?'Yesterday':'Today')+'’s entries</h2>'+
    row(['All','Food','Workout','Note'].map(f=>button(f,'filter'+f,()=>{h.filter=f;render()},h.filter===f?'selected':'')).join(''))+
    (days[h.day].map((m,i)=>h.filter!=='All'&&h.filter!==(m.kind||'Food')?'':m.kind?card(line(m.kind,m.text)):button(line(mealNames[m.slot],summary(m)+' · '+times[m.time])+extras(m)+'<span>Edit ›</span>','edit'+i,()=>begin('journal-food',m,m),'hxTile')).join('')||hint('No entries for this filter.'))+
    (h.nutrition?tile('Nutrition details','View example nutrients','journal-nutrients'):'')+
    tile('Saved meals','Log a meal again','journal-saved')+link('Add activity','journal-workout')+privacy);
  pages.set('journal-note',()=>'<h1>Photo or note</h1>'+card(photo+button('Add sample photo to meal','photo',()=>{draft.photo=true;go('journal-food')})+
    button('Add note · Prepared before my shift','note',()=>{days[h.day].push({kind:'Note',text:'Prepared before my shift.'});h.filter='All';go('journal')}))+privacy);
  pages.set('journal-workout',()=>'<h1>Add activity</h1>'+['Walking','Cycling','Stretching'].map((v,i)=>button(v+' · 10 min','activity'+i,()=>{days[h.day].push({kind:'Workout',text:v+' · 10 min'});h.filter='All';go('journal')})).join(''));
  const choices=(ids,barcode=false)=>ids.map(id=>button(line(foods[id][0],'1 '+foods[id][1])+'›','food'+id,()=>{pick={id,count:1};matched=barcode;go('journal-serving')},'hxTile')).join('');
  const fallback=()=>link('Search foods instead','journal-search')+link('Create a custom food','journal-custom');
  const details=()=>row(select('Meal','slot',mealNames,draft.slot)+select('Time','time',times,draft.time));
  const itemList=(editable=false)=>draft.items.map((item,i)=>'<div class="between">'+line(foods[item.id][0],item.count+' × '+foods[item.id][1])+(editable?button('Remove','remove'+i,()=>{draft.items.splice(i,1);render()},'text'):'')+'</div>').join('');
  pages.set('journal-food',()=>'<h1>'+(edit?'Edit meal':'Log food')+'</h1>'+card(details()+link('Search foods','journal-search')+link('Scan barcode','journal-scan','primary')+
    (draft.items.length?'<h2>Selected foods</h2>'+itemList(true)+link('Review meal','journal-review','primary'):'')+
    row(button(draft.photo?'Remove photo':'Add sample photo','togglephoto',()=>{draft.photo=!draft.photo;render()})+
    button(draft.note?'Remove note':'Add sample note','togglenote',()=>{draft.note=!draft.note;render()}))+extras(draft))+
    '<h2>Add from your journal</h2>'+tile('Recent foods','Quick add','journal-recent')+tile('Saved meals','Use a meal again','journal-saved')+tile('Create a custom food','For items you can’t find','journal-custom')+link('Cancel','journal'));
  pages.set('journal-recent',()=>'<h1>Recent foods</h1>'+choices([...new Set(days.flat().flatMap(m=>m.items?.map(i=>i.id)||[]))]));
  pages.set('journal-saved',()=>'<h1>Saved meals</h1>'+[[0,1],[3,5],[2]].map((ids,i)=>button(ids.map(id=>foods[id][0]).join(' + '),'saved'+i,()=>{

    draft.items.push(...ids.map(id=>({id,count:1})));go('journal-food');
  })).join(''));
  pages.set('journal-custom',()=>'<h1>Create a custom food</h1>'+hint('Choose a sample homemade food. Nutrition details are not available for custom foods.')+choices([6,7,8]));
  pages.set('journal-search',()=>'<h1>Search foods</h1>'+card('<h2>Choose a search term</h2>'+row(['Oat','Bana','Rice','Wrap','Pear'].map((s,i)=>button(s,'term'+i,()=>{h.term=s;render()},h.term===s?'selected':'')).join(''))+
    (h.term?'<h2>Results for “'+h.term+'”</h2>'+(choices(foods.slice(0,6).flatMap((food,i)=>food[0].toLowerCase().includes(h.term.toLowerCase())?[i]:[]))||'<p>No results. Try a different word or create a food.</p>'):choices([0,1,2,3,4,5])))+link('Enter barcode manually','journal-upc')+link('Create a custom food','journal-custom'));
  pages.set('journal-upc',()=>'<h1>Enter barcode</h1>'+card('<p>Choose a sample UPC.</p>'+button('012345678905','upc',()=>{h.result=0;go('journal-result')})+button('000000000000','unknown',()=>{h.result=2;go('journal-result')}))+fallback());
  pages.set('journal-scan',()=>'<h1>Scan barcode</h1><p>Point your camera at the barcode on the food package.</p><div class="hxScanner"><div>FOOD PACKAGE<div class="hxCode"></div>012345678905</div>Align barcode in frame</div>'+
    hint('Camera access is optional. This example never uses your camera.')+button('Allow sample scan','allow',()=>{h.result=h.scan;go('journal-result')},'primary')+
    button('Skip camera access','deny',()=>{h.result=1;go('journal-result')})+link('Enter barcode manually','journal-upc')+fallback());
  pages.set('journal-result',()=>'<h1>Barcode lookup</h1>'+card(h.result===0?'<b class="success">Barcode match · Sample</b>'+choices([0],true):
    hint(['','Camera access declined.','No product matched this barcode.','Lookup unavailable. Try again later.'][h.result||3])+link('Try scanning again','journal-scan'))+link('Enter barcode manually','journal-upc')+fallback());
  function nutrients(items){
    if(!h.nutrition)return '';
    if(items.some(i=>!foods[i.id][2]))return hint('Nutrition totals unavailable for custom items.');
    const sum=k=>items.reduce((n,i)=>n+foods[i.id][k]*i.count,0);
    return hint('<b>Sample nutrition · '+sum(2)+' calories</b><br>Protein '+sum(3)+' g · Carbs '+sum(4)+' g · Fat '+sum(5)+' g');
  }
  pages.set('journal-nutrients',()=>'<h1>Nutrition details</h1>'+nutrients(days[h.day].flatMap(m=>m.items||[]))+link('Return to journal','journal'));
  pages.set('journal-serving',()=>'<h1>Review food</h1>'+card((matched?'<b class="success">Barcode match</b>':'')+'<h2>'+foods[pick.id][0]+'</h2>'+line('Serving size','1 '+foods[pick.id][1])+select('Quantity','quantity',[1,2,3],pick.count-1)+nutrients([pick])+
    button('Add to meal','add',()=>{draft.items.push({...pick});go('journal-food')},'primary')+link('Choose a different food','journal-search')));
  pages.set('journal-review',()=>'<h1>Review meal</h1>'+(draft.items.length?card(line(mealNames[draft.slot],(h.day?'Yesterday':'Today')+' · '+times[draft.time])+itemList()+extras(draft)+nutrients(draft.items)+
    (error?'<p role="alert">Meal not saved. Your choices are still here.</p>':'')+
    button(error?'Retry save':'Save entry','save',()=>{
      if(h.fail){h.fail=false;error=true;render();return}
      if(edit)Object.assign(edit,draft);else days[h.day].push(draft);
      draft=fresh();edit=null;error=false;h.filter='All';go('journal');
    },'primary')+link('Edit meal','journal-food')):link('Return to journal','journal')));
  document.addEventListener('change',e=>{
    const i=e.target.selectedIndex;
    if(e.target.id==='hx-slot'){draft.slot=i;draft.time=i;render()}
    if(e.target.id==='hx-time')draft.time=i;
    if(e.target.id==='hx-quantity'){pick.count=i+1;render()}
    if(e.target.id==='hx-metric'){h.metric=i;render()}
  });
  const metrics=[
    ['Blood pressure','mmHg',['120 / 79','124 / 80','122 / 78'],['118 / 76','123 / 80']],
    ['Steps','steps',[4200,7400,6600],[7100,8200]],
    ['Sleep','hours',[6,7,6.5],[7,8]],
    ['Weight','lb',[148,146,145],[144,146]]
  ];
  pages.set('metrics',()=>{
    const [name,unit,entries]=metrics[h.metric];
    const y=entries.map(v=>parseFloat(v)),min=Math.min(...y),span=Math.max(...y)-min||1;
    const points=y.map((v,i)=>[10+i*280/(y.length-1),77-64*(v-min)/span]);
    return '<h1>My Metrics</h1>'+card('<h2>Your health information</h2>'+select('Select metric','metric',metrics.map(m=>m[0]),h.metric)+
      '<svg aria-hidden="true" class="hxTrend" viewBox="0 0 300 90"><polyline points="'+points.join(' ')+'" fill="none" stroke="#096a9e" stroke-width="3"/>'+points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join('')+'</svg>'+
      (!h.metric?'<p>Chart shows the upper number.</p>':'')+
      '<h2>Recent entries</h2>'+entries.map((v,i)=>'<div class="between"><b>'+v+' '+unit+'</b><p>'+['Dec 2','Dec 12','Dec 22','Today'][i]+'</p></div>').reverse().join('')+
      link(entries.length===4?'Edit today’s reading':'Add a metric','metrics-add','primary'))+hint('Measurements are shown as recorded. Discuss them with your care team.')+link('Message my team','messages');
  });
  pages.set('metrics-add',()=>{
    const [name,unit,entries,options]=metrics[h.metric];
    return '<h1>'+name+'</h1>'+card('<p>Choose a sample reading for today.</p>'+options.map((v,i)=>button('Save '+v+' '+unit,'reading'+i,()=>{entries[3]=v;go('metrics')})).join(''));
  });
  const domains=['Discomfort','Energy','Nutrition'],owners=['jordan','taylor','sam'];
  const history=()=>'<h1>Performance history</h1>'+card('<h2>Your progress</h2>'+
    (state.assessed?line('Latest quarterly check-in',h.quarter.map((v,i)=>domains[i]+' · '+v).join('<br>')):tile('Quarterly check-in','Compare with your baseline','assessment'))+
    line('Personal assessment',state.baseline?(state.goals.join(' · ')||'Completed today'):'Sep 23 · Moving comfortably and energy at work')+
    '<h2>Recent activity</h2>'+(state.ready?line('Daily check-in',state.ready+' · Today'):'')+
    (state.moved?line('Daily Muuv','Completed today'):'')+
    line('Nutrition visit · Dec 12','Completed · Started preparing lunch before work')+
    line('Injury prevention follow-up · Nov 8','Completed · Less discomfort during shifts')+
    line('Previous quarterly check-in · Sep 23','Energy improved · Discomfort unchanged')+
    link('Message my care team','messages','primary'));
  pages.set('forms-history',history);
  pages.set('forms',()=>'<h1>Plans & forms</h1>'+card('<h2>Lunch on shift</h2><p>Sam Lee · Registered Dietitian</p><p>Pack lunch before your shift. Review your entries together at the next visit.</p>'+
    row(link('Log a meal','journal')+link('Message Sam','messages-sam')))+
    tile('Personal assessment',state.baseline?'Review goals':'Start or resume','baseline')+
    tile('Quarterly check-in',state.assessed?'Completed':'Ready for review','assessment')+
    tile('Performance history','Progress and visits','forms-history'));
  const quarterly=i=>{
    if(state.assessed)return '<h1>Quarterly check-in complete</h1>'+card(h.quarter.map((v,j)=>line(domains[j],v)).join('')+
      (h.support.length?'<p>Your team can help with each of these changes. No employer notice was sent.</p>'+supportCards(h.support):link('Connect with my care team','connect'))+
      link('View performance history','forms-history','primary')+button('Review answers','redo',()=>{state.assessed=false;go('assessment')}));
    const opts=['Improved','About the same','Worsened','Not applicable'];
    const answers=(values,arr,key)=>values.map((v,j)=>button((arr[i]===v?'✓ ':'')+v,key+i+'-'+j,()=>{arr[i]=v;render()},arr[i]===v?'selected':'')).join('');
    return '<h1>Quarterly check-in</h1>'+card('<span class="pill">Section '+(i+1)+' of 3</span><h2>How has your '+domains[i].toLowerCase()+' changed?</h2><p>Compare with your last assessment.</p>'+
      answers(opts,h.quarter,'q')+'<h2>Do you need additional support?</h2>'+answers(['Yes, connect me to my care team','Not right now'],h.help,'help')+
      '<div role="alert"></div>'+button(i===2?'Finish review':'Continue','continue'+i,()=>{
        if(!h.quarter[i]||!h.help[i]){document.querySelector('main [role=alert]').textContent='Choose an answer to each question.';return}
        const missing=domains.findIndex((_,j)=>!h.quarter[j]||!h.help[j]);
        if(i<2||missing!==-1){go('assessment-'+(i<2?i+1:missing));return}
        h.support=owners.filter((id,j)=>h.quarter[j]==='Worsened'||h.help[j].startsWith('Yes'));
        state.assessed=true;careOutreach(h.support);go('assessment');
      },'primary'))+hint('If things have worsened, your care team may follow up privately even if you choose not to request support.');
  };
  domains.forEach((d,i)=>pages.set('assessment-'+i,()=>quarterly(i)));
  pages.set('assessment',()=>quarterly(0));
  function healthPage(route){
    if(route==='journal'){draft=fresh();edit=null;error=false}
    return pages.get(route)?.()??null;
  }
  function healthAction(id){
    const fn=actions.get(id);
    if(!fn)return false;
    fn();
    document.querySelector('[data-act="'+id+'"]')?.focus({preventScroll:true});
    return true;
  }
  return {healthPage,healthTools,healthAction};
})();

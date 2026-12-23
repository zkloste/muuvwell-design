'use strict';
const guide=[
  'Sit comfortably with your feet resting on the floor.',
  'Relax your shoulders. Breathe at your own pace.',
  'Turn your palms up and back down comfortably.',
  'Gently open and close your hands.',
  'Rest your hands and relax. Stop if uncomfortable.'
];
const watched=new Set();
const retrySession='<p role="alert">The session couldn’t load. Your place is saved.</p><button data-act="mediaRetry">Retry session</button>';
function daily(){
  return '<section class="card daily stack"><div class="between"><h2>Daily Muuv</h2><b class="muted">'+(state.moved?'✓ Done today':'5 min')+'</b></div>'+
  (state.mediaFailure?retrySession:
  '<div class="player"><video aria-label="Desk reset, seated movement" controls playsinline preload="metadata" poster="poster.png" src="movement.mp4"></video><button class="overlay" aria-label="Play Desk reset" data-act="play">▶</button></div>')+
  (routeNow()==='move'?'<h3>Desk reset</h3><details><summary>Session overview</summary><ol>'+guide.map(x=>'<li>'+x+'</li>').join('')+'</ol></details>':'')+'</section>';
}
function paint(){
  const v=$('video');
  if(!v)return;
  const overlay=$('.overlay');
  const track=v.addTextTrack('captions','English','en');
  guide.forEach((line,i)=>track.addCue(new VTTCue(i*60,(i+1)*60,line)));
  track.mode=state.captions||'showing';
  v.textTracks.onchange=()=>{if(v.isConnected)state.captions=track.mode;};
  v.onloadedmetadata=()=>{if(state.seconds&&state.seconds<300)v.currentTime=state.seconds;};
  v.onplay=()=>{overlay.hidden=true;};
  v.onpause=()=>{overlay.hidden=false;overlay.setAttribute('aria-label',v.ended?'Replay Desk reset':'Resume Desk reset');};
  function progress(){
    if(!v.isConnected)return;
    state.seconds=v.currentTime;
    // Only count seconds actually played, never the distance skipped by a seek.
    for(let i=0;i<v.played.length;i++){
      for(let j=Math.ceil(v.played.start(i));j<Math.floor(v.played.end(i));j++)watched.add(j);
    }
  }
  v.ontimeupdate=progress;
  v.onended=()=>{
    if(!v.isConnected)return;
    progress();state.seconds=0;
    if(watched.size>=298){state.moved=true;render();}
    if(!state.moved&&!$('.incomplete'))v.closest('.daily').insertAdjacentHTML('beforeend','<p class="incomplete" role="status">Watch the full session to finish. Skipped sections don’t count.</p>');
  };
  v.onerror=()=>{if(v.isConnected)v.parentElement.innerHTML=retrySession;};
}
function playerAction(a){
  if(a==='mediaRetry'){state.mediaFailure=false;render();return;}
  const v=$('video');
  v.play().then(()=>v.focus({preventScroll:true})).catch(()=>{if(v.isConnected)v.parentElement.innerHTML=retrySession;});
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('video')?.pause();});

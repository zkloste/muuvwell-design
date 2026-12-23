'use strict';
const $ = id => document.getElementById(id);
const modal = document.querySelector('dialog');
const moods = ['Feeling good', 'Getting by', 'Struggling'];
const topics = ['Pain or discomfort', 'Nutrition', 'Stress or sleep', 'Low energy'];
const careTeam = {
  jordan: ['Jordan Reed', 'Injury Prevention Specialist', 'Let’s talk about what you’re noticing and how it affects your day.'],
  sam: ['Sam Lee', 'Registered Dietitian', 'What part of your workday makes it hardest to plan meals?'],
};
const steps = [
  'Settle into a comfortable seated position with your feet on the floor.',
  'Let your shoulders relax and take a slow breath.',
  'Gently open and close your hands a few times.',
];
const state = {
  ready: '', concerns: [], joined: false, moved: false, points: false,
  meal: '', requests: {},
};
let step = 0;

// All labels, choices and actions come from the fixed examples in this file.
const button = (label, act, style = 'primary') =>
  `<button class="${style}" data-act="${act}">${label}</button>`;
const secondary = (label, act) => button(label, act, 'secondary');
const home = secondary('Back to My Day', 'done');
const backCare = secondary('Back to care team', 'care');
const options = (values, type, selected) => values.map(value =>
  `<label><input type="${type}" name="${type}" value="${value}" ${selected.includes(value) ? 'checked' : ''}> ${value}</label>`
).join('');
const pending = () => Object.keys(state.requests).find(id => state.requests[id] === 'pending');

function followUp() {
  const reply = Object.keys(state.requests).find(id => state.requests[id] === 'new');
  if (reply) return `New reply from ${careTeam[reply][0]}` + secondary('Read reply', reply);
  if (pending()) return 'Conversation requested · Pending reply' + secondary('View care team', 'care');
  if (!state.ready) return '';
  if (state.concerns.length && !Object.keys(state.requests).length)
    return 'Want to talk about your check-in?' + secondary('Explore care', 'care');
  if (!state.moved) return 'Take a seated movement break.' + secondary('Start Daily Muuv', 'move');
  if (!state.joined) return 'Today’s movement can count toward your challenge.' + secondary('View challenge', 'challenge');
  return 'Check-in and Daily Muuv complete.' + secondary('See progress', 'challenge');
}

function render() {
  $('headline').textContent = state.ready ? 'Check-in complete' : 'How are you feeling today?';
  $('readiness').hidden = !!state.ready;
  $('check').hidden = !state.ready;
  $('check').textContent = 'Edit check-in';
  $('movement').textContent = state.moved ? 'Completed today · Review' :
    step ? `Resume · Step ${step + 1} of 3` : '3 moves · Seated';
  $('progress').textContent = state.joined ? `${Number(state.moved)} of 5 days` : 'Join the quarterly challenge';
  $('benefits').textContent = state.points ? 'Points on' : 'Points off';
  $('benefits').setAttribute('aria-pressed', state.points);
  $('points').hidden = !state.points;
  $('points').textContent = `Today’s rewards · ${(Number(!!state.ready) + Number(state.moved)) * 5} points`;
  $('reply').disabled = !pending();
  if ($('meal') && state.meal) $('meal').textContent = 'Lunch · ' + state.meal;
  const next = followUp();
  if ($('status').innerHTML !== next) $('status').innerHTML = next;
}

function show(title, html) {
  $('title').textContent = title;
  $('body').innerHTML = html;
  $('title').tabIndex = -1;
  if (!modal.open) modal.showModal();
  $('title').focus();
  modal.scrollTop = 0;
}

function check(mood = state.ready) {
  show('Daily check-in',
    '<fieldset><legend>How are you feeling?</legend>' + options(moods, 'radio', [mood]) + '</fieldset>' +
    '<fieldset><legend>Anything else? Choose all that apply.</legend>' + options(topics, 'checkbox', state.concerns) + '</fieldset>' +
    '<p>Saving doesn’t contact anyone or report an injury.</p>' + button('Save check-in', 'save') +
    secondary('Report an injury', 'injury'));
}

function specialist(id) {
  const [name, role, message] = careTeam[id];
  const status = state.requests[id];
  if (status === 'new') state.requests[id] = 'read';
  let content;
  if (!status) {
    content = '<p>Try a conversation request. No message or check-in details will be sent.</p>' +
      button('Request a conversation', 'request-' + id);
  } else if (status === 'pending') {
    content = '<p><b>Pending reply</b></p><p>Your sample request is waiting for a reply. Nobody was contacted.</p>';
  } else {
    content = `<p>Sample reply</p><blockquote>${message}</blockquote>`;
  }
  show(name, `<p>${role}</p>` + content + backCare + home);
}

function lunch(meal) {
  show('Review lunch', `<p>${meal} · 1 serving</p>` +
    (state.meal ? '<p>This will replace today’s sample lunch.</p>' : '') +
    button('Save lunch', meal === 'Rice bowl' ? 'saveRice' : 'saveWrap') + secondary('Change meal', 'choose'));
}

const actions = {
  good: () => check(moods[0]),
  okay: () => check(moods[1]),
  tough: () => check(moods[2]),
  check,
  save() {
    state.ready = modal.querySelector('input[type=radio]:checked').value;
    state.concerns = Array.from(modal.querySelectorAll('input[type=checkbox]:checked'), input => input.value);
    show('Check-in saved', `<p>${[state.ready, ...state.concerns].join(' · ')}</p>` +
      (state.concerns.length
        ? '<p>Want to talk with someone? Your check-in didn’t send a message or file an injury report.</p>' + button('Explore care', 'care')
        : button(state.moved ? 'Review Daily Muuv' : 'Start Daily Muuv', 'move')) + home);
  },
  care() {
    const team = Object.entries(careTeam).map(([id, [name, role]]) => {
      const hint = { pending: 'Pending reply', new: 'New reply', read: 'View reply' }[state.requests[id]];
      return secondary(`${name}<br>${role}${hint ? '<br>' + hint : ''}`, id);
    }).join('');
    show('Your care team', '<p>Choose someone to talk to.</p>' + team + secondary('Report an injury', 'injury') + home);
  },
  injury() {
    show('Report an injury',
      '<p>This preview can’t report an injury or contact anyone. For a real incident, use your workplace reporting process.</p>' +
      '<p>The work-related path starts with a supervisor or workplace safety contact.</p><p>Is the injury related to work?</p>' + button('Work-related', 'work') +
      secondary('Personal', 'personal') + secondary('I’m unsure', 'unsure'));
  },
  work() {
    show('Work-related injury',
      '<p>In this example, notify your supervisor or workplace safety team first. Follow your site’s reporting process.</p>' +
      button('Review example recipients', 'recipients') + secondary('Back to injury options', 'injury'));
  },
  recipients() {
    show('Example recipients',
      '<p>Supervisor or safety contact for your worksite</p><p>Report status: Not submitted. No one was notified. This preview cannot confirm workplace clearance.</p>' +
      secondary('Back to injury options', 'injury') + home);
  },
  personal() {
    show('Personal injury', '<p>Explore a conversation with your care team. No workplace report has been created.</p>' +
      button('View care team', 'care') + secondary('Back to injury options', 'injury'));
  },
  unsure() {
    show('Talk it through', '<p>An Injury Prevention Specialist can help you consider next steps. No report has been filed.</p>' +
      button('Meet Jordan Reed', 'jordan') + secondary('Back to injury options', 'injury'));
  },
  challenge() {
    show('Strive for Five', '<p>Complete Daily Muuv on five different days this quarter. Today counts once, even if you joined after finishing.</p>' +
      (state.joined
        ? `<progress aria-label="Days completed" value="${Number(state.moved)}" max="5"></progress><p>${Number(state.moved)} of 5 days</p>` +
          button(state.moved ? 'Review Daily Muuv' : 'Open Daily Muuv', 'move')
        : button('Join challenge', 'join')) + home);
  },
  join() { state.joined = true; actions.challenge(); },
  move() {
    show('Desk reset',
      `<p>Daily Muuv · Seated · Step ${step + 1} of 3</p><progress aria-label="Current step" value="${step + 1}" max="3"></progress><p>${steps[step]}</p>` +
      (step < 2 ? button('Next step', 'next') : button(state.moved ? 'Finish review' : 'Mark complete', 'complete')) +
      (step ? secondary('Previous step', 'previous') : '') + home);
  },
  next() { step++; actions.move(); },
  previous() { step--; actions.move(); },
  complete() {
    step = 0;
    state.moved = true;
    show('Daily Muuv complete', (state.joined ? '<p>1 of 5 days complete this quarter.</p>' : '<p>Join Strive for Five to count today’s movement.</p>') +
      button('View challenge', 'challenge') + home);
  },
  journal() {
    if (!state.meal) return actions.choose();
    show('Food journal', `<p>Today’s lunch · ${state.meal} · 1 serving</p>` + button('Edit lunch', 'choose') + home);
  },
  choose() {
    show('Food journal', '<p>Choose a sample lunch.</p>' + button('Vegetable wrap', 'wrap') + secondary('Rice bowl', 'rice') + home);
  },
  wrap: () => lunch('Vegetable wrap'),
  rice: () => lunch('Rice bowl'),
  saveRice() { state.meal = 'Rice bowl'; actions.journal(); },
  saveWrap() { state.meal = 'Vegetable wrap'; actions.journal(); },
  done: () => modal.close(),
};

for (const id of Object.keys(careTeam)) {
  actions[id] = () => specialist(id);
  actions['request-' + id] = () => {
    state.requests[id] = 'pending';
    specialist(id);
  };
}

document.addEventListener('click', event => {
  const target = event.target.closest('button');
  const action = target?.dataset.open || target?.dataset.act;
  if (action) { actions[action](); render(); }
});
modal.querySelector('.close').onclick = actions.done;
modal.addEventListener('close', () => {
  if (document.activeElement === document.body) {
    (state.ready ? $('check') : $('readiness').querySelector('button')).focus();
  }
});
$('home').onclick = () => window.scrollTo(0, 0);
$('benefits').onclick = () => { state.points = !state.points; render(); };
$('reply').onclick = () => {
  const id = pending();
  if (id) state.requests[id] = 'new';
  render();
  $('status').querySelector('button')?.focus();
};
$('reset').onclick = () => location.reload();
render();

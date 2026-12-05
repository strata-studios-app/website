/* Strata Tester Guide (Dec 1 to 7, 2026). Same structure as the Founders Guide: walkthroughs and a searchable FAQ.
   Facts from the Command Center (config/gauge, Nov 29): tester week Dec 1 to 7, Strata 1.0 in the App Store in mid-December.
   Menu labels checked against the app's copy catalog on main (17ab25a). */

const GUIDES = [
  { id: 'install', t: 'Get in', min: '3 min', img: 'img/setup.jpg',
    alt: 'Strata setup: Your week. How long have you lifted, with Beginner picked, 3 days a week and 45 minutes a session.',
    why: 'TestFlight first, then the link from my email. Setup takes about a minute.',
    steps: [
      ['Install TestFlight', 'On your iPhone, get the free <a href="https://apps.apple.com/us/app/testflight/id899247664">TestFlight app</a> from the App Store. Apple makes it. If it asks about notifications and automatic updates, say yes.'],
      ['Open my link', 'Open the TestFlight link from my email on your iPhone. Tap View in TestFlight, then Accept, then Install.'],
      ['Open Strata', 'You must be 18 or older. Tick the box and tap Agree and continue.'],
      ['Answer a few questions', 'Your goal, how long you have lifted, the days and minutes you have. Coach builds your plan from them. The Health app and Face ID are optional. Allow or Don\'t Allow both work.'],
      ['Start the free trial', 'The last step is the membership. Pick a plan, tick the box, tap Start 14-day free trial and confirm on Apple\'s sheet. It\'s a test purchase.']],
    tip: 'Strata\'s screens show launch prices and dates. In the test build every purchase is a test purchase, and Apple doesn\'t charge you.' },
  { id: 'log', t: 'Log a workout', min: '2 min', img: null, alt: '',
    why: 'This is the part I need you to test. Log the way you really train, at the gym, set by set.',
    steps: [
      ['Tap Start', 'On the Workout tab, today\'s workout sits under Next up. Tap Start.'],
      ['Type reps and weight', 'Tap the reps or the weight on a set and type it on the number pad. Last shows what you did last time.'],
      ['Finish the set', 'Tap Done on the set, or rate the effort 1 to 10. The set ticks and your rest timer starts.'],
      ['Tap Finish', 'When you are done, tap Finish at the top. Your recap shows what you lifted and what improved.']],
    tip: 'If a number looks wrong or a set does not save, take a screenshot right then. That is the most useful thing you can send me.' },
  { id: 'feedback', t: 'Send feedback', min: '1 min', img: null, alt: '',
    why: 'Screenshots go straight to me through TestFlight, with a note.',
    steps: [
      ['Take a screenshot', 'Press the side button and volume up while you are in Strata.'],
      ['Tap Share Beta Feedback', 'Tap the preview in the corner, then Share Beta Feedback. Or open TestFlight, tap Strata, then Send Beta Feedback.'],
      ['Add a note', 'Start with your first name, then what you expected and what happened instead. Tap Submit.']],
    tip: 'Rather talk it through? Reply to my welcome email. A screenshot you send comes with basic phone details, like the model and iOS version.' },
  { id: 'update', t: 'Get a new build', min: '1 min', img: null, alt: '',
    why: 'New builds come during the week. Updating keeps every workout.',
    steps: [
      ['Open TestFlight', 'You will see Update next to Strata when a new build is ready. With automatic updates on, new builds install on their own.'],
      ['Tap Update', 'It installs over the old one. Your workouts, records and settings stay.']],
    tip: 'Never delete the app to get a new build. Deleting it erases your workouts.' }
];

const FAQ = [
  ['Getting in', 'What is TestFlight?', 'Apple\'s free app for trying apps before they are in the App Store. Install TestFlight from the App Store, then open the link from my email. Test builds expire after 90 days, so switch to the App Store version once it is out.'],
  ['Getting in', 'When does the test start?', 'Tuesday, Dec 1 to Monday, Dec 7. Your invite with the TestFlight link goes out as soon as Apple clears the test build.'],
  ['Getting in', 'I opened the link on my computer.', 'Open my invite email on your iPhone and tap the link there. Reading it on a computer? Point your iPhone camera at the code in the email.'],
  ['Getting in', 'TestFlight is empty.', 'That\'s expected until you open the link from my invite email on your iPhone. Then tap View in TestFlight, then Accept, then Install.'],
  ['Getting in', 'Strata needs a newer iOS.', 'Strata needs iOS 18 or later. Update your iPhone in Settings › General › Software Update, then open the link again.'],
  ['Getting in', 'Can I use my work phone?', 'Work phones can block TestFlight. Use your own iPhone.'],
  ['Getting in', 'Is it iPhone only?', 'Yes. Strata is for iPhone.'],
  ['Getting in', 'Do I need an account?', 'No, on purpose. There is no sign-up and no login. Your training stays on your iPhone. Setup asks for a first name, and you can skip it.'],
  ['Getting in', 'Who can use Strata?', 'Adults 18 and older.'],
  ['Getting in', 'How do I switch to the App Store version?', 'Strata 1.0 comes to the App Store in mid-December, and I send you the link first. Before you switch, save a copy of your workouts: More › Privacy & security › Export my data. Your test membership doesn\'t carry over; I\'ll send the exact steps with the link.'],
  ['The test', 'What am I testing?', 'The workout logger: sets, reps, weights, warm-ups, your records and what you lifted last time. There are hundreds of thousands of combinations in there, and I want real people hitting them. If a number looks wrong or a set does not save, that is exactly what I want to hear.'],
  ['The test', 'How many workouts do you need?', 'At least 3 real workouts by Monday, Dec 7. Log them at the gym while you train, set by set. That is where the real feedback is.'],
  ['The test', 'What is not in this build?', 'It is not the finished app, so some things will look rough or change before launch. The strength comparison (how your lifts stack up against other people) is turned off for now.'],
  ['The test', 'Where is the strength comparison?', 'It is turned off in this test build while we finish a review. The optional profile details that go with it (sex, birth year and body weight) are hidden too. Your workouts, records, trends and Body screens all work as normal, and nothing you log is affected. It comes back in a later build.'],
  ['The test', 'What happens on Dec 7?', 'I email you a few quick questions about how it went. Five minutes, tops.'],
  ['Using it', 'How do I log a set?', 'Tap the reps or the weight on a set and type it on the number pad. Tap Done on the set, or rate the effort 1 to 10, and the set ticks. The Last column shows what you did last time.'],
  ['Using it', 'How does the rest timer work?', 'It starts when you finish a set. Turn on Rest timer on the Lock Screen in More › Reminders and you can put your phone down.'],
  ['Using it', 'How do I swap an exercise?', 'In a workout, tap the two-arrow button beside the exercise\'s name, or tap ••• › Swap exercise, and pick a different one.'],
  ['Using it', 'Where is Short on time?', 'In a workout, tap ••• at the top, then Short on time. You can undo it right after. It\'s not Quick workout on the Workout tab.'],
  ['Using it', 'What is Quick workout?', 'On the Workout tab, Quick workout has Coach build a session right now from the muscles that are fresh. It is off your plan, so your plan stays where it is.'],
  ['Using it', 'Can I log in kilograms?', 'Yes. More › Profile & units. Every screen and every number follows.'],
  ['Using it', 'I forgot to log a workout. Can I add it?', 'Yes. Open the calendar on the Workout tab, pick the day and add it.'],
  ['Using it', 'I am traveling. What do I do?', 'When you start a workout, pick Travel gym as where you are training. Away for a few days? Open the calendar and tap Mark days away so your plan waits for you.'],
  ['Using it', 'Can I change the app\'s color?', 'Yes. More › Theme.'],
  ['Privacy', 'Where does my data go?', 'It stays on your phone. No account required, no ads and no tracking. Because it is a test build, Apple does show me basics like installs and crash reports.'],
  ['Privacy', 'Do I have to connect the Health app?', 'No. It is optional. If you turn it on, Strata reads things like sleep and steps on your phone to shape Coach\'s calls. Nothing leaves your phone.'],
  ['Privacy', 'Do I have to allow the Health app or notifications?', 'No. Both are optional. Allow or Don\'t Allow both work.'],
  ['Privacy', 'Can I lock Strata with Face ID?', 'Yes. More › Privacy & security.'],
  ['Privacy', 'What happens if I delete the app?', 'Deleting Strata erases your workouts from that phone, because they never leave it. Do not delete it to get a new build: open TestFlight and tap Update instead.'],
  ['Privacy', 'How do I start over with a fresh setup?', 'Only if I ask you to, or you want to see setup again.<ol><li><b>Save your workouts.</b> More › Privacy & security › Export my data. Save the file to Files.</li><li><b>Delete the app.</b> Press and hold the Strata icon, tap Remove App, then Delete App, then Delete.</li><li><b>Install it again.</b> Open TestFlight, tap Strata, then Install.</li><li><b>Your membership.</b> It belongs to your Apple Account. If Strata asks you to subscribe, tap Restore purchases.</li><li><b>Bring your workouts back.</b> More › Privacy & security › Restore from a Strata export, and pick the file you saved.</li></ol>'],
  ['Membership', 'Does the test cost anything?', 'No. Purchases in a test build are test purchases, so Apple does not charge you.'],
  ['Membership', 'Strata is asking me to pay.', 'That\'s the membership step at the end of setup. Pick a plan, tick the box, tap Start 14-day free trial and confirm on Apple\'s sheet. It\'s a test purchase, so Apple doesn\'t charge you.'],
  ['Membership', 'My trial says 1 day left. Will I be charged?', 'No. Apple runs test memberships on a fast clock, so the trial shows about a day and then renews daily for about a week. Every purchase in the test build is a test purchase, and Apple doesn\'t charge you.'],
  ['Membership', 'My membership says it ended.', 'That\'s the fast clock running out: after about a week of daily renewals, Apple stops renewing test memberships. Subscribe again; it\'s still a test purchase.'],
  ['Membership', 'What will Strata cost?', 'At launch: a 14-day free trial, then $39.99 a year at the founding price (the first 1,000 yearly members, and it stays while your membership renews), or $9.99 a month. Apple runs billing.'],
  ['Known', 'My next session shows the wrong weekday.', 'Known. Miss a day and your next session moves up, but it can still show its old weekday. Your plan is fine. It's planned for 1.1.'],
  ['Known', 'Last time shows numbers I didn\'t lift.', 'Known when two workouts share a name: Last time can show the other one. What you type saves as typed. If you see it on a workout with a name all its own, report it.'],
  ['Known', 'Why doesn\'t every exercise have a demo?', 'Some exercises have a moving demo and the rest have written steps in How to do it. Every exercise gets a real demo in 1.1.'],
  ['Known', 'Is this already known?', 'Check Already on the list on this page. If it is not there, report it.'],
  ['Feedback', 'How do I report a bug?', 'Take a screenshot while you are in Strata, tap the preview, then Share Beta Feedback. Start your note with your first name, then what you expected and what happened instead. Or reply to my welcome email.'],
  ['Feedback', 'Should I leave an App Store review?', 'Please don\'t. You know me, and reviews from friends have to say so. Send your thoughts to me directly; it helps more.'],
  ['Safety', 'Is Strata medical advice?', 'No. Strata is a fitness app. Talk to a doctor before starting any exercise program, use weights you can control, and stop if something hurts.'],
  ['Safety', 'I\'m hurt or in pain. Can Strata help?', 'Strata does not treat injuries or pain. See a doctor or physical therapist.']
];

/* ---------- walkthroughs ---------- */
const picker = document.getElementById('picker'), guideEl = document.getElementById('guide');
let cur = 0;
GUIDES.forEach((g, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'tab-' + g.id; b.setAttribute('role', 'tab');
  const s = document.createElement('span'); s.textContent = g.t;
  const m = document.createElement('i'); m.textContent = g.min;
  b.append(s, m);
  b.onclick = () => showGuide(i, true);
  picker.appendChild(b);
});
function showGuide(i, focus) {
  cur = i; const g = GUIDES[i];
  [...picker.children].forEach((b, k) => { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
  guideEl.setAttribute('aria-labelledby', 'tab-' + g.id);
  guideEl.classList.toggle('noimg', !g.img);
  guideEl.innerHTML = (g.img ? `<div class="phone"><img src="${g.img}" alt="${g.alt}"></div>` : '') +
    `<div><p class="eyebrow">Guide ${i + 1} of ${GUIDES.length} · about ${g.min}</p><h3 class="gt">${g.t}.</h3>
    <p class="why">${g.why}</p><ol class="steps">${g.steps.map(s => `<li><div><b>${s[0]}</b><span>${s[1]}</span></div></li>`).join('')}</ol>
    <div class="tip"><b>Good to know</b>${g.tip}</div></div>`;
  document.getElementById('prev').disabled = i === 0;
  document.getElementById('next').disabled = i === GUIDES.length - 1;
  if (focus) picker.children[i].focus();
}
picker.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') showGuide(Math.min(cur + 1, GUIDES.length - 1), true);
  if (e.key === 'ArrowLeft') showGuide(Math.max(cur - 1, 0), true);
});
document.getElementById('prev').onclick = () => showGuide(Math.max(cur - 1, 0));
document.getElementById('next').onclick = () => { showGuide(Math.min(cur + 1, GUIDES.length - 1)); document.getElementById('guides').scrollIntoView(); };
showGuide(0);

/* ---------- FAQ ---------- */
const list = document.getElementById('list'), q = document.getElementById('q'), count = document.getElementById('count'), cats = document.getElementById('cats');
const CATS = ['All', ...new Set(FAQ.map(f => f[0]))];
let cat = 'All';
CATS.forEach(c => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.setAttribute('aria-pressed', c === 'All' ? 'true' : 'false');
  b.onclick = () => { cat = c; [...cats.children].forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); render(); };
  cats.appendChild(b);
});
const strip = h => h.replace(/<[^>]+>/g, ' ');
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function hl(html, terms) {
  if (!terms.length) return html;
  const re = new RegExp('(' + terms.map(esc).join('|') + ')', 'gi');
  return html.split(/(<[^>]+>)/).map(p => p.startsWith('<') ? p : p.replace(re, '<mark>$1</mark>')).join('');
}
function render() {
  const terms = q.value.trim().toLowerCase().split(/\s+/).filter(t => t.length > 1);
  const rows = FAQ.filter(f => (cat === 'All' || f[0] === cat) && terms.every(t => (f[1] + ' ' + strip(f[2]) + ' ' + f[0]).toLowerCase().includes(t)));
  count.textContent = rows.length === FAQ.length ? `${rows.length} questions` : `${rows.length} of ${FAQ.length} questions`;
  if (!rows.length) {
    list.innerHTML = '';
    const p = document.createElement('p'); p.className = 'empty';
    p.textContent = `Nothing matches "${q.value}". Try one word, like "rest", "kilograms" or "delete", or reply to my email.`;
    list.appendChild(p);
    return;
  }
  list.innerHTML = rows.map(f => `<details class="qa"${terms.length ? ' open' : ''}><summary><span class="q"><span class="tag">${f[0]}</span><span>${hl(f[1], terms)}</span></span></summary><div class="a">${hl(f[2], terms)}</div></details>`).join('');
}
q.addEventListener('input', render);
render();

/* ---------- phone: the search button jumps to the FAQ and opens the keyboard; it hides while the FAQ is on screen ---------- */
const fab = document.getElementById('fab'), faqSec = document.getElementById('faq');
if (fab && faqSec) {
  fab.addEventListener('click', e => { e.preventDefault(); faqSec.scrollIntoView(); setTimeout(() => q.focus(), 350); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(en => fab.classList.toggle('hide', en.isIntersecting)), { threshold: 0.15 }).observe(faqSec);
  }
}

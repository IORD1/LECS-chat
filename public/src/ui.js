const els = {
  signedOut: document.querySelector('#signedOut'),
  signedIn: document.querySelector('#signedIn'),
  signInBtn: document.querySelector('#signInBtn'),
  signOutBtn: document.querySelector('#signOutBtn'),
  greeting: document.querySelector('#greeting'),
  avatar: document.querySelector('#avatar'),
  display: document.querySelector('#display'),
  input: document.querySelector('#input'),
  sendBtn: document.querySelector('#sendBtn'),
  signToggleBtn: document.querySelector('#signToggleBtn'),
};

let currentUid = null;

// The day group new messages are being added to: { key, el }.
let currentDay = null;

const STATUS_LABELS = {
  valid: 'Valid signature',
  invalid: 'Invalid signature',
  unsigned: 'Unsigned',
  unverifiable: 'Signer key not found',
  legacy: 'Legacy message',
};

// The login screen is teal and the chat screen is pale mint. The stylesheet
// keys the page background off data-screen, and the browser's toolbar
// colour follows it.
const SCREEN_COLORS = { login: '#4eb195', chat: '#eef7f3' };

function setScreen(name) {
  document.documentElement.dataset.screen = name;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', SCREEN_COLORS[name]);
}

export function showSignedOut() {
  setScreen('login');
  currentUid = null;
  els.signedOut.hidden = false;
  els.signedIn.hidden = true;
  els.display.replaceChildren();
  currentDay = null;
}

export function showSignedIn(user) {
  setScreen('chat');
  currentUid = user.uid;
  els.signedOut.hidden = true;
  els.signedIn.hidden = false;
  const firstName = user.displayName?.split(' ')[0] ?? '';
  // Two spans so the name can take the accent colour and the greeting can
  // stack on narrow screens.
  const hi = document.createElement('span');
  hi.className = 'greeting-hi';
  hi.textContent = 'Hello';
  els.greeting.replaceChildren(hi);
  if (firstName) {
    const name = document.createElement('span');
    name.className = 'greeting-name';
    name.textContent = firstName;
    els.greeting.append(' ', name);
  }
  if (user.photoURL) els.avatar.src = user.photoURL;
}

export function appendMessage(message) {
  dayGroupFor(message).appendChild(buildMessageCard(message));
  scrollToLatest();
}

// Messages are grouped by calendar day (in the reader's time zone). Each group
// starts with a date chip; a new group opens whenever the day changes.
function dayGroupFor(message) {
  const key = dayKey(message.createdAt);
  if (currentDay?.key === key) return currentDay.el;

  const group = document.createElement('section');
  group.className = 'day';

  const label = document.createElement('h2');
  label.className = 'day-label';
  if (message.createdAt) label.dataset.time = String(message.createdAt);
  group.appendChild(label);

  els.display.appendChild(group);
  currentDay = { key, el: group };
  refreshDayLabels();
  return group;
}

function dayKey(createdAt) {
  if (!createdAt) return 'undated';
  const date = new Date(createdAt);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function formatDay(createdAt) {
  // Only messages from the first version of the app have no timestamp.
  if (!createdAt) return 'Older messages';

  const date = new Date(createdAt);
  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const daysAgo = Math.round((midnight(new Date()) - midnight(date)) / 86_400_000);

  if (daysAgo === 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  if (daysAgo > 1 && daysAgo < 7) {
    return date.toLocaleDateString([], { weekday: 'long' });
  }
  return date.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
}

// "Today" and "Yesterday" go stale when the date rolls over, so the chips are
// rewritten whenever a new day starts and once a minute while the page is open.
function refreshDayLabels() {
  for (const label of els.display.querySelectorAll('.day-label')) {
    const text = formatDay(Number(label.dataset.time) || null);
    if (label.textContent !== text) label.textContent = text;
  }
}

setInterval(refreshDayLabels, 60_000);

function scrollToLatest() {
  els.display.scrollTop = els.display.scrollHeight;
}

// The web font arrives after the first messages render and changes their
// height, which would leave the list resting a little above the newest one.
document.fonts?.addEventListener('loadingdone', scrollToLatest);

export function getInput() {
  return els.input.value;
}

export function clearInput() {
  els.input.value = '';
  els.input.focus();
}

export function isSigningEnabled() {
  return els.signToggleBtn.checked;
}

export function bindHandlers({ onSignIn, onSignOut, onSend }) {
  els.signInBtn.addEventListener('click', onSignIn);
  els.signOutBtn.addEventListener('click', onSignOut);
  els.sendBtn.addEventListener('click', onSend);
  els.input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  });
}

function buildMessageCard(message) {
  const isMine = message.uid && message.uid === currentUid;

  const card = document.createElement('div');
  card.className = isMine ? 'chat chat-mine' : 'chat';

  const avatarBox = document.createElement('div');
  avatarBox.className = 'chat-avatar';
  if (message.photoUrl) {
    const img = document.createElement('img');
    img.src = message.photoUrl;
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    avatarBox.appendChild(img);
  }

  const body = document.createElement('div');
  body.className = 'chat-body';

  const meta = document.createElement('div');
  meta.className = 'chat-meta';
  meta.textContent = formatMeta(message);

  const text = document.createElement('div');
  text.className = 'chat-text';
  text.textContent = message.text;

  const badge = document.createElement('div');
  badge.className = `chat-badge chat-badge-${message.status}`;
  badge.textContent = STATUS_LABELS[message.status] ?? message.status;

  body.append(meta, text, badge);
  card.append(avatarBox, body);
  return card;
}

function formatMeta(message) {
  const author = message.name || 'Anonymous';
  if (!message.createdAt) return author;
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${author} · ${time}`;
}

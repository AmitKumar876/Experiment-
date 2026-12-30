const STORAGE_KEY = 'perkly-demo-v1';

const starterData = {
  programs: [
    { id: 'bloom', name: 'Bloom & Bean Rewards', reward: 'A free coffee', goal: 8, color: '#467c66' },
    { id: 'sunny', name: 'Sunny Side Bakery', reward: 'A pastry on us', goal: 6, color: '#ca8d54' },
    { id: 'little-green', name: 'Little Green Market', reward: '10% off your shop', goal: 10, color: '#678554' }
  ],
  members: [
    { id: 'm1', name: 'Jamie Parker', programId: 'bloom', stamps: 6, joined: 'Today' },
    { id: 'm2', name: 'Taylor Morgan', programId: 'sunny', stamps: 3, joined: 'Yesterday' },
    { id: 'm3', name: 'Alex Rivera', programId: 'bloom', stamps: 4, joined: 'May 18' }
  ]
};

const avatarColors = ['#e7eee6', '#f2e9df', '#e9e7f2', '#f4e8e5', '#e1ecef'];
let state = loadState();
let toastTimeout;

const $ = (selector) => document.querySelector(selector);
const storeView = $('#store-view');
const customerView = $('#customer-view');
const dialog = $('#program-dialog');

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.programs) && Array.isArray(saved.members)) return saved;
  } catch {
    // Use the starter data when saved browser data is unavailable or malformed.
  }
  return structuredClone(starterData);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    showToast('Your browser could not save this change. Check local storage settings.');
    return false;
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function memberCount(programId) {
  return state.members.filter((member) => member.programId === programId).length;
}

function renderStore() {
  $('#total-members').textContent = state.members.length;
  const programList = $('#program-list');
  const emptyPrograms = state.programs.length === 0;
  programList.hidden = emptyPrograms;
  $('#empty-programs').hidden = !emptyPrograms;
  programList.innerHTML = state.programs.map((program) => `
    <article class="program-row">
      <span class="program-logo" style="background:${safeColor(program.color)}">${escapeHTML(program.name.trim().charAt(0).toUpperCase() || '✦')}</span>
      <div class="program-copy"><strong>${escapeHTML(program.name)}</strong><small>${escapeHTML(program.reward)} · ${program.goal} stamps</small></div>
      <span class="program-members">${memberCount(program.id)} members</span>
    </article>`).join('');

  const recent = [...state.members].slice(-4).reverse();
  $('#empty-members').hidden = recent.length > 0;
  $('#member-list').hidden = recent.length === 0;
  $('#member-list').innerHTML = recent.map((member, index) => {
    const program = state.programs.find((entry) => entry.id === member.programId);
    return `<article class="member-row">
      <span class="member-avatar" style="background:${avatarColors[index % avatarColors.length]}">${escapeHTML(initials(member.name))}</span>
      <div class="member-copy"><strong>${escapeHTML(member.name)}</strong><small>${escapeHTML(program?.name || 'Program unavailable')}</small></div>
      <span class="member-detail">${member.stamps} stamps<br>${escapeHTML(member.joined)}</span>
      <button class="stamp-button" type="button" data-award-member="${escapeHTML(member.id)}" aria-label="Award one stamp to ${escapeHTML(member.name)}" title="Award a stamp">＋</button>
    </article>`;
  }).join('');
}

function renderCustomer() {
  const memberships = state.members.filter((member) => member.customerDemo);
  const wallet = $('#wallet-list');
  $('#wallet-count').textContent = `${memberships.length} ${memberships.length === 1 ? 'card' : 'cards'}`;

  if (!memberships.length) {
    wallet.innerHTML = '<div class="wallet-empty"><strong>Your wallet is ready for a little something.</strong><p>Join a program below and your first loyalty card will appear here.</p></div>';
  } else {
    wallet.innerHTML = memberships.map((member) => {
      const program = state.programs.find((entry) => entry.id === member.programId);
      if (!program) return '';
      const stamps = Math.min(Math.max(0, Number(member.stamps) || 0), 30);
      const goal = Math.min(Math.max(2, Number(program.goal) || 8), 30);
      return `<article class="wallet-card" style="background:${safeColor(program.color)}">
        <div class="wallet-card-top"><span class="wallet-card-logo">${escapeHTML(program.name.trim().charAt(0).toUpperCase() || '✦')}</span><strong>${escapeHTML(program.name)}</strong></div>
        <p class="wallet-card-type">LOYALTY CARD</p><h3>${stamps} of ${goal} stamps</h3>
        <div class="stamp-track" aria-label="${stamps} of ${goal} stamps collected">${Array.from({ length: Math.min(goal, 10) }, (_, index) => `<span class="stamp-dot${index < stamps ? ' filled' : ''}">${index < stamps ? '✓' : ''}</span>`).join('')}</div>
        <p class="wallet-reward">Your reward: ${escapeHTML(program.reward)}</p>
        <div class="wallet-card-bottom"><span>MEMBER · JAMIE P.</span><div class="wallet-actions">
          <button class="wallet-save" type="button" data-wallet="Apple Wallet"> Apple</button>
          <button class="wallet-save" type="button" data-wallet="Google Wallet">＋ Google</button>
        </div></div>
      </article>`;
    }).join('');
  }

  const select = $('#program-select');
  const available = state.programs.filter((program) => !memberships.some((member) => member.programId === program.id));
  select.innerHTML = available.length
    ? available.map((program) => `<option value="${escapeHTML(program.id)}">${escapeHTML(program.name)}</option>`).join('')
    : '<option value="">All available programs joined</option>';
  $('#join-program-button').disabled = available.length === 0;
  $('#join-program-button').style.opacity = available.length === 0 ? '.55' : '1';
}

function safeColor(value) {
  return /^#[0-9a-f]{6}$/i.test(value) ? value : '#467c66';
}

function initials(name) {
  return String(name).trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}

function render() {
  renderStore();
  renderCustomer();
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 4200);
}

function setView(view) {
  storeView.hidden = view !== 'store';
  customerView.hidden = view !== 'customer';
  $('#breadcrumb-current').textContent = view === 'store' ? 'Overview' : 'My wallet';
  document.querySelectorAll('.nav-link').forEach((button) => {
    button.classList.toggle('active', button.dataset.view === view);
    button.setAttribute('aria-current', button.dataset.view === view ? 'page' : 'false');
  });
  if (view === 'customer') $('#join-feedback').textContent = '';
}

function openDialog() {
  dialog.showModal();
  $('#program-name').focus();
}

document.querySelectorAll('.nav-link').forEach((button) => {
  button.addEventListener('click', () => setView(button.dataset.view));
});
$('#view-wallet-button').addEventListener('click', () => setView('customer'));
$('#new-program-button').addEventListener('click', openDialog);
$('#empty-create-button').addEventListener('click', openDialog);
$('#close-dialog-button').addEventListener('click', () => dialog.close());
$('#cancel-dialog-button').addEventListener('click', () => dialog.close());

$('#program-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const name = String(form.get('name') || '').trim();
  const reward = String(form.get('reward') || '').trim();
  const goal = Number(form.get('goal'));
  if (!name || !reward || !Number.isInteger(goal) || goal < 2 || goal > 30) return;
  state.programs.push({
    id: `program-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    reward,
    goal,
    color: safeColor(String(form.get('color')))
  });
  saveState();
  render();
  event.currentTarget.reset();
  $('#stamp-goal').value = '8';
  $('#program-color').value = '#467c66';
  dialog.close();
  showToast(`${name} is ready for its first members.`);
});

$('#member-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-award-member]');
  if (!button) return;
  const member = state.members.find((entry) => entry.id === button.dataset.awardMember);
  if (!member) {
    showToast('This member is no longer available.');
    return;
  }
  const program = state.programs.find((entry) => entry.id === member.programId);
  if (!program) {
    showToast('This member’s loyalty program is no longer available.');
    return;
  }
  member.stamps = Math.min((Number(member.stamps) || 0) + 1, Number(program.goal) || 30);
  saveState();
  render();
  showToast(`One stamp added for ${member.name}.`);
});

$('#join-program-button').addEventListener('click', () => {
  const programId = $('#program-select').value;
  const program = state.programs.find((entry) => entry.id === programId);
  const feedback = $('#join-feedback');
  if (!program) {
    feedback.textContent = 'Choose an available program to join.';
    feedback.classList.add('error');
    return;
  }
  state.members.push({ id: `member-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, customerDemo: true, name: 'Jamie Parker', programId, stamps: 0, joined: 'Just now' });
  saveState();
  render();
  feedback.classList.remove('error');
  feedback.textContent = `You're in! Your ${program.name} card is ready.`;
});

$('#wallet-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-wallet]');
  if (button) {
    showToast(`${button.dataset.wallet} pass setup is not connected yet. See the README for what's required.`);
  }
});

render();

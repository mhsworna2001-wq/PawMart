// ===========================
//   PawPal – Pet Care App JS
// ===========================

// ---- State ----
const state = {
  pets:       JSON.parse(localStorage.getItem('pawpal_pets'))       || [],
  feedings:   JSON.parse(localStorage.getItem('pawpal_feedings'))   || [],
  health:     JSON.parse(localStorage.getItem('pawpal_health'))     || [],
  activities: JSON.parse(localStorage.getItem('pawpal_activities')) || [],
  reminders:  JSON.parse(localStorage.getItem('pawpal_reminders'))  || [],
};

function save() {
  localStorage.setItem('pawpal_pets',       JSON.stringify(state.pets));
  localStorage.setItem('pawpal_feedings',   JSON.stringify(state.feedings));
  localStorage.setItem('pawpal_health',     JSON.stringify(state.health));
  localStorage.setItem('pawpal_activities', JSON.stringify(state.activities));
  localStorage.setItem('pawpal_reminders',  JSON.stringify(state.reminders));
}

// ---- Helpers ----
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

function today() { return new Date().toISOString().split('T')[0]; }

// ---- Navigation ----
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.section).classList.add('active');
  });
});

// ---- Pet Modal ----
const petModal  = document.getElementById('petModal');
const openBtn   = document.getElementById('openPetModal');
const closeBtn  = document.getElementById('closePetModal');
const savePetBtn = document.getElementById('savePetBtn');

openBtn.addEventListener('click',  () => petModal.classList.add('open'));
closeBtn.addEventListener('click', () => petModal.classList.remove('open'));
petModal.addEventListener('click', e => { if (e.target === petModal) petModal.classList.remove('open'); });

// Avatar picker
let selectedAvatar = '🐶';
document.getElementById('avatarPicker').addEventListener('click', e => {
  if (!e.target.classList.contains('avatar-opt')) return;
  document.querySelectorAll('.avatar-opt').forEach(a => a.classList.remove('selected'));
  e.target.classList.add('selected');
  selectedAvatar = e.target.dataset.emoji;
});

// Save pet
savePetBtn.addEventListener('click', () => {
  const name    = document.getElementById('petName').value.trim();
  const species = document.getElementById('petSpecies').value;
  const breed   = document.getElementById('petBreed').value.trim();
  const age     = document.getElementById('petAge').value.trim();
  const weight  = document.getElementById('petWeight').value.trim();

  if (!name) { showToast('❗ Please enter a pet name.'); return; }

  const pet = { id: uid(), name, species, breed, age, weight, avatar: selectedAvatar };
  state.pets.push(pet);
  save();
  renderPets();
  updateSelects();
  updateStats();
  petModal.classList.remove('open');
  showToast(`🎉 ${name} has been added!`);

  // Reset form
  document.getElementById('petName').value = '';
  document.getElementById('petBreed').value = '';
  document.getElementById('petAge').value = '';
  document.getElementById('petWeight').value = '';
});

// ---- Render Pets ----
function renderPets() {
  const grid  = document.getElementById('petsGrid');
  const empty = document.getElementById('emptyState');

  // Remove old pet cards
  grid.querySelectorAll('.pet-card').forEach(c => c.remove());

  if (state.pets.length === 0) {
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    state.pets.forEach(pet => {
      const card = document.createElement('div');
      card.className = 'pet-card';
      card.innerHTML = `
        <button class="pet-delete" data-id="${pet.id}" title="Remove pet">✕</button>
        <span class="pet-avatar">${pet.avatar}</span>
        <div class="pet-name">${pet.name}</div>
        <div class="pet-species">${pet.species}</div>
        <div class="pet-meta">
          ${pet.breed ? `<div>🐾 ${pet.breed}</div>` : ''}
          ${pet.age   ? `<div>🎂 ${pet.age}</div>` : ''}
          ${pet.weight ? `<div>⚖️ ${pet.weight} kg</div>` : ''}
        </div>
      `;
      card.querySelector('.pet-delete').addEventListener('click', () => deletePet(pet.id, pet.name));
      grid.appendChild(card);
    });
  }
}

function deletePet(id, name) {
  if (!confirm(`Remove ${name} from your pets?`)) return;
  state.pets = state.pets.filter(p => p.id !== id);
  save();
  renderPets();
  updateSelects();
  updateStats();
  showToast(`${name} removed.`);
}

// ---- Update all selects ----
function updateSelects() {
  const selects = ['feedPetSelect','healthPetSelect','actPetSelect','remPetSelect'];
  selects.forEach(id => {
    const sel = document.getElementById(id);
    const current = sel.value;
    sel.innerHTML = '<option value="">Select Pet</option>';
    state.pets.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.avatar} ${p.name}`;
      sel.appendChild(opt);
    });
    sel.value = current;
  });
}

// ---- Stats ----
function updateStats() {
  const todayStr = today();
  const feedsToday = state.feedings.filter(f => f.date === todayStr).length;
  document.getElementById('statFeedings').textContent   = feedsToday;
  document.getElementById('statMeds').textContent       = state.health.length;
  document.getElementById('statActivities').textContent = state.activities.length;
  document.getElementById('statReminders').textContent  = state.reminders.length;
}

// ---- FEEDING ----
document.getElementById('logFeedingBtn').addEventListener('click', () => {
  const pet    = document.getElementById('feedPetSelect').value;
  const food   = document.getElementById('feedFood').value.trim();
  const amount = document.getElementById('feedAmount').value.trim();
  const time   = document.getElementById('feedTime').value;

  if (!pet || !food) { showToast('❗ Please select a pet and enter food name.'); return; }

  const petObj = state.pets.find(p => p.id === pet);
  const entry = { id: uid(), petId: pet, petName: petObj.name, petAvatar: petObj.avatar, food, amount, time, date: today() };
  state.feedings.unshift(entry);
  save();
  renderLog('feedingLog', state.feedings, item => `
    <div class="log-item-info">
      <div class="log-item-title">${item.petAvatar} ${item.petName} – ${item.food}</div>
      <div class="log-item-sub">${item.amount ? item.amount + 'g · ' : ''}${item.time || ''} · ${item.date}</div>
    </div>
    <span class="log-item-badge">Meal</span>
  `);
  updateStats();
  showToast(`🍖 Meal logged for ${petObj.name}!`);

  document.getElementById('feedFood').value = '';
  document.getElementById('feedAmount').value = '';
  document.getElementById('feedTime').value = '';
});

// ---- HEALTH ----
document.getElementById('logHealthBtn').addEventListener('click', () => {
  const pet  = document.getElementById('healthPetSelect').value;
  const type = document.getElementById('healthType').value;
  const note = document.getElementById('healthNote').value.trim();
  const date = document.getElementById('healthDate').value;

  if (!pet) { showToast('❗ Please select a pet.'); return; }

  const petObj = state.pets.find(p => p.id === pet);
  const entry = { id: uid(), petId: pet, petName: petObj.name, petAvatar: petObj.avatar, type, note, date: date || today() };
  state.health.unshift(entry);
  save();
  renderLog('healthLog', state.health, item => `
    <div class="log-item-info">
      <div class="log-item-title">${item.petAvatar} ${item.petName} – ${item.type}</div>
      <div class="log-item-sub">${item.note ? item.note + ' · ' : ''}${item.date}</div>
    </div>
    <span class="log-item-badge">Health</span>
  `);
  updateStats();
  showToast(`💊 Health record saved for ${petObj.name}!`);

  document.getElementById('healthNote').value = '';
  document.getElementById('healthDate').value = '';
});

// ---- ACTIVITY ----
document.getElementById('logActivityBtn').addEventListener('click', () => {
  const pet      = document.getElementById('actPetSelect').value;
  const type     = document.getElementById('actType').value;
  const duration = document.getElementById('actDuration').value.trim();
  const date     = document.getElementById('actDate').value;

  if (!pet) { showToast('❗ Please select a pet.'); return; }

  const petObj = state.pets.find(p => p.id === pet);
  const entry = { id: uid(), petId: pet, petName: petObj.name, petAvatar: petObj.avatar, type, duration, date: date || today() };
  state.activities.unshift(entry);
  save();
  renderLog('activityLog', state.activities, item => `
    <div class="log-item-info">
      <div class="log-item-title">${item.petAvatar} ${item.petName} – ${item.type}</div>
      <div class="log-item-sub">${item.duration ? item.duration + ' mins · ' : ''}${item.date}</div>
    </div>
    <span class="log-item-badge">Activity</span>
  `);
  updateStats();
  showToast(`🏃 Activity logged for ${petObj.name}!`);

  document.getElementById('actDuration').value = '';
  document.getElementById('actDate').value = '';
});

// ---- REMINDERS ----
document.getElementById('addReminderBtn').addEventListener('click', () => {
  const pet      = document.getElementById('remPetSelect').value;
  const title    = document.getElementById('remTitle').value.trim();
  const dateTime = document.getElementById('remDateTime').value;
  const priority = document.getElementById('remPriority').value;

  if (!pet || !title) { showToast('❗ Please select a pet and enter a reminder title.'); return; }

  const petObj = state.pets.find(p => p.id === pet);
  const entry = { id: uid(), petId: pet, petName: petObj.name, petAvatar: petObj.avatar, title, dateTime, priority };
  state.reminders.unshift(entry);
  save();
  renderLog('remindersList', state.reminders, item => {
    const badgeClass = item.priority === 'High' ? 'badge-high' : item.priority === 'Low' ? 'badge-low' : 'badge-normal';
    return `
      <div class="log-item-info">
        <div class="log-item-title">${item.petAvatar} ${item.petName} – ${item.title}</div>
        <div class="log-item-sub">${item.dateTime ? formatDateTime(item.dateTime) : 'No date set'}</div>
      </div>
      <span class="log-item-badge ${badgeClass}">${item.priority}</span>
    `;
  });
  updateStats();
  showToast(`🔔 Reminder set for ${petObj.name}!`);

  document.getElementById('remTitle').value = '';
  document.getElementById('remDateTime').value = '';
});

// ---- Generic Log Renderer ----
function renderLog(containerId, items, templateFn) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  if (items.length === 0) {
    container.innerHTML = '<p class="log-empty">No entries yet.</p>';
    return;
  }
  items.forEach(item => {
    const div = document.createElement('div');
    div.className = 'log-item';
    div.innerHTML = templateFn(item) + `<button class="log-item-delete" data-id="${item.id}" data-list="${containerId}">✕</button>`;
    container.appendChild(div);
  });

  // Bind delete
  container.querySelectorAll('.log-item-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const id   = btn.dataset.id;
      const list = btn.dataset.list;
      deleteLogItem(id, list);
    });
  });
}

function deleteLogItem(id, listId) {
  if (listId === 'feedingLog')   { state.feedings   = state.feedings.filter(i => i.id !== id); renderLog('feedingLog', state.feedings, feedTemplate); }
  if (listId === 'healthLog')    { state.health      = state.health.filter(i => i.id !== id);    renderLog('healthLog', state.health, healthTemplate); }
  if (listId === 'activityLog')  { state.activities  = state.activities.filter(i => i.id !== id); renderLog('activityLog', state.activities, actTemplate); }
  if (listId === 'remindersList'){ state.reminders   = state.reminders.filter(i => i.id !== id); renderLog('remindersList', state.reminders, remTemplate); }
  save();
  updateStats();
  showToast('Entry removed.');
}

// Template functions for re-render
function feedTemplate(item) {
  return `
    <div class="log-item-info">
      <div class="log-item-title">${item.petAvatar} ${item.petName} – ${item.food}</div>
      <div class="log-item-sub">${item.amount ? item.amount + 'g · ' : ''}${item.time || ''} · ${item.date}</div>
    </div>
    <span class="log-item-badge">Meal</span>
  `;
}

function healthTemplate(item) {
  return `
    <div class="log-item-info">
      <div class="log-item-title">${item.petAvatar} ${item.petName} – ${item.type}</div>
      <div class="log-item-sub">${item.note ? item.note + ' · ' : ''}${item.date}</div>
    </div>
    <span class="log-item-badge">Health</span>
  `;
}

function actTemplate(item) {
  return `
    <div class="log-item-info">
      <div class="log-item-title">${item.petAvatar} ${item.petName} – ${item.type}</div>
      <div class="log-item-sub">${item.duration ? item.duration + ' mins · ' : ''}${item.date}</div>
    </div>
    <span class="log-item-badge">Activity</span>
  `;
}

function remTemplate(item) {
  const badgeClass = item.priority === 'High' ? 'badge-high' : item.priority === 'Low' ? 'badge-low' : 'badge-normal';
  return `
    <div class="log-item-info">
      <div class="log-item-title">${item.petAvatar} ${item.petName} – ${item.title}</div>
      <div class="log-item-sub">${item.dateTime ? formatDateTime(item.dateTime) : 'No date set'}</div>
    </div>
    <span class="log-item-badge ${badgeClass}">${item.priority}</span>
  `;
}

// ---- Utility ----
function formatDateTime(dt) {
  if (!dt) return '';
  const d = new Date(dt);
  return d.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

// ---- Initial Render ----
function init() {
  renderPets();
  updateSelects();
  updateStats();
  if (state.feedings.length)   renderLog('feedingLog',   state.feedings,   feedTemplate);
  if (state.health.length)     renderLog('healthLog',    state.health,     healthTemplate);
  if (state.activities.length) renderLog('activityLog',  state.activities, actTemplate);
  if (state.reminders.length)  renderLog('remindersList',state.reminders,  remTemplate);
}

init();
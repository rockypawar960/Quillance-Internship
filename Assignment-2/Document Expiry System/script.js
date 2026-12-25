const STORAGE_KEY = 'documents';
const ALERT_DAYS = 30;
const $ = id => document.getElementById(id);

let documents = load();
let editingId = null;

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
  } catch {
    alert('Browser storage mein save nahi ho paaya. Page band karne par data chala jayega.');
  }
}

// UTC mein dono dates lete hain, taaki timezone se din kam/zyada na ho.
function daysLeft(expiry) {
  const [y, m, d] = expiry.split('-').map(Number);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((Date.UTC(y, m - 1, d) - today) / 86400000);
}

// Expiry wale din document valid maana gaya hai ("Expires today").
function getStatus(days) {
  if (days < 0) return 'expired';
  return days <= ALERT_DAYS ? 'soon' : 'valid';
}

function statusText(days) {
  const unit = Math.abs(days) === 1 ? 'day' : 'days';
  if (days < 0) return `Expired ${-days} ${unit} ago`;
  if (days === 0) return 'Expires today';
  return days <= ALERT_DAYS ? `Expires in ${days} ${unit}` : 'Valid';
}

const formatDate = iso =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

// textContent use hota hai, isliye user input HTML ki tarah run nahi hota.
function el(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function actionButton(label, className, onClick) {
  const btn = el('button', label, className);
  btn.type = 'button';
  btn.addEventListener('click', onClick);
  return btn;
}

function render() {
  const all = documents
    .map(doc => ({ ...doc, days: daysLeft(doc.expiryDate) }))
    .sort((a, b) => a.days - b.days);
  const count = status => all.filter(d => getStatus(d.days) === status).length;

  $('totalCount').textContent = all.length;
  $('validCount').textContent = count('valid');
  $('soonCount').textContent = count('soon');
  $('expiredCount').textContent = count('expired');

  const urgent = all.filter(d => getStatus(d.days) !== 'valid');
  $('alerts').hidden = urgent.length === 0;
  $('alertList').replaceChildren(
    ...urgent.map(d => el('li', `${d.name} (${d.category}): ${statusText(d.days)}`)));

  const query = $('search').value.trim().toLowerCase();
  const visible = all.filter(d => d.name.toLowerCase().includes(query));

  $('docRows').replaceChildren(...visible.map(d => {
    const row = el('tr', '', getStatus(d.days));
    const actions = el('td', '');
    actions.append(
      actionButton('Edit', 'secondary', () => startEdit(d.id)),
      actionButton('Delete', 'danger', () => removeDoc(d.id)));
    row.append(
      el('td', d.name), el('td', d.category),
      el('td', formatDate(d.issueDate)), el('td', formatDate(d.expiryDate)),
      el('td', statusText(d.days), 'badge'), actions);
    return row;
  }));

  $('emptyMsg').textContent = visible.length ? ''
    : all.length ? 'Is naam ka koi document nahi mila.' : 'Abhi koi document nahi hai. Upar se add karein.';
}

function resetForm() {
  editingId = null;
  $('docForm').reset();
  $('formError').textContent = '';
  $('formTitle').textContent = 'Add document';
  $('submitBtn').textContent = 'Add document';
  $('cancelBtn').hidden = true;
}

function startEdit(id) {
  const doc = documents.find(d => d.id === id);
  if (!doc) return;
  editingId = id;
  for (const field of ['name', 'category', 'issueDate', 'expiryDate']) $(field).value = doc[field];
  $('formError').textContent = '';
  $('formTitle').textContent = 'Edit document';
  $('submitBtn').textContent = 'Save changes';
  $('cancelBtn').hidden = false;
  $('name').focus();
}

function removeDoc(id) {
  const doc = documents.find(d => d.id === id);
  if (!doc || !confirm(`"${doc.name}" delete karna hai?`)) return;
  documents = documents.filter(d => d.id !== id);
  save();
  if (editingId === id) resetForm();
  render();
}

$('docForm').addEventListener('submit', event => {
  event.preventDefault();
  const data = {
    name: $('name').value.trim(),
    category: $('category').value,
    issueDate: $('issueDate').value,
    expiryDate: $('expiryDate').value
  };
  if (!data.name) return void ($('formError').textContent = 'Document name likhein.');
  if (data.expiryDate <= data.issueDate) {
    return void ($('formError').textContent = 'Expiry date, issue date ke baad honi chahiye.');
  }
  if (editingId) {
    documents = documents.map(d => d.id === editingId ? { ...d, ...data } : d);
  } else {
    documents.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2), ...data });
  }
  save();
  resetForm();
  render();
  notify();
});

$('cancelBtn').addEventListener('click', resetForm);
$('search').addEventListener('input', render);

// Browser notification: har document ke liye din mein ek baar, jab page khula ho.
function notify() {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const today = new Date().toDateString();
  for (const doc of documents) {
    const days = daysLeft(doc.expiryDate);
    if (getStatus(days) === 'valid') continue;
    const key = `notified-${doc.id}-${doc.expiryDate}`;
    try {
      if (localStorage.getItem(key) === today) continue;
      new Notification(doc.name, { body: statusText(days) });
      localStorage.setItem(key, today);
    } catch {
      return; // kuch mobile browsers page se Notification allow nahi karte
    }
  }
}

function updateNotifyButton() {
  const btn = $('notifyBtn');
  if (!('Notification' in window)) { btn.hidden = true; return; }
  const state = Notification.permission;
  btn.disabled = state !== 'default';
  btn.textContent = state === 'granted' ? 'Notifications on'
    : state === 'denied' ? 'Notifications blocked' : 'Enable notifications';
}

$('notifyBtn').addEventListener('click', async () => {
  await Notification.requestPermission();
  updateNotifyButton();
  notify();
});

function refresh() { render(); notify(); }

updateNotifyButton();
refresh();
setInterval(refresh, 60 * 60 * 1000); // date badalne par status update

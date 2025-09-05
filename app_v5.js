// ===== Populate inch-by-inch heights from 2'0" to 16'11" =====
const repairHeightSelect = document.getElementById('repairHeight');
for (let feet = 2; feet <= 16; feet++) {
  for (let inch = 0; inch <= 11; inch++) {
    const label = inch === 0 ? `${feet}’` : `${feet}’${inch}"`;
    const opt = document.createElement('option');
    opt.textContent = label;
    opt.value = label;
    repairHeightSelect.appendChild(opt);
  }
}

// ===== Elements =====
const loginPage = document.getElementById('loginPage');
const framePage = document.getElementById('framePage');
const damagePage = document.getElementById('damagePage');
const overviewPage = document.getElementById('overviewPage');

const toggleSignup = document.getElementById('toggleSignup');
const loginBtn = document.getElementById('loginBtn');
const signupFields = document.getElementById('signupFields');
let signupMode = false;

const frameTitle = document.getElementById('frameTitle');
const toDamagePage = document.getElementById('toDamagePage');
const editFrame = document.getElementById('editFrame');
const toOverview = document.getElementById('toOverview');
const overviewBack = document.getElementById('overviewBack');
const nextDamage = document.getElementById('nextDamage');
const saveEdit = document.getElementById('saveEdit');
const cancelEdit = document.getElementById('cancelEdit');
const exportCSV = document.getElementById('exportCSV');
const exportXLSX = document.getElementById('exportXLSX');
const overviewExportCSV = document.getElementById('overviewExportCSV');
const overviewExportXLSX = document.getElementById('overviewExportXLSX');

const strutsNeeded = document.getElementById('strutsNeeded');
const diagStruts = document.getElementById('diagStruts');
const horizStruts = document.getElementById('horizStruts');

const progress = document.getElementById('progress');
const damageTabs = document.getElementById('damageTabs');
const frameSelect = document.getElementById('frameSelect');

const beamHeight1 = document.getElementById('beamHeight1');
const beamHeight2 = document.getElementById('beamHeight2');
const beamHeight3 = document.getElementById('beamHeight3');
const beamHeight4 = document.getElementById('beamHeight4');

const overviewContent = document.getElementById('overviewContent');

// ===== App State =====
let frameCount = 1;
let frames = []; // [{frameLabel, depth, width, hStrutDims, dStrutDims, strutHeights, holePunch, color, manufacturer, damages:[...]}]
let currentFrame = null;
let editContext = null; // {frameIdx, damageIdx} when editing

// ===== Login / Signup Toggle =====
toggleSignup.addEventListener('click', () => {
  signupMode = !signupMode;
  signupFields.classList.toggle('hidden', !signupMode);
  toggleSignup.textContent = signupMode ? "Back to Login" : "Create Account";
  loginBtn.textContent = signupMode ? "Sign Up" : "Login";
});

loginBtn.addEventListener('click', () => {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  if (!email || !password) { alert("Email and password are required."); return; }

  const key = 'user_' + email;
  let user = localStorage.getItem(key);

  if (signupMode) {
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    if (!firstName || !lastName || !phone) { alert("Please fill first name, last name, and phone."); return; }
    user = { firstName, lastName, phone, email, password };
    localStorage.setItem(key, JSON.stringify(user));
    alert("Account created. You can now log in.");
    signupMode = false;
    signupFields.classList.add('hidden');
    toggleSignup.textContent = "Create Account";
    loginBtn.textContent = "Login";
    return;
  }

  if (!user) { alert("No account found. Tap 'Create Account' to sign up."); return; }
  user = JSON.parse(user);
  if (user.password !== password) { alert("Wrong password."); return; }

  // Success -> go to Frame page
  loginPage.classList.add('hidden');
  framePage.classList.remove('hidden');
  updateFrameTitle();
});

// ===== Utilities =====
function updateFrameTitle() {
  frameTitle.textContent = `Frame ${frameCount}`;
}

function updateProgress() {
  const lbl = currentFrame ? currentFrame.frameLabel : "Frame ?";
  const dmgIndex = (currentFrame && currentFrame.damages) ? currentFrame.damages.length + 1 : 1;
  progress.textContent = `${lbl} → Damage ${dmgIndex}`;
}

function updateFrameSelect() {
  frameSelect.innerHTML = "";
  frames.forEach((f, idx) => {
    const opt = document.createElement('option');
    opt.value = idx;
    opt.textContent = f.frameLabel;
    frameSelect.appendChild(opt);
  });
  if (currentFrame) frameSelect.value = frames.indexOf(currentFrame);
}

function renderDamageTabs() {
  damageTabs.innerHTML = "";
  if (!currentFrame) return;
  currentFrame.damages.forEach((d, i) => {
    const tab = document.createElement('span');
    tab.className = 'tab';
    tab.textContent = `Damage ${i+1}`;
    tab.addEventListener('click', () => preloadDamage(d));
    damageTabs.appendChild(tab);
  });
}

function preloadDamage(d) {
  document.getElementById('damageLocation').value = d.damageLocation || "";
  document.getElementById('repairType').value = d.repairType || "EVL-S";
  document.getElementById('repairHeight').value = d.repairHeight || '2’';
  beamHeight1.value = d.beamHeight1 || "";
  beamHeight2.value = d.beamHeight2 || "";
  beamHeight3.value = d.beamHeight3 || "";
  beamHeight4.value = d.beamHeight4 || "";
  strutsNeeded.value = d.strutsNeeded || "No";
  diagStruts.value = d.diagStruts || 0;
  horizStruts.value = d.horizStruts || 0;
  toggleStrutVisibility();
}

function toggleStrutVisibility() {
  const show = (strutsNeeded.value === "Yes");
  diagStruts.parentElement.classList.toggle('hidden', !show);
  horizStruts.parentElement.classList.toggle('hidden', !show);
}
strutsNeeded.addEventListener('change', toggleStrutVisibility);

// ===== Go to Damage Page (save or update frame first) =====
toDamagePage.addEventListener('click', () => {
  if (!currentFrame) {
    currentFrame = {
      frameLabel: `Frame ${frameCount}`,
      depth: document.getElementById('depth').value,
      width: document.getElementById('width').value,
      hStrutDims: document.getElementById('hStrutDims').value,
      dStrutDims: document.getElementById('dStrutDims').value,
      strutHeights: document.getElementById('strutHeights').value,
      holePunch: document.getElementById('holePunch').value,
      color: document.getElementById('color').value,
      manufacturer: document.getElementById('manufacturer').value,
      damages: []
    };
    frames.push(currentFrame);
  } else {
    // update existing frame (when editing)
    currentFrame.depth = document.getElementById('depth').value;
    currentFrame.width = document.getElementById('width').value;
    currentFrame.hStrutDims = document.getElementById('hStrutDims').value;
    currentFrame.dStrutDims = document.getElementById('dStrutDims').value;
    currentFrame.strutHeights = document.getElementById('strutHeights').value;
    currentFrame.holePunch = document.getElementById('holePunch').value;
    currentFrame.color = document.getElementById('color').value;
    currentFrame.manufacturer = document.getElementById('manufacturer').value;
  }

  // Switch pages
  framePage.classList.add('hidden');
  damagePage.classList.remove('hidden');

  updateFrameSelect();
  updateProgress();
  renderDamageTabs();
});

// ===== Edit Frame: go back to frame page with current values =====
editFrame.addEventListener('click', () => {
  if (!currentFrame) return;
  document.getElementById('depth').value = currentFrame.depth || "";
  document.getElementById('width').value = currentFrame.width || "";
  document.getElementById('hStrutDims').value = currentFrame.hStrutDims || "";
  document.getElementById('dStrutDims').value = currentFrame.dStrutDims || "";
  document.getElementById('strutHeights').value = currentFrame.strutHeights || "";
  document.getElementById('holePunch').value = currentFrame.holePunch || "";
  document.getElementById('color').value = currentFrame.color || "";
  document.getElementById('manufacturer').value = currentFrame.manufacturer || "Interlake";
  framePage.classList.remove('hidden');
  damagePage.classList.add('hidden');
});

// ===== Switch to another Frame on Damage Page =====
frameSelect.addEventListener('change', (e) => {
  const idx = parseInt(e.target.value, 10);
  if (!isNaN(idx) && frames[idx]) {
    currentFrame = frames[idx];
    updateProgress();
    renderDamageTabs();
  }
});

// ===== Overview Page (with Edit/Delete controls) =====
toOverview.addEventListener('click', () => {
  renderOverview();
  overviewPage.classList.remove('hidden');
  damagePage.classList.add('hidden');
});

overviewBack.addEventListener('click', () => {
  overviewPage.classList.add('hidden');
  damagePage.classList.remove('hidden');
});

function renderOverview() {
  if (frames.length === 0) { overviewContent.innerHTML = "<p>No data yet.</p>"; return; }
  let html = "";
  frames.forEach((f, fIdx) => {
    html += `<h3>${f.frameLabel} — <span class='badge'>${f.manufacturer}</span></h3>`;
    html += `<div class='helper'>Depth: ${esc(f.depth)} | Width: ${esc(f.width)} | H Strut: ${esc(f.hStrutDims)} | D Strut: ${esc(f.dStrutDims)} | Strut Heights: ${esc(f.strutHeights)} | Hole Punch: ${esc(f.holePunch)} | Color: ${esc(f.color)}</div>`;
    if (!f.damages.length) {
      html += "<p class='helper'>No damages recorded.</p>";
    } else {
      html += "<table class='table'><thead><tr><th>#</th><th>Location</th><th>Repair</th><th>Height</th><th>Beam 1</th><th>Beam 2</th><th>Beam 3</th><th>Beam 4</th><th>Struts?</th><th>Diag</th><th>Horiz</th><th>Actions</th></tr></thead><tbody>";
      f.damages.forEach((d,i)=>{
        html += `<tr data-f='${fIdx}' data-d='${i}'>
          <td>${i+1}</td>
          <td>${esc(d.damageLocation||"")}</td>
          <td>${esc(d.repairType||"")}</td>
          <td>${esc(d.repairHeight||"")}</td>
          <td>${esc(d.beamHeight1||"")}</td>
          <td>${esc(d.beamHeight2||"")}</td>
          <td>${esc(d.beamHeight3||"")}</td>
          <td>${esc(d.beamHeight4||"")}</td>
          <td>${esc(d.strutsNeeded||"")}</td>
          <td>${esc(d.diagStruts||"0")}</td>
          <td>${esc(d.horizStruts||"0")}</td>
          <td>
            <button class='secondary ovEdit'>Edit</button>
            <button class='secondary ovDelete'>Delete</button>
          </td>
        </tr>`;
      });
      html += "</tbody></table>";
    }
    html += "<hr/>";
  });
  overviewContent.innerHTML = html;
}

overviewContent.addEventListener('click', (e)=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  const tr = e.target.closest('tr');
  const fIdx = parseInt(tr?.getAttribute('data-f')||"-1",10);
  const dIdx = parseInt(tr?.getAttribute('data-d')||"-1",10);
  if (isNaN(fIdx) || isNaN(dIdx)) return;
  if (btn.classList.contains('ovEdit')) {
    // load into damage form for editing
    currentFrame = frames[fIdx];
    const d = currentFrame.damages[dIdx];
    editContext = {frameIdx:fIdx, damageIdx:dIdx};
    preloadDamage(d);
    overviewPage.classList.add('hidden');
    damagePage.classList.remove('hidden');
    // toggle buttons
    nextDamage.classList.add('hidden');
    saveEdit.classList.remove('hidden');
    cancelEdit.classList.remove('hidden');
    updateProgress();
    renderDamageTabs();
  } else if (btn.classList.contains('ovDelete')) {
    if (confirm("Delete this damage entry?")) {
      frames[fIdx].damages.splice(dIdx,1);
      renderOverview();
      if (currentFrame === frames[fIdx]) {
        renderDamageTabs();
        updateProgress();
      }
    }
  }
});

cancelEdit.addEventListener('click', ()=>{
  editContext = null;
  nextDamage.classList.remove('hidden');
  saveEdit.classList.add('hidden');
  cancelEdit.classList.add('hidden');
  // clear editable fields except beam heights (leave as-is per your preference)
  document.getElementById('damageLocation').value = '';
});

saveEdit.addEventListener('click', ()=>{
  if (!editContext) return;
  const fIdx = editContext.frameIdx;
  const dIdx = editContext.damageIdx;
  const d = frames[fIdx].damages[dIdx];
  d.damageLocation = document.getElementById('damageLocation').value;
  d.repairType = document.getElementById('repairType').value;
  d.repairHeight = document.getElementById('repairHeight').value;
  d.beamHeight1 = beamHeight1.value;
  d.beamHeight2 = beamHeight2.value;
  d.beamHeight3 = beamHeight3.value;
  d.beamHeight4 = beamHeight4.value;
  d.strutsNeeded = strutsNeeded.value;
  d.diagStruts = diagStruts.value || 0;
  d.horizStruts = horizStruts.value || 0;
  editContext = null;
  nextDamage.classList.remove('hidden');
  saveEdit.classList.add('hidden');
  cancelEdit.classList.add('hidden');
  renderDamageTabs();
  alert("Changes saved.");
});

// ===== Switch to another Frame on Damage Page =====
frameSelect.addEventListener('change', (e) => {
  const idx = parseInt(e.target.value, 10);
  if (!isNaN(idx) && frames[idx]) {
    currentFrame = frames[idx];
    updateProgress();
    renderDamageTabs();
  }
});

// ===== Add Damage (persist 4 beam level heights) =====
nextDamage.addEventListener('click', () => {
  if (!currentFrame) { alert("Please create/select a frame first."); return; }
  const damage = {
    damageLocation: document.getElementById('damageLocation').value,
    repairType: document.getElementById('repairType').value,
    repairHeight: document.getElementById('repairHeight').value,
    beamHeight1: beamHeight1.value,
    beamHeight2: beamHeight2.value,
    beamHeight3: beamHeight3.value,
    beamHeight4: beamHeight4.value,
    strutsNeeded: strutsNeeded.value,
    diagStruts: diagStruts.value || 0,
    horizStruts: horizStruts.value || 0
  };
  currentFrame.damages.push(damage);

  // Prepare for next damage entry: clear everything EXCEPT beam heights
  document.getElementById('damageLocation').value = '';
  // Keep repair type & height selections
  // Keep beamHeight1..4 as-is for speed
  strutsNeeded.value = 'No';
  diagStruts.value = 0;
  horizStruts.value = 0;

  updateProgress();
  renderDamageTabs();
});

// ===== Export Helpers =====
function buildRows() {
  const rows = [["Frame","Manufacturer","Depth","Width","H Strut Dims","D Strut Dims","Strut Heights","Hole Punch","Color","Damage Location","Repair Type","Repair Height","Beam 1","Beam 2","Beam 3","Beam 4","Struts Needed","Diagonal Struts","Horizontal Struts"]];
  frames.forEach(f => {
    if (f.damages.length === 0) {
      rows.push([f.frameLabel, f.manufacturer, f.depth, f.width, f.hStrutDims, f.dStrutDims, f.strutHeights, f.holePunch, f.color, "", "", "", "", "", "", "", "", "", ""]);
    } else {
      f.damages.forEach(d => {
        rows.push([f.frameLabel, f.manufacturer, f.depth, f.width, f.hStrutDims, f.dStrutDims, f.strutHeights, f.holePunch, f.color, d.damageLocation||"", d.repairType||"", d.repairHeight||"", d.beamHeight1||"", d.beamHeight2||"", d.beamHeight3||"", d.beamHeight4||"", d.strutsNeeded||"", d.diagStruts||0, d.horizStruts||0]);
      });
    }
  });
  return rows;
}

function exportToCSV() {
  const rows = buildRows();
  const csv = rows.map(r => r.map(escapeCsv).join(",")).join("\n");
  const blob = new Blob([csv], {type:"text/csv"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download="warehouse_repairs.csv"; a.click(); URL.revokeObjectURL(url);
  alert("Exported CSV successfully!");
}
function escapeCsv(v){ if(v==null) return ""; const s=String(v); return s.includes(",")||s.includes('"') ? '"' + s.replace(/"/g,'""') + '"' : s; }

function exportToXLSX() {
  if (typeof XLSX === "undefined" || !XLSX || !XLSX.utils) {
    alert("XLSX library not loaded yet. Try again in a moment or use CSV export.");
    return;
  }
  const rows = buildRows();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Repairs");
  XLSX.writeFile(wb, "warehouse_repairs.xlsx");
}

// Buttons
exportCSV.addEventListener('click', exportToCSV);
exportXLSX.addEventListener('click', exportToXLSX);
overviewExportCSV.addEventListener('click', exportToCSV);
overviewExportXLSX.addEventListener('click', exportToXLSX);

// After login, set initial labels
function esc(s){ if(s==null) return ""; return String(s).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])); }
updateFrameTitle();
updateProgress();

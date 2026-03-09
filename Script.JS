/* ================================================================
   CORPSYS — Employee Registration System
   script.js
   ================================================================ */

'use strict';

// ── Estado global ──────────────────────────────────────────────
let currentStep = 1;
const TOTAL_STEPS = 4;
let selectedRole = '';

const formData = {};

// ── Inicialización ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setDefaultDates();
  initRoleCards();
  initPasswordStrength();
  updateProgress();
});

function setDefaultDates() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('fechaIngreso').value = today;
}

// ── Role cards ─────────────────────────────────────────────────
function initRoleCards() {
  document.querySelectorAll('.role-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.role-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedRole = card.dataset.val;
      clearError('rolSistema');
    });
  });
}

// ── Password strength ──────────────────────────────────────────
function initPasswordStrength() {
  document.getElementById('password').addEventListener('input', function () {
    const score = getPasswordScore(this.value);
    const fill  = document.getElementById('pwFill');
    const label = document.getElementById('pwLabel');

    const levels = [
      { pct: '0%',   color: '#e2e8f0', text: 'Sin contraseña'   },
      { pct: '25%',  color: '#ef4444', text: 'Muy débil'        },
      { pct: '50%',  color: '#f97316', text: 'Débil'            },
      { pct: '75%',  color: '#eab308', text: 'Moderada'         },
      { pct: '100%', color: '#22c55e', text: 'Fuerte ✓'         },
    ];
    const l = levels[score];
    fill.style.width      = l.pct;
    fill.style.background = l.color;
    label.textContent     = l.text;
    label.style.color     = l.color === '#e2e8f0' ? '#94a3b8' : l.color;
  });
}

function getPasswordScore(pw) {
  if (!pw) return 0;
  let score = 1;
  if (pw.length >= 8)                    score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw))                  score++;
  if (/[^A-Za-z0-9]/.test(pw))           score++;
  return Math.min(score, 4);
}

// ── Toggle contraseña visible ──────────────────────────────────
function togglePw(fieldId, btn) {
  const inp = document.getElementById(fieldId);
  if (inp.type === 'password') {
    inp.type = 'text';
    btn.textContent = '🙈';
  } else {
    inp.type = 'password';
    btn.textContent = '👁';
  }
}

// ── Navegación entre pasos ─────────────────────────────────────
function nextStep() {
  if (!validateStep(currentStep)) return;

  collectStepData(currentStep);

  if (currentStep === TOTAL_STEPS) {
    submitForm();
    return;
  }

  markStepDone(currentStep);
  currentStep++;
  renderStep();

  if (currentStep === TOTAL_STEPS) {
    buildSummary();
    document.getElementById('btnNext').textContent = 'Confirmar y registrar ✓';
  }
}

function prevStep() {
  if (currentStep === 1) return;
  currentStep--;
  renderStep();
  document.getElementById('btnNext').textContent = 'Siguiente →';
}

function renderStep() {
  // Mostrar/ocultar paneles
  document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
  document.getElementById(`step${currentStep}`).classList.add('active');

  // Botón atrás
  const btnBack = document.getElementById('btnBack');
  btnBack.style.visibility = currentStep > 1 ? 'visible' : 'hidden';

  // Sidebar steps
  document.querySelectorAll('.step').forEach((el, i) => {
    el.classList.remove('active');
    if (i + 1 === currentStep) el.classList.add('active');
  });

  // Contador
  document.getElementById('currentStepNum').textContent = currentStep;

  // Dots
  document.querySelectorAll('.dot').forEach((d, i) => {
    d.classList.toggle('active', i + 1 === currentStep);
  });

  updateProgress();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgress() {
  const pct = (currentStep / TOTAL_STEPS) * 100;
  document.getElementById('progressFill').style.width = pct + '%';
}

function markStepDone(step) {
  const el = document.querySelector(`.step[data-step="${step}"]`);
  if (el) {
    el.classList.remove('active');
    el.classList.add('done');
    const num = el.querySelector('.step-num');
    num.textContent = '';
    num.style.background = '#0f9b58';
    num.style.color = '#fff';
    num.textContent = '✓';
  }
}

// ── Recolección de datos ───────────────────────────────────────
function collectStepData(step) {
  const ids = {
    1: ['nombres','apellidos','cedula','fechaNacimiento','cargo','departamento','fechaIngreso','tipoContrato'],
    2: ['emailPersonal','emailCorp','telefono','telefonoFijo','direccion','ciudad','pais'],
    3: ['usuario','password'],
  };
  if (ids[step]) {
    ids[step].forEach(id => {
      const el = document.getElementById(id);
      if (el) formData[id] = el.value;
    });
  }
  if (step === 3) formData.rol = selectedRole;
}

// ── Resumen final ──────────────────────────────────────────────
function buildSummary() {
  const grid = document.getElementById('summaryGrid');

  const sections = [
    {
      title: 'Datos personales',
      rows: [
        ['Nombre completo', `${formData.nombres || ''} ${formData.apellidos || ''}`],
        ['Cédula / ID',     formData.cedula || '—'],
        ['Cargo',           formData.cargo || '—'],
        ['Departamento',    formData.departamento || '—'],
        ['Tipo contrato',   formData.tipoContrato || '—'],
        ['Fecha ingreso',   formatDate(formData.fechaIngreso)],
      ]
    },
    {
      title: 'Contacto',
      rows: [
        ['Correo personal', formData.emailPersonal || '—'],
        ['Correo corp.',    formData.emailCorp || '—'],
        ['Teléfono',        formData.telefono || '—'],
        ['Ciudad',          formData.ciudad || '—'],
        ['Dirección',       formData.direccion || '—'],
      ]
    },
    {
      title: 'Acceso al sistema',
      rows: [
        ['Usuario', `@${formData.usuario || ''}`],
        ['Contraseña', '••••••••'],
        ['Rol', capitalize(formData.rol || '—')],
      ]
    }
  ];

  grid.innerHTML = sections.map(sec => `
    <div class="summary-section">
      <h4>${sec.title}</h4>
      ${sec.rows.map(([label, val]) => `
        <div class="summary-row">
          <span class="sr-label">${label}</span>
          <span class="sr-val">${val}</span>
        </div>
      `).join('')}
    </div>
  `).join('');
}

// ── Validación por paso ────────────────────────────────────────
function validateStep(step) {
  clearAllErrors(step);
  let ok = true;

  if (step === 1) {
    ok = validateRequired('nombres',        'El nombre es requerido')         && ok;
    ok = validateRequired('apellidos',      'Los apellidos son requeridos')    && ok;
    ok = validateRequired('cedula',         'La cédula es requerida')          && ok;
    ok = validateCedula()                                                       && ok;
    ok = validateRequired('fechaNacimiento','La fecha de nacimiento es requerida') && ok;
    ok = validateAge()                                                          && ok;
    ok = validateRequired('cargo',          'Seleccione un cargo')             && ok;
    ok = validateRequired('departamento',   'Seleccione un departamento')      && ok;
    ok = validateRequired('fechaIngreso',   'La fecha de ingreso es requerida') && ok;
    ok = validateRequired('tipoContrato',   'Seleccione el tipo de contrato')  && ok;
  }

  if (step === 2) {
    ok = validateRequired('emailPersonal', 'El correo personal es requerido')  && ok;
    ok = validateEmail('emailPersonal')                                         && ok;
    ok = validateRequired('telefono',      'El teléfono es requerido')         && ok;
    ok = validatePhone()                                                        && ok;
    ok = validateRequired('direccion',     'La dirección es requerida')        && ok;
    ok = validateRequired('ciudad',        'La ciudad es requerida')           && ok;
  }

  if (step === 3) {
    ok = validateRequired('usuario',   'El nombre de usuario es requerido')    && ok;
    ok = validateUsername()                                                     && ok;
    ok = validateRequired('password',  'La contraseña es requerida')           && ok;
    ok = validatePasswordStrength()                                             && ok;
    ok = validateRequired('confirmPassword', 'Confirme la contraseña')         && ok;
    ok = validatePasswordMatch()                                                && ok;
    ok = validateRole()                                                         && ok;
  }

  if (step === 4) {
    ok = validateTerminos() && ok;
  }

  return ok;
}

// ── Helpers de validación ──────────────────────────────────────
function validateRequired(id, msg) {
  const el = document.getElementById(id);
  if (!el || !el.value.trim()) {
    showError(id, msg);
    return false;
  }
  markValid(id);
  return true;
}

function validateEmail(id) {
  const el = document.getElementById(id);
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (el.value && !re.test(el.value)) {
    showError(id, 'Ingrese un correo electrónico válido');
    return false;
  }
  return true;
}

function validateCedula() {
  const el = document.getElementById('cedula');
  if (el.value && !/^\d{6,12}$/.test(el.value.trim())) {
    showError('cedula', 'La cédula debe tener entre 6 y 12 dígitos');
    return false;
  }
  return true;
}

function validateAge() {
  const el = document.getElementById('fechaNacimiento');
  if (!el.value) return true;
  const birth = new Date(el.value);
  const age   = Math.floor((Date.now() - birth) / 31557600000);
  if (age < 16 || age > 80) {
    showError('fechaNacimiento', 'La edad debe estar entre 16 y 80 años');
    return false;
  }
  return true;
}

function validatePhone() {
  const el = document.getElementById('telefono');
  const cleaned = el.value.replace(/[\s\-\+\(\)]/g, '');
  if (el.value && !/^\d{7,15}$/.test(cleaned)) {
    showError('telefono', 'Ingrese un número de teléfono válido');
    return false;
  }
  return true;
}

function validateUsername() {
  const el = document.getElementById('usuario');
  if (el.value && !/^[a-zA-Z0-9.]{4,20}$/.test(el.value)) {
    showError('usuario', 'Mínimo 4 caracteres. Solo letras, números y punto (.)');
    return false;
  }
  return true;
}

function validatePasswordStrength() {
  const pw = document.getElementById('password').value;
  if (getPasswordScore(pw) < 2) {
    showError('password', 'La contraseña debe tener mínimo 8 caracteres con letras y números');
    return false;
  }
  return true;
}

function validatePasswordMatch() {
  const pw1 = document.getElementById('password').value;
  const pw2 = document.getElementById('confirmPassword').value;
  if (pw1 !== pw2) {
    showError('confirmPassword', 'Las contraseñas no coinciden');
    return false;
  }
  markValid('confirmPassword');
  return true;
}

function validateRole() {
  if (!selectedRole) {
    showError('rolSistema', 'Seleccione un rol para el empleado');
    return false;
  }
  return true;
}

function validateTerminos() {
  const cb = document.getElementById('terminos');
  if (!cb.checked) {
    showError('terminos', 'Debe confirmar la información para continuar');
    return false;
  }
  return true;
}

// ── UI helpers de errores ──────────────────────────────────────
function showError(id, msg) {
  const errEl = document.getElementById(`err-${id}`);
  const input = document.getElementById(id);
  if (errEl) errEl.textContent = msg;
  if (input) { input.classList.add('error'); input.classList.remove('valid'); }
}

function clearError(id) {
  const errEl = document.getElementById(`err-${id}`);
  const input = document.getElementById(id);
  if (errEl) errEl.textContent = '';
  if (input) input.classList.remove('error');
}

function markValid(id) {
  const input = document.getElementById(id);
  if (input) { input.classList.remove('error'); input.classList.add('valid'); }
}

function clearAllErrors(step) {
  const ids = {
    1: ['nombres','apellidos','cedula','fechaNacimiento','cargo','departamento','fechaIngreso','tipoContrato'],
    2: ['emailPersonal','telefono','direccion','ciudad'],
    3: ['usuario','password','confirmPassword','rolSistema'],
    4: ['terminos'],
  };
  (ids[step] || []).forEach(id => clearError(id));
}

// ── Submit ─────────────────────────────────────────────────────
function submitForm() {
  // Aquí conectarías con tu backend:
  // fetch('/api/empleados', { method: 'POST', body: JSON.stringify(formData) })

  const btn = document.getElementById('btnNext');
  btn.textContent = 'Registrando...';
  btn.disabled = true;

  // Simulación de llamada al servidor
  setTimeout(() => {
    btn.disabled = false;
    showSuccessModal();
  }, 1200);
}

function showSuccessModal() {
  const info = document.getElementById('modalInfo');
  info.innerHTML = `
    <p>👤 <strong>${formData.nombres} ${formData.apellidos}</strong></p>
    <p>🏢 ${formData.cargo} · ${formData.departamento}</p>
    <p>📧 Usuario: <strong>@${formData.usuario}</strong></p>
    <p>🛡️ Rol: <strong>${capitalize(formData.rol)}</strong></p>
  `;
  document.getElementById('modalOverlay').classList.add('show');
}

function resetForm() {
  document.getElementById('modalOverlay').classList.remove('show');
  document.getElementById('registroForm').reset();
  currentStep = 1;
  selectedRole = '';
  Object.keys(formData).forEach(k => delete formData[k]);

  // Reset sidebar steps
  document.querySelectorAll('.step').forEach((el, i) => {
    el.classList.remove('active', 'done');
    const num = el.querySelector('.step-num');
    num.textContent = String(i + 1).padStart(2, '0');
    num.style.background = '';
    num.style.color = '';
  });

  // Reset role cards
  document.querySelectorAll('.role-card').forEach(c => c.classList.remove('selected'));

  // Reset input styles
  document.querySelectorAll('.field-input').forEach(inp => inp.classList.remove('error','valid'));

  // Reset password bar
  document.getElementById('pwFill').style.width = '0';
  document.getElementById('pwLabel').textContent = 'Sin contraseña';

  document.getElementById('btnNext').textContent = 'Siguiente →';
  renderStep();
  setDefaultDates();
}

// ── Utils ──────────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  const months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  return `${d} ${months[parseInt(m)-1]} ${y}`;
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : str;
}
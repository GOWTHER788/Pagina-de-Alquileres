'use strict';
const CONFIG = {
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwwvX5UaPXQABpdBeW2RFb3_Va4z8MdBeffWIJYnrHPymBblY0a-E54Yk9pG2kI75GR/exec',
  ADMIN_EMAIL:     'jvivika11@gmail.com',
  MIN_DATE_DAYS:   1,   
  MAX_FILE_MB:     10,
  TOAST_DURATION:  4000 
};

/* ─────────────────────────────────────────
   ② CURSOR PERSONALIZADO
───────────────────────────────────────── */
(function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
  });

  // Ring sigue con inercia
  function animateRing() {
    rx += (mx - rx) * 0.15;
    ry += (my - ry) * 0.15;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Agrandar al pasar sobre elementos interactivos
  const interactiveSelectors = 'a, button, .cat-card, .prop-card, .filter-btn, input, select, textarea, .prop-favorite';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(interactiveSelectors)) ring.classList.add('hovered');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(interactiveSelectors)) ring.classList.remove('hovered');
  });
})();

/* ─────────────────────────────────────────
   ③ PAGE LOADER
───────────────────────────────────────── */
(function initLoader() {
  const loader = document.getElementById('pageLoader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      // Iniciar contadores numéricos Hero después del loader
      startCounters();
    }, 2200); // Sincronizado con animación CSS (~2s)
  });
})();

/* ─────────────────────────────────────────
   ④ NAVBAR SCROLL BEHAVIOR
───────────────────────────────────────── */
(function initNavbar() {
  const nav = document.getElementById('mainNav');
  if (!nav) return;

  const SCROLL_THRESHOLD = 80;
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;

    if (currentScroll > SCROLL_THRESHOLD) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    lastScroll = currentScroll;
  }, { passive: true });

  // Cerrar menú al hacer clic en enlace (móvil)
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      const collapse = document.getElementById('navbarNav');
      if (collapse && collapse.classList.contains('show')) {
        const bsCollapse = bootstrap.Collapse.getInstance(collapse);
        bsCollapse?.hide();
      }
    });
  });
})();

/* ─────────────────────────────────────────
   ⑤ AOS — ANIMATE ON SCROLL
───────────────────────────────────────── */
AOS.init({
  duration:   700,
  easing:     'ease-out-cubic',
  once:       true,
  offset:     80,
  delay:      0,
  mirror:     false
});

/* ─────────────────────────────────────────
   ⑥ PARTÍCULAS HERO
───────────────────────────────────────── */
(function initParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  const colors = ['rgba(0,229,255,0.4)', 'rgba(123,97,255,0.4)', 'rgba(255,209,102,0.3)'];
  const count  = window.innerWidth < 768 ? 20 : 45;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    const size = Math.random() * 4 + 1;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const left  = Math.random() * 100;
    const delay = Math.random() * 15;
    const dur   = 8 + Math.random() * 12;

    p.style.cssText = `
      width:${size}px; height:${size}px;
      background:${color};
      left:${left}%;
      animation-duration:${dur}s;
      animation-delay:${delay}s;
    `;
    container.appendChild(p);
  }
})();

/* ─────────────────────────────────────────
   ⑦ CONTADORES ANIMADOS (HERO STATS)
───────────────────────────────────────── */
function startCounters() {
  document.querySelectorAll('.stat-num').forEach(el => {
    const target = parseInt(el.getAttribute('data-target') || '0', 10);
    const duration = 1800;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(Math.round(increment * step), target);
      el.textContent = current.toLocaleString('es-BO');
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
  });
}

/* ─────────────────────────────────────────
   ⑧ FILTROS DE PROPIEDADES
───────────────────────────────────────── */
(function initFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const items   = document.querySelectorAll('.property-item');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Actualizar botón activo
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      items.forEach(item => {
        const cat = item.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;

        if (show) {
          item.classList.remove('hidden');
          item.style.display = '';
          // Pequeña animación de entrada
          item.style.animation = 'none';
          requestAnimationFrame(() => {
            item.style.animation = '';
          });
        } else {
          item.classList.add('hidden');
          setTimeout(() => {
            if (item.classList.contains('hidden')) item.style.display = 'none';
          }, 400);
        }
      });
    });
  });
})();

/* ─────────────────────────────────────────
   ⑨ FAVORITOS (CORAZÓN EN CARDS)
───────────────────────────────────────── */
(function initFavorites() {
  document.querySelectorAll('.prop-favorite').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const icon = btn.querySelector('i');
      const isActive = btn.classList.toggle('active');

      icon.classList.toggle('fa-regular', !isActive);
      icon.classList.toggle('fa-solid',   isActive);

      showToast(isActive
        ? '<i class="fa-solid fa-heart me-2 text-danger"></i>Agregado a favoritos'
        : '<i class="fa-regular fa-heart me-2"></i>Removido de favoritos'
      );
    });
  });
})();

/* ─────────────────────────────────────────
   ⑩ CATEGORÍAS (CLIC EN SECTION)
───────────────────────────────────────── */
(function initCategories() {
  document.querySelectorAll('.cat-card').forEach(card => {
    card.addEventListener('click', () => {
      const category = card.getAttribute('data-category');

      // Scroll a propiedades
      const propSection = document.getElementById('coworking');
      if (propSection) propSection.scrollIntoView({ behavior: 'smooth' });

      // Activar filtro correspondiente
      setTimeout(() => {
        const btn = document.querySelector(`.filter-btn[data-filter="${category}"]`);
        if (btn) btn.click();
      }, 600);
    });
  });
})();

/* ─────────────────────────────────────────
   ⑪ MODAL: ABRIR RESERVA RÁPIDA
───────────────────────────────────────── */
function openPropertyModal(name, price, type) {
  const icons = {
    departamento: 'fa-building',
    oficina:      'fa-briefcase',
    coworking:    'fa-people-group',
    sala:         'fa-door-open',
    equipo:       'fa-laptop',
    terreno:      'fa-map'
  };
  const icon = icons[type] || 'fa-building';

  const infoEl = document.getElementById('qrInfo');
  if (infoEl) {
    infoEl.innerHTML = `
      <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;justify-content:center;">
        <div style="width:60px;height:60px;background:linear-gradient(135deg,var(--accent-primary),var(--accent-secondary));
          border-radius:14px;display:grid;place-items:center;color:var(--bg-base);font-size:1.4rem;">
          <i class="fa-solid ${icon}"></i>
        </div>
        <div>
          <div style="font-family:var(--font-display);font-weight:700;font-size:1.1rem;color:var(--text-primary);">${name}</div>
          <div style="color:var(--accent-gold);font-weight:700;font-size:1.2rem;margin-top:.25rem;">
            Bs. ${price.toLocaleString('es-BO')}
          </div>
        </div>
      </div>
    `;
  }

  // Pre-llenar el selector del formulario principal
  const selectEl = document.getElementById('fieldPropiedad');
  if (selectEl) {
    const options = selectEl.options;
    for (let i = 0; i < options.length; i++) {
      if (options[i].text.toLowerCase().includes(name.toLowerCase().split(' ')[0])) {
        selectEl.selectedIndex = i;
        break;
      }
    }
  }

  const modal = new bootstrap.Modal(document.getElementById('quickReserveModal'));
  modal.show();
}
window.openPropertyModal = openPropertyModal;

/* ─────────────────────────────────────────
   ⑫ SCROLL TO BOOKING
───────────────────────────────────────── */
function scrollToBooking() {
  const section = document.getElementById('reservas');
  if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
window.scrollToBooking = scrollToBooking;

/* ─────────────────────────────────────────
   ⑬ UPLOAD DE ARCHIVOS
───────────────────────────────────────── */
(function initUpload() {
  const zone    = document.getElementById('uploadZone');
  const input   = document.getElementById('fieldArchivo');
  const preview = document.getElementById('uploadPreview');
  if (!zone || !input || !preview) return;

  let selectedFiles = [];

  // Drag & Drop
  zone.addEventListener('dragover', e => {
    e.preventDefault();
    zone.classList.add('dragover');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('dragover');
    handleFiles(Array.from(e.dataTransfer.files));
  });

  // Click select
  input.addEventListener('change', () => {
    handleFiles(Array.from(input.files));
  });

  function handleFiles(files) {
    const maxBytes = CONFIG.MAX_FILE_MB * 1024 * 1024;
    const allowed  = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg', 'image/png'];

    files.forEach(file => {
      if (!allowed.includes(file.type)) {
        showToast(`<i class="fa-solid fa-triangle-exclamation me-2 text-warning"></i>Tipo no permitido: ${file.name}`, true);
        return;
      }
      if (file.size > maxBytes) {
        showToast(`<i class="fa-solid fa-triangle-exclamation me-2 text-warning"></i>Archivo muy grande: ${file.name}`, true);
        return;
      }
      if (!selectedFiles.find(f => f.name === file.name)) {
        selectedFiles.push(file);
      }
    });
    renderPreview();
  }

  function renderPreview() {
    preview.innerHTML = '';
    selectedFiles.forEach((file, idx) => {
      const item = document.createElement('div');
      item.className = 'preview-file';
      item.innerHTML = `
        <i class="fa-solid fa-file-${getFileIcon(file.type)}"></i>
        <span>${truncate(file.name, 20)}</span>
        <span style="color:var(--text-muted);font-size:.7rem;">(${formatBytes(file.size)})</span>
        <span class="remove-file" data-idx="${idx}" title="Eliminar">
          <i class="fa-solid fa-xmark"></i>
        </span>
      `;
      preview.appendChild(item);
    });

    // Evento eliminar
    preview.querySelectorAll('.remove-file').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const idx = parseInt(btn.getAttribute('data-idx'), 10);
        selectedFiles.splice(idx, 1);
        renderPreview();
      });
    });
  }

  function getFileIcon(type) {
    if (type === 'application/pdf') return 'pdf';
    if (type.startsWith('image/')) return 'image';
    return 'word';
  }
  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + 'B';
    if (bytes < 1024*1024) return (bytes/1024).toFixed(0) + 'KB';
    return (bytes/1024/1024).toFixed(1) + 'MB';
  }
  function truncate(str, n) { return str.length > n ? str.slice(0,n-1)+'…' : str; }

  // Exponer para el formulario
  window.getSelectedFiles = () => selectedFiles;
})();

/* ─────────────────────────────────────────
   ⑭ VALIDACIÓN DE FECHA MÍNIMA
───────────────────────────────────────── */
(function setMinDate() {
  const fieldFecha = document.getElementById('fieldFecha');
  if (!fieldFecha) return;

  const today = new Date();
  today.setDate(today.getDate() + CONFIG.MIN_DATE_DAYS);
  const yyyy = today.getFullYear();
  const mm   = String(today.getMonth() + 1).padStart(2,'0');
  const dd   = String(today.getDate()).padStart(2,'0');
  fieldFecha.min = `${yyyy}-${mm}-${dd}`;
})();

/* ─────────────────────────────────────────
   ⑮ FORMULARIO PRINCIPAL + GOOGLE SHEETS
───────────────────────────────────────── */
(function initBookingForm() {
  const form      = document.getElementById('bookingForm');
  const submitBtn = document.getElementById('submitBtn');
  if (!form || !submitBtn) return;

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    e.stopPropagation();

    // ── Validación Bootstrap ──
    form.classList.add('was-validated');
    if (!form.checkValidity()) {
      // Scroll al primer campo inválido
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('<i class="fa-solid fa-circle-exclamation me-2 text-warning"></i>Revisa los campos marcados', true);
      return;
    }

    // ── Validación extra de fecha ──
    const fecha = document.getElementById('fieldFecha').value;
    if (!isValidFutureDate(fecha)) {
      showToast('<i class="fa-solid fa-calendar-xmark me-2 text-warning"></i>La fecha debe ser futura', true);
      return;
    }

    // ── Recoger datos ──
    const datos = {
      nombre:    document.getElementById('fieldNombre').value.trim(),
      email:     document.getElementById('fieldEmail').value.trim(),
      telefono:  document.getElementById('fieldTelefono').value.trim(),
      propiedad: document.getElementById('fieldPropiedad').value,
      fecha:     fecha,
      hora:      document.getElementById('fieldHora').value,
      mensaje:   document.getElementById('fieldMensaje').value.trim(),
      timestamp: new Date().toISOString()
    };

    // ── UI: loading state ──
    setSubmitLoading(true);

    try {
      // ── Convertir archivos a Base64 ──
      const archivos = window.getSelectedFiles ? window.getSelectedFiles() : [];
      const archivosB64 = await Promise.all(archivos.map(fileToBase64));

      // ── Payload completo ──
      const payload = {
        ...datos,
        archivos: archivosB64
      };

      // ── Enviar a Google Apps Script ──
      await sendToGoogleSheets(payload);

      // ── Éxito ──
      setSubmitLoading(false);
      form.classList.remove('was-validated');
      mostrarModalExito(datos);
      showToast('<i class="fa-solid fa-circle-check me-2 text-success"></i>¡Reserva enviada correctamente!');

    } catch (err) {
      console.error('Error al enviar formulario:', err);
      setSubmitLoading(false);

      if (err.message === 'HORARIO_OCUPADO') {
        document.getElementById('errorMessage').textContent =
          'Este horario ya está reservado. Por favor selecciona otra fecha u hora.';
        new bootstrap.Modal(document.getElementById('errorModal')).show();
      } else {
        showToast('<i class="fa-solid fa-triangle-exclamation me-2 text-danger"></i>Error al enviar. Intenta nuevamente.', true);
      }
    }
  });

  /* ── Helpers ── */

  function isValidFutureDate(dateStr) {
    if (!dateStr) return false;
    const selected = new Date(dateStr + 'T00:00:00');
    const today    = new Date();
    today.setHours(0,0,0,0);
    return selected >= today;
  }

  function setSubmitLoading(loading) {
    const textEl    = submitBtn.querySelector('.btn-submit-text');
    const loadingEl = submitBtn.querySelector('.btn-submit-loading');
    submitBtn.disabled = loading;
    textEl?.classList.toggle('d-none', loading);
    loadingEl?.classList.toggle('d-none', !loading);
  }

  function mostrarModalExito(datos) {
    const msg = document.getElementById('successMessage');
    if (msg) {
      msg.innerHTML = `
        Tu solicitud para <strong>${datos.propiedad}</strong>
        el <strong>${formatDisplayDate(datos.fecha)}</strong>
        a las <strong>${datos.hora}h</strong> fue registrada correctamente.
        <br><br>Recibirás un correo de confirmación en: <strong>${datos.email}</strong>
      `;
    }
    new bootstrap.Modal(document.getElementById('successModal')).show();
  }

  function formatDisplayDate(dateStr) {
    const d = new Date(dateStr + 'T12:00:00');
    return d.toLocaleDateString('es-BO', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  }
})();

/**
 * Convierte un File a objeto {name, type, data (base64)}
 */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve({
      name: file.name,
      type: file.type,
      data: reader.result.split(',')[1] // solo la parte base64
    });
    reader.onerror = () => reject(new Error('Error leyendo archivo'));
    reader.readAsDataURL(file);
  });
}

/**
 * Envía los datos al Google Apps Script.
 * Maneja errores de CORS mediante no-cors y confirmación posterior.
 */
async function sendToGoogleSheets(payload) {
  const url = CONFIG.APPS_SCRIPT_URL;

  // Si la URL es la de ejemplo, simular éxito para demostración
  if (url.includes('TU_SCRIPT_ID_AQUI')) {
    console.warn('⚠️ Apps Script URL no configurada. Simulando envío exitoso para demo.');
    await simulateDelay(1500);
    console.log('Datos que se enviarían:', payload);
    return { success: true, message: 'Demo mode' };
  }

const response = await fetch(url, {
  method: 'POST',
  mode: 'no-cors',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(payload)
});
return { success: true };

  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const result = await response.json();

  if (result.error === 'HORARIO_OCUPADO') throw new Error('HORARIO_OCUPADO');
  if (!result.success) throw new Error(result.message || 'Error desconocido');

  return result;
}

function simulateDelay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/* ─────────────────────────────────────────
   ⑯ RESETEAR FORMULARIO
───────────────────────────────────────── */
function resetForm() {
  const form = document.getElementById('bookingForm');
  if (form) {
    form.reset();
    form.classList.remove('was-validated');
  }
  const preview = document.getElementById('uploadPreview');
  if (preview) preview.innerHTML = '';
  if (window.getSelectedFiles) window.getSelectedFiles().length = 0;
}
window.resetForm = resetForm;

/* ─────────────────────────────────────────
   ⑰ TOAST NOTIFICATION
───────────────────────────────────────── */
function showToast(message, isError = false) {
  const el = document.getElementById('notificationToast');
  if (!el) return;

  const msgEl = document.getElementById('toastMessage');
  if (msgEl) msgEl.innerHTML = message;

  el.style.borderLeft = isError ? '3px solid #ff6b6b' : '3px solid var(--accent-success)';

  const toast = bootstrap.Toast.getOrCreateInstance(el, { delay: CONFIG.TOAST_DURATION });
  toast.show();
}

/* ─────────────────────────────────────────
   ⑱ BACK TO TOP
───────────────────────────────────────── */
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ─────────────────────────────────────────
   ⑲ LOAD MORE BUTTON (simulado)
───────────────────────────────────────── */
(function initLoadMore() {
  const btn = document.getElementById('loadMoreBtn');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const originalHTML = btn.innerHTML;
    btn.innerHTML = `<div class="spinner-border spinner-border-sm me-2" role="status"></div> Cargando…`;
    btn.disabled = true;

    await simulateDelay(1200); // Simula petición a API

    btn.innerHTML = originalHTML;
    btn.disabled  = false;
    btn.style.opacity = '0.4';
    btn.style.cursor  = 'not-allowed';

    showToast('<i class="fa-solid fa-circle-check me-2 text-success"></i>Todas las propiedades están cargadas');
  });
})();

/* ─────────────────────────────────────────
   ⑳ EFECTOS 3D EN CARDS (mousemove tilt)
───────────────────────────────────────── */
(function initCardTilt() {
  document.querySelectorAll('.prop-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top  - rect.height / 2;
      const rotX = -(y / rect.height) * 10;
      const rotY =  (x / rect.width)  * 10;
      card.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-10px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease';
      setTimeout(() => card.style.transition = '', 400);
    });
  });
})();

/* ─────────────────────────────────────────
   ㉑ NEWSLETTER SUBMIT
───────────────────────────────────────── */
(function initNewsletter() {
  const newsletterBtn = document.querySelector('.newsletter-btn');
  const newsletterInput = document.querySelector('.newsletter-input');

  if (!newsletterBtn || !newsletterInput) return;

  newsletterBtn.addEventListener('click', () => {
    const email = newsletterInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailRegex.test(email)) {
      showToast('<i class="fa-solid fa-envelope me-2 text-warning"></i>Ingresa un email válido', true);
      return;
    }

    showToast('<i class="fa-solid fa-circle-check me-2 text-success"></i>¡Suscripción exitosa! Bienvenido.');
    newsletterInput.value = '';
  });
})();

/* ─────────────────────────────────────────
   ㉒ SMOOTH SCROLL LINKS
───────────────────────────────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();

/* ─────────────────────────────────────────
   ㉓ INTERSECTION OBSERVER — Animar hero cards
───────────────────────────────────────── */
(function initObservers() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate__animated', 'animate__fadeInUp');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.cw-stat, .contact-card').forEach(el => observer.observe(el));
})();

/* ─────────────────────────────────────────
   ㉔ INICIALIZACIÓN GENERAL
───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  console.log('🏢 NEXUS SPACES — Sistema inicializado correctamente');
  console.log('📋 Para conectar Google Sheets, configura CONFIG.APPS_SCRIPT_URL en app.js');
  console.log('📄 El código de Google Apps Script está en google-apps-script.gs');
});
// Fecha actual: 02/08/2026 (MM/DD/YYYY)
(() => {
  const form = document.getElementById('contactForm');
  const nombre = document.getElementById('nombre');
  const email = document.getElementById('email');
  const submitBtn = form.querySelector('button[type="submit"]');

  const STORAGE_KEY = 'mi_primer_proyecto_form';
  const ENDPOINT = ''; // Si luego quieres enviar a un backend, pon aquí la URL. Si no, dejar vacío.

  // ---------------- localStorage: guardar, obtener, limpiar ----------------
  function saveToLocal(data) {
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      existing.push({ ...data, submittedAt: new Date().toISOString() });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
      return true;
    } catch (err) {
      console.warn('Error guardando en localStorage:', err);
      return false;
    }
  }

  function getSavedData() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (err) {
      console.warn('Error leyendo localStorage:', err);
      return [];
    }
  }

  function clearSavedData() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (err) {
      console.warn('Error limpiando localStorage:', err);
      return false;
    }
  }
  // -------------------------------------------------------------------------

  function validEmail(value) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(value).toLowerCase());
  }

  function showSuccessToast(text = 'Formulario enviado correctamente') {
    Swal.fire({
      icon: 'success',
      title: text,
      timer: 2200,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });
  }

  function showErrorToast(message = 'Error: completa los campos') {
    Swal.fire({
      icon: 'error',
      title: message,
      timer: 3000,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });
  }

  function validateFields() {
    let ok = true;
    if (!nombre.value.trim()) {
      nombre.classList.add('is-invalid');
      ok = false;
    } else {
      nombre.classList.remove('is-invalid');
      nombre.classList.add('is-valid');
    }

    if (!validEmail(email.value.trim())) {
      email.classList.add('is-invalid');
      ok = false;
    } else {
      email.classList.remove('is-invalid');
      email.classList.add('is-valid');
    }
    return ok;
  }

  async function sendToServer(payload) {
    if (!ENDPOINT) {
      // Sin backend: simular respuesta exitosa
      return new Promise((resolve) => setTimeout(() => resolve({ data: { message: 'Simulado: enviado localmente' } }), 700));
    }
    // Si configuras ENDPOINT, usa Axios (asegúrate de incluir la librería)
    return axios.post(ENDPOINT, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateFields()) {
      showErrorToast();
      return;
    }

    const payload = {
      nombre: nombre.value.trim(),
      email: email.value.trim()
    };

    // Guardar localmente
    const saved = saveToLocal(payload);
    if (!saved) console.warn('No se pudo guardar localmente.');

    // Estado del botón
    submitBtn.disabled = true;
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Enviando...';

    try {
      const response = await sendToServer(payload);

      showSuccessToast(response.data && response.data.message ? response.data.message : 'Formulario enviado correctamente');

      setTimeout(() => {
        form.reset();
        nombre.classList.remove('is-valid');
        email.classList.remove('is-valid');
      }, 500);
    } catch (err) {
      console.error('Error al enviar:', err);
      const msg = (err.response && err.response.data && err.response.data.message)
        ? err.response.data.message
        : 'No se pudo enviar. Intenta nuevamente.';
      showErrorToast(msg);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });

  // Limpieza de validación al escribir
  [nombre, email].forEach((el) => {
    el.addEventListener('input', () => {
      el.classList.remove('is-invalid');
    });
  });

  // Acciones de las tarjetas (ejemplo)
  document.querySelectorAll('.card-action').forEach(btn => {
    btn.addEventListener('click', (ev) => {
      const id = ev.currentTarget.dataset.card;
      Swal.fire({ title: `Acción tarjeta ${id}`, text: 'Ejemplo de acción', icon: 'info' });
    });
  });

  // Exponer utilidades en window para depuración (opcional)
  window.miProyectoStorage = {
    get: getSavedData,
    clear: clearSavedData
  };
})();

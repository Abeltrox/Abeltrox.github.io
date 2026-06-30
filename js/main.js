/**
 * ============================================================
 * PORTAFOLIO PERSONAL – Abel Bonilla García
 * Archivo: main.js
 * ============================================================
 *
 * MÓDULOS:
 *  1. Utilidades DOM
 *  2. Módulo: Header con scroll
 *  3. Módulo: Menú móvil (hamburguesa)
 *  4. Módulo: Cambio de rol dinámico en Hero
 *  5. Módulo: Animaciones de entrada al hacer scroll (IntersectionObserver)
 *  6. Módulo: Barras de habilidades animadas
 *  7. Módulo: Filtro de proyectos
 *  8. Módulo: Validación y "envío" del formulario de contacto
 *  9. Módulo: Actualizar el año en el footer
 * 10. Inicialización: llamar todos los módulos al cargar el DOM
 * ============================================================
 */

'use strict'; // Activa el modo estricto de JS (previene errores silenciosos)


/* ============================================================
   1. UTILIDADES DOM
   Funciones helper para simplificar la selección de elementos.
   Inspirado en la sintaxis de jQuery: $() y $$()
   ============================================================ */

/**
 * Selecciona un único elemento del DOM.
 * @param {string} selector - Selector CSS
 * @param {HTMLElement} [parent=document] - Elemento padre (opcional)
 * @returns {HTMLElement|null}
 */
const $ = (selector, parent = document) => parent.querySelector(selector);

/**
 * Selecciona múltiples elementos del DOM y retorna un Array.
 * @param {string} selector - Selector CSS
 * @param {HTMLElement} [parent=document] - Elemento padre (opcional)
 * @returns {HTMLElement[]}
 */
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];


/* ============================================================
   2. MÓDULO: HEADER CON SCROLL
   Agrega la clase .header--scrolled cuando el usuario hace
   scroll hacia abajo, activando el estilo con sombra del CSS.
   ============================================================ */

/**
 * Inicializa el comportamiento del header al hacer scroll.
 * Usa requestAnimationFrame para no bloquear el hilo principal.
 */
function initHeader() {
  const header = $('#header');
  if (!header) return; // Salida segura si el elemento no existe

  let lastScrollY = 0;
  let ticking = false; // Controla que no se ejecute más de una vez por frame

  /**
   * Actualiza la clase del header según la posición de scroll.
   * Se llama dentro de requestAnimationFrame.
   */
  function updateHeader() {
    if (window.scrollY > 20) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
    ticking = false;
  }

  // Escucha el evento scroll y optimiza con rAF
  window.addEventListener('scroll', () => {
    lastScrollY = window.scrollY;
    if (!ticking) {
      requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }, { passive: true }); // passive: true mejora el rendimiento del scroll
}


/* ============================================================
   3. MÓDULO: MENÚ MÓVIL (HAMBURGUESA)
   Controla la apertura/cierre del menú en dispositivos móviles.
   Maneja accesibilidad: aria-expanded, aria-label, focus trap.
   ============================================================ */

/**
 * Inicializa el menú hamburguesa para móvil.
 */
function initMobileMenu() {
  const btn     = $('#hamburgerBtn');
  const menu    = $('#mobileMenu');
  const links   = $$('.nav__mobile-link');

  if (!btn || !menu) return;

  /**
   * Alterna el estado del menú (abre/cierra).
   */
  function toggleMenu() {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    const newState = !isOpen;

    // Actualizar atributo de accesibilidad
    btn.setAttribute('aria-expanded', String(newState));
    btn.setAttribute('aria-label', newState ? 'Cerrar menú' : 'Abrir menú');

    // Clase visual en el botón (animación de las barras → X)
    btn.classList.toggle('is-open', newState);

    // Mostrar/ocultar el menú
    if (newState) {
      menu.removeAttribute('hidden');
    } else {
      menu.setAttribute('hidden', '');
    }
  }

  // Click en el botón hamburguesa
  btn.addEventListener('click', toggleMenu);

  // Cerrar el menú al hacer click en cualquier link del menú
  links.forEach(link => {
    link.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Abrir menú');
      btn.classList.remove('is-open');
      menu.setAttribute('hidden', '');
    });
  });

  // Cerrar el menú al presionar Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
      toggleMenu();
      btn.focus(); // Devuelve el foco al botón
    }
  });
}


/* ============================================================
   4. MÓDULO: CAMBIO DE ROL DINÁMICO EN HERO
   Rota las palabras "Web", "Full Stack", etc. en el subtítulo
   del hero con una animación de fade suave.
   ============================================================ */

/**
 * Anima el cambio de rol/especialidad en el hero.
 */
function initHeroRoleTyping() {
  const roleEl = $('#heroRole');
  if (!roleEl) return;

  // Lista de roles que se rotan
  const roles = ['Web', 'Full Stack', 'Backend', 'Frontend', 'Autodidacta'];
  let currentIndex = 0;

  /**
   * Cambia al siguiente rol con transición de opacidad.
   */
  function changeRole() {
    // Fade out
    roleEl.style.opacity = '0';
    roleEl.style.transform = 'translateY(-8px)';
    roleEl.style.transition = 'opacity 0.3s ease, transform 0.3s ease';

    // Después del fade out, cambiar el texto y hacer fade in
    setTimeout(() => {
      currentIndex = (currentIndex + 1) % roles.length;
      roleEl.textContent = roles[currentIndex];

      roleEl.style.opacity = '1';
      roleEl.style.transform = 'translateY(0)';
    }, 300);
  }

  // Cambiar el rol cada 2.5 segundos
  setInterval(changeRole, 2500);
}


/* ============================================================
   5. MÓDULO: ANIMACIONES DE ENTRADA (IntersectionObserver)
   Usa la API IntersectionObserver para detectar cuando los
   elementos entran al viewport y aplicar una animación CSS.
   Más eficiente que escuchar el evento scroll.
   ============================================================ */

/**
 * Agrega animaciones de "fade in up" a los elementos cuando
 * entran en el área visible del navegador.
 */
function initScrollAnimations() {
  // Seleccionar todos los elementos que queremos animar
  const animatableSelectors = [
    '.project-card',
    '.skill-category',
    '.contact-method',
    '.info-card',
    '.sobre-mi__text',
  ];

  const elements = $$(animatableSelectors.join(', '));

  // Agregar clase base de animación a todos
  elements.forEach(el => el.classList.add('fade-in-up'));

  /**
   * Configuración del observer:
   * - threshold: 0.1 = se activa cuando el 10% del elemento es visible
   * - rootMargin: adelanta la activación 50px antes de ser visible
   */
  const observerConfig = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px',
  };

  /**
   * Callback que se ejecuta cuando un elemento entra/sale del viewport.
   * @param {IntersectionObserverEntry[]} entries
   */
  const handleIntersection = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // El elemento entró al viewport: activar animación
        entry.target.classList.add('is-visible');
        // Dejar de observar el elemento (la animación solo ocurre una vez)
        observer.unobserve(entry.target);
      }
    });
  };

  const observer = new IntersectionObserver(handleIntersection, observerConfig);

  // Observar cada elemento
  elements.forEach(el => observer.observe(el));
}


/* ============================================================
   6. MÓDULO: BARRAS DE HABILIDADES ANIMADAS
   Anima las barras de progreso desde 0% hasta el nivel real
   (definido en el atributo data-level del HTML).
   La animación se dispara al hacer scroll a la sección.
   ============================================================ */

/**
 * Inicializa la animación de las barras de progreso.
 */
function initSkillBars() {
  const bars = $$('.skill-item__fill');
  if (!bars.length) return;

  let animated = false; // Flag para animar solo una vez

  /**
   * Activa la animación de todas las barras de progreso.
   */
  function animateBars() {
    if (animated) return;
    animated = true;

    bars.forEach((bar, index) => {
      // Leer el nivel desde el atributo data-level del HTML
      const level = bar.getAttribute('data-level') || '0';

      // Delay escalonado para que las barras se animen en secuencia
      setTimeout(() => {
        bar.style.width = `${level}%`;
      }, index * 100); // 100ms de diferencia entre cada barra
    });
  }

  // Observer para la sección de habilidades
  const section = $('#habilidades');
  if (!section) return;

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        animateBars();
        observer.disconnect(); // Dejar de observar
      }
    },
    { threshold: 0.2 } // 20% de la sección visible
  );

  observer.observe(section);
}


/* ============================================================
   7. MÓDULO: FILTRO DE PROYECTOS
   Muestra/oculta las cards de proyectos según la categoría
   seleccionada. Usa data-category y data-filter del HTML.
   ============================================================ */

/**
 * Inicializa los botones de filtro de proyectos.
 */
function initProjectFilter() {
  const filterBtns = $$('.filter-btn');
  const projectCards = $$('.project-card');

  if (!filterBtns.length || !projectCards.length) return;

  /**
   * Aplica el filtro al hacer click en un botón.
   * @param {string} filter - Valor del filtro ('todos', 'web', etc.)
   */
  function applyFilter(filter) {
    projectCards.forEach(card => {
      const category = card.getAttribute('data-category');

      if (filter === 'todos' || category === filter) {
        // Mostrar: quitar clase 'hidden'
        card.classList.remove('hidden');
        // Re-aplicar animación de entrada
        card.classList.remove('is-visible');
        setTimeout(() => card.classList.add('is-visible'), 10);
      } else {
        // Ocultar: agregar clase 'hidden' (el CSS pone display: none)
        card.classList.add('hidden');
      }
    });
  }

  // Listener para cada botón de filtro
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Quitar clase activa de todos los botones
      filterBtns.forEach(b => {
        b.classList.remove('filter-btn--active');
        b.setAttribute('aria-pressed', 'false');
      });

      // Activar el botón clickeado
      btn.classList.add('filter-btn--active');
      btn.setAttribute('aria-pressed', 'true');

      // Aplicar el filtro
      const filter = btn.getAttribute('data-filter');
      applyFilter(filter);
    });
  });
}


/* ============================================================
   8. MÓDULO: VALIDACIÓN Y ENVÍO DEL FORMULARIO
   Valida los campos en el cliente antes de "enviar".
   En producción, conectar con Formspree, EmailJS o un backend.
   ============================================================ */

/**
 * Muestra un error en un campo específico del formulario.
 * @param {HTMLElement} input - El campo input
 * @param {HTMLElement} errorEl - El span de error
 * @param {string} message - Mensaje de error a mostrar
 */
function showFieldError(input, errorEl, message) {
  input.classList.add('is-error');
  errorEl.textContent = message;
}

/**
 * Limpia el error de un campo específico.
 * @param {HTMLElement} input
 * @param {HTMLElement} errorEl
 */
function clearFieldError(input, errorEl) {
  input.classList.remove('is-error');
  errorEl.textContent = '';
}

/**
 * Valida el formulario y simula el envío.
 * Esta función es llamada desde el onclick del botón en el HTML.
 */
function enviarFormulario() {
  // Referencias a los campos y sus elementos de error
  const fields = {
    nombre: {
      input: $('#nombre'),
      error: $('#nombreError'),
      rules: [
        { test: v => v.trim().length >= 2, msg: 'El nombre debe tener al menos 2 caracteres.' },
      ]
    },
    email: {
      input: $('#email'),
      error: $('#emailError'),
      rules: [
        { test: v => v.trim().length > 0, msg: 'El email es requerido.' },
        // Expresión regular para validar formato de email
        { test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: 'Ingresa un email válido.' },
      ]
    },
    asunto: {
      input: $('#asunto'),
      error: $('#asuntoError'),
      rules: [
        { test: v => v.trim().length >= 3, msg: 'El asunto debe tener al menos 3 caracteres.' },
      ]
    },
    mensaje: {
      input: $('#mensaje'),
      error: $('#mensajeError'),
      rules: [
        { test: v => v.trim().length >= 10, msg: 'El mensaje debe tener al menos 10 caracteres.' },
      ]
    }
  };

  let isFormValid = true;

  // Validar cada campo contra sus reglas
  Object.values(fields).forEach(({ input, error, rules }) => {
    if (!input) return;

    clearFieldError(input, error); // Limpiar errores previos
    const value = input.value;

    // Aplicar cada regla hasta encontrar la primera que falle
    for (const rule of rules) {
      if (!rule.test(value)) {
        showFieldError(input, error, rule.msg);
        isFormValid = false;
        break; // Solo mostrar el primer error por campo
      }
    }
  });

  // Si hay errores, hacer scroll al primer campo con error
  if (!isFormValid) {
    const firstError = document.querySelector('.form-input.is-error');
    if (firstError) {
      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstError.focus();
    }
    return;
  }

  // ── Si todo está válido: simular envío ──
  const submitBtn = $('#submitBtn');
  const formSuccess = $('#formSuccess');

  // Deshabilitar botón y mostrar estado de carga
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando... ⏳';
  }

  // Simular latencia de red (1.5 segundos)
  setTimeout(() => {
    // Mostrar mensaje de éxito
    if (formSuccess) {
      formSuccess.removeAttribute('hidden');
    }

    // Restaurar el botón
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar mensaje ✉️';
    }

    // Limpiar todos los campos del formulario
    Object.values(fields).forEach(({ input }) => {
      if (input) input.value = '';
    });

    // Ocultar el mensaje de éxito después de 5 segundos
    setTimeout(() => {
      if (formSuccess) {
        formSuccess.setAttribute('hidden', '');
      }
    }, 5000);

  }, 1500);
}

// Hacer la función global para que el onclick del HTML pueda llamarla
window.enviarFormulario = enviarFormulario;


/* ============================================================
   9. MÓDULO: ACTUALIZAR AÑO EN EL FOOTER
   Inserta el año actual automáticamente en el copyright.
   Así nunca queda desactualizado.
   ============================================================ */

/**
 * Actualiza el elemento del footer con el año actual.
 */
function initFooterYear() {
  const yearEl = $('#footerYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}


/* ============================================================
   10. INICIALIZACIÓN
   Punto de entrada: espera a que el DOM esté listo (DOMContentLoaded)
   y luego inicializa todos los módulos en orden.
   ============================================================ */

/**
 * Función principal que inicializa toda la aplicación.
 */
function init() {
  console.log('🌱 Abel.dev — Portafolio iniciado');

  initHeader();           // Header con sombra en scroll
  initMobileMenu();       // Menú hamburguesa en móvil
  initHeroRoleTyping();   // Cambio de rol dinámico en el hero
  initScrollAnimations(); // Animaciones de entrada al hacer scroll
  initSkillBars();        // Barras de progreso de habilidades
  initProjectFilter();    // Filtro de categorías de proyectos
  initFooterYear();       // Año dinámico en el footer
}

/**
 * Ejecutar init() solo cuando el DOM esté completamente cargado.
 * DOMContentLoaded no espera imágenes, solo el HTML/CSS.
 */
if (document.readyState === 'loading') {
  // El DOM aún se está cargando: esperar el evento
  document.addEventListener('DOMContentLoaded', init);
} else {
  // El DOM ya está listo (script cargado con defer o al final)
  init();
}

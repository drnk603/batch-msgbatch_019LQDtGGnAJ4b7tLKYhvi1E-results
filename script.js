(function() {
  'use strict';

  if (window.__appInit) return;
  window.__appInit = true;

  const state = {
    burgerOpen: false,
    formSubmitting: {}
  };

  function debounce(func, wait) {
    let timeout;
    return function() {
      const context = this;
      const args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(context, args), wait);
    };
  }

  function initBurgerMenu() {
    const toggle = document.querySelector('.navbar-toggler');
    const collapse = document.querySelector('.navbar-collapse');
    const body = document.body;

    if (!toggle || !collapse) return;

    function closeBurger() {
      state.burgerOpen = false;
      collapse.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    }

    function openBurger() {
      state.burgerOpen = true;
      collapse.classList.add('show');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
    }

    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      if (state.burgerOpen) {
        closeBurger();
      } else {
        openBurger();
      }
    });

    const navLinks = collapse.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (state.burgerOpen) closeBurger();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.burgerOpen) {
        closeBurger();
      }
    });

    const resizeHandler = debounce(() => {
      if (window.innerWidth >= 768 && state.burgerOpen) {
        closeBurger();
      }
    }, 150);

    window.addEventListener('resize', resizeHandler);
  }

  function initSmoothScroll() {
    const anchors = document.querySelectorAll('a[href^="#"]');
    
    anchors.forEach(anchor => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href === '#!') return;

      anchor.addEventListener('click', (e) => {
        const targetId = href.substring(1);
        const targetEl = document.getElementById(targetId);
        
        if (targetEl) {
          e.preventDefault();
          const header = document.querySelector('.l-header');
          const headerHeight = header ? header.offsetHeight : 60;
          const targetPos = targetEl.getBoundingClientRect().top + window.pageYOffset - headerHeight;
          
          window.scrollTo({
            top: targetPos,
            behavior: 'smooth'
          });

          if (history.pushState) {
            history.pushState(null, null, '#' + targetId);
          }
        }
      });
    });
  }

  function initActiveMenu() {
    const currentPath = window.location.pathname.replace(/^\/\//, '') || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
      const linkPath = (link.getAttribute('href') || '').replace(/^.?\//, '');
      
      if (currentPath === 'index.html' || currentPath === '') {
        if (linkPath === 'index.html' || linkPath === '' || linkPath === '/') {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        }
      } else {
        if (linkPath && currentPath.includes(linkPath)) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        }
      }
    });
  }

  function initImages() {
    const images = document.querySelectorAll('img');
    
    images.forEach(img => {
      if (!img.hasAttribute('loading') && !img.classList.contains('c-logo__img')) {
        img.setAttribute('loading', 'lazy');
      }

      img.addEventListener('error', function() {
        const placeholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23e0e0e0" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle"%3EBild nicht verfügbar%3C/text%3E%3C/svg%3E';
        img.src = placeholder;
      });
    });
  }

  function showNotification(message, type) {
    let container = document.getElementById('notification-container');
    
    if (!container) {
      container = document.createElement('div');
      container.id = 'notification-container';
      container.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;max-width:350px;';
      document.body.appendChild(container);
    }

    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show`;
    notification.setAttribute('role', 'alert');
    notification.innerHTML = `${message}<button type="button" class="btn-close" aria-label="Schließen"></button>`;
    
    container.appendChild(notification);

    const closeBtn = notification.querySelector('.btn-close');
    closeBtn.addEventListener('click', () => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 150);
    });

    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 150);
    }, 5000);
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePhone(phone) {
    return /^[\+\d\s\-\(\)]{10,20}$/.test(phone);
  }

  function validateName(name) {
    return /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/.test(name);
  }

  function validateMessage(message) {
    return message && message.length >= 10;
  }

  function showFieldError(field, message) {
    const formGroup = field.closest('.c-form__group') || field.closest('.col-md-6') || field.parentElement;
    let errorEl = formGroup.querySelector('.invalid-feedback');
    
    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'invalid-feedback';
      field.parentNode.appendChild(errorEl);
    }
    
    errorEl.textContent = message;
    errorEl.style.display = 'block';
    field.classList.add('is-invalid');
  }

  function clearFieldError(field) {
    const formGroup = field.closest('.c-form__group') || field.closest('.col-md-6') || field.parentElement;
    const errorEl = formGroup.querySelector('.invalid-feedback');
    
    if (errorEl) {
      errorEl.style.display = 'none';
    }
    
    field.classList.remove('is-invalid');
  }

  function validateForm(form) {
    let isValid = true;
    const fields = form.querySelectorAll('input, textarea, select');

    fields.forEach(field => {
      clearFieldError(field);

      if (field.hasAttribute('required') && !field.value.trim()) {
        showFieldError(field, 'Dieses Feld ist erforderlich');
        isValid = false;
        return;
      }

      if (field.type === 'email' && field.value) {
        if (!validateEmail(field.value)) {
          showFieldError(field, 'Bitte geben Sie eine gültige E-Mail-Adresse ein');
          isValid = false;
        }
      }

      if (field.type === 'tel' && field.value) {
        if (!validatePhone(field.value)) {
          showFieldError(field, 'Bitte geben Sie eine gültige Telefonnummer ein');
          isValid = false;
        }
      }

      if ((field.id === 'firstName' || field.id === 'lastName') && field.value) {
        if (!validateName(field.value)) {
          showFieldError(field, 'Bitte geben Sie einen gültigen Namen ein');
          isValid = false;
        }
      }

      if (field.id === 'message' && field.value) {
        if (!validateMessage(field.value)) {
          showFieldError(field, 'Die Nachricht muss mindestens 10 Zeichen lang sein');
          isValid = false;
        }
      }

      if (field.type === 'checkbox' && field.hasAttribute('required') && !field.checked) {
        showFieldError(field, 'Sie müssen diese Bedingung akzeptieren');
        isValid = false;
      }
    });

    return isValid;
  }

  function initForms() {
    const forms = document.querySelectorAll('form');

    forms.forEach(form => {
      const honeypot = document.createElement('input');
      honeypot.type = 'text';
      honeypot.name = 'website';
      honeypot.style.cssText = 'position:absolute;left:-9999px;';
      honeypot.tabIndex = -1;
      honeypot.setAttribute('autocomplete', 'off');
      form.appendChild(honeypot);

      form.addEventListener('submit', (e) => {
        e.preventDefault();

        if (honeypot.value) {
          return;
        }

        if (!validateForm(form)) {
          showNotification('Bitte überprüfen Sie Ihre Eingaben', 'danger');
          return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        const formId = form.id || 'form';

        if (state.formSubmitting[formId]) return;

        state.formSubmitting[formId] = true;
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Wird gesendet...';

        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => {
          if (key !== 'website') {
            data[key] = value;
          }
        });

        setTimeout(() => {
          fetch('/process.php', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
          })
          .then(response => {
            if (!response.ok) throw new Error('Network error');
            return response.json();
          })
          .then(result => {
            if (result.success) {
              showNotification('Vielen Dank! Ihre Nachricht wurde erfolgreich gesendet.', 'success');
              setTimeout(() => {
                window.location.href = 'thank_you.html';
              }, 1500);
            } else {
              showNotification('Es gab einen Fehler. Bitte versuchen Sie es erneut.', 'danger');
            }
          })
          .catch(() => {
            showNotification('Verbindungsfehler. Bitte versuchen Sie es später erneut.', 'danger');
          })
          .finally(() => {
            state.formSubmitting[formId] = false;
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
          });
        }, 500);
      });

      const inputs = form.querySelectorAll('input, textarea, select');
      inputs.forEach(input => {
        input.addEventListener('blur', () => {
          if (input.value) {
            clearFieldError(input);
          }
        });
      });
    });
  }

  function initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            if (link.getAttribute('href') === `#${id}`) {
              navLinks.forEach(l => l.classList.remove('active'));
              link.classList.add('active');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
  }

  function initPrivacyModal() {
    const privacyLinks = document.querySelectorAll('a[href*="privacy"]');

    privacyLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && href.includes('privacy') && !href.startsWith('#')) {
          return;
        }
      });
    });
  }

  function init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        initBurgerMenu();
        initSmoothScroll();
        initActiveMenu();
        initImages();
        initForms();
        initScrollSpy();
        initPrivacyModal();
      });
    } else {
      initBurgerMenu();
      initSmoothScroll();
      initActiveMenu();
      initImages();
      initForms();
      initScrollSpy();
      initPrivacyModal();
    }
  }

  init();
})();
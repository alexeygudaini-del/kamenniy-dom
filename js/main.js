/**
 * ПитонТермо — Отделочные материалы
 * Главный JavaScript файл
 */

(function() {
  'use strict';

  // ===== DOM ELEMENTS =====
  const loader = document.querySelector('.loader');
  const header = document.querySelector('.header');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');
  const mobileMenuClose = document.querySelector('.mobile-menu-close');
  const mobileDropdownToggles = document.querySelectorAll('.mobile-dropdown-toggle');
  const backToTopBtn = document.querySelector('.back-to-top');
  const modal = document.querySelector('.modal');
  const modalClose = document.querySelector('.modal-close');
  const modalTriggers = document.querySelectorAll('[data-modal]');
  const lightbox = document.querySelector('.lightbox');
  const lightboxClose = document.querySelector('.lightbox-close');
  const faqItems = document.querySelectorAll('.faq-item');
  const navItems = document.querySelectorAll('.nav-item');
  const heroSliderDots = document.querySelectorAll('.hero-slider-dot');
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroSliderImgs = document.querySelectorAll('.hero-slider-img');
  const reviewCards = document.querySelectorAll('.review-card');
  const reviewsTrack = document.querySelector('.reviews-track');
  const productThumbs = document.querySelectorAll('.product-thumb');
  const productMainImg = document.querySelector('.product-main-img img');
  const productMainImgContainer = document.querySelector('.product-main-img');
  const calculatorForm = document.querySelector('#calculator-form') || document.querySelector('.calculator-wrapper');
  const contactForms = document.querySelectorAll('.contact-form');
  const callbackForm = document.querySelector('.callback-form');
  const phoneInputs = document.querySelectorAll('input[type="tel"]');
  const fadeElements = document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastFocusedElement = null;
  let mobileMenuTrigger = null;
  let heroTimer = null;

  function readCalculatorState() {
    try {
      const state = JSON.parse(localStorage.getItem('calculatorState') || 'null');
      return state && typeof state === 'object' && !Array.isArray(state) ? state : null;
    } catch (error) {
      try {
        localStorage.removeItem('calculatorState');
      } catch (storageError) {
        // Storage can be unavailable in private browsing.
      }
      return null;
    }
  }

  function saveCalculatorState(state) {
    try {
      localStorage.setItem('calculatorState', JSON.stringify(state));
    } catch (error) {
      // The calculator remains usable when storage is unavailable.
    }
  }

  function setBackgroundInert(isInert) {
    document.querySelectorAll('body > *:not(.modal):not(.lightbox):not(.mobile-menu):not(.mobile-menu-overlay)').forEach(function(element) {
      element.inert = isInert;
    });
  }

  function getFocusableElements(container) {
    return Array.from(container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'))
      .filter(function(element) {
        return !element.closest('[inert]') && element.getClientRects().length > 0;
      });
  }

  function trapFocus(event, container) {
    const focusable = getFocusableElements(container);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function focusWhenVisible(element, container) {
    function focus() {
      if (!container.classList.contains('active')) return;
      if (getComputedStyle(element).visibility === 'visible') {
        element.focus();
      } else {
        requestAnimationFrame(focus);
      }
    }
    requestAnimationFrame(focus);
  }

  function restoreFocus() {
    const target = lastFocusedElement;
    lastFocusedElement = null;
    if (target && target.isConnected && !target.closest('[inert]')) {
      target.focus();
    } else if (hamburger && getComputedStyle(hamburger).display !== 'none') {
      hamburger.focus();
    }
  }

  function scrollBehavior() {
    return reducedMotion.matches ? 'auto' : 'smooth';
  }

  // ===== LOADER =====
  function hideLoader() {
    if (loader) loader.classList.add('hidden');
  }

  if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader, { once: true });
    setTimeout(hideLoader, 3000);
  }

  // ===== HEADER SCROLL =====
  let lastScroll = 0;
  window.addEventListener('scroll', function() {
    const currentScroll = window.pageYOffset;
    
    if (header) {
      if (currentScroll > 50) {
        header.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.12)';
      } else {
        header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.08)';
      }
    }

    // Back to top button
    if (backToTopBtn) {
      if (currentScroll > 500) {
        backToTopBtn.classList.add('show');
      } else {
        backToTopBtn.classList.remove('show');
      }
    }

    lastScroll = currentScroll;
  });

  // ===== BACK TO TOP =====
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function() {
      window.scrollTo({
        top: 0,
        behavior: scrollBehavior()
      });
    });
  }

  // ===== MOBILE MENU =====
  function openMobileMenu() {
    if (mobileMenu && mobileMenuOverlay && hamburger) {
      mobileMenuTrigger = document.activeElement;
      mobileMenu.classList.add('active');
      mobileMenuOverlay.classList.add('active');
      hamburger.classList.add('active');
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'Закрыть меню');
      mobileMenu.setAttribute('aria-modal', 'true');
      mobileMenu.removeAttribute('aria-hidden');
      mobileMenu.inert = false;
      document.body.style.overflow = 'hidden';
      setBackgroundInert(true);
      if (mobileMenuClose) focusWhenVisible(mobileMenuClose, mobileMenu);
    }
  }

  function closeMobileMenu(restore = true) {
    if (mobileMenu && mobileMenuOverlay && hamburger) {
      const wasOpen = mobileMenu.classList.contains('active');
      mobileMenu.classList.remove('active');
      mobileMenuOverlay.classList.remove('active');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Открыть меню');
      mobileMenu.removeAttribute('aria-modal');
      mobileMenu.setAttribute('aria-hidden', 'true');
      mobileMenu.inert = true;
      document.body.style.overflow = '';
      setBackgroundInert(false);
      if (restore && wasOpen && mobileMenuTrigger && mobileMenuTrigger.isConnected) {
        mobileMenuTrigger.focus();
      }
      mobileMenuTrigger = null;
    }
  }

  if (hamburger) {
    hamburger.addEventListener('click', function() {
      if (mobileMenu && mobileMenu.classList.contains('active')) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  if (mobileMenuOverlay) {
    mobileMenuOverlay.addEventListener('click', function() {
      closeMobileMenu();
    });
  }

  if (mobileMenuClose) {
    mobileMenuClose.addEventListener('click', function() {
      closeMobileMenu();
    });
  }

  // Mobile dropdown toggles
  mobileDropdownToggles.forEach(function(toggle) {
    toggle.addEventListener('click', function() {
      const dropdownList = this.nextElementSibling;
      const isOpen = this.getAttribute('aria-expanded') === 'true';
      this.classList.toggle('open', !isOpen);
      this.setAttribute('aria-expanded', String(!isOpen));
      if (dropdownList) {
        dropdownList.classList.toggle('open', !isOpen);
        dropdownList.setAttribute('aria-hidden', String(isOpen));
        dropdownList.inert = isOpen;
      }
    });
  });

  // ===== DESKTOP NAVIGATION DROPDOWN =====
  function closeDesktopDropdowns() {
    navItems.forEach(function(item) {
      item.classList.remove('open');
      const trigger = item.querySelector('.has-dropdown');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
  }

  navItems.forEach(function(item) {
    const dropdown = item.querySelector('.dropdown');
    const trigger = item.querySelector('.has-dropdown');
    if (dropdown && trigger) {
      trigger.addEventListener('click', function(e) {
        e.preventDefault();
        const isOpen = item.classList.toggle('open');
        trigger.setAttribute('aria-expanded', String(isOpen));
      });
      item.addEventListener('focusout', function(e) {
        if (!item.contains(e.relatedTarget)) {
          item.classList.remove('open');
          trigger.setAttribute('aria-expanded', 'false');
        }
      });
    }
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', function(e) {
    if (!e.target.closest('.nav-item')) closeDesktopDropdowns();
  });

  // ===== MODAL =====
  function openModal() {
    if (modal) {
      lastFocusedElement = document.activeElement;
      closeMobileMenu(false);
      modal.classList.add('active');
      modal.removeAttribute('aria-hidden');
      modal.inert = false;
      document.body.style.overflow = 'hidden';
      setBackgroundInert(true);
      if (mobileMenu) mobileMenu.inert = true;
      if (modalClose) focusWhenVisible(modalClose, modal);
    }
  }

  function closeModal() {
    if (modal && modal.classList.contains('active')) {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      modal.inert = true;
      document.body.style.overflow = '';
      setBackgroundInert(false);
      restoreFocus();
    }
  }

  modalTriggers.forEach(function(trigger) {
    trigger.addEventListener('click', function(e) {
      e.preventDefault();
      openModal();
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal || e.target.classList.contains('modal-overlay')) {
        closeModal();
      }
    });
  }

  // Close dialogs on ESC and keep keyboard focus inside the active dialog
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('active')) closeLightbox();
      else if (modal && modal.classList.contains('active')) closeModal();
      else if (mobileMenu && mobileMenu.classList.contains('active')) closeMobileMenu();
      closeDesktopDropdowns();
    }
    if (e.key === 'Tab') {
      if (lightbox && lightbox.classList.contains('active')) trapFocus(e, lightbox);
      else if (modal && modal.classList.contains('active')) trapFocus(e, modal);
      else if (mobileMenu && mobileMenu.classList.contains('active')) trapFocus(e, mobileMenu);
    }
  });

  // ===== LIGHTBOX =====
  function openLightbox(src, alt) {
    if (lightbox) {
      lastFocusedElement = document.activeElement;
      const img = lightbox.querySelector('img');
      if (img) {
        img.src = src;
        img.alt = alt || 'Увеличенное изображение';
      }
      lightbox.classList.add('active');
      lightbox.removeAttribute('aria-hidden');
      lightbox.inert = false;
      document.body.style.overflow = 'hidden';
      setBackgroundInert(true);
      if (lightboxClose) focusWhenVisible(lightboxClose, lightbox);
    }
  }

  function closeLightbox() {
    if (lightbox && lightbox.classList.contains('active')) {
      lightbox.classList.remove('active');
      lightbox.setAttribute('aria-hidden', 'true');
      lightbox.inert = true;
      document.body.style.overflow = '';
      setBackgroundInert(false);
      restoreFocus();
    }
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', function(e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  // Product gallery lightbox
  if (productMainImgContainer) {
    productMainImgContainer.setAttribute('role', 'button');
    productMainImgContainer.setAttribute('tabindex', '0');
    productMainImgContainer.setAttribute('aria-label', 'Увеличить изображение');
    productMainImgContainer.addEventListener('click', function() {
      const img = this.querySelector('img');
      if (img) openLightbox(img.src, img.alt);
    });
    productMainImgContainer.addEventListener('keydown', function(event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.click();
      }
    });
  }

  // Product color and texture selector
  productThumbs.forEach(function(thumb) {
    thumb.addEventListener('click', function() {
      const fullImage = this.dataset.full;
      if (!fullImage || !productMainImg) return;

      productMainImg.src = fullImage;
      productMainImg.alt = this.getAttribute('aria-label') + ', вид на доме';
      productThumbs.forEach(function(item) {
        item.classList.remove('active');
        item.setAttribute('aria-pressed', 'false');
      });
      this.classList.add('active');
      this.setAttribute('aria-pressed', 'true');
    });
  });

  // ===== FAQ ACCORDION =====
  faqItems.forEach(function(item, index) {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (question && answer) {
      const answerId = 'faq-answer-' + (index + 1);
      answer.id = answerId;
      answer.setAttribute('aria-hidden', 'true');
      answer.inert = true;
      question.setAttribute('aria-controls', answerId);
      question.addEventListener('click', function() {
        const isActive = item.classList.contains('active');

        faqItems.forEach(function(otherItem) {
          const otherQuestion = otherItem.querySelector('.faq-question');
          const otherAnswer = otherItem.querySelector('.faq-answer');
          otherItem.classList.remove('active');
          if (otherQuestion) otherQuestion.setAttribute('aria-expanded', 'false');
          if (otherAnswer) {
            otherAnswer.style.maxHeight = '0';
            otherAnswer.setAttribute('aria-hidden', 'true');
            otherAnswer.inert = true;
          }
        });

        if (!isActive) {
          item.classList.add('active');
          question.setAttribute('aria-expanded', 'true');
          answer.style.maxHeight = answer.scrollHeight + 'px';
          answer.setAttribute('aria-hidden', 'false');
          answer.inert = false;
        }
      });
    }
  });

  // ===== HERO SLIDER =====
  let heroCurrentSlide = 0;
  const heroTotalSlides = heroSlides.length || heroSliderImgs.length;

  function heroGoToSlide(index) {
    if (heroSlides.length > 0) {
      heroSlides.forEach(function(slide, i) {
        slide.classList.toggle('active', i === index);
      });
    }
    if (heroSliderImgs.length > 0) {
      heroSliderImgs.forEach(function(img, i) {
        img.classList.toggle('active', i === index);
      });
    }
    heroSliderDots.forEach(function(dot, i) {
      dot.classList.toggle('active', i === index);
      dot.setAttribute('aria-pressed', String(i === index));
    });
    heroCurrentSlide = index;
  }

  function stopHeroSlider() {
    if (heroTimer) {
      clearInterval(heroTimer);
      heroTimer = null;
    }
  }

  function startHeroSlider() {
    stopHeroSlider();
    if (heroTotalSlides > 1 && !reducedMotion.matches && !document.hidden) {
      heroTimer = setInterval(heroNextSlide, 5000);
    }
  }

  function heroNextSlide() {
    const next = (heroCurrentSlide + 1) % heroTotalSlides;
    heroGoToSlide(next);
  }

  heroSliderDots.forEach(function(dot, index) {
    dot.setAttribute('aria-pressed', String(index === 0));
    dot.addEventListener('click', function() {
      heroGoToSlide(index);
      startHeroSlider();
    });
  });

  const hero = document.querySelector('.hero');
  if (hero) {
    hero.addEventListener('mouseenter', stopHeroSlider);
    hero.addEventListener('mouseleave', startHeroSlider);
    hero.addEventListener('focusin', stopHeroSlider);
    hero.addEventListener('focusout', function(event) {
      if (!hero.contains(event.relatedTarget)) startHeroSlider();
    });
  }
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) stopHeroSlider();
    else startHeroSlider();
  });
  reducedMotion.addEventListener('change', startHeroSlider);
  heroGoToSlide(0);
  startHeroSlider();

  // ===== REVIEWS MARQUEE =====
  // Бесконечная лента: дублируем карточки и плавно сдвигаем ленту слева направо (CSS-анимация)
  if (reviewsTrack && reviewCards.length > 0) {
    const marquee = document.createElement('div');
    marquee.className = 'reviews-marquee';
    reviewsTrack.parentNode.insertBefore(marquee, reviewsTrack);
    marquee.appendChild(reviewsTrack);

    const marqueeClone = reviewsTrack.cloneNode(true);
    marqueeClone.classList.add('reviews-track-clone');
    marqueeClone.setAttribute('aria-hidden', 'true');
    marqueeClone.querySelectorAll('img').forEach(function(img) { img.loading = 'eager'; });
    marquee.appendChild(marqueeClone);
  }

  // ===== CALCULATOR =====
  const products = [
    { id: 'thermopanels', name: 'Фасадные термопанели', price: 2800 },

    { id: 'brick-mesh', name: 'Гибкий кирпич', price: 2200 },
    { id: 'board-flex', name: 'Доска из гибкого камня', price: 2400 },
    { id: 'panels-flex', name: 'Панели из гибкого мрамора', price: 4500 },
    { id: 'wallpaper-flex', name: 'Обои из гибкого мрамора', price: 1500 }
  ];

  const services = {
    installation: { name: 'Монтаж', price: 800, per: 'м²' },
    lacquer: { name: 'Покрытие защитным лаком', price: 300, per: 'м²' },
    measurer: { name: 'Выезд замерщика', price: 0, per: 'бесплатно' }
  };

  let calculatorState = {
    product: null,
    area: 0,
    corners: 0,
    slopes: 0,
    services: []
  };

  function normalizeCalculatorState(state) {
    const source = state && typeof state === 'object' ? state : {};
    const product = products.some(function(item) { return item.id === source.product; })
      ? source.product
      : null;
    const area = Number(source.area);
    const corners = Number(source.corners);
    const slopes = Number(source.slopes);
    const selectedServices = Array.isArray(source.services) ? source.services : [];

    return {
      product: product,
      area: Number.isFinite(area) && area > 0 ? Math.min(area, 1000000) : 0,
      corners: Number.isFinite(corners) && corners > 0 ? Math.min(Math.floor(corners), 100000) : 0,
      slopes: Number.isFinite(slopes) && slopes > 0 ? Math.min(Math.floor(slopes), 100000) : 0,
      services: Array.from(new Set(selectedServices.filter(function(id) {
        return typeof id === 'string' && Object.prototype.hasOwnProperty.call(services, id);
      })))
    };
  }

  function calculateTotal(state) {
    const currentState = normalizeCalculatorState(state || calculatorState);
    let total = 0;
    const breakdown = [];
    const product = products.find(function(item) { return item.id === currentState.product; });

    if (product && currentState.area > 0) {
      const productTotal = product.price * currentState.area;
      total += productTotal;
      breakdown.push({
        label: 'Товар: ' + product.name,
        value: currentState.area + ' м² × ' + formatPrice(product.price) + ' ₽/м²',
        total: productTotal
      });
    }

    if (currentState.corners > 0) {
      const cornersTotal = 150 * currentState.corners;
      total += cornersTotal;
      breakdown.push({
        label: 'Угловые элементы',
        value: currentState.corners + ' шт × 150 ₽',
        total: cornersTotal
      });
    }

    if (currentState.slopes > 0) {
      const slopesTotal = 200 * currentState.slopes;
      total += slopesTotal;
      breakdown.push({
        label: 'Откосы',
        value: currentState.slopes + ' шт × 200 ₽',
        total: slopesTotal
      });
    }

    currentState.services.forEach(function(serviceId) {
      const service = services[serviceId];
      const serviceTotal = service.per === 'м²' ? service.price * currentState.area : service.price;
      total += serviceTotal;
      breakdown.push({
        label: service.name,
        value: service.per === 'м²'
          ? currentState.area + ' м² × ' + formatPrice(service.price) + ' ₽/м²'
          : formatPrice(service.price) + ' ₽',
        total: serviceTotal
      });
    });

    return { total: total, breakdown: breakdown };
  }

  function updateCalculatorUI() {
    calculatorState = normalizeCalculatorState(calculatorState);
    const result = calculateTotal(calculatorState);
    const totalLinesContainer = document.querySelector('.total-lines');
    const totalFinalValue = document.querySelector('.total-final-value');

    if (totalLinesContainer) {
      totalLinesContainer.replaceChildren();
      result.breakdown.forEach(function(item) {
        const line = document.createElement('div');
        const label = document.createElement('span');
        const value = document.createElement('span');
        line.className = 'total-line';
        label.className = 'total-label';
        value.className = 'total-value';
        label.textContent = item.label;
        value.textContent = item.value + ' = ' + formatPrice(item.total) + ' ₽';
        line.append(label, value);
        totalLinesContainer.appendChild(line);
      });
    }

    if (totalFinalValue) {
      totalFinalValue.textContent = formatPrice(result.total) + ' ₽';
    }

    saveCalculatorState(calculatorState);
  }

  function formatPrice(num) {
    return Number(num.toFixed(2)).toLocaleString('ru-RU');
  }

  function restoreCalculatorForm() {
    if (!calculatorForm) return;
    const savedState = readCalculatorState();
    const requestedProduct = new URLSearchParams(window.location.search).get('product');
    const state = savedState ? Object.assign({}, savedState) : {};
    if (products.some(function(item) { return item.id === requestedProduct; })) {
      state.product = requestedProduct;
    }
    calculatorState = normalizeCalculatorState(state);

    calculatorForm.querySelectorAll('input[name="product"]').forEach(function(radio) {
      radio.checked = radio.value === calculatorState.product;
      updateProductOptionUI(radio);
    });
    ['area', 'corners', 'slopes'].forEach(function(name) {
      const input = calculatorForm.querySelector('input[name="' + name + '"]');
      if (input) input.value = calculatorState[name] || (name === 'area' ? '' : 0);
    });
    calculatorForm.querySelectorAll('input[name="service"]').forEach(function(checkbox) {
      checkbox.checked = calculatorState.services.includes(checkbox.value);
      updateServiceOptionUI(checkbox);
    });
    updateCalculatorUI();
  }

  // Calculator event listeners
  if (calculatorForm) {
    const productRadios = calculatorForm.querySelectorAll('input[name="product"]');
    const areaInput = calculatorForm.querySelector('input[name="area"]');
    const cornersInput = calculatorForm.querySelector('input[name="corners"]');
    const slopesInput = calculatorForm.querySelector('input[name="slopes"]');
    const serviceCheckboxes = calculatorForm.querySelectorAll('input[name="service"]');

    productRadios.forEach(function(radio) {
      radio.addEventListener('change', function() {
        calculatorState.product = this.value;
        updateProductOptionUI(this);
        updateCalculatorUI();
      });
    });

    if (areaInput) {
      areaInput.addEventListener('input', function() {
        calculatorState.area = this.value === '' ? 0 : Number(this.value);
        updateCalculatorUI();
      });
    }

    if (cornersInput) {
      cornersInput.addEventListener('input', function() {
        calculatorState.corners = this.value === '' ? 0 : Number(this.value);
        updateCalculatorUI();
      });
    }

    if (slopesInput) {
      slopesInput.addEventListener('input', function() {
        calculatorState.slopes = this.value === '' ? 0 : Number(this.value);
        updateCalculatorUI();
      });
    }

    serviceCheckboxes.forEach(function(checkbox) {
      checkbox.addEventListener('change', function() {
        calculatorState.services = Array.from(serviceCheckboxes)
          .filter(function(item) { return item.checked; })
          .map(function(item) { return item.value; });
        updateServiceOptionUI(this);
        updateCalculatorUI();
      });
    });

    const orderBtn = calculatorForm.querySelector('.btn-order');
    if (orderBtn) {
      orderBtn.addEventListener('click', function(e) {
        e.preventDefault();
        calculatorState = normalizeCalculatorState(calculatorState);
        openOrderModal();
      });
    }

    function openOrderModal() {
      let modal = document.getElementById('order-max-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'order-max-modal';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(7,25,50,0.5);display:flex;align-items:center;justify-content:center;padding:16px;z-index:2000;';
        modal.innerHTML = '<div style="background:#fff;border-radius:14px;padding:24px;max-width:420px;width:100%;">' +
          '<h3 style="margin:0 0 10px;font-family:var(--font-heading);">Заказ через MAX</h3>' +
          '<p style="margin:0 0 16px;color:var(--color-text-secondary);">Скачайте расчёт в PDF и прикрепите файл в чат — так мы быстрее всё посчитаем.</p>' +
          '<label style="display:block;margin-bottom:6px;font-size:14px;">Площадь, м² (не менее 1)</label>' +
          '<input type="number" id="order-modal-area" class="form-input" min="1" step="0.1" inputmode="decimal" style="width:100%;margin-bottom:10px;">' +
          '<input type="text" id="order-modal-name" class="form-input" placeholder="Ваше имя" style="width:100%;margin-bottom:10px;">' +
          '<input type="tel" id="order-modal-phone" class="form-input" placeholder="Телефон" style="width:100%;margin-bottom:6px;">' +
          '<p id="order-modal-error" style="display:none;margin:0 0 10px;color:#c0392b;font-size:13px;">Пожалуйста, укажите площадь не менее 1 м², имя и телефон</p>' +
          '<button type="button" class="btn btn-secondary btn-block" id="order-modal-pdf" style="margin-bottom:10px;">Скачать PDF</button>' +
          '<button type="button" class="btn btn-primary btn-block" id="order-modal-max">Скачал, открыть MAX</button>' +
          '<button type="button" class="btn btn-secondary btn-block" id="order-modal-back" style="margin-top:10px;">Вернуться на сайт</button>' +
          '</div>';
        document.body.appendChild(modal);
      }
      modal.querySelector('#order-modal-area').value = calculatorState.area >= 1 ? calculatorState.area : '';
      const cn = document.getElementById('calc-name'), cp = document.getElementById('calc-phone');
      let saved = {};
      try { saved = JSON.parse(localStorage.getItem('contactInfo') || '{}'); } catch (e) {}
      modal.querySelector('#order-modal-name').value = (cn && cn.value.trim()) || saved.name || '';
      modal.querySelector('#order-modal-phone').value = (cp && cp.value.trim()) || saved.phone || '';
      modal.querySelector('#order-modal-error').style.display = 'none';
      modal.querySelector('#order-modal-back').addEventListener('click', function() { modal.style.display = 'none'; });
      document.getElementById('order-modal-pdf').addEventListener('click', printCalcPDF);
      document.getElementById('order-modal-max').addEventListener('click', function() {
        const area = parseFloat(modal.querySelector('#order-modal-area').value);
        const name = modal.querySelector('#order-modal-name').value.trim();
        const phone = modal.querySelector('#order-modal-phone').value.trim();
        if (!(area >= 1) || !name || !phone) {
          modal.querySelector('#order-modal-error').style.display = 'block';
          modal.querySelector('#order-modal-area').focus();
          return;
        }
        calculatorState.area = area;
        saveCalculatorState(calculatorState);
        try { localStorage.setItem('contactInfo', JSON.stringify({ name: name, phone: phone })); } catch (e) {}
        if (cn) cn.value = name;
        if (cp) cp.value = phone;
        modal.style.display = 'none';
        window.open('https://max.ru/join/HVSNo9ZqwvjJZXQ3T0eA9Lp2eTremyPYlhGqXjlCMLs', '_blank');
      });
    }

    function printCalcPDF() {
        const nameInput0 = document.getElementById('calc-name');
        const phoneInput0 = document.getElementById('calc-phone');
        if (!nameInput0.value.trim() || !phoneInput0.value.trim()) {
          let tip = document.getElementById('calc-tip-modal');
          if (!tip) {
            tip = document.createElement('div');
            tip.id = 'calc-tip-modal';
            tip.style.cssText = 'position:fixed;inset:0;background:rgba(7,25,50,0.5);display:flex;align-items:center;justify-content:center;padding:16px;z-index:2000;';
            tip.innerHTML = '<div style="background:#fff;border-radius:14px;padding:24px;max-width:380px;width:100%;text-align:center;">' +
              '<p style="margin:0 0 16px;">Пожалуйста, укажите ваше имя и телефон в полях выше — они попадут в расчёт.</p>' +
              '<button type="button" class="btn btn-primary btn-block" id="calc-tip-ok">Понятно, вернуться к полям</button>' +
              '</div>';
            document.body.appendChild(tip);
            tip.querySelector('#calc-tip-ok').addEventListener('click', function() { tip.style.display = 'none'; nameInput0.focus(); });
          }
          tip.style.display = 'flex';
          return;
        }
        const checked = calculatorForm.querySelector('input[name="product"]:checked');
        const productLabel = checked ? checked.closest('.product-option').querySelector('.product-option-label').textContent : '—';
        const areaInput = calculatorForm.querySelector('input[name="area"]');
        const area = areaInput ? areaInput.value : '';
        const lines = Array.from(document.querySelectorAll('.total-lines *')).map(function(el) { return el.textContent.trim(); }).filter(Boolean);
        const totalEl = document.querySelector('.total-final-value');
        const total = totalEl ? totalEl.textContent : '';
        const nameInput = document.getElementById('calc-name');
        const phoneInput = document.getElementById('calc-phone');
        const customerName = nameInput ? nameInput.value.trim() : '';
        const customerPhone = phoneInput ? phoneInput.value.trim() : '';
        const w = window.open('', '_blank');
        if (!w) { window.alert('Разрешите всплывающие окна, чтобы скачать PDF'); return; }
        w.document.write('<html><head><title>Расчёт — ПитонТермо</title></head><body style="font-family:Arial,sans-serif;padding:40px;max-width:700px;margin:0 auto;">' +
          '<h2>Предварительный расчёт — ПитонТермо</h2>' +
          '<p><b>Товар:</b> ' + productLabel + '</p>' +
          '<p><b>Площадь:</b> ' + (area || '—') + ' м²</p>' +
          (customerName || customerPhone ? '<p><b>Заказчик:</b> ' + (customerName || '—') + (customerPhone ? ', тел. ' + customerPhone : '') + '</p>' : '') +
          '<hr>' +
          lines.map(function(l) { return '<p>' + l + '</p>'; }).join('') +
          '<h3>ИТОГОВАЯ СУММА: ' + total + '</h3>' +
          '<p>Расчёт предварительный. Итоговая стоимость согласовывается после уточнения параметров заказа.</p>' +
          '<p>Телефон: +7 (988) 755-36-10</p></body></html>');
        w.document.close();
        w.print();
        // После скачивания PDF расчёт обнуляется
        calculatorState = { product: null, area: 0, corners: 0, slopes: 0, services: [] };
        try { localStorage.removeItem('calculatorState'); } catch (e) {}
        calculatorForm.querySelectorAll('input[name="product"]').forEach(function(r) { r.checked = false; });
        calculatorForm.querySelectorAll('input[name="service"]').forEach(function(c) { c.checked = false; });
        ['area', 'corners', 'slopes'].forEach(function(name) {
          var input = calculatorForm.querySelector('input[name="' + name + '"]');
          if (input) input.value = name === 'area' ? '' : '0';
        });
        calculatorForm.querySelectorAll('.product-option, .service-option').forEach(function(opt) { opt.classList.remove('selected'); });
        updateCalculatorUI();
    }

    const pdfBtn = document.getElementById('calc-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', printCalcPDF);
    }

    restoreCalculatorForm();
  }

  function updateProductOptionUI(radio) {
    const options = document.querySelectorAll('.product-option');
    options.forEach(function(opt) {
      opt.classList.remove('selected');
    });
    if (radio.checked) {
      radio.closest('.product-option').classList.add('selected');
    }
  }

  function updateServiceOptionUI(checkbox) {
    const option = checkbox.closest('.service-option');
    if (option) {
      option.classList.toggle('selected', checkbox.checked);
    }
  }

  // Load calculator state on order page
  function loadOrderSummary() {
    const orderSummary = document.getElementById('order-summary');
    const orderItems = document.getElementById('order-items');
    const orderTotal = document.getElementById('order-total');
    if (!orderSummary || !orderItems || !orderTotal) return;

    const state = normalizeCalculatorState(readCalculatorState());
    const result = calculateTotal(state);
    const hasOrder = Boolean(state.product && state.area >= 1);
    orderSummary.hidden = !hasOrder;
    orderItems.replaceChildren();

    if (!hasOrder) {
      orderTotal.textContent = '';
      return;
    }

    result.breakdown.forEach(function(item) {
      const row = document.createElement('div');
      const label = document.createElement('span');
      const value = document.createElement('span');
      row.style.cssText = 'display:flex;justify-content:space-between;gap:16px;padding:8px 0;border-bottom:1px solid #E5E2DD;';
      label.style.color = '#555';
      value.style.fontWeight = '500';
      label.textContent = item.label;
      value.textContent = item.value + ' = ' + formatPrice(item.total) + ' ₽';
      row.append(label, value);
      orderItems.appendChild(row);
    });
    orderTotal.textContent = 'ИТОГОВАЯ СУММА: ' + formatPrice(result.total) + ' ₽';

    const subject = document.querySelector('.contact-form select[name="subject"]');
    if (subject) subject.value = 'order';
  }

  // ===== FORM VALIDATION =====
  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  function validatePhone(phone) {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10;
  }

  function showError(input, message) {
    input.classList.add('error');
    const errorEl = input.parentElement.querySelector('.form-error-msg');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('show');
    }
  }

  function clearError(input) {
    input.classList.remove('error');
    const errorEl = input.parentElement.querySelector('.form-error-msg');
    if (errorEl) {
      errorEl.classList.remove('show');
    }
  }

  function validateForm(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('input:not([type="checkbox"]), textarea');

    inputs.forEach(function(input) {
      clearError(input);
      const value = input.value.trim();

      if (input.required && !value) {
        showError(input, 'Это поле обязательно для заполнения');
        isValid = false;
      } else if (input.type === 'email' && value && !validateEmail(value)) {
        showError(input, 'Введите корректный email');
        isValid = false;
      } else if (input.type === 'tel' && value && !validatePhone(value)) {
        showError(input, 'Введите корректный номер телефона');
        isValid = false;
      }
    });

    const checkbox = form.querySelector('input[type="checkbox"][required]');
    if (checkbox) {
      const label = checkbox.closest('.form-checkbox');
      const error = label ? label.querySelector('.form-error-msg') : null;
      if (error) error.remove();
      checkbox.removeAttribute('aria-invalid');
      if (!checkbox.checked) {
        isValid = false;
        checkbox.setAttribute('aria-invalid', 'true');
        if (label) {
          const message = document.createElement('span');
          message.className = 'form-error-msg show';
          message.textContent = 'Необходимо согласие с политикой конфиденциальности';
          label.appendChild(message);
        }
      }
    }

    const firstError = form.querySelector('.error, [aria-invalid="true"]');
    if (firstError) firstError.focus();
    return isValid;
  }

  function getOrderCalculation() {
    if (!document.getElementById('order-summary')) return '';
    const state = normalizeCalculatorState(readCalculatorState());
    if (!state.product || state.area < 1) return '';

    const result = calculateTotal(state);
    const lines = result.breakdown.map(function(item) {
      return item.label + ': ' + item.value + ' = ' + formatPrice(item.total) + ' ₽';
    });
    lines.push('Итого: ' + formatPrice(result.total) + ' ₽');
    return lines.join('\n');
  }

  function showFormStatus(form, message, type) {
    const status = form.querySelector('.form-status');
    if (!status) return;
    status.textContent = message;
    status.className = 'form-status show ' + type;
    status.setAttribute('role', type === 'error' ? 'alert' : 'status');
  }

  async function submitForm(form) {
    const submitButton = form.querySelector('[type="submit"]');
    const originalButtonText = submitButton.textContent;
    const data = new FormData(form);
    const payload = {};
    const subjectLabels = {
      order: 'Оформление заказа',
      consultation: 'Консультация',
      measurement: 'Выезд замерщика',
      cooperation: 'Сотрудничество',
      other: 'Другое'
    };

    data.forEach(function(value, key) {
      if (key !== 'privacy') payload[key] = String(value).trim();
    });

    const product = products.find(function(item) { return item.id === payload.product; });
    if (product) payload.product = product.name;
    if (payload.area) payload.area += ' м²';
    if (payload.subject) payload.subject = subjectLabels[payload.subject] || payload.subject;

    const calculation = getOrderCalculation();
    if (calculation) payload['Предварительный расчёт'] = calculation;
    payload._subject = form.classList.contains('callback-form')
      ? 'Заказ звонка с сайта ПитонТермо'
      : 'Заявка с сайта ПитонТермо' + (payload.subject ? ': ' + payload.subject : '');

    submitButton.disabled = true;
    submitButton.textContent = 'Отправка…';
    form.setAttribute('aria-busy', 'true');
    showFormStatus(form, 'Отправка…', 'pending');

    // Отправка через FormSubmit (интеграцию Telegram нужно подключать только после deploy Worker)
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== 'true') {
        throw new Error(result.message || 'Form submission failed');
      }

      form.reset();
      showFormStatus(form, 'Спасибо! Ваша заявка отправлена. Мы свяжемся с вами в ближайшее время.', 'success');
      if (form.classList.contains('callback-form')) closeModal();
    } catch (error) {
      showFormStatus(form, 'Не удалось отправить заявку. Проверьте подключение к интернету и попробуйте ещё раз или позвоните нам: +7 (988) 735-54-51.', 'error');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
      form.removeAttribute('aria-busy');
    }
  }

  function bindForm(form) {
    form.addEventListener('input', function(event) {
      if (event.target.matches('input, textarea')) clearError(event.target);
    });
    form.addEventListener('change', function(event) {
      if (event.target.type === 'checkbox') {
        const label = event.target.closest('.form-checkbox');
        const error = label ? label.querySelector('.form-error-msg') : null;
        if (error) error.remove();
        event.target.removeAttribute('aria-invalid');
      }
    });
    form.addEventListener('submit', function(event) {
      event.preventDefault();
      if (form.getAttribute('aria-busy') === 'true') return;
      if (validateForm(form)) submitForm(form);
    });
  }

  contactForms.forEach(bindForm);
  if (callbackForm) bindForm(callbackForm);

  // ===== PHONE MASK =====
  phoneInputs.forEach(function(input) {
    input.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '');
      let formatted = '';
      
      if (value.length > 0) {
        if (value[0] === '7' || value[0] === '8') {
          value = value.substring(1);
        }
        
        formatted = '+7';
        if (value.length > 0) {
          formatted += ' (' + value.substring(0, 3);
        }
        if (value.length > 3) {
          formatted += ') ' + value.substring(3, 6);
        }
        if (value.length > 6) {
          formatted += '-' + value.substring(6, 8);
        }
        if (value.length > 8) {
          formatted += '-' + value.substring(8, 10);
        }
      }
      
      e.target.value = formatted;
    });

    input.addEventListener('focus', function(e) {
      if (!e.target.value) {
        e.target.value = '+7 (';
      }
    });

    input.addEventListener('blur', function(e) {
      if (e.target.value === '+7 (' || e.target.value === '+7') {
        e.target.value = '';
      }
    });
  });

  // ===== КНОПКИ: случайная фаза бегущей линии =====
  // Отрицательная задержка — анимация уже «в середине цикла», кнопки не мигают синхронно
  document.querySelectorAll('.btn').forEach(function(btn) {
    btn.style.animationDelay = '-' + (Math.random() * 4).toFixed(2) + 's';
  });

  // ===== SCROLL ANIMATIONS =====
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  fadeElements.forEach(function(el) {
    observer.observe(el);
  });

  // ===== SMOOTH SCROLL =====
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href !== '#') {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          const headerHeight = header ? header.offsetHeight : 0;
          const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      }
    });
  });

  // ===== LAZY LOADING =====
  const lazyImages = document.querySelectorAll('img[data-src]');
  
  const imageObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        imageObserver.unobserve(img);
      }
    });
  }, observerOptions);

  lazyImages.forEach(function(img) {
    imageObserver.observe(img);
  });

  // ===== MAX links: ask name/phone before opening chat =====
  function openContactModal(href) {
    let modal = document.getElementById('contact-max-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'contact-max-modal';
      modal.style.cssText = 'position:fixed;inset:0;background:rgba(7,25,50,0.5);display:flex;align-items:center;justify-content:center;padding:16px;z-index:2000;';
      modal.innerHTML = '<div style="background:#fff;border-radius:14px;padding:24px;max-width:420px;width:100%;position:relative;">' +
        '<button type="button" id="contact-modal-close" aria-label="Закрыть" style="position:absolute;top:10px;right:12px;border:none;background:none;font-size:22px;line-height:1;cursor:pointer;color:#4A5D66;">×</button>' +
        '<h3 style="margin:0 0 10px;font-family:var(--font-heading);">Перед обращением в MAX</h3>' +
        '<p style="margin:0 0 16px;color:var(--color-text-secondary);font-size:14px;">Имя и телефон сохраняются <b>только в вашем браузере</b> на этом устройстве — для удобства, чтобы не вводить повторно. Никуда автоматически они не отправляются: в чат MAX напишите их своим сообщением. Мы их не храним и не передаём третьим лицам.</p>' +
        '<input type="text" id="contact-modal-name" class="form-input" placeholder="Ваше имя" style="width:100%;margin-bottom:10px;">' +
        '<input type="tel" id="contact-modal-phone" class="form-input" placeholder="Телефон" style="width:100%;margin-bottom:16px;">' +
        '<button type="button" class="btn btn-primary btn-block" id="contact-modal-go">Написать в MAX</button>' +
        '<button type="button" class="btn btn-secondary btn-block" id="contact-modal-back" style="margin-top:10px;">Вернуться на сайт</button>' +
        '</div>';
      document.body.appendChild(modal);
      modal.querySelector('#contact-modal-close').addEventListener('click', function() { modal.style.display = 'none'; });
      modal.querySelector('#contact-modal-back').addEventListener('click', function() { modal.style.display = 'none'; });
    }
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('contactInfo') || '{}'); } catch (e) {}
    modal.querySelector('#contact-modal-name').value = saved.name || '';
    modal.querySelector('#contact-modal-phone').value = saved.phone || '';
    modal.style.display = 'flex';
    modal.querySelector('#contact-modal-go').onclick = function() {
      const name = modal.querySelector('#contact-modal-name').value.trim();
      const phone = modal.querySelector('#contact-modal-phone').value.trim();
      if (!name || !phone) { window.alert('Пожалуйста, укажите имя и телефон'); return; }
      try { localStorage.setItem('contactInfo', JSON.stringify({ name: name, phone: phone })); } catch (e) {}
      modal.style.display = 'none';
      window.open(href, '_blank');
    };
  }

  document.addEventListener('click', function(e) {
    const link = e.target.closest('a[href*="max.ru/join"]');
    if (!link) return;
    e.preventDefault();
    openContactModal(link.href);
  });

  // ===== INIT =====
  function init() {
    loadOrderSummary();
    
    // Set active nav link
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
    navLinks.forEach(function(link) {
      const href = link.getAttribute('href');
      if (href && currentPath.includes(href.replace('.html', ''))) {
        link.classList.add('active');
      }
    });

    // Set active dropdown item
    const dropdownLinks = document.querySelectorAll('.dropdown-item, .mobile-dropdown-list a');
    dropdownLinks.forEach(function(link) {
      const href = link.getAttribute('href');
      if (href && currentPath.includes(href.replace('.html', ''))) {
        link.classList.add('active');
      }
    });
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Window resize handler
  let resizeTimer;
  window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
      updateReviewsPerView();
      reviewsGoToSlide(reviewsCurrentSlide);
    }, 250);
  });

  // ===== BRAND HIGHLIGHT =====
  // Подсвечивает «ПитонТермо» акцентным цветом везде, кроме подвала
  function highlightBrand() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function(node) {
        if (node.parentElement && node.parentElement.closest('.footer')) return NodeFilter.FILTER_REJECT;
        return node.textContent.indexOf('ПитонТермо') !== -1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function(node) {
      const span = document.createElement('span');
      span.className = 'brand-highlight';
      span.innerHTML = node.textContent.replace(/ПитонТермо/g, '<span class="brand-word">ПитонТермо</span>');
      node.parentNode.replaceChild(span, node);
    });
  }
  highlightBrand();

})();
/**
 * КАМЕННЫЙ ДОМ — Отделочные материалы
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
  const reviewsDots = document.querySelectorAll('.reviews-dot');
  const reviewsArrows = document.querySelectorAll('.reviews-arrow');
  const reviewsTrack = document.querySelector('.reviews-track');
  const productThumbs = document.querySelectorAll('.product-thumb');
  const productMainImg = document.querySelector('.product-main-img img');
  const productMainImgContainer = document.querySelector('.product-main-img');
  const calculatorForm = document.querySelector('.calculator-wrapper');
  const contactForms = document.querySelectorAll('.contact-form');
  const callbackForm = document.querySelector('.callback-form');
  const phoneInputs = document.querySelectorAll('input[type="tel"]');
  const fadeElements = document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right');

  // ===== LOADER =====
  window.addEventListener('load', function() {
    if (loader) {
      setTimeout(function() {
        loader.classList.add('hidden');
      }, 300);
    }
  });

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
        behavior: 'smooth'
      });
    });
  }

  // ===== MOBILE MENU =====
  function openMobileMenu() {
    if (mobileMenu && mobileMenuOverlay && hamburger) {
      mobileMenu.classList.add('active');
      mobileMenuOverlay.classList.add('active');
      hamburger.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeMobileMenu() {
    if (mobileMenu && mobileMenuOverlay && hamburger) {
      mobileMenu.classList.remove('active');
      mobileMenuOverlay.classList.remove('active');
      hamburger.classList.remove('active');
      document.body.style.overflow = '';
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
    mobileMenuOverlay.addEventListener('click', closeMobileMenu);
  }

  if (mobileMenuClose) {
    mobileMenuClose.addEventListener('click', closeMobileMenu);
  }

  // Mobile dropdown toggles
  mobileDropdownToggles.forEach(function(toggle) {
    toggle.addEventListener('click', function() {
      const dropdownList = this.nextElementSibling;
      this.classList.toggle('open');
      if (dropdownList) {
        dropdownList.classList.toggle('open');
      }
    });
  });

  // ===== DESKTOP NAVIGATION DROPDOWN =====
  navItems.forEach(function(item) {
    const dropdown = item.querySelector('.dropdown');
    if (dropdown) {
      // For touch devices
      item.addEventListener('click', function(e) {
        if (window.innerWidth <= 992) {
          e.preventDefault();
          item.classList.toggle('open');
        }
      });
    }
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', function(e) {
    if (!e.target.closest('.nav-item')) {
      navItems.forEach(function(item) {
        item.classList.remove('open');
      });
    }
  });

  // ===== MODAL =====
  function openModal() {
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal() {
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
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

  // Close modal on ESC
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeModal();
      closeLightbox();
      closeMobileMenu();
    }
  });

  // ===== LIGHTBOX =====
  function openLightbox(src) {
    if (lightbox) {
      const img = lightbox.querySelector('img');
      if (img) {
        img.src = src;
      }
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeLightbox() {
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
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
    productMainImgContainer.addEventListener('click', function() {
      const img = this.querySelector('img');
      if (img) {
        openLightbox(img.src);
      }
    });
  }

  // Product thumbnails
  productThumbs.forEach(function(thumb) {
    thumb.addEventListener('click', function() {
      const img = this.querySelector('img');
      if (img && productMainImg) {
        productMainImg.src = img.src;
        productThumbs.forEach(function(t) {
          t.classList.remove('active');
        });
        this.classList.add('active');
      }
    });
  });

  // ===== FAQ ACCORDION =====
  faqItems.forEach(function(item) {
    const question = item.querySelector('.faq-question');
    if (question) {
      question.addEventListener('click', function() {
        const isActive = item.classList.contains('active');
        
        // Close all items
        faqItems.forEach(function(otherItem) {
          otherItem.classList.remove('active');
          const answer = otherItem.querySelector('.faq-answer');
          if (answer) {
            answer.style.maxHeight = '0';
          }
        });

        // Open clicked item if it wasn't active
        if (!isActive) {
          item.classList.add('active');
          const answer = item.querySelector('.faq-answer');
          if (answer) {
            answer.style.maxHeight = answer.scrollHeight + 'px';
          }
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
    });
    heroCurrentSlide = index;
  }

  function heroNextSlide() {
    const next = (heroCurrentSlide + 1) % heroTotalSlides;
    heroGoToSlide(next);
  }

  heroSliderDots.forEach(function(dot, index) {
    dot.addEventListener('click', function() {
      heroGoToSlide(index);
    });
  });

  // Auto-advance hero slider
  if (heroTotalSlides > 1) {
    setInterval(heroNextSlide, 5000);
  }

  // ===== REVIEWS SLIDER =====
  let reviewsCurrentSlide = 0;
  let reviewsSlidesPerView = 3;
  let reviewsTotalSlides = reviewCards.length;

  function updateReviewsPerView() {
    if (window.innerWidth <= 768) {
      reviewsSlidesPerView = 1;
    } else if (window.innerWidth <= 992) {
      reviewsSlidesPerView = 2;
    } else {
      reviewsSlidesPerView = 3;
    }
  }

  function reviewsGoToSlide(index) {
    if (!reviewsTrack || reviewCards.length === 0) return;
    
    updateReviewsPerView();
    const maxSlide = Math.max(0, reviewsTotalSlides - reviewsSlidesPerView);
    reviewsCurrentSlide = Math.min(Math.max(0, index), maxSlide);
    
    const slideWidth = reviewCards[0].offsetWidth + 30; // width + gap
    reviewsTrack.style.transform = `translateX(-${reviewsCurrentSlide * slideWidth}px)`;
    
    reviewsDots.forEach(function(dot, i) {
      dot.classList.toggle('active', i === reviewsCurrentSlide);
    });
  }

  reviewsArrows.forEach(function(arrow) {
    arrow.addEventListener('click', function() {
      if (this.classList.contains('reviews-arrow-left')) {
        reviewsGoToSlide(reviewsCurrentSlide - 1);
      } else {
        reviewsGoToSlide(reviewsCurrentSlide + 1);
      }
    });
  });

  reviewsDots.forEach(function(dot, index) {
    dot.addEventListener('click', function() {
      reviewsGoToSlide(index);
    });
  });

  // ===== CALCULATOR =====
  const products = [
    { id: 'thermopanels-clinker', name: 'Термопанели с клинкерной плиткой', price: 2800 },
    { id: 'thermopanels-flex', name: 'Термопанели 1200×600 из гибкого мрамора', price: 3200 },
    { id: 'board-flex', name: 'Доска из гибкого камня', price: 1800 },
    { id: 'panels-flex', name: 'Панели 2000×1200 из гибкого мрамора', price: 4500 },
    { id: 'wallpaper-flex', name: 'Обои из гибкого мрамора', price: 1500 },
    { id: 'brick-mesh', name: 'Кирпич на сетке из гибкого мрамора', price: 2200 }
  ];

  const services = {
    installation: { name: 'Монтаж', price: 800, per: 'м²' },
    deliveryStavropol: { name: 'Доставка по Ставрополю', price: 1000, per: 'фикс' },
    deliverySkfo: { name: 'Доставка по СКФО', price: 2500, per: 'фикс' },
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

  function calculateTotal() {
    let total = 0;
    const breakdown = [];

    // Product cost
    if (calculatorState.product && calculatorState.area > 0) {
      const product = products.find(p => p.id === calculatorState.product);
      if (product) {
        const productTotal = product.price * calculatorState.area;
        total += productTotal;
        breakdown.push({
          label: `Товар: ${product.name}`,
          value: `${calculatorState.area} м² × ${formatPrice(product.price)} ₽/м²`,
          total: productTotal
        });
      }
    }

    // Corners
    if (calculatorState.corners > 0) {
      const cornersTotal = 150 * calculatorState.corners;
      total += cornersTotal;
      breakdown.push({
        label: 'Угловые элементы',
        value: `${calculatorState.corners} шт × 150 ₽`,
        total: cornersTotal
      });
    }

    // Slopes
    if (calculatorState.slopes > 0) {
      const slopesTotal = 200 * calculatorState.slopes;
      total += slopesTotal;
      breakdown.push({
        label: 'Откосы',
        value: `${calculatorState.slopes} шт × 200 ₽`,
        total: slopesTotal
      });
    }

    // Services
    calculatorState.services.forEach(function(serviceId) {
      const service = services[serviceId];
      if (service) {
        let serviceTotal;
        if (service.per === 'м²') {
          serviceTotal = service.price * calculatorState.area;
        } else {
          serviceTotal = service.price;
        }
        total += serviceTotal;
        breakdown.push({
          label: service.name,
          value: service.per === 'м²' 
            ? `${calculatorState.area} м² × ${formatPrice(service.price)} ₽/м²`
            : formatPrice(service.price) + ' ₽',
          total: serviceTotal
        });
      }
    });

    return { total, breakdown };
  }

  function updateCalculatorUI() {
    const { total, breakdown } = calculateTotal();
    
    const totalLinesContainer = document.querySelector('.total-lines');
    const totalFinalValue = document.querySelector('.total-final-value');
    
    if (totalLinesContainer) {
      totalLinesContainer.innerHTML = '';
      breakdown.forEach(function(item) {
        const line = document.createElement('div');
        line.className = 'total-line';
        line.innerHTML = `
          <span class="total-label">${item.label}</span>
          <span class="total-value">${item.value} = ${formatPrice(item.total)} ₽</span>
        `;
        totalLinesContainer.appendChild(line);
      });
    }

    if (totalFinalValue) {
      totalFinalValue.textContent = formatPrice(total) + ' ₽';
    }

    // Save to localStorage
    localStorage.setItem('calculatorState', JSON.stringify({
      ...calculatorState,
      total,
      breakdown
    }));
  }

  function formatPrice(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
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
        calculatorState.area = parseFloat(this.value) || 0;
        updateCalculatorUI();
      });
    }

    if (cornersInput) {
      cornersInput.addEventListener('input', function() {
        calculatorState.corners = parseInt(this.value) || 0;
        updateCalculatorUI();
      });
    }

    if (slopesInput) {
      slopesInput.addEventListener('input', function() {
        calculatorState.slopes = parseInt(this.value) || 0;
        updateCalculatorUI();
      });
    }

    serviceCheckboxes.forEach(function(checkbox) {
      checkbox.addEventListener('change', function() {
        if (this.checked) {
          calculatorState.services.push(this.value);
        } else {
          const index = calculatorState.services.indexOf(this.value);
          if (index > -1) {
            calculatorState.services.splice(index, 1);
          }
        }
        updateServiceOptionUI(this);
        updateCalculatorUI();
      });
    });

    // Order button
    const orderBtn = calculatorForm.querySelector('.btn-order');
    if (orderBtn) {
      orderBtn.addEventListener('click', function(e) {
        e.preventDefault();
        const state = JSON.parse(localStorage.getItem('calculatorState') || '{}');
        if (state.total && state.total > 0) {
          window.location.href = 'order.html';
        } else {
          alert('Пожалуйста, выберите товар и укажите площадь');
        }
      });
    }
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
    const orderItems = document.getElementById('order-items');
    const orderTotal = document.getElementById('order-total');
    
    if (orderItems || orderTotal) {
      const state = JSON.parse(localStorage.getItem('calculatorState') || '{}');
      
      if (orderItems && state.breakdown && state.breakdown.length > 0) {
        orderItems.innerHTML = '';
        state.breakdown.forEach(function(item) {
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #E5E2DD;';
          row.innerHTML = `
            <span style="color:#555;">${item.label}</span>
            <span style="font-weight:500;">${item.value} = ${formatPrice(item.total)} ₽</span>
          `;
          orderItems.appendChild(row);
        });
      } else if (orderItems) {
        orderItems.innerHTML = '<p style="color:#888;text-align:center;">Нет данных о заказе. Воспользуйтесь <a href="calculator.html" style="color:var(--color-accent);">калькулятором</a>.</p>';
      }
      
      if (orderTotal && state.total) {
        orderTotal.textContent = 'ИТОГОВАЯ СУММА: ' + formatPrice(state.total) + ' ₽';
      } else if (orderTotal) {
        orderTotal.textContent = 'ИТОГОВАЯ СУММА: 0 ₽';
      }
    }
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
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    
    inputs.forEach(function(input) {
      clearError(input);
      
      if (!input.value.trim()) {
        showError(input, 'Это поле обязательно для заполнения');
        isValid = false;
      } else if (input.type === 'email' && !validateEmail(input.value)) {
        showError(input, 'Введите корректный email');
        isValid = false;
      } else if (input.type === 'tel' && !validatePhone(input.value)) {
        showError(input, 'Введите корректный номер телефона');
        isValid = false;
      }
    });

    const checkbox = form.querySelector('input[type="checkbox"][required]');
    if (checkbox && !checkbox.checked) {
      isValid = false;
      alert('Необходимо согласие с политикой конфиденциальности');
    }

    return isValid;
  }

  contactForms.forEach(function(form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      if (validateForm(this)) {
        const successEl = this.querySelector('.form-success');
        if (successEl) {
          successEl.classList.add('show');
        }
        this.reset();
        
        setTimeout(function() {
          if (successEl) {
            successEl.classList.remove('show');
          }
        }, 5000);
      }
    });
  });

  if (callbackForm) {
    callbackForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      if (validateForm(this)) {
        alert('Спасибо! Мы перезвоним вам в ближайшее время.');
        this.reset();
        closeModal();
      }
    });
  }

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

})();
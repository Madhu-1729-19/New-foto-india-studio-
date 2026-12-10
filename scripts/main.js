/* ==========================================================================
   NEW FOTO INDIA COLOR LAB STUDIO — STAGE 2 MOTION & INTERACTION SYSTEM
   - Lenis Smooth Scroll synchronised with GSAP ScrollTrigger
   - Transparent-to-ivory sticky header transition
   - Section-by-section restrained editorial scroll reveals
   - Gallery Lightbox, Reviews Carousel, Cart micro-feedback
   - Full prefers-reduced-motion + manual no-animations accessibility toggle
   ========================================================================== */

(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var navToggle = document.querySelector('.nav-toggle');
  var mobileMenu = document.querySelector('.mobile-menu');
  var cartCountEl = document.querySelector('.nav-cart-count');
  var motionToggleBtn = document.getElementById('motion-toggle');
  var cartCount = 0;

  var openingIntro = document.getElementById('opening-intro');
  var openingVideo = document.getElementById('opening-intro-video');

  if (openingIntro && openingVideo) {
    var introDismissed = false;
    var introTimer = 0;
    var introFailSafe = 0;

    function dismissOpeningIntro() {
      if (introDismissed) return;
      introDismissed = true;
      window.clearTimeout(introTimer);
      window.clearTimeout(introFailSafe);
      openingVideo.pause();
      openingIntro.classList.add('is-exiting');
      window.setTimeout(function () {
        if (openingIntro.parentNode) openingIntro.parentNode.removeChild(openingIntro);
      }, 750);
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dismissOpeningIntro();
    } else {
      openingVideo.muted = true;
      openingVideo.volume = 0;
      openingVideo.addEventListener('playing', function () {
        if (!introTimer) introTimer = window.setTimeout(dismissOpeningIntro, 6000);
      }, { once: true });
      openingVideo.addEventListener('error', dismissOpeningIntro, { once: true });
      introFailSafe = window.setTimeout(dismissOpeningIntro, 10000);

      var openingPlayback = openingVideo.play();
      if (openingPlayback && typeof openingPlayback.catch === 'function') {
        openingPlayback.catch(dismissOpeningIntro);
      }
    }
  }

  /* ------------------------------------------------------------------------
     1. REDUCED MOTION & ACCESSIBILITY PREFERENCE
     ------------------------------------------------------------------------ */
  var STORAGE_KEY = 'nfi-no-animations';
  var mediaReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var manualNoMotion = false;

  try {
    manualNoMotion = window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch (e) {
    manualNoMotion = false;
  }

  function isMotionDisabled() {
    return manualNoMotion || mediaReduceMotion.matches;
  }

  function applyMotionPreferenceUI() {
    var disabled = isMotionDisabled();
    document.documentElement.classList.toggle('no-animations', disabled);
    if (motionToggleBtn) {
      motionToggleBtn.setAttribute('aria-pressed', disabled ? 'true' : 'false');
      motionToggleBtn.textContent = disabled ? 'Animations: Off' : 'Animations: On';
    }
  }

  applyMotionPreferenceUI();

  /* ------------------------------------------------------------------------
     2. STICKY TRANSPARENT -> WARM IVORY HEADER
     ------------------------------------------------------------------------ */
  function updateHeaderScroll(scrollPos) {
    if (!header) return;
    var y = typeof scrollPos === 'number' ? scrollPos : window.scrollY || window.pageYOffset;
    if (y > 36) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }

  window.addEventListener('scroll', function () {
    updateHeaderScroll();
  }, { passive: true });
  updateHeaderScroll();

  /* ------------------------------------------------------------------------
     3. MOBILE NAVIGATION DRAWER
     ------------------------------------------------------------------------ */
  function closeMobileMenu() {
    if (!mobileMenu || !navToggle) return;
    mobileMenu.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      var isOpen = mobileMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        closeMobileMenu();
        navToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && mobileMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. CART MICRO-FEEDBACK
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-add-to-cart]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      cartCount += 1;
      if (cartCountEl) {
        cartCountEl.textContent = String(cartCount);
        cartCountEl.classList.remove('is-bumped');
        void cartCountEl.offsetWidth;
        cartCountEl.classList.add('is-bumped');
        window.setTimeout(function () {
          cartCountEl.classList.remove('is-bumped');
        }, 260);
      }

      var originalLabel = btn.getAttribute('data-original-label') || btn.textContent.trim();
      btn.setAttribute('data-original-label', originalLabel);
      btn.textContent = 'Added to Cart';
      window.setTimeout(function () {
        btn.textContent = originalLabel;
      }, 1400);
    });
  });

  /* ------------------------------------------------------------------------
     5. ACCESSIBLE GALLERY LIGHTBOX (Section G)
     ------------------------------------------------------------------------ */
  var lightbox = document.getElementById('gallery-lightbox');
  var lightboxTriggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox-src]'));
  var lightboxIndex = 0;
  var lastFocusedTrigger = null;

  if (lightbox && lightboxTriggers.length) {
    var lbImg = lightbox.querySelector('.gallery-lightbox__img');
    var lbCaption = lightbox.querySelector('.gallery-lightbox__caption');
    var lbClose = lightbox.querySelector('.gallery-lightbox__close');
    var lbPrev = lightbox.querySelector('.gallery-lightbox__nav--prev');
    var lbNext = lightbox.querySelector('.gallery-lightbox__nav--next');

    function renderLightboxSlide(index) {
      lightboxIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
      var item = lightboxTriggers[lightboxIndex];
      if (lbImg) {
        lbImg.src = item.getAttribute('data-lightbox-src') || '';
        lbImg.alt = item.getAttribute('data-lightbox-alt') || '';
      }
      if (lbCaption) {
        lbCaption.innerHTML = item.getAttribute('data-lightbox-caption') || '';
      }
    }

    function openLightbox(index, triggerEl) {
      lastFocusedTrigger = triggerEl || null;
      renderLightboxSlide(index);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocusedTrigger) {
        lastFocusedTrigger.focus();
      }
    }

    lightboxTriggers.forEach(function (trigger, index) {
      trigger.addEventListener('click', function () {
        openLightbox(index, trigger);
      });
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { renderLightboxSlide(lightboxIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { renderLightboxSlide(lightboxIndex + 1); });

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (!lightbox.classList.contains('is-open')) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') renderLightboxSlide(lightboxIndex - 1);
      if (event.key === 'ArrowRight') renderLightboxSlide(lightboxIndex + 1);
    });
  }

  /* Scroll position drives the customer gallery spiral. */
  (function initCustomerGalleryVortex() {
    var section = document.querySelector('[data-gallery-vortex]');
    if (!section) return;
    var stage = section.querySelector('.gallery-vortex__stage');
    var cards = Array.prototype.slice.call(section.querySelectorAll('[data-vortex-card]'));
    var counter = section.querySelector('[data-vortex-counter]');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var position = 0;
    var target = 0;
    var raf = 0;
    var active = true;

    function clamp(value,min,max) { return Math.max(min,Math.min(max,value)); }
    function render() {
      raf = 0;
      var bounds = section.getBoundingClientRect();
      var runway = Math.max(1, section.offsetHeight - window.innerHeight);
      target = clamp((-bounds.top / runway) * (cards.length - 1), 0, cards.length - 1);
      if (reduced) position = target;
      else position += (target - position) * .13;

      var nearest = Math.round(position);
      cards.forEach(function(card,index) {
        var delta = index - position;
        var distance = Math.abs(delta);
        var theta = delta * .68;
        var x = Math.sin(theta) * 21 + delta * 14;
        var y = -Math.sin(theta) * 10 - distance * 2;
        var z = -distance * 190;
        var rotate = delta * -13;
        var scale = Math.max(.56,1 - distance * .105);
        var opacity = Math.max(.12,1 - distance * .28);
        card.style.transform = 'translate3d(calc(-50% + '+x+'%),calc(-50% + '+y+'%),'+z+'px) rotateY('+rotate+'deg) rotateZ('+(delta * -1.5)+'deg) scale('+scale+')';
        card.style.opacity = String(opacity);
        card.style.zIndex = String(100 - Math.round(distance * 10));
        card.style.pointerEvents = distance < 1.65 ? 'auto' : 'none';
        card.setAttribute('aria-current', index === nearest ? 'true' : 'false');
      });
      if (counter) counter.textContent = String(nearest+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
      if (!reduced && active && Math.abs(target-position) > .002) raf = window.requestAnimationFrame(render);
    }
    function schedule() { if (!raf && active) raf = window.requestAnimationFrame(render); }
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    stage.addEventListener('keydown',function(event) {
      var direction = 0;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === 'PageDown') direction = 1;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp' || event.key === 'PageUp') direction = -1;
      if (!direction) return;
      event.preventDefault();
      var nextIndex = clamp(Math.round(target)+direction,0,cards.length-1);
      var destination = section.offsetTop + nextIndex * window.innerHeight * .46;
      window.scrollTo({top:destination,behavior:reduced?'auto':'smooth'});
    });
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function(entries) {
        active = !!entries[0].isIntersecting;
        if (active) schedule();
        else if (raf) { window.cancelAnimationFrame(raf); raf=0; }
      },{rootMargin:'100px'});
      observer.observe(section);
    }
    schedule();
  })();

  /* ------------------------------------------------------------------------
     BEST SELLER SELECTOR (photo products, Aero Drift inspired motion)
     ------------------------------------------------------------------------ */
  (function initBestSellerSelector() {
    var selector = document.querySelector('[data-product-selector]');
    if (!selector) return;

    var slides = Array.prototype.slice.call(selector.querySelectorAll('[data-product-slide]'));
    var thumbs = Array.prototype.slice.call(selector.querySelectorAll('[data-product-thumb]'));
    var prev = selector.querySelector('[data-product-prev]');
    var next = selector.querySelector('[data-product-next]');
    var backdrop = selector.querySelector('.product-selector__backdrop');
    var current = 0;
    var busy = false;
    var queued = null;
    var wheelLast = 0;
    var wheelDirection = 0;
    var autoplayTimer = null;
    var autoplayStart = null;
    var autoplayStopped = false;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pointerStart = null;

    function stopAutoplay() {
      autoplayStopped = true;
      if (autoplayTimer) window.clearInterval(autoplayTimer);
      if (autoplayStart) window.clearTimeout(autoplayStart);
      autoplayTimer = null;
      autoplayStart = null;
    }

    function setCurrent(index) {
      current = index;
      selector.closest('#best-sellers').setAttribute('data-product-current', String(index));
      if (backdrop && slides[index]) backdrop.textContent = slides[index].getAttribute('data-product-short') || '';
      thumbs.forEach(function (thumb, thumbIndex) {
        var selected = thumbIndex === index;
        thumb.classList.toggle('is-selected', selected);
        thumb.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
    }

    function showSlide(index, automatic) {
      index = Math.max(0, Math.min(slides.length - 1, index));
      if (index === current || !slides[index]) return;
      if (busy) { queued = index; return; }

      var oldIndex = current;
      var oldSlide = slides[oldIndex];
      var newSlide = slides[index];
      var direction = index > oldIndex ? 1 : -1;
      var section = selector.closest('#best-sellers');
      var startClass = 'is-entering';

      if (!automatic) stopAutoplay();
      busy = true;
      section.setAttribute('data-product-direction', direction > 0 ? 'next' : 'previous');
      oldSlide.classList.remove('is-current');
      oldSlide.classList.add('is-leaving');
      oldSlide.setAttribute('aria-hidden', 'true');
      newSlide.hidden = false;
      newSlide.removeAttribute('aria-hidden');

      if (reduced) {
        oldSlide.hidden = true;
        oldSlide.classList.remove('is-leaving');
        newSlide.classList.add('is-current');
        setCurrent(index);
        busy = false;
        return;
      }

      newSlide.classList.add(startClass);
      void newSlide.offsetWidth;
      setCurrent(index);

      window.setTimeout(function () {
        oldSlide.hidden = true;
        oldSlide.classList.remove('is-leaving');
      }, 380);

      window.setTimeout(function () {
        newSlide.classList.remove(startClass);
        newSlide.classList.add('is-current');
        busy = false;
        if (queued !== null) {
          var queuedIndex = queued;
          queued = null;
          if (queuedIndex !== current) showSlide(queuedIndex);
        }
      }, 1220);
    }

    function step(direction) { showSlide(current + direction); }

    if (prev) prev.addEventListener('click', function () { stopAutoplay(); step(-1); });
    if (next) next.addEventListener('click', function () { stopAutoplay(); step(1); });
    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        stopAutoplay();
        showSlide(Number(thumb.getAttribute('data-product-thumb')));
      });
    });

    selector.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') { event.preventDefault(); stopAutoplay(); step(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); stopAutoplay(); step(1); }
    });

    selector.addEventListener('wheel', function (event) {
      var delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (Math.abs(delta) < 4) return;
      event.preventDefault();
      event.stopPropagation();
      stopAutoplay();
      var now = Date.now();
      var direction = delta > 0 ? 1 : -1;
      if (now - wheelLast > 260 || direction !== wheelDirection) {
        step(direction);
        wheelDirection = direction;
      }
      wheelLast = now;
    }, { passive: false });

    selector.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'touch') pointerStart = { x: event.clientX, y: event.clientY };
    });
    selector.addEventListener('pointerup', function (event) {
      if (!pointerStart) return;
      var dx = event.clientX - pointerStart.x;
      var dy = event.clientY - pointerStart.y;
      pointerStart = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
        stopAutoplay();
        step(dx < 0 ? 1 : -1);
      }
    });

    document.addEventListener('pointerdown', stopAutoplay, { once: true });
    document.addEventListener('keydown', stopAutoplay, { once: true });
    window.addEventListener('scroll', stopAutoplay, { once: true, passive: true });

    if (!reduced) {
      autoplayStart = window.setTimeout(function () {
        if (autoplayStopped) return;
        autoplayTimer = window.setInterval(function () {
          var nextIndex = current === slides.length - 1 ? 0 : current + 1;
          showSlide(nextIndex, true);
        }, 4200);
      }, 6500);
    }
  })();

  /* ------------------------------------------------------------------------
     6. CUSTOMER REVIEWS CAROUSEL (Section I — calm, readable transitions)
     ------------------------------------------------------------------------ */
  var reviewCards = Array.prototype.slice.call(document.querySelectorAll('[data-review-page]'));
  var reviewDots = Array.prototype.slice.call(document.querySelectorAll('[data-review-dot]'));
  var reviewsPrev = document.getElementById('reviews-prev');
  var reviewsNext = document.getElementById('reviews-next');
  var reviewsSection = document.getElementById('reviews');
  var currentReviewPage = 0;
  var totalReviewPages = reviewDots.length || 1;
  var reviewTimer = null;

  function showReviewPage(pageIndex) {
    currentReviewPage = (pageIndex + totalReviewPages) % totalReviewPages;
    reviewCards.forEach(function (card) {
      var cardPage = Number(card.getAttribute('data-review-page'));
      if (cardPage === currentReviewPage) {
        card.classList.remove('is-hidden');
        if (!isMotionDisabled()) {
          card.classList.add('is-entering');
          window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
              card.classList.remove('is-entering');
            });
          });
        }
      } else {
        card.classList.add('is-hidden');
        card.classList.remove('is-entering');
      }
    });

    reviewDots.forEach(function (dot, idx) {
      dot.classList.toggle('is-active', idx === currentReviewPage);
    });
  }

  function stopReviewAutoplay() {
    if (reviewTimer) {
      window.clearInterval(reviewTimer);
      reviewTimer = null;
    }
  }

  function startReviewAutoplay() {
    stopReviewAutoplay();
    if (isMotionDisabled() || totalReviewPages < 2) return;
    reviewTimer = window.setInterval(function () {
      showReviewPage(currentReviewPage + 1);
    }, 7500);
  }

  if (reviewCards.length) {
    if (reviewsPrev) {
      reviewsPrev.addEventListener('click', function () {
        showReviewPage(currentReviewPage - 1);
        startReviewAutoplay();
      });
    }
    if (reviewsNext) {
      reviewsNext.addEventListener('click', function () {
        showReviewPage(currentReviewPage + 1);
        startReviewAutoplay();
      });
    }
    reviewDots.forEach(function (dot, idx) {
      dot.addEventListener('click', function () {
        showReviewPage(idx);
        startReviewAutoplay();
      });
    });

    if (reviewsSection) {
      reviewsSection.addEventListener('mouseenter', stopReviewAutoplay);
      reviewsSection.addEventListener('mouseleave', startReviewAutoplay);
      reviewsSection.addEventListener('focusin', stopReviewAutoplay);
      reviewsSection.addEventListener('focusout', startReviewAutoplay);
    }

    startReviewAutoplay();
  }

  /* ------------------------------------------------------------------------
     7. LENIS SMOOTH SCROLL + GSAP SCROLLTRIGGER MOTION ENGINE
     ------------------------------------------------------------------------ */
  var lenisInstance = null;
  var tickerCallback = null;
  var mmContext = null;

  function destroyMotionEngine() {
    if (mmContext && typeof mmContext.revert === 'function') {
      mmContext.revert();
      mmContext = null;
    }

    if (window.ScrollTrigger) {
      window.ScrollTrigger.getAll().forEach(function (trigger) {
        trigger.kill();
      });
    }

    if (tickerCallback && window.gsap) {
      window.gsap.ticker.remove(tickerCallback);
      tickerCallback = null;
    }

    if (lenisInstance) {
      lenisInstance.destroy();
      lenisInstance = null;
    }

    if (window.gsap) {
      window.gsap.set(
        '.hero__eyebrow, .hero__title, .hero__subtitle, .hero__actions, ' +
        '#brand-intro .eyebrow, #brand-intro .brand-intro__title, #brand-intro .brand-intro__text, #brand-intro .brand-intro__meta, #brand-intro .brand-intro__cta, #brand-intro .brand-intro__media, ' +
        '.collection-card, .product-card, ' +
        '.custom-experience__visual, .custom-experience__body > *, .personalise-step, .personalise-steps__line, ' +
        '.service-card, .services-showcase__figure, .services-showcase__figure img, .lab-workflow__step, .lab-workflow__line, ' +
        '.trust-item, .masonry-gallery__item, ' +
        '.final-cta__bg, .final-cta__content > *, .final-cta__rule, .site-footer .container',
        { clearProps: 'all' }
      );
    }
  }

  function initMotionEngine() {
    destroyMotionEngine();

    if (isMotionDisabled()) {
      stopReviewAutoplay();
      return;
    }

    var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
    var hasLenis = typeof window.Lenis !== 'undefined';

    if (hasLenis) {
      lenisInstance = new window.Lenis({
        duration: 1.15,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        touchMultiplier: 1.4
      });

      lenisInstance.on('scroll', function (e) {
        updateHeaderScroll(e.scroll);
        if (hasGsap) {
          window.ScrollTrigger.update();
        }
      });

      if (hasGsap) {
        tickerCallback = function (time) {
          if (lenisInstance) lenisInstance.raf(time * 1000);
        };
        window.gsap.ticker.add(tickerCallback);
        window.gsap.ticker.lagSmoothing(0);
      } else {
        (function nativeLenisRaf(time) {
          if (!lenisInstance) return;
          lenisInstance.raf(time);
          window.requestAnimationFrame(nativeLenisRaf);
        })(performance.now());
      }
    }

    if (!hasGsap) return;

    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    // The image-only hero needs no text entrance animation.

    mmContext = gsap.matchMedia();

    mmContext.add({
      isDesktop: '(min-width: 1024px)',
      isTablet: '(min-width: 641px) and (max-width: 1023px)',
      isMobile: '(max-width: 640px)'
    }, function (context) {
      var cond = context.conditions;
      var moveY = cond.isMobile ? 12 : 20;
      var revealDur = cond.isMobile ? 0.6 : 0.72;

      // SECTION A — Brand Introduction
      var introTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#brand-intro',
          start: 'top 80%',
          once: true
        }
      });

      introTl
        .from('#brand-intro .brand-intro__media', {
          clipPath: cond.isMobile ? 'inset(0% 0% 0% 0%)' : 'inset(8% 0% 0% 0%)',
          y: moveY,
          opacity: 0,
          duration: 0.85,
          ease: 'power2.out',
          clearProps: 'clipPath,transform,opacity'
        }, 0)
        .from('#brand-intro .eyebrow, #brand-intro .brand-intro__title', {
          y: moveY,
          opacity: 0,
          duration: revealDur,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }, 0.06)
        .from('#brand-intro .brand-intro__text, #brand-intro .brand-intro__meta, #brand-intro .brand-intro__cta', {
          y: moveY * 0.75,
          opacity: 0,
          duration: revealDur,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }, 0.2);

      // SECTION B — Shop By Collection
      gsap.from('.collection-card', {
        y: moveY,
        opacity: 0,
        duration: revealDur,
        stagger: 0.09,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.collection-grid',
          start: 'top 82%',
          once: true
        }
      });

      // SECTION C — Best Sellers
      gsap.from('.product-card', {
        y: moveY,
        opacity: 0,
        duration: revealDur,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.product-grid',
          start: 'top 82%',
          once: true
        }
      });

      // SECTION D — Custom Frame Experience / Personalise Your Frame
      var customTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#custom-framing',
          start: 'top 80%',
          once: true
        }
      });

      customTl
        .from('.custom-experience__visual', {
          x: cond.isMobile ? 0 : -20,
          y: cond.isMobile ? 14 : 0,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }, 0)
        .from('.custom-experience__body > .eyebrow, .custom-experience__title, .custom-experience__desc', {
          y: moveY,
          opacity: 0,
          duration: revealDur,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }, 0.08)
        .from('.personalise-steps__line', {
          scaleX: 0,
          duration: 0.75,
          ease: 'power2.out',
          clearProps: 'transform'
        }, 0.22)
        .from('.personalise-step', {
          y: 16,
          opacity: 0,
          duration: 0.6,
          stagger: 0.11,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }, 0.24);

      // SECTION E & F — Photo Printing Services + Horizontal Reveal + Workflow Line
      gsap.from('.service-card', {
        y: moveY,
        opacity: 0,
        duration: revealDur,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.services-grid',
          start: 'top 84%',
          once: true
        }
      });

      gsap.from('.services-showcase__figure', {
        x: cond.isMobile ? 0 : 24,
        y: cond.isMobile ? 14 : 0,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.services-showcase',
          start: 'top 84%',
          once: true
        }
      });

      if (cond.isDesktop) {
        gsap.utils.toArray('[data-parallax] img').forEach(function (img) {
          gsap.fromTo(img,
            { yPercent: -5, scale: 1.08 },
            {
              yPercent: 5,
              scale: 1.08,
              ease: 'none',
              scrollTrigger: {
                trigger: img.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6
              }
            }
          );
        });
      }

      var workflowTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.lab-workflow',
          start: 'top 85%',
          once: true
        }
      });
      workflowTl
        .from('.lab-workflow__line', {
          scaleX: 0,
          duration: 0.85,
          ease: 'power2.out',
          clearProps: 'transform'
        }, 0)
        .from('.lab-workflow__step', {
          y: 16,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }, 0.12);

      // SECTION H — Why Choose Us
      gsap.from('.trust-item', {
        y: moveY,
        opacity: 0,
        duration: revealDur,
        stagger: 0.09,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.trust-grid',
          start: 'top 84%',
          once: true
        }
      });

      // SECTION G — Customer Gallery
      gsap.from('.masonry-gallery__item', {
        y: 16,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.masonry-gallery',
          start: 'top 84%',
          once: true
        }
      });

      // SECTION J — Final CTA
      var ctaTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.final-cta',
          start: 'top 82%',
          once: true
        }
      });
      ctaTl
        .from('.final-cta__bg', {
          scale: cond.isMobile ? 1 : 1.05,
          opacity: 0.4,
          duration: 0.9,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }, 0)
        .from('.final-cta__content .eyebrow, .final-cta__title', {
          y: moveY,
          opacity: 0,
          duration: 0.7,
          stagger: 0.09,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }, 0.12)
        .from('.final-cta__rule', {
          scaleX: 0,
          duration: 0.65,
          ease: 'power2.out',
          clearProps: 'transform'
        }, 0.24)
        .from('.final-cta__content .btn', {
          y: 12,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }, 0.3);

      // SECTION K — Footer
      gsap.from('.site-footer .container', {
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        clearProps: 'opacity',
        scrollTrigger: {
          trigger: '.site-footer',
          start: 'top 90%',
          once: true
        }
      });
    });
  }

  /* Anchor link integration with Lenis */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (event) {
      var targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      var targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      if (lenisInstance && !isMotionDisabled()) {
        event.preventDefault();
        lenisInstance.scrollTo(targetEl, { offset: -72 });
      }
    });
  });

  /* Manual No-Animations Accessibility Toggle */
  if (motionToggleBtn) {
    motionToggleBtn.addEventListener('click', function () {
      manualNoMotion = !isMotionDisabled();
      try {
        window.localStorage.setItem(STORAGE_KEY, manualNoMotion ? 'true' : 'false');
      } catch (e) {
        /* ignore storage restrictions */
      }
      applyMotionPreferenceUI();
      if (isMotionDisabled()) {
        destroyMotionEngine();
        stopReviewAutoplay();
      } else {
        initMotionEngine();
        startReviewAutoplay();
      }
    });
  }

  if (mediaReduceMotion.addEventListener) {
    mediaReduceMotion.addEventListener('change', function () {
      applyMotionPreferenceUI();
      if (isMotionDisabled()) {
        destroyMotionEngine();
        stopReviewAutoplay();
      } else {
        initMotionEngine();
        startReviewAutoplay();
      }
    });
  }

  window.addEventListener('pagehide', destroyMotionEngine);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMotionEngine);
  } else {
    initMotionEngine();
  }
})();

(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 移动端导航 ---------- */
  const nav = document.getElementById('site-nav');
  const menuToggle = document.querySelector('.menu-toggle');

  const setNavOpen = (open) => {
    nav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  };

  menuToggle.addEventListener('click', () => {
    setNavOpen(!nav.classList.contains('open'));
  });

  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setNavOpen(false);
  });

  document.addEventListener('click', (e) => {
    if (!nav.classList.contains('open')) return;
    if (!nav.contains(e.target) && !menuToggle.contains(e.target)) setNavOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setNavOpen(false);
      menuToggle.focus();
    }
  });

  /* ---------- 滚动渐入 ---------- */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -8% 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* ---------- 返回顶部（rAF 节流，尊重减少动态效果） ---------- */
  const topButton = document.querySelector('.back-top');
  const brand = document.querySelector('.brand');
  let topTicking = false;

  const updateTopButton = () => {
    topButton.classList.toggle('visible', window.scrollY > 500);
    topTicking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (topTicking) return;
      topTicking = true;
      window.requestAnimationFrame(updateTopButton);
    },
    { passive: true }
  );
  updateTopButton();

  topButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    if (brand) brand.focus({ preventScroll: true });
  });

  /* ---------- 商品大图灯箱（原生 dialog，自带焦点管理与 Esc 关闭） ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = lightbox.querySelector('.lightbox-img');
  const lightboxTitle = lightbox.querySelector('.lightbox-title');
  const lightboxClose = lightbox.querySelector('.lightbox-close');
  const supportsModal = typeof lightbox.showModal === 'function';

  const onLightboxClosed = () => {
    root.classList.remove('is-locked');
    lightboxImg.removeAttribute('src');
    lightboxImg.alt = '';
    lightboxTitle.textContent = '';
  };

  const openLightbox = (src, title) => {
    lightboxImg.src = src;
    lightboxImg.alt = title;
    lightboxTitle.textContent = title;
    root.classList.add('is-locked');
    if (supportsModal) {
      lightbox.showModal();
    } else {
      lightbox.setAttribute('open', '');
      lightboxClose.focus();
    }
  };

  const closeLightbox = () => {
    if (supportsModal) {
      if (lightbox.open) lightbox.close();
    } else {
      lightbox.removeAttribute('open');
      onLightboxClosed();
    }
  };

  lightbox.addEventListener('close', onLightboxClosed);
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !supportsModal && lightbox.hasAttribute('open')) closeLightbox();
  });

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('.zoom, .detail-button');
    if (opener) {
      openLightbox(opener.dataset.image, opener.dataset.title);
      return;
    }
    const mainImage = e.target.closest('.product-image > img');
    if (mainImage) {
      const zoom = mainImage.closest('.product-image').querySelector('.zoom');
      openLightbox(mainImage.getAttribute('src'), zoom ? zoom.dataset.title : mainImage.alt);
    }
  });

  /* ---------- 台历图片切换 ---------- */
  document.querySelectorAll('.calendar-gallery').forEach((gallery) => {
    const thumbs = gallery.querySelectorAll('.thumb');
    const mainImage = gallery.querySelector('.calendar-main');
    const zoom = gallery.querySelector('.zoom');
    const detail = gallery.closest('.product').querySelector('.detail-button');

    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        mainImage.src = thumb.dataset.src;
        mainImage.alt = thumb.dataset.alt;
        zoom.dataset.image = thumb.dataset.src;
        detail.dataset.image = thumb.dataset.src;
        thumbs.forEach((t) => {
          const active = t === thumb;
          t.classList.toggle('active', active);
          t.setAttribute('aria-pressed', String(active));
        });
      });
    });
  });
})();

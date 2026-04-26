// Enhanced Portfolio JavaScript - Complete Implementation with EmailJS Configuration

// Utility Classes and Helpers
class Utils {
  static debounce(func, wait, immediate = false) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        timeout = null;
        if (!immediate) func(...args);
      };
      const callNow = immediate && !timeout;
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
      if (callNow) func(...args);
    };
  }

  static throttle(func, limit) {
    let inThrottle;
    return function () {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }

  static isMobile() {
    return window.innerWidth < 768;
  }

  static isReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  static supportsWebP() {
    return new Promise((resolve) => {
      const webP = new Image();
      webP.onload = webP.onerror = () => resolve(webP.height === 2);
      webP.src =
        "data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA";
    });
  }

  static supportsWebGL() {
    try {
      const canvas = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && canvas.getContext("webgl"));
    } catch (e) {
      return false;
    }
  }
}

// Event Manager for proper cleanup
class EventManager {
  constructor() {
    this.listeners = new Map();
    this.abortController = new AbortController();
  }

  addEventListener(element, event, handler, options = {}) {
    const listenerOptions = {
      ...options,
      signal: this.abortController.signal,
    };

    element.addEventListener(event, handler, listenerOptions);

    const key = `${element.constructor.name}-${event}`;
    if (!this.listeners.has(key)) {
      this.listeners.set(key, []);
    }
    this.listeners.get(key).push({ element, event, handler });
  }

  removeEventListener(element, event, handler) {
    element.removeEventListener(event, handler);

    const key = `${element.constructor.name}-${event}`;
    if (this.listeners.has(key)) {
      const listeners = this.listeners.get(key);
      const index = listeners.findIndex(
        (l) =>
          l.element === element && l.event === event && l.handler === handler
      );
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  cleanup() {
    this.abortController.abort();
    this.listeners.clear();
  }

  destroy() {
    this.cleanup();
    this.abortController = new AbortController();
  }
}

// Lazy Loading Manager
class LazyLoader {
  constructor() {
    this.observerOptions = {
      root: null,
      rootMargin: "50px",
      threshold: 0.1,
    };
    this.observer = new IntersectionObserver(
      this.handleIntersection.bind(this),
      this.observerOptions
    );
  }

  handleIntersection(entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        this.loadContent(entry.target);
        this.observer.unobserve(entry.target);
      }
    });
  }

  loadContent(element) {
    const loadType = element.dataset.lazyLoad;

    switch (loadType) {
      case "3d-model":
        this.load3DModel(element);
        break;
      case "particles":
        this.loadParticles(element);
        break;
      case "heavy-animation":
        this.loadHeavyAnimation(element);
        break;
      default:
        element.classList.add("loaded");
    }
  }

  load3DModel(container) {
    if (typeof THREE !== "undefined" && !Utils.isReducedMotion()) {
      container.classList.add("loading-3d");
    }
  }

  loadParticles(container) {
    if (!Utils.isReducedMotion()) {
      container.classList.add("particles-loaded");
    }
  }

  loadHeavyAnimation(element) {
    if (!Utils.isReducedMotion()) {
      element.classList.add("animation-loaded");
    }
  }

  observeElement(element) {
    this.observer.observe(element);
  }
}

// Image Optimizer
class ImageOptimizer {
  constructor() {
    this.supportsWebP = false;
    this.init();
  }

  async init() {
    this.supportsWebP = await Utils.supportsWebP();
    this.lazyLoadImages();
  }

  lazyLoadImages() {
    const images = document.querySelectorAll("img[data-src]");
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          this.loadOptimizedImage(img);
          imageObserver.unobserve(img);
        }
      });
    });

    images.forEach((img) => {
      img.classList.add("lazy-placeholder");
      imageObserver.observe(img);
    });
  }

  loadOptimizedImage(img) {
    const src = img.dataset.src;
    const webpSrc = src.replace(/\.(jpg|jpeg|png)$/, ".webp");

    if (this.supportsWebP && img.dataset.webp !== "false") {
      img.src = webpSrc;
      img.onerror = () => {
        img.src = src;
      };
    } else {
      img.src = src;
    }

    img.onload = () => {
      img.classList.remove("lazy-placeholder");
      img.classList.add("loaded");
    };
  }
}

// Performance Optimizer
class PerformanceOptimizer {
  constructor() {
    this.setupDebouncedEvents();
    this.setupRAF();
    this.rafId = null;
    this.isScrolling = false;
  }

  setupDebouncedEvents() {
    const debouncedResize = Utils.debounce(() => {
      this.handleResize();
    }, 250);

    const throttledScroll = Utils.throttle(() => {
      this.handleScroll();
    }, 16);

    window.addEventListener("resize", debouncedResize, { passive: true });
    window.addEventListener("scroll", throttledScroll, { passive: true });
  }

  setupRAF() {
    this.rafCallbacks = new Set();
  }

  addRAFCallback(callback) {
    this.rafCallbacks.add(callback);
    if (!this.rafId) {
      this.startRAF();
    }
  }

  removeRAFCallback(callback) {
    this.rafCallbacks.delete(callback);
    if (this.rafCallbacks.size === 0) {
      this.stopRAF();
    }
  }

  startRAF() {
    const animate = () => {
      this.rafCallbacks.forEach((callback) => callback());
      this.rafId = requestAnimationFrame(animate);
    };
    this.rafId = requestAnimationFrame(animate);
  }

  stopRAF() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  handleResize() {
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
    this.updateViewportDependentElements();
  }

  handleScroll() {
    this.isScrolling = true;
  }

  updateViewportDependentElements() {
    const elements = document.querySelectorAll("[data-viewport-dependent]");
    elements.forEach((element) => {
      element.dispatchEvent(new CustomEvent("viewportChange"));
    });
  }
}

// Motion Manager for accessibility
class MotionManager {
  constructor() {
    this.reducedMotion = Utils.isReducedMotion();
    this.setupMotionPreferences();
  }

  setupMotionPreferences() {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionQuery.addListener(this.handleMotionChange.bind(this));

    document.body.classList.toggle("reduced-motion", this.reducedMotion);
  }

  handleMotionChange(e) {
    this.reducedMotion = e.matches;
    this.updateAnimations();
  }

  updateAnimations() {
    document.body.classList.toggle("reduced-motion", this.reducedMotion);

    if (this.reducedMotion) {
      if (typeof gsap !== "undefined") {
        gsap.globalTimeline.pause();
      }
    } else {
      if (typeof gsap !== "undefined") {
        gsap.globalTimeline.resume();
      }
    }
  }
}

// Accessibility Manager
class AccessibilityManager {
  constructor() {
    this.setupARIALabels();
    this.setupLiveRegions();
    this.setupKeyboardNavigation();
  }

  setupARIALabels() {
    document.querySelectorAll(".project-card").forEach((card, index) => {
      card.setAttribute("role", "article");
      card.setAttribute("aria-labelledby", `project-title-${index}`);
      card.setAttribute("tabindex", "0");

      const title = card.querySelector("h3");
      if (title) {
        title.id = `project-title-${index}`;
      }
    });

    document.querySelectorAll(".skill-progress").forEach((bar) => {
      const progress = bar.style.getPropertyValue("--progress") || "0%";
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-valuenow", parseInt(progress));
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
    });

    const navMenu = document.querySelector(".nav-menu");
    if (navMenu) {
      navMenu.setAttribute("role", "navigation");
      navMenu.setAttribute("aria-label", "Main navigation");
    }
  }

  setupLiveRegions() {
<<<<<<< HEAD
    if (document.getElementById("announcements")) return;

=======
>>>>>>> 353d1567a89467567d9d4b302591fa0fcde19f85
    const liveRegion = document.createElement("div");
    liveRegion.id = "announcements";
    liveRegion.setAttribute("aria-live", "polite");
    liveRegion.setAttribute("aria-atomic", "true");
    liveRegion.className = "sr-only";
    document.body.appendChild(liveRegion);
  }

  setupKeyboardNavigation() {
    this.createSkipLinks();
    this.setupFocusTrap();
  }

  createSkipLinks() {
<<<<<<< HEAD
    if (document.querySelector(".skip-links")) return;

=======
>>>>>>> 353d1567a89467567d9d4b302591fa0fcde19f85
    const skipLinks = document.createElement("div");
    skipLinks.className = "skip-links";
    skipLinks.innerHTML = `
      <a href="#main-content" class="skip-link">Skip to main content</a>
      <a href="#navigation" class="skip-link">Skip to navigation</a>
    `;
    document.body.insertBefore(skipLinks, document.body.firstChild);
  }

  setupFocusTrap() {
    const mobileMenu = document.getElementById("mobileMenu");
    if (!mobileMenu) return;

    mobileMenu.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        const focusableElements = mobileMenu.querySelectorAll(
          'a, button, [tabindex]:not([tabindex="-1"])'
        );
        this.handleTabNavigation(e, focusableElements);
      }
    });
  }

  handleTabNavigation(e, focusableElements) {
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey && document.activeElement === firstElement) {
      e.preventDefault();
      lastElement.focus();
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      e.preventDefault();
      firstElement.focus();
    }
  }

  announce(message) {
    const liveRegion = document.getElementById("announcements");
    if (liveRegion) {
      liveRegion.textContent = message;
      setTimeout(() => {
        liveRegion.textContent = "";
      }, 1000);
    }
  }
}

// Particle System with memory management
class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.animationId = null;
    this.isRunning = false;
    this.particlePool = [];
    this.maxParticles = Utils.isMobile() ? 50 : 100;
    this.mouse = { x: 0, y: 0 };

    this.setupEventListeners();
    this.resizeCanvas();
  }

  setupEventListeners() {
    window.addEventListener(
      "resize",
      Utils.debounce(() => {
        this.resizeCanvas();
      }, 250)
    );

    document.addEventListener("mousemove", (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
  }

  resizeCanvas() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  createParticle() {
    if (this.particlePool.length > 0) {
      return this.particlePool.pop().reset();
    }
    return new Particle(this.canvas.width, this.canvas.height);
  }

  removeParticle(particle) {
    const index = this.particles.indexOf(particle);
    if (index > -1) {
      this.particles.splice(index, 1);
      this.particlePool.push(particle);
    }
  }

  start() {
    if (!this.isRunning && !Utils.isReducedMotion()) {
      this.isRunning = true;
      this.initParticles();
      this.animate();
    }
  }

  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  initParticles() {
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push(this.createParticle());
    }
  }

  animate() {
    if (!this.isRunning) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.update(this.mouse);

      if (particle.isDead()) {
        this.removeParticle(particle);
      } else {
        particle.draw(this.ctx);
      }
    }

    while (this.particles.length < this.maxParticles) {
      this.particles.push(this.createParticle());
    }

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  destroy() {
    this.stop();
    this.particles = [];
    this.particlePool = [];
    this.canvas = null;
    this.ctx = null;
  }
}

// Particle class
class Particle {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.reset();
  }

  reset() {
    this.x = Math.random() * this.canvasWidth;
    this.y = Math.random() * this.canvasHeight;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2;
    this.size = Math.random() * 3 + 1;
    this.opacity = Math.random() * 0.5 + 0.2;
    this.life = 1;
    this.decay = Math.random() * 0.02 + 0.005;
    return this;
  }

  update(mouse) {
    const dx = mouse.x - this.x;
    const dy = mouse.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 100) {
      const force = (100 - distance) / 100;
      this.vx -= (dx / distance) * force * 0.5;
      this.vy -= (dy / distance) * force * 0.5;
    }

    this.x += this.vx;
    this.y += this.vy;

    if (this.x < 0 || this.x > this.canvasWidth) this.vx *= -1;
    if (this.y < 0 || this.y > this.canvasHeight) this.vy *= -1;

    this.x = Math.max(0, Math.min(this.canvasWidth, this.x));
    this.y = Math.max(0, Math.min(this.canvasHeight, this.y));

    this.vx *= 0.99;
    this.vy *= 0.99;

    this.life -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.opacity * this.life;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = "#00d9ff";
    ctx.fill();
    ctx.restore();
  }

  isDead() {
    return this.life <= 0;
  }
}

// Progressive Enhancement Manager
class ProgressiveEnhancement {
  constructor() {
    this.capabilities = this.detectCapabilities();
    this.applyEnhancements();
  }

  detectCapabilities() {
    return {
      webgl: Utils.supportsWebGL(),
      webp: false,
      intersectionObserver: "IntersectionObserver" in window,
      requestAnimationFrame: "requestAnimationFrame" in window,
      touchScreen: "ontouchstart" in window,
      reducedMotion: Utils.isReducedMotion(),
      highRefreshRate: screen.refreshRate && screen.refreshRate > 60,
      highDPI: window.devicePixelRatio > 1,
      serviceWorker: "serviceWorker" in navigator,
    };
  }

  async applyEnhancements() {
    document.body.classList.add("js-enabled");

    this.capabilities.webp = await Utils.supportsWebP();

    Object.entries(this.capabilities).forEach(([feature, supported]) => {
      if (supported) {
        document.body.classList.add(`${feature}-supported`);
      }
    });

    if (this.capabilities.touchScreen) {
      document.body.classList.add("touch-device");
    }

    if (this.capabilities.reducedMotion) {
      document.body.classList.add("reduced-motion");
    }

    if (this.capabilities.highDPI) {
      document.body.classList.add("high-dpi");
    }
  }
}

// Notification System
class NotificationSystem {
  constructor() {
    this.notifications = [];
    this.maxNotifications = 3;
  }

  show(message, type = "info", duration = 5000) {
    const notification = this.createNotification(message, type);
    document.body.appendChild(notification);

    this.notifications.push(notification);

    if (this.notifications.length > this.maxNotifications) {
      this.hide(this.notifications[0]);
    }

    setTimeout(() => notification.classList.add("show"), 100);

    if (duration > 0) {
      setTimeout(() => this.hide(notification), duration);
    }

    return notification;
  }

  createNotification(message, type) {
    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        <span class="notification-icon">
          ${this.getIcon(type)}
        </span>
        <span class="notification-message">${message}</span>
      </div>
    `;
    return notification;
  }

  getIcon(type) {
    const icons = {
      success: "✓",
      error: "✕",
      warning: "⚠",
      info: "ℹ",
    };
    return icons[type] || icons.info;
  }

  hide(notification) {
    if (notification && notification.parentElement) {
      notification.classList.remove("show");
      setTimeout(() => {
        if (notification.parentElement) {
          notification.parentElement.removeChild(notification);
        }
        const index = this.notifications.indexOf(notification);
        if (index > -1) {
          this.notifications.splice(index, 1);
        }
      }, 300);
    }
  }
}

// Enhanced Portfolio App - Main Class
class EnhancedPortfolioApp {
  constructor() {
    this.eventManager = new EventManager();
    this.lazyLoader = new LazyLoader();
    this.imageOptimizer = new ImageOptimizer();
    this.performanceOptimizer = new PerformanceOptimizer();
    this.motionManager = new MotionManager();
    this.accessibilityManager = new AccessibilityManager();
    this.progressiveEnhancement = new ProgressiveEnhancement();
    this.notificationSystem = new NotificationSystem();
    this.particleSystem = null;

    this.init();
  }

  async init() {
    console.log("🚀 Initializing Enhanced Portfolio App...");

    // Initialize EmailJS
    this.initEmailJS();

    // Setup core functionality
    this.setupServiceWorker();
    this.setupThemeToggle();
    this.setupMobileMenu();
    this.setupNavigation();
    this.setupScrollProgress();
<<<<<<< HEAD
    this.setupBackToTop();
    this.setupContactForm();
    this.setupCopyEmail();
    this.setupProjectFilter();
    this.setupProjectCardLinks();
=======
    this.setupContactForm();
    this.setupProjectFilter();
>>>>>>> 353d1567a89467567d9d4b302591fa0fcde19f85
    this.setupMusicPlayer();

    // Setup enhanced features
    this.setupEnhancedFeatures();
    this.setupAnimations();
    this.setupInteractiveElements();

    // Start systems
    this.startSystems();

    console.log("✅ Enhanced Portfolio App initialized successfully");
  }

  // EmailJS Initialization with YOUR credentials
  initEmailJS() {
    if (typeof emailjs !== "undefined") {
      emailjs.init("OzJkL6W0qSTaznk5c"); // Your public key
      console.log("✅ EmailJS initialized successfully");
    } else {
      console.warn("EmailJS not loaded");
    }
  }

  // Service Worker Setup
  setupServiceWorker() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("ServiceWorker registered:", registration.scope);
        })
        .catch((error) => {
          console.log("ServiceWorker registration failed:", error);
        });
    }
  }

  // Theme Toggle
  setupThemeToggle() {
    const themeToggle = document.getElementById("themeToggle");
    const themeIcon = themeToggle?.querySelector(".theme-icon");

    if (!themeToggle || !themeIcon) return;

    const currentTheme = localStorage.getItem("theme") || "dark";
    this.applyTheme(currentTheme);

    this.eventManager.addEventListener(themeToggle, "click", () => {
      const isLightMode = document.body.classList.contains("light-mode");
      const newTheme = isLightMode ? "dark" : "light";

      this.applyTheme(newTheme);
      localStorage.setItem("theme", newTheme);
    });
  }

  applyTheme(theme) {
    const body = document.body;
    const themeIcon = document.querySelector(".theme-icon");

    if (theme === "light") {
      body.classList.add("light-mode");
      body.classList.remove("dark-mode");
    } else {
      body.classList.add("dark-mode");
      body.classList.remove("light-mode");
    }

    if (themeIcon) {
      themeIcon.textContent = theme === "light" ? "🌙" : "☀️";
    }
  }

  // Mobile Menu
  setupMobileMenu() {
    const mobileToggle = document.getElementById("mobileToggle");
    const mobileMenu = document.getElementById("mobileMenu");

    if (!mobileToggle || !mobileMenu) return;

    this.eventManager.addEventListener(mobileToggle, "click", (e) => {
      e.stopPropagation();
      this.toggleMobileMenu();
    });

    document.querySelectorAll(".mobile-nav-link").forEach((link) => {
      this.eventManager.addEventListener(link, "click", () => {
        setTimeout(() => this.closeMobileMenu(), 300);
      });
    });

    this.eventManager.addEventListener(document, "click", (e) => {
      if (!mobileToggle.contains(e.target) && !mobileMenu.contains(e.target)) {
        this.closeMobileMenu();
      }
    });

    this.eventManager.addEventListener(document, "keydown", (e) => {
      if (e.key === "Escape") {
        this.closeMobileMenu();
      }
    });
  }

  toggleMobileMenu() {
    const mobileToggle = document.getElementById("mobileToggle");
    const mobileMenu = document.getElementById("mobileMenu");

    if (mobileToggle && mobileMenu) {
      const isActive = mobileToggle.classList.contains("active");

      if (isActive) {
        this.closeMobileMenu();
      } else {
        this.openMobileMenu();
      }
    }
  }

  openMobileMenu() {
    const mobileToggle = document.getElementById("mobileToggle");
    const mobileMenu = document.getElementById("mobileMenu");

    if (mobileToggle && mobileMenu) {
      mobileToggle.classList.add("active");
      mobileMenu.classList.add("active");
      document.body.style.overflow = "hidden";
    }
  }

  closeMobileMenu() {
    const mobileToggle = document.getElementById("mobileToggle");
    const mobileMenu = document.getElementById("mobileMenu");

    if (mobileToggle && mobileMenu) {
      mobileToggle.classList.remove("active");
      mobileMenu.classList.remove("active");
      document.body.style.overflow = "";
    }
  }

  // Navigation
  setupNavigation() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      this.eventManager.addEventListener(anchor, "click", (e) => {
        e.preventDefault();
        const targetId = anchor.getAttribute("href").substring(1);
        const target = document.getElementById(targetId);

        if (target) {
          this.scrollToSection(target);
          this.closeMobileMenu();
          this.setActiveNavLink(anchor);
        }
      });
    });

    const throttledScroll = Utils.throttle(() => {
      if (window.scrollY > 50) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
      this.updateActiveNavLink();
    }, 16);

    this.eventManager.addEventListener(window, "scroll", throttledScroll, {
      passive: true,
    });
  }

  scrollToSection(target) {
    const navbar = document.querySelector(".navbar");
    const navbarHeight = navbar ? navbar.offsetHeight : 80;
    const targetPosition = target.offsetTop - navbarHeight - 10;

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: "smooth",
    });
  }

  setActiveNavLink(clickedLink) {
    document.querySelectorAll(".nav-link, .mobile-nav-link").forEach((link) => {
      link.classList.remove("active");
    });

    const href = clickedLink.getAttribute("href");
    document.querySelectorAll(`a[href="${href}"]`).forEach((link) => {
      link.classList.add("active");
    });
  }

  updateActiveNavLink() {
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");

    if (sections.length === 0) return;

    let currentSection = "";
    const scrollPosition = window.scrollY + 100;

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;

      if (
        scrollPosition >= sectionTop &&
        scrollPosition < sectionTop + sectionHeight
      ) {
        currentSection = section.getAttribute("id");
      }
    });

    if (!currentSection && window.scrollY < 100) {
      currentSection = "hero";
    }

    navLinks.forEach((link) => {
      link.classList.remove("active");
      const linkHref = link.getAttribute("href");
      if (linkHref === `#${currentSection}`) {
        link.classList.add("active");
      }
    });
  }

  // Scroll Progress
  setupScrollProgress() {
    const progressBar = document.getElementById("scrollProgress");
    const percentage = document.getElementById("scrollPercentage");

    if (!progressBar) return;

    const throttledScroll = Utils.throttle(() => {
      const scrollTop = window.pageYOffset;
      const docHeight = document.body.scrollHeight - window.innerHeight;
      const scrollPercent = Math.min((scrollTop / docHeight) * 100, 100);

      progressBar.style.width = scrollPercent + "%";
      if (percentage) {
        percentage.textContent = Math.round(scrollPercent) + "%";
        percentage.classList.toggle("visible", scrollPercent > 5);
      }
    }, 16);

    this.eventManager.addEventListener(window, "scroll", throttledScroll, {
      passive: true,
    });
  }

<<<<<<< HEAD
  setupBackToTop() {
    const backToTop = document.getElementById("backToTop");
    if (!backToTop) return;

    const toggleBackToTop = Utils.throttle(() => {
      backToTop.classList.toggle("visible", window.scrollY > 700);
    }, 100);

    this.eventManager.addEventListener(window, "scroll", toggleBackToTop, {
      passive: true,
    });

    this.eventManager.addEventListener(backToTop, "click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    toggleBackToTop();
  }

=======
>>>>>>> 353d1567a89467567d9d4b302591fa0fcde19f85
  // Enhanced Contact Form with YOUR EmailJS credentials
  setupContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const submitBtn = form.querySelector(".btn-submit");

    this.eventManager.addEventListener(form, "submit", async (e) => {
      e.preventDefault();
      console.log("🚀 Form submitted");

      // Get form data
      const formData = {
        from_name: form.querySelector("#name").value.trim(),
        from_email: form.querySelector("#email").value.trim(),
        subject: form.querySelector("#subject").value.trim(),
        message: form.querySelector("#message").value.trim(),
        to_name: "Souvik Ghosh",
        to_email: "souvikghosh6392@gmail.com",
      };

      console.log("📝 Form data:", formData);

      // Validate form
      if (!this.validateForm(formData)) {
        console.log("❌ Form validation failed");
        this.showFormErrors(formData);
        return;
      }

      try {
        // Set loading state
        this.setButtonState(submitBtn, "loading");
        console.log("📧 Sending email...");

        if (typeof emailjs !== "undefined") {
          // Send email using YOUR EmailJS credentials
          const response = await emailjs.send(
            "service_c9zyvua", // Your Service ID
            "template_ltsg85j", // Your Template ID
            formData
          );

          console.log("✅ Email sent successfully:", response);

          // Success state
          this.setButtonState(submitBtn, "success");
          this.notificationSystem.show(
            "✅ Message sent successfully! I'll get back to you soon.",
            "success",
            5000
          );
          this.accessibilityManager.announce("Message sent successfully");

          // Reset form after success
          setTimeout(() => {
            form.reset();
            this.resetFloatingLabels(form);
            this.setButtonState(submitBtn, "normal");
          }, 3000);
        } else {
          throw new Error("EmailJS not available");
        }
      } catch (error) {
        console.error("❌ Failed to send email:", error);
        this.setButtonState(submitBtn, "normal");

        // Show error message
        this.notificationSystem.show(
          "❌ Failed to send message. Please try again or contact me directly at souvikghosh6392@gmail.com",
          "error",
          7000
        );
      }
    });

    this.setupFloatingLabels(form);
  }

<<<<<<< HEAD
  setupCopyEmail() {
    const copyButtons = document.querySelectorAll(".copy-email-btn");

    copyButtons.forEach((button) => {
      this.eventManager.addEventListener(button, "click", async () => {
        const email = button.dataset.email;
        if (!email) return;

        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const textarea = document.createElement("textarea");
            textarea.value = email;
            textarea.setAttribute("readonly", "");
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand("copy");
            textarea.remove();
          }

          button.textContent = "Copied";
          button.classList.add("copied");
          this.accessibilityManager.announce("Email address copied");
          this.notificationSystem.show("Email copied to clipboard", "success");

          setTimeout(() => {
            button.textContent = "Copy email";
            button.classList.remove("copied");
          }, 1800);
        } catch (error) {
          console.error("Copy email failed:", error);
          this.notificationSystem.show("Could not copy email", "error");
        }
      });
    });
  }

=======
>>>>>>> 353d1567a89467567d9d4b302591fa0fcde19f85
  // Enhanced Form Validation
  validateForm(data) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const nameRegex = /^[a-zA-Z\s]{2,50}$/;

    return (
      nameRegex.test(data.from_name) &&
      emailRegex.test(data.from_email) &&
      data.subject.length >= 3 &&
      data.subject.length <= 100 &&
      data.message.length >= 10 &&
      data.message.length <= 1000
    );
  }

  // Show Form Validation Errors
  showFormErrors(data) {
    const errors = [];

    if (!data.from_name || data.from_name.length < 2) {
      errors.push("Name must be at least 2 characters");
    }

    if (
      !data.from_email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.from_email)
    ) {
      errors.push("Please enter a valid email address");
    }

    if (!data.subject || data.subject.length < 3) {
      errors.push("Subject must be at least 3 characters");
    }

    if (!data.message || data.message.length < 10) {
      errors.push("Message must be at least 10 characters");
    }

    // Show first error
    if (errors.length > 0) {
      this.notificationSystem.show(`⚠️ ${errors[0]}`, "error", 4000);
    }
  }

  // Button State Management
  setButtonState(button, state) {
    console.log("🔄 Setting button state to:", state);

    if (!button) {
      console.error("❌ Submit button not found!");
      return;
    }

    const btnText = button.querySelector(".btn-text");
    const btnLoader = button.querySelector(".btn-loader");
    const btnSuccess = button.querySelector(".btn-success");

    console.log("Button elements found:", { btnText, btnLoader, btnSuccess });

    // Reset all states
    if (btnText) btnText.style.opacity = "1";
    if (btnLoader) btnLoader.style.opacity = "0";
    if (btnSuccess) btnSuccess.style.opacity = "0";
    button.disabled = false;

    switch (state) {
      case "loading":
        console.log("Setting loading state...");
        if (btnText) btnText.style.opacity = "0";
        if (btnLoader) btnLoader.style.opacity = "1";
        button.disabled = true;
        break;
      case "success":
        console.log("Setting success state...");
        if (btnText) btnText.style.opacity = "0";
        if (btnSuccess) btnSuccess.style.opacity = "1";
        button.disabled = true;
        break;
      case "normal":
      default:
        // Default state already set above
        break;
    }
  }

  setupFloatingLabels(form) {
    form.querySelectorAll("input, textarea").forEach((input) => {
      this.eventManager.addEventListener(input, "focus", () => {
        this.animateLabel(input, "focus");
      });

      this.eventManager.addEventListener(input, "blur", () => {
        if (input.value === "") {
          this.animateLabel(input, "blur");
        }
      });

      if (input.value !== "") {
        this.animateLabel(input, "focus");
      }
    });
  }

  animateLabel(input, state) {
    const label = input.nextElementSibling;
    if (label && label.tagName === "LABEL") {
      if (state === "focus") {
        label.style.top = "-10px";
        label.style.fontSize = "0.8rem";
        label.style.color = "var(--accent)";
      } else {
        label.style.top = "1.5rem";
        label.style.fontSize = "1rem";
        label.style.color = "var(--text-tertiary)";
      }
    }
  }

  resetFloatingLabels(form) {
    console.log("🔄 Resetting floating labels...");
    form.querySelectorAll(".form-group").forEach((group) => {
      const input = group.querySelector("input, textarea");
      const label = group.querySelector("label");
      if (input && label && input.value === "") {
        this.animateLabel(input, "blur");
      }
    });
  }

  // Project Filter
  setupProjectFilter() {
    const filterBtns = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    filterBtns.forEach((btn) => {
      this.eventManager.addEventListener(btn, "click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const filter = btn.getAttribute("data-filter");

        projectCards.forEach((card) => {
          if (filter === "all" || card.classList.contains(filter)) {
            card.style.display = "block";
            if (
              typeof gsap !== "undefined" &&
              !this.motionManager.reducedMotion
            ) {
              gsap.from(card, { duration: 0.5, scale: 0.8, opacity: 0 });
            }
          } else {
            card.style.display = "none";
          }
        });

        this.accessibilityManager.announce(`Filtered projects by ${filter}`);
      });
    });
  }

<<<<<<< HEAD
  setupProjectCardLinks() {
    const projectCards = document.querySelectorAll(".project-card");

    projectCards.forEach((card) => {
      const link = card.querySelector(".project-cta");
      if (!link) return;

      this.eventManager.addEventListener(card, "click", (e) => {
        if (e.target.closest("a")) return;
        window.open(link.href, "_blank", "noopener,noreferrer");
      });

      this.eventManager.addEventListener(card, "keydown", (e) => {
        if (e.target.closest("a")) return;
        if (e.key !== "Enter" && e.key !== " ") return;

        e.preventDefault();
        window.open(link.href, "_blank", "noopener,noreferrer");
      });
    });
  }

=======
>>>>>>> 353d1567a89467567d9d4b302591fa0fcde19f85
  // Enhanced Music Player
  setupMusicPlayer() {
    const audio = document.getElementById("backgroundMusic");
    const musicPlayer = document.getElementById("musicPlayer");
    const quickBtn = document.getElementById("musicQuickBtn");
    const closeBtn = document.getElementById("musicCloseBtn");
    const playPauseBtn = document.getElementById("playPauseBtn");
    const muteBtn = document.getElementById("muteBtn");
    const volumeSlider = document.getElementById("volumeSlider");
    const progress = document.getElementById("progress");
    const currentTime = document.getElementById("currentTime");
    const totalTime = document.getElementById("totalTime");

    if (!audio || !musicPlayer) return;

    let isPlaying = false;
    let isMuted = false;
    let isExpanded = false;

    // Set initial volume
    audio.volume = 0.3;

    // Quick button click - expand player
    quickBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      expandPlayer();
    });

    // Close button click - collapse player
    closeBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      collapsePlayer();
    });

    // Click outside to collapse (when expanded)
    document.addEventListener("click", (e) => {
      if (isExpanded && !musicPlayer.contains(e.target)) {
        collapsePlayer();
      }
    });

    // Expand player function
    const expandPlayer = () => {
      isExpanded = true;
      musicPlayer.classList.add("expanded", "expanding");
      musicPlayer.classList.remove("collapsing");

      // Update quick button icon
      if (quickBtn) {
        quickBtn.querySelector(".quick-play-icon").textContent = isPlaying
          ? "⏸️"
          : "▶️";
      }

      // Announce to screen readers
      this.accessibilityManager.announce("Music player opened");

      setTimeout(() => {
        musicPlayer.classList.remove("expanding");
      }, 300);
    };

    // Collapse player function
    const collapsePlayer = () => {
      isExpanded = false;
      musicPlayer.classList.add("collapsing");
      musicPlayer.classList.remove("expanded", "expanding");

      // Announce to screen readers
      this.accessibilityManager.announce("Music player closed");

      setTimeout(() => {
        musicPlayer.classList.remove("collapsing");
      }, 300);
    };

    // Play/Pause functionality
    const togglePlayPause = () => {
      if (isPlaying) {
        audio.pause();
        musicPlayer.classList.remove("playing");
        updatePlayPauseIcons(false);
      } else {
        audio.play().catch((e) => {
          console.log("Autoplay prevented:", e);
          this.notificationSystem.show("Click to play music! 🎵", "info");
        });
        musicPlayer.classList.add("playing");
        updatePlayPauseIcons(true);
      }
      isPlaying = !isPlaying;
    };

    // Update play/pause button icons
    const updatePlayPauseIcons = (playing) => {
      const playIcon = playPauseBtn?.querySelector(".play-icon");
      const pauseIcon = playPauseBtn?.querySelector(".pause-icon");
      const quickIcon = quickBtn?.querySelector(".quick-play-icon");

      if (playIcon && pauseIcon) {
        playIcon.style.display = playing ? "none" : "inline";
        pauseIcon.style.display = playing ? "inline" : "none";
      }

      if (quickIcon) {
        quickIcon.textContent = playing ? "⏸️" : "🎵";
      }
    };

    // Play/pause button click
    playPauseBtn?.addEventListener("click", togglePlayPause);

    // Quick button can also play/pause if double-clicked
    let quickClickCount = 0;
    quickBtn?.addEventListener("click", () => {
      quickClickCount++;
      setTimeout(() => {
        if (quickClickCount === 2) {
          togglePlayPause();
        }
        quickClickCount = 0;
      }, 250);
    });

    // Mute/Unmute functionality
    muteBtn?.addEventListener("click", () => {
      audio.muted = !audio.muted;
      isMuted = !isMuted;

      const unmuteIcon = muteBtn.querySelector(".unmute-icon");
      const muteIcon = muteBtn.querySelector(".mute-icon");

      if (unmuteIcon && muteIcon) {
        unmuteIcon.style.display = isMuted ? "none" : "inline";
        muteIcon.style.display = isMuted ? "inline" : "none";
      }
    });

    // Volume control
    volumeSlider?.addEventListener("input", (e) => {
      audio.volume = e.target.value / 100;
      if (audio.volume > 0 && isMuted) {
        muteBtn?.click();
      }
    });

    // Progress bar update
    audio.addEventListener("timeupdate", () => {
      if (audio.duration && progress) {
        const progressPercent = (audio.currentTime / audio.duration) * 100;
        progress.style.width = progressPercent + "%";

        // Update time displays
        if (currentTime)
          currentTime.textContent = this.formatTime(audio.currentTime);
        if (totalTime) totalTime.textContent = this.formatTime(audio.duration);
      }
    });

    // Audio events
    audio.addEventListener("ended", () => {
      isPlaying = false;
      musicPlayer.classList.remove("playing");
      updatePlayPauseIcons(false);
    });

    audio.addEventListener("canplaythrough", () => {
      console.log("Music ready to play");
      if (totalTime) totalTime.textContent = this.formatTime(audio.duration);
    });

    audio.addEventListener("error", (e) => {
      console.error("Music loading error:", e);
      this.notificationSystem.show(
        "Music file not found. Please add your music to assets/music/",
        "error"
      );
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.key === "m") {
        e.preventDefault();
        if (isExpanded) {
          togglePlayPause();
        } else {
          expandPlayer();
        }
      }

      if (e.key === "Escape" && isExpanded) {
        collapsePlayer();
      }
    });
  }

  // Format time helper
  formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }

  // Enhanced Features
  setupEnhancedFeatures() {
    const threejsContainer = document.querySelector("#threejs-container");
    if (threejsContainer) {
      threejsContainer.setAttribute("data-lazy-load", "3d-model");
      this.lazyLoader.observeElement(threejsContainer);
    }

    const particleContainers = document.querySelectorAll(".bg-particles");
    particleContainers.forEach((container) => {
      container.setAttribute("data-lazy-load", "particles");
      this.lazyLoader.observeElement(container);
    });
  }

  setupInteractiveElements() {
    this.setupInteractiveCards();
    this.setupCustomCursor();
    this.setup3DTiltEffect();
    this.setupParallaxEffect();
  }

  setupInteractiveCards() {
    const cards = document.querySelectorAll(
      ".project-card, .education-card, .skill-category"
    );

    cards.forEach((card) => {
      this.eventManager.addEventListener(card, "mouseenter", () => {
        if (!Utils.isMobile() && !this.motionManager.reducedMotion) {
          if (typeof gsap !== "undefined") {
            gsap.to(card, {
              duration: 0.3,
              y: -8,
              scale: 1.02,
              ease: "power2.out",
            });
          }
        }
      });

      this.eventManager.addEventListener(card, "mouseleave", () => {
        if (!Utils.isMobile() && !this.motionManager.reducedMotion) {
          if (typeof gsap !== "undefined") {
            gsap.to(card, {
              duration: 0.3,
              y: 0,
              scale: 1,
              ease: "power2.out",
            });
          }
        }
      });
    });
  }

  setupCustomCursor() {
    if (Utils.isMobile()) return;

    const cursor = document.createElement("div");
    const cursorFollower = document.createElement("div");

    cursor.className = "custom-cursor";
    cursorFollower.className = "cursor-follower";

    document.body.appendChild(cursor);
    document.body.appendChild(cursorFollower);

    let mouseX = 0,
      mouseY = 0;
    let followerX = 0,
      followerY = 0;

    this.eventManager.addEventListener(document, "mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      cursor.style.left = mouseX + "px";
      cursor.style.top = mouseY + "px";
    });

    const animateCursor = () => {
      followerX += (mouseX - followerX) * 0.1;
      followerY += (mouseY - followerY) * 0.1;

      cursorFollower.style.left = followerX + "px";
      cursorFollower.style.top = followerY + "px";

      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    const interactiveElements = document.querySelectorAll(
      "a, button, .project-card, .skill-category"
    );

    interactiveElements.forEach((el) => {
      this.eventManager.addEventListener(el, "mouseenter", () => {
        cursor.classList.add("hover");
        cursorFollower.classList.add("hover");
      });

      this.eventManager.addEventListener(el, "mouseleave", () => {
        cursor.classList.remove("hover");
        cursorFollower.classList.remove("hover");
      });
    });
  }

  setup3DTiltEffect() {
    const cards = document.querySelectorAll(
      ".project-card, .education-card, .skill-category"
    );

    cards.forEach((card) => {
      if (Utils.isMobile()) return;

      this.eventManager.addEventListener(card, "mousemove", (e) => {
        if (this.motionManager.reducedMotion) return;

        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      this.eventManager.addEventListener(card, "mouseleave", () => {
        card.style.transform = "perspective(1000px) rotateX(0) rotateY(0)";
      });
    });
  }

  setupParallaxEffect() {
    const parallaxElements = document.querySelectorAll(".parallax-element");

    this.eventManager.addEventListener(document, "mousemove", (e) => {
      if (this.motionManager.reducedMotion) return;

      const mouseX = e.clientX / window.innerWidth;
      const mouseY = e.clientY / window.innerHeight;

      parallaxElements.forEach((element, index) => {
        const speed = (index + 1) * 0.05;
        const x = (mouseX - 0.5) * speed * 100;
        const y = (mouseY - 0.5) * speed * 100;

        element.style.transform = `translate(${x}px, ${y}px)`;
      });
    });
  }

  // Animations
  setupAnimations() {
    if (typeof gsap === "undefined" || this.motionManager.reducedMotion) {
      console.warn(
        "GSAP not loaded or reduced motion enabled, skipping animations"
      );
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Hero animations
    gsap.from(".hero-title .title-line", {
      duration: 1.2,
      y: 100,
      opacity: 0,
      stagger: 0.2,
      ease: "power3.out",
    });

    gsap.from(".hero-description", {
      duration: 1,
      y: 50,
      opacity: 0,
      delay: 0.5,
      ease: "power3.out",
    });

    gsap.from(".hero-cta .btn-primary, .hero-cta .btn-secondary", {
      duration: 0.8,
      y: 30,
      opacity: 0,
      stagger: 0.2,
      delay: 0.8,
      ease: "power3.out",
    });

    // Section animations
    gsap.utils.toArray(".section-header").forEach((header) => {
      gsap.from(header.children, {
        scrollTrigger: {
          trigger: header,
          start: "top 80%",
          end: "bottom 20%",
          toggleActions: "play none none reverse",
        },
        duration: 0.8,
        y: 50,
        opacity: 0,
        stagger: 0.2,
        ease: "power3.out",
      });
    });

    // Project cards animation
    gsap.utils.toArray(".project-card").forEach((card) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          end: "bottom 15%",
          toggleActions: "play none none reverse",
        },
        duration: 0.8,
        y: 50,
        opacity: 0,
        ease: "power3.out",
      });
    });

    // Skills animation
    this.setupSkillAnimations();

    // Stats animation
    this.setupStatsAnimation();
  }

  setupSkillAnimations() {
    const skillBars = document.querySelectorAll(".skill-progress");

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const progress = bar.style.getPropertyValue("--progress") || "0%";

          if (
            typeof gsap !== "undefined" &&
            !this.motionManager.reducedMotion
          ) {
            gsap.to(bar, {
              duration: 1.5,
              width: progress,
              ease: "power3.out",
            });
          } else {
            setTimeout(() => {
              bar.style.width = progress;
            }, 200);
          }

          observer.unobserve(bar);
        }
      });
    });

    skillBars.forEach((bar) => {
      bar.style.width = "0%";
      observer.observe(bar);
    });
  }

  setupStatsAnimation() {
    const statNumbers = document.querySelectorAll(".stat-number");

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const numberElement = entry.target;
          const finalNumber = numberElement.textContent;
          const numericValue = parseInt(finalNumber.replace(/\D/g, ""));

          if (
            typeof gsap !== "undefined" &&
            !this.motionManager.reducedMotion
          ) {
            gsap.from(numberElement, {
              duration: 2,
              textContent: 0,
              roundProps: "textContent",
              ease: "power3.out",
              onUpdate: function () {
                const currentValue = Math.round(this.targets()[0].textContent);
                if (finalNumber.includes("+")) {
                  numberElement.textContent = currentValue + "+";
                } else if (finalNumber.includes("%")) {
                  numberElement.textContent = currentValue + "%";
                } else {
                  numberElement.textContent = currentValue;
                }
              },
            });
          }

          observer.unobserve(numberElement);
        }
      });
    });

    statNumbers.forEach((number) => observer.observe(number));
  }

  // Start Systems
  startSystems() {
    this.setupParticleSystem();
    this.setup3DModel();
    this.setupKeyboardShortcuts();

    setTimeout(() => {
      document.body.classList.add("loaded");
    }, 1000);
  }

  setupParticleSystem() {
    const particleContainer = document.querySelector(".bg-particles");
    if (particleContainer && !this.motionManager.reducedMotion) {
      const canvas = document.createElement("canvas");
      canvas.style.position = "absolute";
      canvas.style.top = "0";
      canvas.style.left = "0";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.pointerEvents = "none";
      particleContainer.appendChild(canvas);

      this.particleSystem = new ParticleSystem(canvas);
      this.particleSystem.start();
    }
  }

  setup3DModel() {
    const container = document.getElementById("threejs-container");
    if (
      !container ||
      typeof THREE === "undefined" ||
      this.motionManager.reducedMotion
    ) {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(0.8, 32, 32);
    const material = new THREE.MeshPhongMaterial({
      color: 0x00d9ff,
      shininess: 100,
      transparent: true,
      opacity: 0.8,
    });
    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x00d9ff, 0.8);
    directionalLight.position.set(5, 10, 5);
    scene.add(directionalLight);

    camera.position.z = 3;

    const animate = () => {
      requestAnimationFrame(animate);
      sphere.rotation.x += 0.01;
      sphere.rotation.y += 0.01;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = Utils.debounce(() => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    }, 250);

    this.eventManager.addEventListener(window, "resize", handleResize);
  }

  setupKeyboardShortcuts() {
    this.eventManager.addEventListener(document, "keydown", (e) => {
      // Alt + 1-6 for navigation sections
      if (e.altKey && e.key >= "1" && e.key <= "6") {
        e.preventDefault();
        const sections = [
          "hero",
          "about",
          "skills",
          "projects",
          "experience",
          "contact",
        ];
        const sectionIndex = parseInt(e.key) - 1;
        const section = document.getElementById(sections[sectionIndex]);
        if (section) {
          this.scrollToSection(section);
          section.focus();
        }
      }

      // Ctrl + M for music toggle
      if (e.ctrlKey && e.key === "m") {
        e.preventDefault();
        const playPauseBtn = document.getElementById("playPauseBtn");
        if (playPauseBtn) {
          playPauseBtn.click();
        }
      }

      // Escape to close modals/menus
      if (e.key === "Escape") {
        this.closeMobileMenu();
      }
    });
  }

  // Cleanup method
  destroy() {
    console.log("🧹 Cleaning up Enhanced Portfolio App...");

    this.eventManager?.cleanup();
    this.particleSystem?.destroy();
    this.performanceOptimizer?.stopRAF();

    const customCursor = document.querySelector(".custom-cursor");
    const cursorFollower = document.querySelector(".cursor-follower");
    if (customCursor) customCursor.remove();
    if (cursorFollower) cursorFollower.remove();

    console.log("✅ Cleanup completed");
  }
}

// Service Worker Registration
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("SW registered: ", registration);
      })
      .catch((registrationError) => {
        console.log("SW registration failed: ", registrationError);
      });
  });
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 Starting Enhanced Portfolio...");

  setTimeout(() => {
    window.portfolioApp = new EnhancedPortfolioApp();

    const sections = document.querySelectorAll("section[id]");
    console.log(
      `📍 Found ${sections.length} sections:`,
      Array.from(sections).map((s) => s.id)
    );

    const navLinks = document.querySelectorAll(".nav-link");
    console.log(`🔗 Found ${navLinks.length} nav links`);
  }, 100);
});

// Handle page visibility changes
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  }
});

// Enhanced window resize handling
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
    window.dispatchEvent(new CustomEvent("optimizedResize"));
  }, 250);
});

// Performance monitoring
if (typeof performance !== "undefined") {
  window.addEventListener("load", () => {
    setTimeout(() => {
      const loadTime = performance.now();
      console.log(`⚡ Enhanced Portfolio loaded in ${Math.round(loadTime)}ms`);

      if (performance.getEntriesByType) {
        const navigationTiming = performance.getEntriesByType("navigation")[0];
        if (navigationTiming) {
          console.log("📊 Performance Metrics:", {
            "DOM Content Loaded": Math.round(
              navigationTiming.domContentLoadedEventEnd -
                navigationTiming.navigationStart
            ),
            "Load Complete": Math.round(
              navigationTiming.loadEventEnd - navigationTiming.navigationStart
            ),
            "First Paint": Math.round(
              performance.getEntriesByType("paint")[0]?.startTime || 0
            ),
          });
        }
      }
    }, 0);
  });
}

// Enhanced console messages
console.log(
  "%c🎉 Welcome to Souvik Ghosh's Enhanced Portfolio!",
  "color: #00d9ff; font-size: 24px; font-weight: bold; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);"
);
console.log(
  "%c🚀 Built with Performance, Accessibility & Modern Best Practices",
  "color: #6366f1; font-size: 16px; font-weight: 600;"
);
console.log(
<<<<<<< HEAD
  "%c💼 Full-Stack Developer building real-time MERN systems",
=======
  "%c💼 Full-Stack Developer & Data Scientist from IIT Madras",
>>>>>>> 353d1567a89467567d9d4b302591fa0fcde19f85
  "color: #10b981; font-size: 14px; font-weight: 500;"
);
console.log(
  "%c📧 Ready to collaborate? Reach out at souvikghosh6392@gmail.com",
  "color: #f59e0b; font-size: 12px;"
);
console.log(
  "%c🎵 Keyboard Shortcuts: Alt+1-6 (Navigation), Ctrl+M (Music), Esc (Close)",
  "color: #8b5cf6; font-size: 11px;"
);
console.log(
  "%c♿ Accessibility: Screen reader friendly, keyboard navigation, reduced motion support",
  "color: #06b6d4; font-size: 10px;"
);

// Global error handler
window.addEventListener("error", (e) => {
  console.error("Portfolio Error:", e.error);
});

window.addEventListener("unhandledrejection", (e) => {
  console.error("Unhandled Promise Rejection:", e.reason);
});

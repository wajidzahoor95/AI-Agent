/* ============================================
   Main JavaScript for AI Agent Project
   ============================================ */

// ============================================
// DOM Elements
// ============================================

const mobileMenu = document.querySelector('.mobile-menu');
const navLinks = document.querySelector('.nav-links');
const navbar = document.querySelector('.navbar');
const scrollLinks = document.querySelectorAll('a[href^="#"]');
const featureCards = document.querySelectorAll('.feature-card');
const techItems = document.querySelectorAll('.tech-item');

// ============================================
// Utility Functions
// ============================================

/**
 * Debounce function for performance optimization
 */
function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Throttle function for scroll events
 */
function throttle(func, delay) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func.apply(this, args);
    }
  };
}

/**
 * Show notification toast
 */
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 24px;
    background: ${type === 'success' ? '#10b981' : '#ef4444'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    z-index: 10000;
    animation: slideInRight 0.3s ease-out;
    font-weight: 500;
  `;
  notification.textContent = message;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

/**
 * Validate email format
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Get form data as object
 */
function getFormData(form) {
  const formData = new FormData(form);
  const data = {};
  formData.forEach((value, key) => {
    data[key] = value;
  });
  return data;
}

/**
 * Check if element is in viewport
 */
function isInViewport(element) {
  const rect = element.getBoundingClientRect();
  return (
    rect.top <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.bottom >= 0
  );
}

// ============================================
// Mobile Menu Toggle
// ============================================

if (mobileMenu && navLinks) {
  mobileMenu.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    mobileMenu.style.transition = 'transform 0.3s ease';
    mobileMenu.style.transform = navLinks.classList.contains('active')
      ? 'rotate(90deg)'
      : 'rotate(0deg)';
  });

  // Close menu when clicking on a link
  const navItems = navLinks.querySelectorAll('a');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navLinks.classList.remove('active');
      mobileMenu.style.transform = 'rotate(0deg)';
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) {
      navLinks.classList.remove('active');
      mobileMenu.style.transform = 'rotate(0deg)';
    }
  });
}

// ============================================
// Navbar Background on Scroll
// ============================================

window.addEventListener(
  'scroll',
  throttle(() => {
    if (navbar) {
      if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
      } else {
        navbar.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
        navbar.style.background = 'rgba(255, 255, 255, 1)';
      }
    }
  }, 10)
);

// ============================================
// Smooth Scrolling for Anchor Links
// ============================================

scrollLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();

    const targetId = link.getAttribute('href').substring(1);
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      const headerOffset = 80;
      const elementPosition = targetElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  });
});

// ============================================
// Intersection Observer for Animations
// ============================================

const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observe feature cards
featureCards.forEach((card, index) => {
  card.style.opacity = '0';
  card.style.animationDelay = `${index * 0.1}s`;
  observer.observe(card);
});

// Observe tech items
techItems.forEach((item, index) => {
  item.style.opacity = '0';
  item.style.animationDelay = `${index * 0.1}s`;
  observer.observe(item);
});

// ============================================
// Animate Numbers in Stats
// ============================================

function animateNumber(element, target, duration = 2000) {
  const start = 0;
  const increment = target / (duration / 16);
  let current = start;

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      element.textContent = target;
      clearInterval(timer);
    } else {
      element.textContent = Math.floor(current);
    }
  }, 16);
}

// Observer for stats
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
      entry.target.classList.add('animated');
      const statsElements = entry.target.querySelectorAll('.stat h3');
      
      statsElements.forEach(stat => {
        const text = stat.textContent;
        // Extract number from text (e.g., "10K+" -> 10000)
        let number = parseInt(text);
        if (text.includes('K')) number *= 1000;
        if (!isNaN(number)) {
          animateNumber(stat, number, 2000);
        }
      });

      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
  statsObserver.observe(heroStats);
}

// ============================================
// Active Navigation Link on Scroll
// ============================================

const sections = document.querySelectorAll('section[id]');

const updateActiveLink = throttle(() => {
  const scrollPosition = window.scrollY + 100;

  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.clientHeight;
    const sectionId = section.getAttribute('id');

    const link = document.querySelector(`.nav-links a[href="#${sectionId}"]`);

    if (link) {
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        link.style.color = 'var(--primary-color)';
      } else {
        link.style.color = 'var(--text-gray)';
      }
    }
  });
}, 100);

window.addEventListener('scroll', updateActiveLink);

// ============================================
// Add CSS Animations to Document
// ============================================

const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(100px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes slideOutRight {
    from {
      opacity: 1;
      transform: translateX(0);
    }
    to {
      opacity: 0;
      transform: translateX(100px);
    }
  }

  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .notification {
    font-size: 1rem;
    max-width: 300px;
  }

  @media (max-width: 480px) {
    .notification {
      right: 10px !important;
      left: 10px !important;
      max-width: none;
    }
  }
`;
document.head.appendChild(style);

// ============================================
// Page Load Animation
// ============================================

window.addEventListener('load', () => {
  document.body.style.opacity = '1';
});

// Set initial body opacity to 0
if (document.readyState !== 'loading') {
  document.body.style.opacity = '1';
} else {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease-out';
  document.addEventListener('DOMContentLoaded', () => {
    document.body.style.opacity = '1';
  });
}

// ============================================
// Error Handling
// ============================================

window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});


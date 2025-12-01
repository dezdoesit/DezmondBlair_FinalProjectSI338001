const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReducedMotion) {
  document.documentElement.classList.add('reduced-motion');
}

function initCustomCursor() {
  if (prefersReducedMotion) return;

  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.setAttribute('tabindex', '-1');
  document.body.appendChild(cursor);

  const cursorPointer = document.createElement('div');
  cursorPointer.className = 'custom-cursor-pointer';
  cursorPointer.setAttribute('aria-hidden', 'true');
  cursorPointer.setAttribute('tabindex', '-1');
  document.body.appendChild(cursorPointer);

  document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    cursorPointer.style.left = e.clientX + 'px';
    cursorPointer.style.top = e.clientY + 'px';
  });

  document.querySelectorAll('a, button, input, textarea, select, [tabindex="0"]').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('cursor-hover');
      cursorPointer.classList.add('cursor-hover');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('cursor-hover');
      cursorPointer.classList.remove('cursor-hover');
    });
  });
}

function init() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
    return;
  }

  initCustomCursor();

  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    const isExternal = href && (href.startsWith('http') && !href.includes(window.location.hostname) || link.hasAttribute('target'));
    
    if (isExternal && !link.querySelector('.external-indicator')) {
      const text = link.textContent.trim();
      const indicator = document.createElement('span');
      indicator.className = 'external-indicator';
      indicator.setAttribute('role', 'presentation');
      indicator.textContent = ' ↗';
      link.appendChild(indicator);
      
      if (!link.getAttribute('aria-label')) {
        link.setAttribute('aria-label', text + ' (opens in new window)');
      }
      
      if (!link.hasAttribute('rel')) {
        link.setAttribute('rel', 'noopener noreferrer');
      }
    }
  });

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '#main') return;
      
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const offset = target.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: offset, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        target.setAttribute('tabindex', '-1');
        target.focus();
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
      }
    });
  });

  const skipLink = document.querySelector('.skip-link');
  if (skipLink) {
    skipLink.addEventListener('click', function() {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus();
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
      }
    });
  }

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      const lightbox = document.querySelector('#lightbox');
      if (lightbox && lightbox.style.display !== 'none') {
        const closeBtn = lightbox.querySelector('.lb-close');
        if (closeBtn) closeBtn.click();
      }
    }
  });

  document.querySelectorAll('a, button, [tabindex="0"]').forEach(el => {
    el.addEventListener('focus', function() { this.classList.add('keyboard-focus'); });
    el.addEventListener('blur', function() { this.classList.remove('keyboard-focus'); });
  });

  function fixAriaHiddenFocusable() {
    document.querySelectorAll('[aria-hidden="true"]').forEach(el => {
      if (el.matches('a, button, input, textarea, select') || 
          (el.hasAttribute('tabindex') && el.getAttribute('tabindex') !== '-1')) {
        el.setAttribute('tabindex', '-1');
      }
      
      const focusable = el.querySelectorAll('a:not([tabindex="-1"]), button:not([tabindex="-1"]), input:not([tabindex="-1"]), textarea:not([tabindex="-1"]), select:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])');
      
      if (focusable.length > 0) {
        if (el.id === 'lightboxOverlay' || el.id === 'lightbox') {
          el.removeAttribute('aria-hidden');
        } else {
          focusable.forEach(child => {
            if (child.hasAttribute('aria-hidden') || child.closest('[aria-hidden="true"]') === el) {
              child.setAttribute('tabindex', '-1');
            }
          });
        }
      }
    });
  }

  function fixListStructure() {
    document.querySelectorAll('ul, ol').forEach(list => {
      const invalid = [];
      Array.from(list.childNodes).forEach(child => {
        if (child.nodeType === Node.TEXT_NODE) return;
        
        if (child.nodeType === Node.ELEMENT_NODE && 
            !['LI', 'SCRIPT', 'TEMPLATE'].includes(child.tagName)) {
          invalid.push(child);
        }
      });
      
      invalid.forEach(child => {
        const li = document.createElement('li');
        li.appendChild(child.cloneNode(true));
        list.replaceChild(li, child);
      });
    });
  }

  fixAriaHiddenFocusable();
  fixListStructure();
  
  const observer = new MutationObserver((mutations) => {
    let needsFix = false;
    mutations.forEach(mutation => {
      if (mutation.addedNodes.length > 0) {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.id === 'lightbox' || node.id === 'lightboxOverlay' || node.querySelector('#lightbox, #lightboxOverlay')) {
              needsFix = true;
            }
            if (node.tagName === 'UL' || node.tagName === 'OL' || node.querySelector('ul, ol')) {
              needsFix = true;
            }
          }
        });
      }
    });
    if (needsFix) {
      setTimeout(() => {
        fixAriaHiddenFocusable();
        fixListStructure();
      }, 100);
    }
  });
  
  observer.observe(document.body, { childList: true, subtree: true });
}

init();

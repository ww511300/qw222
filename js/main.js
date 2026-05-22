// Theme Management
const ThemeManager = {
  STORAGE_KEY: 'portfolio-theme',
  
  init() {
    const savedTheme = localStorage.getItem(this.STORAGE_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = savedTheme || (prefersDark ? 'dark' : 'light');
    
    this.setTheme(theme);
    this.updateToggleButton(theme);
    
    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(this.STORAGE_KEY)) {
        this.setTheme(e.matches ? 'dark' : 'light');
        this.updateToggleButton(e.matches ? 'dark' : 'light');
      }
    });
  },
  
  setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(this.STORAGE_KEY, theme);
    this.updateToggleButton(theme);
  },
  
  toggle() {
    const current = document.documentElement.getAttribute('data-theme');
    const newTheme = current === 'dark' ? 'light' : 'dark';
    
    // Add transition animation
    document.body.style.transition = 'opacity 0.15s ease';
    document.body.style.opacity = '0.8';
    
    setTimeout(() => {
      this.setTheme(newTheme);
      document.body.style.opacity = '1';
    }, 150);
  },
  
  updateToggleButton(theme) {
    const btn = document.querySelector('.theme-toggle');
    if (btn) {
      btn.setAttribute('aria-label', theme === 'dark' ? '切换到日间模式' : '切换到暗黑模式');
    }
  }
};

// Mobile Menu
const MobileMenu = {
  init() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuBtn && navLinks) {
      menuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const isOpen = navLinks.classList.contains('active');
        menuBtn.textContent = isOpen ? '✕' : '☰';
      });
      
      // Close menu when clicking a link
      navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('active');
          menuBtn.textContent = '☰';
        });
      });
    }
  }
};

// Active Navigation Link
function setActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Guestbook Functionality
const Guestbook = {
  STORAGE_KEY: 'portfolio-guestbook',
  
  init() {
    if (!document.querySelector('.guestbook-list')) return;
    
    this.loadMessages();
    this.bindFormSubmit();
  },
  
  loadMessages() {
    const messages = JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
    const list = document.querySelector('.guestbook-list');
    
    if (list) {
      if (messages.length === 0) {
        list.innerHTML = '<p class="text-center" style="color: var(--text-secondary);">暂无留言，来成为第一个留言者吧！</p>';
      } else {
        list.innerHTML = messages.map(msg => `
          <div class="guestbook-item">
            <div class="author">${this.escapeHtml(msg.author)}</div>
            <div class="date">${new Date(msg.date).toLocaleDateString('zh-CN')}</div>
            <div class="content">${this.escapeHtml(msg.content)}</div>
          </div>
        `).join('');
      }
    }
  },
  
  bindFormSubmit() {
    const form = document.querySelector('.guestbook-form');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const author = form.querySelector('#author').value.trim();
      const content = form.querySelector('#content').value.trim();
      
      if (!author || !content) {
        alert('请填写昵称和留言内容');
        return;
      }
      
      const messages = JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
      messages.unshift({
        author,
        content,
        date: new Date().toISOString()
      });
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(messages));
      this.loadMessages();
      form.reset();
    });
  },
  
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  MobileMenu.init();
  setActiveNav();
  Guestbook.init();
});

// Expose toggle function globally
window.toggleTheme = () => ThemeManager.toggle();

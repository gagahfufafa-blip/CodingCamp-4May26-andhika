// ==================== State Management ====================
const state = {
    username: localStorage.getItem('username') || null,
    tasks: JSON.parse(localStorage.getItem('tasks')) || [],
    darkMode: localStorage.getItem('darkMode') === 'true',
    quickLinks: JSON.parse(localStorage.getItem('quickLinks')) || [
        { name: 'YouTube', url: 'https://youtube.com', icon: 'youtube' },
        { name: 'Google',  url: 'https://google.com',  icon: 'google'  },
        { name: 'GitHub',  url: 'https://github.com',  icon: 'github'  },
        { name: 'ChatGPT', url: 'https://chat.openai.com', icon: 'chatgpt' }
    ],
    timer: {
        minutes: 25,
        seconds: 0,
        isRunning: false,
        interval: null,
        sessions: parseInt(localStorage.getItem('sessions')) || 0
    }
};

// ==================== DOM Elements ====================
const elements = {
    // Greeting
    greeting: document.getElementById('greeting'),
    usernameDisplay: document.getElementById('username-display'),
    currentTime: document.getElementById('current-time'),
    currentDate: document.getElementById('current-date'),
    
    // Dark Mode
    darkModeToggle: document.getElementById('dark-mode-toggle'),
    
    // To-Do
    taskInput: document.getElementById('task-input'),
    addTaskBtn: document.getElementById('add-task-btn'),
    taskList: document.getElementById('task-list'),
    taskCount: document.getElementById('task-count'),
    duplicateMessage: document.getElementById('duplicate-message'),
    
    // Timer
    timerMinutes: document.getElementById('timer-minutes'),
    timerSeconds: document.getElementById('timer-seconds'),
    startBtn: document.getElementById('start-btn'),
    pauseBtn: document.getElementById('pause-btn'),
    resetBtn: document.getElementById('reset-btn'),
    sessionCount: document.getElementById('session-count'),
    
    // Quick Links
    quickLinks: document.getElementById('quick-links'),
    addLinkBtn: document.getElementById('add-link-btn'),
    
    // Modals
    usernameModal: document.getElementById('username-modal'),
    usernameInput: document.getElementById('username-input'),
    saveUsernameBtn: document.getElementById('save-username-btn'),
    
    linkModal: document.getElementById('link-modal'),
    linkNameInput: document.getElementById('link-name-input'),
    linkUrlInput: document.getElementById('link-url-input'),
    linkIconInput: document.getElementById('link-icon-input'),
    cancelLinkBtn: document.getElementById('cancel-link-btn'),
    saveLinkBtn: document.getElementById('save-link-btn'),
    
    // Edit Task Modal
    editTaskModal: document.getElementById('edit-task-modal'),
    editTaskInput: document.getElementById('edit-task-input'),
    cancelEditBtn: document.getElementById('cancel-edit-btn'),
    saveEditBtn: document.getElementById('save-edit-btn'),
    
    // Delete Task Modal
    deleteTaskModal: document.getElementById('delete-task-modal'),
    deleteTaskText: document.getElementById('delete-task-text'),
    cancelDeleteBtn: document.getElementById('cancel-delete-btn'),
    confirmDeleteBtn: document.getElementById('confirm-delete-btn'),
    
    // Toast Container
    toastContainer: document.getElementById('toast-container')
};

// Current editing/deleting task index
let currentEditIndex = null;
let currentDeleteIndex = null;

// ==================== Utility Functions ====================
function saveToLocalStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function formatTime(date) {
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${ampm}`;
}

function formatDate(date) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()} ${date.getFullYear()}`;
}

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    if (hour < 21) return 'Good Evening';
    return 'Good Night';
}

function getLinkIcon(url) {
    return detectBrandFromUrl(url);
}

// ==================== Brand SVG Icons ====================
const BRAND_ICONS = {
    youtube:  `<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="#FF0000"/>`,

    google:   `<path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>`,

    github:   `<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" fill="currentColor"/>`,

    chatgpt:  `<path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.843-3.369 2.02-1.168a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.402-.681zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" fill="#10a37f"/>`,

    twitter:  `<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" fill="currentColor"/>`,

    instagram:`<defs><radialGradient id="ig-grad" cx="30%" cy="107%" r="150%"><stop offset="0%" stop-color="#fdf497"/><stop offset="5%" stop-color="#fdf497"/><stop offset="45%" stop-color="#fd5949"/><stop offset="60%" stop-color="#d6249f"/><stop offset="90%" stop-color="#285AEB"/></radialGradient></defs><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" fill="url(#ig-grad)"/>`,

    facebook: `<path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" fill="#1877F2"/>`,

    linkedin: `<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" fill="#0A66C2"/>`,

    spotify:  `<path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" fill="#1DB954"/>`,

    reddit:   `<path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" fill="#FF4500"/>`,

    default:  `<path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z" fill="currentColor"/>`
};

function getSvgIcon(key) {
    const body = BRAND_ICONS[key] || BRAND_ICONS.default;
    return `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="28" height="28" style="width:28px;height:28px;display:block;flex-shrink:0">${body}</svg>`;
}

function detectBrandFromUrl(url) {
    const u = (url || '').toLowerCase();
    if (u.includes('youtube'))                    return 'youtube';
    if (u.includes('google'))                     return 'google';
    if (u.includes('github'))                     return 'github';
    if (u.includes('chat.openai') || u.includes('chatgpt')) return 'chatgpt';
    if (u.includes('twitter') || u.includes('x.com')) return 'twitter';
    if (u.includes('instagram'))                  return 'instagram';
    if (u.includes('facebook'))                   return 'facebook';
    if (u.includes('linkedin'))                   return 'linkedin';
    if (u.includes('spotify'))                    return 'spotify';
    if (u.includes('reddit'))                     return 'reddit';
    return 'default';
}

// ==================== Migration: old icon paths → brand keys ====================
function migrateQuickLinks() {
    let changed = false;
    state.quickLinks = state.quickLinks.map(link => {
        if (!link.icon || link.icon.startsWith('icons/') || link.icon === '') {
            changed = true;
            return { ...link, icon: detectBrandFromUrl(link.url) };
        }
        return link;
    });
    if (changed) saveToLocalStorage('quickLinks', state.quickLinks);
}

// ==================== Greeting Section ====================
function updateGreeting() {
    const now = new Date();
    elements.currentTime.textContent = formatTime(now);
    elements.currentDate.textContent = formatDate(now);

    const greetingText = getGreeting();
    const usernameSpan = document.getElementById('username-display');
    if (usernameSpan) {
        usernameSpan.textContent = state.username || 'User';
    }
    // Update only the greeting text node, leave the span & wave emoji intact
    const h1 = document.getElementById('greeting');
    if (h1) {
        for (const node of h1.childNodes) {
            if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
                node.textContent = `${greetingText}, `;
                break;
            }
        }
    }
}

// ==================== Dark Mode ====================
function toggleDarkMode() {
    state.darkMode = !state.darkMode;
    document.documentElement.setAttribute('data-theme', state.darkMode ? 'dark' : 'light');

    const iconMoon = elements.darkModeToggle.querySelector('.icon-moon');
    const iconSun  = elements.darkModeToggle.querySelector('.icon-sun');
    const text     = elements.darkModeToggle.querySelector('.text');

    if (state.darkMode) {
        iconMoon.style.display = 'none';
        iconSun.style.display  = 'block';
        text.textContent = 'Light Mode';
    } else {
        iconMoon.style.display = 'block';
        iconSun.style.display  = 'none';
        text.textContent = 'Dark Mode';
    }

    localStorage.setItem('darkMode', state.darkMode);
}

function initDarkMode() {
    if (state.darkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
        const iconMoon = elements.darkModeToggle.querySelector('.icon-moon');
        const iconSun  = elements.darkModeToggle.querySelector('.icon-sun');
        const text     = elements.darkModeToggle.querySelector('.text');
        iconMoon.style.display = 'none';
        iconSun.style.display  = 'block';
        text.textContent = 'Light Mode';
    }
}

// ==================== Username Modal ====================
function showUsernameModal() {
    elements.usernameModal.classList.add('active');
    elements.usernameInput.value = '';
    elements.usernameInput.focus();
}

function saveUsername() {
    const name = elements.usernameInput.value.trim();
    if (name) {
        state.username = name;
        localStorage.setItem('username', name);
        elements.usernameModal.classList.remove('active');
        updateGreeting();
    }
}

// ==================== Toast Notification System ====================
function showToast(type, title, message, duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
        <div class="toast-content">
            <div class="toast-title">${escapeHtml(title)}</div>
            <div class="toast-message">${escapeHtml(message)}</div>
        </div>
        <button class="toast-close">×</button>
        <div class="toast-progress"></div>
    `;
    
    elements.toastContainer.appendChild(toast);
    
    // Close button
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => removeToast(toast));
    
    // Auto remove after duration
    setTimeout(() => removeToast(toast), duration);
}

function removeToast(toast) {
    if (toast && toast.parentElement) {
        toast.classList.add('toast-exit');
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 300);
    }
}

// ==================== To-Do List ====================
function renderTasks() {
    elements.taskList.innerHTML = '';
    
    if (state.tasks.length === 0) {
        elements.taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <p>No tasks yet. Add one above!</p>
            </div>
        `;
        elements.taskCount.textContent = '0 tasks';
        return;
    }
    
    const completedCount = state.tasks.filter(t => t.completed).length;
    elements.taskCount.textContent = `${completedCount}/${state.tasks.length} completed`;
    
    state.tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text">${escapeHtml(task.text)}</span>
            <div class="task-actions">
                <button class="task-btn edit" title="Edit">
                    <svg viewBox="0 0 24 24" fill="none" width="14" height="14">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
                <button class="task-btn delete" title="Delete">
                    <svg viewBox="0 0 24 24" fill="none" width="14" height="14">
                        <polyline points="3 6 5 6 21 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M10 11v6M14 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                </button>
            </div>
        `;
        
        // Checkbox event
        const checkbox = li.querySelector('.task-checkbox');
        checkbox.addEventListener('change', () => toggleTask(index));
        
        // Edit event
        const editBtn = li.querySelector('.task-btn.edit');
        editBtn.addEventListener('click', () => editTask(index));
        
        // Delete event
        const deleteBtn = li.querySelector('.task-btn.delete');
        deleteBtn.addEventListener('click', () => confirmDeleteTask(index));
        
        elements.taskList.appendChild(li);
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function addTask() {
    const text = elements.taskInput.value.trim();
    if (!text) return;
    
    // Check for duplicates
    const isDuplicate = state.tasks.some(
        task => task.text.toLowerCase() === text.toLowerCase()
    );
    
    if (isDuplicate) {
        showToast('warning', 'Duplicate Task', 'This task already exists');
        return;
    }
    
    state.tasks.unshift({ text, completed: false });
    saveToLocalStorage('tasks', state.tasks);
    elements.taskInput.value = '';
    renderTasks();
    showToast('success', 'Task Added', `"${text}" has been added to your list`);
}

function toggleTask(index) {
    state.tasks[index].completed = !state.tasks[index].completed;
    saveToLocalStorage('tasks', state.tasks);
    renderTasks();
}

function editTask(index) {
    currentEditIndex = index;
    elements.editTaskInput.value = state.tasks[index].text;
    elements.editTaskModal.classList.add('active');
    elements.editTaskInput.focus();
    elements.editTaskInput.select();
}

function saveEditTask() {
    if (currentEditIndex === null) return;
    
    const newText = elements.editTaskInput.value.trim();
    if (!newText) {
        showToast('error', 'Error', 'Task cannot be empty');
        return;
    }
    
    // Check for duplicates (excluding current task)
    const isDuplicate = state.tasks.some(
        (task, i) => i !== currentEditIndex && task.text.toLowerCase() === newText.toLowerCase()
    );
    
    if (isDuplicate) {
        showToast('warning', 'Duplicate Task', 'This task already exists');
        return;
    }
    
    const oldText = state.tasks[currentEditIndex].text;
    state.tasks[currentEditIndex].text = newText;
    saveToLocalStorage('tasks', state.tasks);
    hideEditModal();
    renderTasks();
    showToast('success', 'Task Updated', 'Your task has been updated');
}

function hideEditModal() {
    elements.editTaskModal.classList.remove('active');
    currentEditIndex = null;
}

function confirmDeleteTask(index) {
    currentDeleteIndex = index;
    const taskText = state.tasks[index].text;
    elements.deleteTaskText.textContent = `Are you sure you want to delete "${taskText}"?`;
    elements.deleteTaskModal.classList.add('active');
}

function deleteTask() {
    if (currentDeleteIndex === null) return;
    
    const taskText = state.tasks[currentDeleteIndex].text;
    state.tasks.splice(currentDeleteIndex, 1);
    saveToLocalStorage('tasks', state.tasks);
    hideDeleteModal();
    renderTasks();
    showToast('success', 'Task Deleted', `"${taskText}" has been removed`);
}

function hideDeleteModal() {
    elements.deleteTaskModal.classList.remove('active');
    currentDeleteIndex = null;
}

// ==================== Focus Timer ====================
function updateTimerDisplay() {
    elements.timerMinutes.textContent = state.timer.minutes.toString().padStart(2, '0');
    elements.timerSeconds.textContent = state.timer.seconds.toString().padStart(2, '0');
}

function startTimer() {
    if (state.timer.isRunning) return;
    
    state.timer.isRunning = true;
    elements.startBtn.disabled = true;
    elements.pauseBtn.disabled = false;
    
    state.timer.interval = setInterval(() => {
        if (state.timer.seconds === 0) {
            if (state.timer.minutes === 0) {
                // Timer completed
                clearInterval(state.timer.interval);
                state.timer.isRunning = false;
                state.timer.sessions++;
                localStorage.setItem('sessions', state.timer.sessions);
                elements.sessionCount.textContent = state.timer.sessions;
                
                // Reset timer
                state.timer.minutes = 25;
                state.timer.seconds = 0;
                updateTimerDisplay();
                
                elements.startBtn.disabled = false;
                elements.pauseBtn.disabled = true;
                
                // Notification
                if (Notification.permission === 'granted') {
                    new Notification('Pomodoro Complete!', {
                        body: 'Great job! Take a short break.',
                        icon: '⏱️'
                    });
                } else {
                    alert('🎉 Pomodoro Complete! Great job!');
                }
                return;
            }
            state.timer.minutes--;
            state.timer.seconds = 59;
        } else {
            state.timer.seconds--;
        }
        updateTimerDisplay();
    }, 1000);
}

function pauseTimer() {
    if (!state.timer.isRunning) return;
    
    clearInterval(state.timer.interval);
    state.timer.isRunning = false;
    elements.startBtn.disabled = false;
    elements.pauseBtn.disabled = true;
}

function resetTimer() {
    clearInterval(state.timer.interval);
    state.timer.isRunning = false;
    state.timer.minutes = 25;
    state.timer.seconds = 0;
    updateTimerDisplay();
    elements.startBtn.disabled = false;
    elements.pauseBtn.disabled = true;
}

// ==================== Quick Links ====================
function renderQuickLinks() {
    elements.quickLinks.innerHTML = '';

    state.quickLinks.forEach((link, index) => {
        const a = document.createElement('a');
        a.className = 'quick-link';
        a.href = link.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';

        // Determine icon content
        let iconContent = '';
        const isImagePath = link.icon && (
            link.icon.startsWith('http') ||
            link.icon.endsWith('.png') ||
            link.icon.endsWith('.jpg') ||
            link.icon.endsWith('.svg') ||
            link.icon.startsWith('icons/')
        );

        if (isImagePath) {
            iconContent = `<img src="${link.icon}" alt="${escapeHtml(link.name)}" style="width:28px;height:28px;object-fit:contain;display:block">`;
        } else {
            const brandKey = link.icon || detectBrandFromUrl(link.url);
            iconContent = getSvgIcon(brandKey);
        }

        a.innerHTML = `
            <span class="link-icon">${iconContent}</span>
            <span class="link-name">${escapeHtml(link.name)}</span>
            <button class="delete-link" title="Delete">×</button>
        `;

        const deleteBtn = a.querySelector('.delete-link');
        deleteBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            deleteLink(index);
        });

        elements.quickLinks.appendChild(a);
    });
}

function showLinkModal() {
    elements.linkModal.classList.add('active');
    elements.linkNameInput.value = '';
    elements.linkUrlInput.value = '';
    elements.linkIconInput.value = '';
    elements.linkNameInput.focus();
}

function hideLinkModal() {
    elements.linkModal.classList.remove('active');
}

function saveLink() {
    const name = elements.linkNameInput.value.trim();
    let url = elements.linkUrlInput.value.trim();
    const customIcon = elements.linkIconInput.value.trim();

    if (!name || !url) {
        showToast('error', 'Error', 'Please fill in name and URL');
        return;
    }

    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
    }

    const icon = customIcon || detectBrandFromUrl(url);
    state.quickLinks.push({ name, url, icon });
    saveToLocalStorage('quickLinks', state.quickLinks);
    hideLinkModal();
    renderQuickLinks();
    showToast('success', 'Link Added', `${name} has been added to your quick links`);
}

function deleteLink(index) {
    const linkName = state.quickLinks[index].name;
    state.quickLinks.splice(index, 1);
    saveToLocalStorage('quickLinks', state.quickLinks);
    renderQuickLinks();
    showToast('success', 'Link Deleted', `${linkName} has been removed`);
}

// ==================== Event Listeners ====================
function initEventListeners() {
    // Dark Mode
    elements.darkModeToggle.addEventListener('click', toggleDarkMode);
    
    // Username Modal
    elements.saveUsernameBtn.addEventListener('click', saveUsername);
    elements.usernameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveUsername();
    });
    
    // To-Do
    elements.addTaskBtn.addEventListener('click', addTask);
    elements.taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    
    // Timer
    elements.startBtn.addEventListener('click', startTimer);
    elements.pauseBtn.addEventListener('click', pauseTimer);
    elements.resetBtn.addEventListener('click', resetTimer);
    
    // Quick Links
    elements.addLinkBtn.addEventListener('click', showLinkModal);
    elements.cancelLinkBtn.addEventListener('click', hideLinkModal);
    elements.saveLinkBtn.addEventListener('click', saveLink);
    
    // Edit Task Modal
    elements.cancelEditBtn.addEventListener('click', hideEditModal);
    elements.saveEditBtn.addEventListener('click', saveEditTask);
    elements.editTaskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveEditTask();
    });
    
    // Delete Task Modal
    elements.cancelDeleteBtn.addEventListener('click', hideDeleteModal);
    elements.confirmDeleteBtn.addEventListener('click', deleteTask);
    
    // Close modals on outside click
    elements.usernameModal.addEventListener('click', (e) => {
        if (e.target === elements.usernameModal) {
            // Username modal can't be closed by clicking outside
        }
    });
    
    elements.linkModal.addEventListener('click', (e) => {
        if (e.target === elements.linkModal) {
            hideLinkModal();
        }
    });
    
    elements.editTaskModal.addEventListener('click', (e) => {
        if (e.target === elements.editTaskModal) {
            hideEditModal();
        }
    });
    
    elements.deleteTaskModal.addEventListener('click', (e) => {
        if (e.target === elements.deleteTaskModal) {
            hideDeleteModal();
        }
    });
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// ==================== Initialization ====================
function init() {
    // Migrate old icon paths to brand keys
    migrateQuickLinks();

    // Initialize dark mode
    initDarkMode();
    
    // Update greeting immediately and every second
    updateGreeting();
    setInterval(updateGreeting, 1000);
    
    // Initialize timer display
    updateTimerDisplay();
    elements.sessionCount.textContent = state.timer.sessions;
    
    // Render tasks and links
    renderTasks();
    renderQuickLinks();
    
    // Setup event listeners
    initEventListeners();
    
    // Show username modal if no username
    if (!state.username) {
        showUsernameModal();
    }
}

// Start the app
document.addEventListener('DOMContentLoaded', init);

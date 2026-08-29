// Shared Navigation Component for AttendEase
// Usage: call renderNav('dashboard') on each page to inject the sidebar and topbar

const NAV_ITEMS = [
  { icon: 'dashboard', label: 'Dashboard', href: 'dashboard.html', id: 'dashboard' },
  { icon: 'calendar_today', label: 'Attendance', href: 'attendance.html', id: 'attendance' },
  { icon: 'group', label: 'Students/Employees', href: 'employees.html', id: 'employees' },
  { icon: 'domain', label: 'Classes/Departments', href: '#', id: 'departments' },
  { icon: 'analytics', label: 'Reports', href: 'reports.html', id: 'reports' },
  { icon: 'event_busy', label: 'Leave Requests', href: 'leave.html', id: 'leave' },
  { icon: 'notifications', label: 'Notifications', href: '#', id: 'notifications' },
  { icon: 'settings', label: 'Settings', href: 'settings.html', id: 'settings' },
];

const TAILWIND_CONFIG = `
  tailwind.config = {
    darkMode: "class",
    theme: {
      extend: {
        colors: {
          "secondary": "#0058be", "surface-dim": "#cbdbf5", "primary-fixed": "#dae2fd", "on-secondary-container": "#fefcff", "tertiary-fixed": "#fcdeb5", "surface-container-low": "#eff4ff", "surface": "#f8f9ff", "on-error-container": "#93000a", "surface-container-highest": "#d3e4fe", "on-surface": "#0b1c30", "surface-container": "#e5eeff", "outline": "#76777d", "primary": "#000000", "primary-fixed-dim": "#bec6e0", "surface-container-lowest": "#ffffff", "inverse-surface": "#213145", "on-secondary-fixed": "#001a42", "surface-variant": "#d3e4fe", "on-secondary-fixed-variant": "#004395", "on-tertiary-fixed": "#271901", "on-secondary": "#ffffff", "on-error": "#ffffff", "on-primary-fixed": "#131b2e", "tertiary-fixed-dim": "#dec29a", "outline-variant": "#c6c6cd", "surface-tint": "#565e74", "secondary-container": "#2170e4", "secondary-fixed-dim": "#adc6ff", "on-background": "#0b1c30", "inverse-on-surface": "#eaf1ff", "on-surface-variant": "#45464d", "on-primary": "#ffffff", "on-primary-container": "#7c839b", "inverse-primary": "#bec6e0", "on-primary-fixed-variant": "#3f465c", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "surface-container-high": "#dce9ff", "on-tertiary-fixed-variant": "#574425", "tertiary-container": "#271901", "on-tertiary-container": "#98805d", "tertiary": "#000000", "surface-bright": "#f8f9ff", "error": "#ba1a1a", "background": "#f8f9ff", "secondary-fixed": "#d8e2ff", "primary-container": "#131b2e"
        },
        borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" },
        spacing: { "container-max": "1280px", "3xl": "64px", "md": "16px", "gutter": "24px", "xl": "32px", "unit": "4px", "sm": "8px", "lg": "24px", "2xl": "48px", "xs": "4px" },
        fontFamily: { "label-md": ["Inter"], "body-lg": ["Inter"], "headline-md": ["Inter"], "label-sm": ["Inter"], "headline-lg-mobile": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "body-sm": ["Inter"], "display": ["Inter"] },
        fontSize: {
          "label-md": ["14px", { "lineHeight": "1", "letterSpacing": "0.05em", "fontWeight": "600" }],
          "body-lg": ["18px", { "lineHeight": "1.6", "fontWeight": "400" }],
          "headline-md": ["24px", { "lineHeight": "1.3", "fontWeight": "600" }],
          "label-sm": ["12px", { "lineHeight": "1", "fontWeight": "500" }],
          "headline-lg-mobile": ["24px", { "lineHeight": "1.2", "fontWeight": "600" }],
          "body-md": ["16px", { "lineHeight": "1.5", "fontWeight": "400" }],
          "headline-lg": ["32px", { "lineHeight": "1.2", "letterSpacing": "-0.01em", "fontWeight": "600" }],
          "body-sm": ["14px", { "lineHeight": "1.5", "fontWeight": "400" }],
          "display": ["48px", { "lineHeight": "1.1", "letterSpacing": "-0.02em", "fontWeight": "700" }]
        }
      }
    }
  }
`;

function renderNav(activePage) {
  const sidebarItems = NAV_ITEMS.map(item => {
    const isActive = item.id === activePage;
    if (isActive) {
      return `<a class="flex items-center gap-md px-md py-sm bg-surface-container-highest text-secondary border-l-4 border-secondary hover:bg-surface-container-low transition-colors active:scale-[0.98] duration-200 mx-sm rounded-r-lg" href="${item.href}">
        <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;">${item.icon}</span>
        <span class="font-label-md text-label-md">${item.label}</span>
      </a>`;
    }
    return `<a class="flex items-center gap-md px-md py-sm text-on-surface-variant hover:bg-surface-container-low transition-colors active:scale-[0.98] duration-200 mx-sm rounded-lg" href="${item.href}">
      <span class="material-symbols-outlined">${item.icon}</span>
      <span class="font-label-md text-label-md">${item.label}</span>
    </a>`;
  }).join('');

  const sidebarHTML = `
    <nav class="hidden md:flex bg-surface fixed left-0 top-0 h-full w-[280px] shadow-sm flex-col py-xl border-r border-outline-variant z-20" id="sidebar">
      <div class="px-lg mb-xl flex items-center gap-md">
        <div class="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center text-on-secondary font-bold text-lg">AE</div>
        <div>
          <h1 class="font-headline-md text-headline-md font-bold text-on-surface tracking-tight">AttendEase</h1>
          <p class="font-label-sm text-label-sm text-secondary mt-xs">Management Suite</p>
        </div>
      </div>
      <div class="flex-1 overflow-y-auto space-y-unit">
        ${sidebarItems}
      </div>
      <div class="mt-auto px-sm border-t border-outline-variant pt-md">
        <a class="flex items-center gap-md px-md py-sm text-on-surface-variant hover:bg-surface-container-low transition-colors rounded-lg" href="index.html">
          <span class="material-symbols-outlined">logout</span>
          <span class="font-label-md text-label-md">Logout</span>
        </a>
      </div>
    </nav>

    <!-- Mobile Sidebar Overlay -->
    <div class="fixed inset-0 bg-on-surface/40 z-30 opacity-0 pointer-events-none transition-opacity duration-300" id="mobile-overlay"></div>
    <nav class="fixed left-0 top-0 h-full w-[280px] bg-surface shadow-lg flex-col py-xl border-r border-outline-variant z-40 flex md:hidden transform -translate-x-full transition-transform duration-300" id="mobile-sidebar">
      <div class="px-lg mb-xl flex items-center justify-between">
        <div class="flex items-center gap-md">
          <div class="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center text-on-secondary font-bold">AE</div>
          <div>
            <h1 class="font-headline-md text-headline-md font-bold text-on-surface">AttendEase</h1>
            <p class="font-label-sm text-label-sm text-secondary">Management Suite</p>
          </div>
        </div>
        <button class="text-on-surface-variant p-2" id="close-mobile-nav">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <div class="flex-1 overflow-y-auto space-y-unit">
        ${sidebarItems}
      </div>
      <div class="px-sm border-t border-outline-variant pt-md">
        <a class="flex items-center gap-md px-md py-sm text-on-surface-variant hover:bg-surface-container-low transition-colors rounded-lg" href="index.html">
          <span class="material-symbols-outlined">logout</span>
          <span class="font-label-md text-label-md">Logout</span>
        </a>
      </div>
    </nav>
  `;

  const topbarHTML = `
    <header class="bg-surface-container-lowest border-b border-outline-variant shadow-sm flex justify-between items-center h-[64px] px-lg sticky top-0 z-10 w-full">
      <div class="flex items-center w-1/3">
        <button class="md:hidden p-sm text-secondary mr-sm" id="mobile-menu-btn">
          <span class="material-symbols-outlined">menu</span>
        </button>
        <div class="relative w-full max-w-md hidden md:block">
          <span class="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
          <input class="w-full bg-surface-container-low border-none rounded-full py-2 pl-xl pr-md font-body-sm text-body-sm text-on-surface placeholder-on-surface-variant focus:ring-2 focus:ring-secondary focus:bg-surface-container-lowest transition-colors" placeholder="Search..." type="text"/>
        </div>
      </div>
      <div class="flex items-center gap-md justify-end w-1/3 md:w-auto">
        <button class="text-on-surface-variant hover:text-secondary transition-colors relative p-sm">
          <span class="material-symbols-outlined">notifications</span>
          <span class="absolute top-sm right-sm w-2 h-2 bg-error rounded-full"></span>
        </button>
        <button class="w-10 h-10 rounded-full overflow-hidden border border-outline-variant flex-shrink-0">
          <img alt="User Profile Avatar" class="w-full h-full object-cover" src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&q=80"/>
        </button>
      </div>
    </header>
  `;

  // Inject into page
  const sidebarEl = document.getElementById('sidebar-container');
  const topbarEl = document.getElementById('topbar-container');
  if (sidebarEl) sidebarEl.innerHTML = sidebarHTML;
  if (topbarEl) topbarEl.innerHTML = topbarHTML;

  // Mobile menu logic
  setTimeout(() => {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileSidebar = document.getElementById('mobile-sidebar');
    const mobileOverlay = document.getElementById('mobile-overlay');
    const closeMobileNav = document.getElementById('close-mobile-nav');

    function openMobileNav() {
      mobileSidebar.classList.remove('-translate-x-full');
      mobileOverlay.classList.remove('opacity-0', 'pointer-events-none');
    }
    function closeMobileNavFn() {
      mobileSidebar.classList.add('-translate-x-full');
      mobileOverlay.classList.add('opacity-0', 'pointer-events-none');
    }
    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openMobileNav);
    if (closeMobileNav) closeMobileNav.addEventListener('click', closeMobileNavFn);
    if (mobileOverlay) mobileOverlay.addEventListener('click', closeMobileNavFn);
  }, 100);
}

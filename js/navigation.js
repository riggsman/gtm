// Navigation dynamic loading

// Load site name/brand
async function loadSiteBrand() {
    try {
        const settings = await settingsAPI.get();
        const brandElements = document.querySelectorAll('.navbar-brand');
        brandElements.forEach(el => {
            if (el.id !== 'navbar-brand-ignore') {  // Allow skipping if needed
                // Apply site name typography
                const siteNameStyle = {
                    fontFamily: settings.site_name_font_family || 'inherit',
                    fontSize: settings.site_name_font_size || '1.25rem',
                    fontWeight: settings.site_name_font_weight || 'bold',
                    color: settings.site_name_color || 'inherit'
                };
                let siteNameStyles = Object.entries(siteNameStyle)
                    .filter(([_, v]) => v !== 'inherit' && v !== null)
                    .map(([k, v]) => `${k.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${v}`)
                    .join('; ');
                
                // Apply tagline typography
                const taglineStyle = {
                    fontFamily: settings.tagline_font_family || 'inherit',
                    fontSize: settings.tagline_font_size || '0.7rem',
                    fontWeight: settings.tagline_font_weight || 'normal',
                    color: settings.tagline_color || 'rgba(255,255,255,0.5)'
                };
                let taglineStyles = Object.entries(taglineStyle)
                    .filter(([_, v]) => v !== 'inherit' && v !== null)
                    .map(([k, v]) => `${k.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${v}`)
                    .join('; ');
                
                let html = `<span style="${siteNameStyles}">${escapeHtml(settings.site_name || 'Glorious Church')}</span>`;
                if (settings.tagline) {
                    html += `<br><small class="d-block" style="${taglineStyles}">${escapeHtml(settings.tagline)}</small>`;
                }
                el.innerHTML = html;
            }
        });
    } catch (error) {
        console.error('Error loading site brand:', error);
        // Use default if API fails
        const brandElements = document.querySelectorAll('.navbar-brand');
        brandElements.forEach(el => {
            if (!el.textContent || el.textContent === 'PCC') {
                el.textContent = 'Glorious Church';
            }
        });
    }
}

// Get current page name from URL
function getCurrentPage() {
    const path = window.location.pathname;
    const page = path.split('/').pop() || 'index.html';
    return page;
}

// Load and render navigation
async function loadNavigation() {
    try {
        const items = await navigationAPI.getAll();
        const container = document.getElementById('navbar-nav-items');
        
        if (!container) {
            console.warn('Navigation container not found');
            return;
        }
        
        if (!items || items.length === 0) {
            // Load default navigation if none configured
            loadDefaultNavigation(container);
            return;
        }
        
        const currentPage = getCurrentPage();
        
        container.innerHTML = items.map(item => {
            const isActive = currentPage === item.url || (currentPage === '' && item.url === 'index.html');
            return `
                <li class="nav-item">
                    <a class="nav-link ${isActive ? 'active' : ''}" href="${escapeHtml(item.url)}">${escapeHtml(item.label)}</a>
                </li>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading navigation:', error);
        // Load default navigation on error
        const container = document.getElementById('navbar-nav-items');
        if (container) {
            loadDefaultNavigation(container);
        }
    }
}

// Fallback to default navigation
function loadDefaultNavigation(container) {
    const currentPage = getCurrentPage();
    const defaultNav = [
        { label: 'Home', url: 'index.html' },
        { label: 'About', url: 'about.html' },
        { label: 'Branches', url: 'branches.html' },
        { label: 'Departments', url: 'departments.html' },
        { label: 'Events', url: 'events.html' },
        { label: 'Blog', url: 'blog.html' },
        { label: 'Gallery', url: 'gallery.html' },
        { label: 'Contact', url: 'contact.html' }
    ];
    
    container.innerHTML = defaultNav.map(item => {
        const isActive = currentPage === item.url || (currentPage === '' && item.url === 'index.html');
        return `
            <li class="nav-item">
                <a class="nav-link ${isActive ? 'active' : ''}" href="${escapeHtml(item.url)}">${escapeHtml(item.label)}</a>
            </li>
        `;
    }).join('');
}

function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Load navigation and site brand when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    loadSiteBrand();
    loadNavigation();
});

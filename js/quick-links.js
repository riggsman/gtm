// Quick Links Loader - Fetches and displays quick links from server settings

// Page name to URL mapping
const pageUrlMap = {
    'index': 'index.html',
    'about': 'about.html',
    'branches': 'branches.html',
    'departments': 'departments.html',
    'contact': 'contact.html',
    'gallery': 'gallery.html',
    'blog': 'blog.html',
    'events': 'events.html'
};

// Page name to display title mapping
const pageTitleMap = {
    'index': 'Home',
    'about': 'About',
    'branches': 'Branches',
    'departments': 'Departments',
    'contact': 'Contact',
    'gallery': 'Gallery',
    'blog': 'Blog',
    'events': 'Events'
};

// Load and apply quick links from settings API
async function loadQuickLinks() {
    try {
        const settings = await settingsAPI.get();
        
        // Check if quick links section should be visible
        let selectedPages = [];
        try {
            if (settings.quick_links_pages) {
                selectedPages = typeof settings.quick_links_pages === 'string' 
                    ? JSON.parse(settings.quick_links_pages) 
                    : settings.quick_links_pages;
            }
        } catch (e) {
            console.error('Error parsing quick_links_pages:', e);
            selectedPages = [];
        }
        const hasPages = Array.isArray(selectedPages) && selectedPages.length > 0;
        // Handle both string "1" and integer 1
        const sectionVisible = settings.quick_links_section_visible;
        const isSectionVisible = (sectionVisible === 1 || sectionVisible === '1' || sectionVisible === true) && hasPages;
        
        console.log('Quick Links Debug:', {
            sectionVisible,
            selectedPages,
            hasPages,
            isSectionVisible
        });
        
        // Show/hide quick links section
        const quickLinksSections = document.querySelectorAll('[data-quick-links-section]');
        quickLinksSections.forEach(section => {
            if (isSectionVisible) {
                section.style.display = '';
            } else {
                section.style.display = 'none';
            }
        });
        
        // Update quick links list
        const quickLinksLists = document.querySelectorAll('[data-quick-links-list]');
        quickLinksLists.forEach(list => {
            // Clear existing items
            list.innerHTML = '';
            
            // Add selected pages
            selectedPages.forEach(pageName => {
                const url = pageUrlMap[pageName] || `${pageName}.html`;
                const title = pageTitleMap[pageName] || pageName.charAt(0).toUpperCase() + pageName.slice(1);
                
                const li = document.createElement('li');
                li.innerHTML = `<a href="${url}" class="text-white text-decoration-none">${title}</a>`;
                list.appendChild(li);
            });
            
            // If no pages selected, hide the list
            if (selectedPages.length === 0) {
                list.closest('.col-md-6, .col-lg-4')?.style.setProperty('display', 'none');
            }
        });
        
        // Also try to load custom pages from API if needed
        if (selectedPages.length > 0) {
            try {
                const pages = await pagesAPI.getAll(false);
                const customPages = pages.filter(p => p.is_published === 1 && selectedPages.includes(p.page_name));
                
                customPages.forEach(page => {
                    const url = `${page.page_name}.html`;
                    const title = page.title || page.page_name;
                    
                    quickLinksLists.forEach(list => {
                        // Check if this page is already in the list
                        const existing = Array.from(list.querySelectorAll('a')).find(a => 
                            a.getAttribute('href') === url
                        );
                        
                        if (!existing) {
                            const li = document.createElement('li');
                            li.innerHTML = `<a href="${url}" class="text-white text-decoration-none">${title}</a>`;
                            list.appendChild(li);
                        }
                    });
                });
            } catch (error) {
                console.log('Could not load custom pages for quick links:', error);
            }
        }
    } catch (error) {
        console.error('Error loading quick links:', error);
        // On error, hide sections
        const quickLinksSections = document.querySelectorAll('[data-quick-links-section]');
        quickLinksSections.forEach(section => {
            section.style.display = 'none';
        });
    }
}

// Load quick links when DOM is ready
document.addEventListener('DOMContentLoaded', loadQuickLinks);

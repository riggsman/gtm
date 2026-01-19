// Load gallery images from API
async function loadGallery(category = null) {
    try {
        const images = await galleryAPI.getAll(category);
        const container = document.getElementById('gallery-container');
        
        if (!images || images.length === 0) {
            container.innerHTML = '<div class="col-12"><p class="text-center text-muted">No images found.</p></div>';
            return;
        }
        
        container.innerHTML = images.map(image => `
            <div class="col-md-6 col-lg-4 gallery-item" data-category="${escapeHtml(image.category)}">
                <div class="card h-100 shadow-sm">
                    <img src="http://localhost:8000${image.image_url}" class="card-img-top" alt="${escapeHtml(image.title)}" style="height: 250px; object-fit: cover;">
                    <div class="card-body">
                        <h5 class="card-title">${escapeHtml(image.title)}</h5>
                        ${image.description ? `<p class="text-muted">${escapeHtml(image.description)}</p>` : ''}
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading gallery:', error);
        document.getElementById('gallery-container').innerHTML = 
            '<div class="col-12"><p class="text-center text-danger">Error loading gallery. Please try again later.</p></div>';
    }
}

function filterGallery(category) {
    const items = document.querySelectorAll('.gallery-item');
    const buttons = document.querySelectorAll('.btn-outline-primary');
    
    // Update active button
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Filter items
    items.forEach(item => {
        if (category === 'all' || item.dataset.category === category) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text ? text.replace(/[&<>"']/g, m => map[m]) : '';
}

// Load page settings and apply visibility
async function loadPageSettings() {
    try {
        const page = await pagesAPI.getByName('gallery', false);
        if (!page || page.is_published === 0) return;
        
        // Apply page header settings
        const pageHeader = document.querySelector('.page-header');
        if (pageHeader) {
            pageHeader.style.display = page.page_header_visible === 1 ? 'block' : 'none';
            if (page.page_header_title) {
                const titleEl = pageHeader.querySelector('h1');
                if (titleEl) titleEl.textContent = page.page_header_title;
            }
            if (page.page_header_subtitle) {
                const subtitleEl = pageHeader.querySelector('p.lead');
                if (subtitleEl) subtitleEl.textContent = page.page_header_subtitle;
            }
        }
        
        // Apply gallery sections visibility
        const galleryContent = document.querySelector('.gallery-content');
        if (galleryContent) {
            // Filter buttons section
            const filterSection = galleryContent.querySelector('.text-center.mb-5');
            if (filterSection) {
                filterSection.style.display = page.gallery_filter_section_visible === 1 ? 'block' : 'none';
            }
            
            // Gallery grid section
            const galleryContainer = document.getElementById('gallery-container');
            if (galleryContainer) {
                galleryContainer.closest('.row').style.display = page.gallery_content_section_visible === 1 ? 'flex' : 'none';
            }
        }
    } catch (error) {
        console.log('Page settings not found, using defaults');
    }
}

// Load gallery when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadGallery();
    loadPageSettings();
});

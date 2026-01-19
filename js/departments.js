// Load page settings and apply visibility
async function loadPageSettings() {
    try {
        const page = await pagesAPI.getByName('departments', false);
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
        
        // Apply departments content section visibility
        const departmentsContent = document.querySelector('.departments-content');
        if (departmentsContent) {
            departmentsContent.style.display = page.departments_content_section_visible === 1 ? 'block' : 'none';
        }
        
        // Load and display generic content fields if visible
        const container = document.querySelector('.departments-content .container');
        if (container) {
            let contentHtml = '';
            
            // Check if we need to add content before departments
            const hasContentBefore = (page.content1_visible === 1 && page.content1) || 
                                    (page.content2_visible === 1 && page.content2) || 
                                    (page.content3_visible === 1 && page.content3);
            
            if (hasContentBefore) {
                // Remove any existing generic content to avoid duplicates
                const existingContent = container.querySelector('.departments-intro-content');
                if (existingContent) existingContent.remove();
                
                contentHtml = '<div class="departments-intro-content mb-4">';
                
                if (page.content1_visible === 1 && page.content1) {
                    contentHtml += `
                        <div class="mb-4">
                            <h3>${escapeHtml(page.content1_label || 'Introduction')}</h3>
                            <p>${escapeHtml(page.content1).replace(/\n/g, '<br>')}</p>
                        </div>
                    `;
                }
                
                if (page.content2_visible === 1 && page.content2) {
                    contentHtml += `
                        <div class="mb-4">
                            <h3>${escapeHtml(page.content2_label || 'Content 2')}</h3>
                            <p>${escapeHtml(page.content2).replace(/\n/g, '<br>')}</p>
                        </div>
                    `;
                }
                
                if (page.content3_visible === 1 && page.content3) {
                    contentHtml += `
                        <div class="mb-4">
                            <h3>${escapeHtml(page.content3_label || 'Content 3')}</h3>
                            <p>${escapeHtml(page.content3).replace(/\n/g, '<br>')}</p>
                        </div>
                    `;
                }
                
                contentHtml += '</div>';
                
                // Insert before departments container
                const departmentsContainer = document.getElementById('departments-container');
                if (departmentsContainer) {
                    departmentsContainer.insertAdjacentHTML('beforebegin', contentHtml);
                }
            } else {
                // Remove content if it exists but is now hidden
                const existingContent = container.querySelector('.departments-intro-content');
                if (existingContent) existingContent.remove();
            }
        }
    } catch (error) {
        console.log('Page settings not found, using defaults');
    }
}

// Departments page dynamic content loading
document.addEventListener('DOMContentLoaded', () => {
    loadDepartments();
    loadPageSettings();
});

async function loadDepartments() {
    try {
        const departments = await departmentsAPI.getAll();
        const container = document.getElementById('departments-container');
        
        if (!departments || departments.length === 0) {
            container.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-info text-center" role="alert">
                        No departments available at this time. Please check back later.
                    </div>
                </div>
            `;
            return;
        }
        
        container.innerHTML = departments.map(dept => `
            <div class="col-md-6 col-lg-4">
                <div class="card h-100 shadow-sm">
                    ${dept.image_url ? `
                        <img src="http://localhost:8000${escapeHtml(dept.image_url)}" class="card-img-top" alt="${escapeHtml(dept.name)}" style="height: 200px; object-fit: cover;">
                    ` : ''}
                    <div class="card-body text-center">
                        ${!dept.image_url ? `<i class="${dept.icon || 'bi bi-building'} text-primary fs-1 mb-3"></i>` : ''}
                        <h5 class="card-title">${escapeHtml(dept.name)}</h5>
                        <p class="card-text">${escapeHtml(dept.description || '')}</p>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading departments:', error);
        const container = document.getElementById('departments-container');
        container.innerHTML = `
            <div class="col-12">
                <div class="alert alert-warning text-center" role="alert">
                    Error loading departments. Please refresh the page or check back later.
                </div>
            </div>
        `;
    }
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

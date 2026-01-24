// Load branches from API
async function loadBranches() {
    try {
        const branches = await branchesAPI.getAll();
        const container = document.getElementById('branches-container');
        
        if (!branches || branches.length === 0) {
            container.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-info text-center" role="alert">
                        No branches available at this time. Please check back later.
                    </div>
                </div>
            `;
            return;
        }
        
        container.innerHTML = branches.map(branch => `
            <div class="col-md-6 col-lg-4">
                <div class="card h-100 shadow-sm">
                    <div class="card-body text-center">
                        <i class="bi bi-diagram-3 text-primary fs-1 mb-3"></i>
                        <h5 class="card-title">${escapeHtml(branch.name)}</h5>
                        <p class="text-muted"><i class="bi bi-geo-alt"></i> ${escapeHtml(branch.location)}</p>
                        ${branch.description ? `<p class="card-text">${escapeHtml(branch.description)}</p>` : ''}
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading branches:', error);
        const container = document.getElementById('branches-container');
        container.innerHTML = `
            <div class="col-12">
                <div class="alert alert-warning text-center" role="alert">
                    Error loading branches. Please refresh the page or check back later.
                </div>
            </div>
        `;
    }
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
        const page = await pagesAPI.getByName('branches', false);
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
        
        // Apply branches content section visibility
        const branchesContent = document.querySelector('.branches-content');
        if (branchesContent) {
            branchesContent.style.display = page.branches_content_section_visible === 1 ? 'block' : 'none';
        }
        
        // Load and display generic content fields if visible
        const container = document.querySelector('.branches-content .container');
        if (container) {
            let contentHtml = '';
            
            // Check if we need to add content before branches
            const hasContentBefore = (page.content1_visible === 1 && page.content1) || 
                                    (page.content2_visible === 1 && page.content2) || 
                                    (page.content3_visible === 1 && page.content3);
            
            if (hasContentBefore) {
                // Remove any existing generic content to avoid duplicates
                const existingContent = container.querySelector('.branches-intro-content');
                if (existingContent) existingContent.remove();
                
                contentHtml = '<div class="branches-intro-content mb-4">';
                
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
                
                // Insert before branches container
                const branchesContainer = document.getElementById('branches-container');
                if (branchesContainer) {
                    branchesContainer.insertAdjacentHTML('beforebegin', contentHtml);
                }
            } else {
                // Remove content if it exists but is now hidden
                const existingContent = container.querySelector('.branches-intro-content');
                if (existingContent) existingContent.remove();
            }
        }
    } catch (error) {
        console.log('Page settings not found, using defaults');
    }
}

// Load branches when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadBranches();
    loadPageSettings();
});

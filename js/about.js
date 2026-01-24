// About page dynamic content loading - now uses Pages API

async function loadAboutContent() {
    try {
        // Try to get the "about" page from the Pages API (only published content)
        let page;
        try {
            page = await pagesAPI.getByName('about', false);
        } catch (error) {
            // If page doesn't exist or not published, try legacy About API as fallback
            const about = await aboutAPI.get();
            if (about && (about.history || about.mission || about.vision)) {
                loadLegacyAboutContent(about);
                return;
            }
            // No content available
            const container = document.getElementById('about-content-container');
            container.innerHTML = `
                <div class="row">
                    <div class="col-lg-8 mx-auto">
                        <div class="alert alert-info text-center" role="alert">
                            <h4>About Glorious Church</h4>
                            <p>Content will be available soon. Please check back later.</p>
                        </div>
                    </div>
                </div>
            `;
            return;
        }
        
        // Use the Page model data
        const container = document.getElementById('about-content-container');
        
        if (!page || page.is_published !== 1) {
            container.innerHTML = `
                <div class="row">
                    <div class="col-lg-8 mx-auto">
                        <div class="alert alert-info text-center" role="alert">
                            <h4>About Glorious Church</h4>
                            <p>Content will be available soon. Please check back later.</p>
                        </div>
                    </div>
                </div>
            `;
            return;
        }
        
        let html = '';
        let hasAnyContent = false;
        
        // Page Header (common to all pages)
        const pageHeader = document.querySelector('.page-header');
        if (pageHeader) {
            if (page.page_header_visible === 1) {
                pageHeader.style.display = 'block';
                const headerTitleEl = pageHeader.querySelector('h1');
                const headerSubtitleEl = pageHeader.querySelector('p.lead');
                if (headerTitleEl && page.page_header_title) headerTitleEl.textContent = page.page_header_title;
                if (headerSubtitleEl && page.page_header_subtitle) headerSubtitleEl.textContent = page.page_header_subtitle;
            } else {
                pageHeader.style.display = 'none';
            }
        }
        
        // Show fields that are visible (even if content is null/empty)
        if (page.history_visible === 1) {
            html += `
                <h2 class="mb-4">Our History</h2>
            `;
            if (page.history && page.history.trim()) {
                html += `<p class="lead">${escapeHtml(page.history).replace(/\n/g, '<br>')}</p>`;
                hasAnyContent = true;
            } else {
                html += `<p class="text-muted">Content coming soon...</p>`;
            }
        }
        
        if (page.mission_visible === 1) {
            html += `
                <h3 class="mt-5 mb-3">Our Mission</h3>
            `;
            if (page.mission && page.mission.trim()) {
                html += `<p>${escapeHtml(page.mission).replace(/\n/g, '<br>')}</p>`;
                hasAnyContent = true;
            } else {
                html += `<p class="text-muted">Content coming soon...</p>`;
            }
        }
        
        if (page.vision_visible === 1) {
            html += `
                <h3 class="mt-5 mb-3">Our Vision</h3>
            `;
            if (page.vision && page.vision.trim()) {
                html += `<p>${escapeHtml(page.vision).replace(/\n/g, '<br>')}</p>`;
                hasAnyContent = true;
            } else {
                html += `<p class="text-muted">Content coming soon...</p>`;
            }
        }
        
        if (page.values_visible === 1) {
            html += `<h3 class="mt-5 mb-3">Our Values</h3>`;
            if (page.values && page.values.trim()) {
                // Parse values - can be JSON array, comma-separated, or newline-separated
                let valuesList = [];
                try {
                    valuesList = JSON.parse(page.values);
                } catch (e) {
                    // If not JSON, try splitting by comma or newline
                    valuesList = page.values.split(/[,\n]/).map(v => v.trim()).filter(v => v);
                }
                
                if (valuesList.length > 0) {
                    html += `
                        <ul class="list-unstyled">
                            ${valuesList.map(value => `
                                <li class="mb-2"><i class="bi bi-check-circle-fill text-primary me-2"></i>${escapeHtml(value)}</li>
                            `).join('')}
                        </ul>
                    `;
                    hasAnyContent = true;
                } else {
                    html += `<p class="text-muted">Content coming soon...</p>`;
                }
            } else {
                html += `<p class="text-muted">Content coming soon...</p>`;
            }
        }
        
        if (page.institutions_visible === 1) {
            html += `
                <h3 class="mt-5 mb-3">Our Institutions</h3>
            `;
            if (page.institutions && page.institutions.trim()) {
                html += `<p>${escapeHtml(page.institutions).replace(/\n/g, '<br>')}</p>`;
                hasAnyContent = true;
            } else {
                html += `<p class="text-muted">Content coming soon...</p>`;
            }
        }
        
        // Show custom content fields if visible
        if (page.content1_visible === 1) {
            html += `
                <h3 class="mt-5 mb-3">${escapeHtml(page.content1_label || 'Content 1')}</h3>
            `;
            if (page.content1 && page.content1.trim()) {
                html += `<p>${escapeHtml(page.content1).replace(/\n/g, '<br>')}</p>`;
                hasAnyContent = true;
            } else {
                html += `<p class="text-muted">Content coming soon...</p>`;
            }
        }
        
        if (page.content2_visible === 1) {
            html += `
                <h3 class="mt-5 mb-3">${escapeHtml(page.content2_label || 'Content 2')}</h3>
            `;
            if (page.content2 && page.content2.trim()) {
                html += `<p>${escapeHtml(page.content2).replace(/\n/g, '<br>')}</p>`;
                hasAnyContent = true;
            } else {
                html += `<p class="text-muted">Content coming soon...</p>`;
            }
        }
        
        if (page.content3_visible === 1) {
            html += `
                <h3 class="mt-5 mb-3">${escapeHtml(page.content3_label || 'Content 3')}</h3>
            `;
            if (page.content3 && page.content3.trim()) {
                html += `<p>${escapeHtml(page.content3).replace(/\n/g, '<br>')}</p>`;
                hasAnyContent = true;
            } else {
                html += `<p class="text-muted">Content coming soon...</p>`;
            }
        }
        
        // Only show "Content will be available soon" if NO sections are visible at all
        if (!html) {
            html = `
                <div class="alert alert-info text-center" role="alert">
                    <h4>About Glorious Church</h4>
                    <p>Content will be available soon. Please check back later.</p>
                </div>
            `;
        }
        
        // Wrap content in a centered column for better readability
        container.innerHTML = `
            <div class="row">
                <div class="col-lg-8 mx-auto">
                    ${html}
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading about content:', error);
        const container = document.getElementById('about-content-container');
        container.innerHTML = `
            <div class="row">
                <div class="col-lg-8 mx-auto">
                    <div class="alert alert-warning text-center" role="alert">
                        Error loading content. Please refresh the page or check back later.
                    </div>
                </div>
            </div>
        `;
    }
}

// Fallback to legacy About API if Page doesn't exist
function loadLegacyAboutContent(about) {
    const container = document.getElementById('about-content-container');
    let html = '';
    
    if (about.history) {
        html += `
            <h2 class="mb-4">Our History</h2>
            <p class="lead">${escapeHtml(about.history)}</p>
        `;
    }
    
    if (about.mission) {
        html += `
            <h3 class="mt-5 mb-3">Our Mission</h3>
            <p>${escapeHtml(about.mission)}</p>
        `;
    }
    
    if (about.vision) {
        html += `
            <h3 class="mt-5 mb-3">Our Vision</h3>
            <p>${escapeHtml(about.vision)}</p>
        `;
    }
    
    if (about.values) {
        let valuesList = [];
        try {
            valuesList = JSON.parse(about.values);
        } catch (e) {
            valuesList = about.values.split(/[,\n]/).map(v => v.trim()).filter(v => v);
        }
        
        if (valuesList.length > 0) {
            html += `
                <h3 class="mt-5 mb-3">Our Values</h3>
                <ul class="list-unstyled">
                    ${valuesList.map(value => `
                        <li class="mb-2"><i class="bi bi-check-circle-fill text-primary me-2"></i>${escapeHtml(value)}</li>
                    `).join('')}
                </ul>
            `;
        }
    }
    
    if (about.institutions) {
        html += `
            <h3 class="mt-5 mb-3">Our Institutions</h3>
            <p>${escapeHtml(about.institutions)}</p>
        `;
    }
    
    container.innerHTML = html;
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

// Load content when page loads
document.addEventListener('DOMContentLoaded', loadAboutContent);

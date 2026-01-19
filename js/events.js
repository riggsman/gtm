// Load events from API
async function loadEvents() {
    try {
        const events = await eventsAPI.getAll();
        const container = document.getElementById('events-container');
        
        if (!events || events.length === 0) {
            container.innerHTML = '<p class="text-center text-muted">No events scheduled.</p>';
            return;
        }
        
        container.innerHTML = events.map(event => `
            <div class="card mb-3 shadow-sm" style="cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'" onclick="viewEventDetails(${event.id})">
                <div class="card-body">
                    <h5 class="card-title">${escapeHtml(event.title)}</h5>
                    <p class="text-muted mb-1"><i class="bi bi-calendar"></i> ${formatDate(event.date)}</p>
                    ${event.time ? `<p class="text-muted mb-1"><i class="bi bi-clock"></i> ${escapeHtml(event.time)}</p>` : ''}
                    ${event.location ? `<p class="text-muted mb-2"><i class="bi bi-geo-alt"></i> ${escapeHtml(event.location)}</p>` : ''}
                    ${event.description ? `<p class="card-text mt-2">${escapeHtml(event.description.substring(0, 150))}${event.description.length > 150 ? '...' : ''}</p>` : ''}
                    <button class="btn btn-primary btn-sm mt-2" onclick="event.stopPropagation(); viewEventDetails(${event.id})">View Details</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading events:', error);
        document.getElementById('events-container').innerHTML = 
            '<p class="text-center text-danger">Error loading events. Please try again later.</p>';
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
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

// View event details
async function viewEventDetails(eventId) {
    try {
        const event = await eventsAPI.getById(eventId);
        if (!event) {
            alert('Event not found');
            return;
        }
        
        // Show event details in a modal
        showEventModal(event);
    } catch (error) {
        console.error('Error loading event details:', error);
        alert('Error loading event details. Please try again.');
    }
}

// Show event details modal
function showEventModal(event) {
    const modal = `
        <div class="modal fade" id="eventDetailModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${escapeHtml(event.title)}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <p class="text-muted mb-1"><i class="bi bi-calendar"></i> <strong>Date:</strong> ${formatDate(event.date)}</p>
                            ${event.time ? `<p class="text-muted mb-1"><i class="bi bi-clock"></i> <strong>Time:</strong> ${escapeHtml(event.time)}</p>` : ''}
                            ${event.location ? `<p class="text-muted mb-3"><i class="bi bi-geo-alt"></i> <strong>Location:</strong> ${escapeHtml(event.location)}</p>` : ''}
                        </div>
                        ${event.description ? `<div class="mt-3"><h6>Description</h6><p>${escapeHtml(event.description).replace(/\n/g, '<br>')}</p></div>` : ''}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if any
    const existingModal = document.getElementById('eventDetailModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modal);
    
    // Show modal
    const bootstrapModal = new bootstrap.Modal(document.getElementById('eventDetailModal'));
    bootstrapModal.show();
    
    // Remove modal from DOM when hidden
    document.getElementById('eventDetailModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

// Load event details if ID is in URL
async function loadEventFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');
    
    if (eventId) {
        await viewEventDetails(parseInt(eventId));
    }
}

// Load page settings and apply visibility
async function loadPageSettings() {
    try {
        const page = await pagesAPI.getByName('events', false);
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
        
        // Apply events content section visibility
        const eventsSection = document.querySelector('.events-section');
        if (eventsSection) {
            eventsSection.style.display = page.events_content_section_visible === 1 ? 'block' : 'none';
        }
    } catch (error) {
        console.log('Page settings not found, using defaults');
    }
}

// Load events when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadEvents();
    loadEventFromUrl();
    loadPageSettings();
});

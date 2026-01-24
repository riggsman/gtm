// Contact Info Loader - Fetches contact information from server settings

// Load and apply contact information from settings API
async function loadContactInfo() {
    try {
        const settings = await settingsAPI.get();
        
        // Check if contact section should be visible (must be enabled AND have at least one contact field)
        const hasContactInfo = !!(settings.contact_email || settings.contact_phone || settings.contact_address || settings.contact_office_hours);
        // Handle both string "1" and integer 1
        const sectionVisible = settings.contact_section_visible;
        const isSectionVisible = (sectionVisible === 1 || sectionVisible === '1' || sectionVisible === true) && hasContactInfo;
        
        console.log('Contact Info Debug:', {
            sectionVisible,
            hasContactInfo,
            contact_email: !!settings.contact_email,
            contact_phone: !!settings.contact_phone,
            contact_address: !!settings.contact_address,
            contact_office_hours: !!settings.contact_office_hours,
            isSectionVisible
        });
        
        // Show/hide footer contact section based on visibility setting and contact info
        const footerContactSections = document.querySelectorAll('[data-contact-section]');
        footerContactSections.forEach(section => {
            if (isSectionVisible) {
                section.style.display = '';
            } else {
                section.style.display = 'none';
            }
        });
        
        // Update email links - only show if data exists from server
        if (settings.contact_email) {
            const emailElements = document.querySelectorAll('[data-contact="email"]');
            emailElements.forEach(el => {
                if (el.tagName === 'A') {
                    el.href = `mailto:${settings.contact_email}`;
                    el.textContent = settings.contact_email;
                } else {
                    el.textContent = settings.contact_email;
                }
            });
            // Show email items (both footer and contact page)
            const emailItems = document.querySelectorAll('[data-contact-item="email"]');
            emailItems.forEach(item => {
                item.style.display = '';
            });
        }
        
        // Update phone links - only show if data exists from server
        if (settings.contact_phone) {
            const phoneElements = document.querySelectorAll('[data-contact="phone"]');
            phoneElements.forEach(el => {
                if (el.tagName === 'A') {
                    const phoneForTel = settings.contact_phone.replace(/[\s\-\(\)]/g, '');
                    el.href = `tel:${phoneForTel}`;
                    el.textContent = settings.contact_phone;
                } else {
                    el.textContent = settings.contact_phone;
                }
            });
            // Show phone items (both footer and contact page)
            const phoneItems = document.querySelectorAll('[data-contact-item="phone"]');
            phoneItems.forEach(item => {
                item.style.display = '';
            });
        }
        
        // Update address - only show if data exists from server
        if (settings.contact_address) {
            const addressElements = document.querySelectorAll('[data-contact="address"]');
            addressElements.forEach(el => {
                const addressLines = settings.contact_address.split('\n').filter(line => line.trim());
                el.innerHTML = addressLines.join('<br>');
            });
            // Show address items (both footer and contact page)
            const addressItems = document.querySelectorAll('[data-contact-item="address"]');
            addressItems.forEach(item => {
                item.style.display = '';
            });
        }
        
        // Update office hours - only show if data exists from server
        if (settings.contact_office_hours) {
            const hoursElements = document.querySelectorAll('[data-contact="office-hours"]');
            hoursElements.forEach(el => {
                const hoursLines = settings.contact_office_hours.split('\n').filter(line => line.trim());
                el.innerHTML = hoursLines.join('<br>');
            });
            // Show office hours items
            const hoursItems = document.querySelectorAll('[data-contact-item="office-hours"]');
            hoursItems.forEach(item => {
                item.style.display = '';
            });
        }
    } catch (error) {
        console.error('Error loading contact info:', error);
        // On error, keep the default values from HTML
    }
}

// Load contact info when DOM is ready
document.addEventListener('DOMContentLoaded', loadContactInfo);

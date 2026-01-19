// Load page settings and apply visibility
async function loadPageSettings() {
    try {
        const page = await pagesAPI.getByName('contact', false);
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
        
        // Apply contact sections visibility
        const contactContent = document.querySelector('.contact-content');
        if (contactContent) {
            // Contact Information section
            const contactInfoCol = contactContent.querySelector('.col-lg-6:first-child');
            if (contactInfoCol) {
                contactInfoCol.style.display = page.contact_info_section_visible === 1 ? 'block' : 'none';
            }
            
            // Contact Form section
            const contactFormCol = contactContent.querySelector('.col-lg-6:last-child');
            if (contactFormCol) {
                contactFormCol.style.display = page.contact_form_section_visible === 1 ? 'block' : 'none';
            }
            
            // Partner section
            const partnerSection = contactContent.querySelector('.row.mt-5');
            if (partnerSection) {
                partnerSection.style.display = page.contact_partner_section_visible === 1 ? 'block' : 'none';
                if (page.contact_partner_title) {
                    const titleEl = partnerSection.querySelector('h3');
                    if (titleEl) titleEl.textContent = page.contact_partner_title;
                }
                if (page.contact_partner_content) {
                    const contentEl = partnerSection.querySelector('p.lead');
                    if (contentEl) contentEl.textContent = page.contact_partner_content;
                }
                if (page.contact_partner_button_text) {
                    const buttonEl = partnerSection.querySelector('a.btn');
                    if (buttonEl) {
                        buttonEl.textContent = page.contact_partner_button_text;
                        if (page.contact_partner_button_url) {
                            buttonEl.href = page.contact_partner_button_url;
                        }
                    }
                }
            }
        }
    } catch (error) {
        console.log('Page settings not found, using defaults');
    }
}

// Handle contact form submission
document.addEventListener('DOMContentLoaded', () => {
    loadPageSettings();
    
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                subject: document.getElementById('subject').value,
                message: document.getElementById('message').value,
            };
            
            const submitButton = form.querySelector('button[type="submit"]');
            const originalText = submitButton.textContent;
            
            try {
                submitButton.disabled = true;
                submitButton.textContent = 'Sending...';
                
                await contactAPI.create(formData);
                
                alert('Thank you for your message! We will get back to you soon.');
                form.reset();
            } catch (error) {
                alert('Error sending message. Please try again later.');
                console.error('Error:', error);
            } finally {
                submitButton.disabled = false;
                submitButton.textContent = originalText;
            }
        });
    }
});

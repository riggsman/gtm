// Home page dynamic content loading

// Load hero section content
async function loadHeroSection() {
    try {
        const settings = await settingsAPI.get();
        
        // Update hero title (handle line breaks)
        const heroTitle = document.getElementById('hero-title');
        if (heroTitle && settings.hero_title) {
            heroTitle.innerHTML = escapeHtml(settings.hero_title).replace(/\n/g, '<br>');
        }
        
        // Update hero subtitle
        const heroSubtitle = document.getElementById('hero-subtitle');
        if (heroSubtitle && settings.hero_subtitle) {
            heroSubtitle.textContent = settings.hero_subtitle;
        }
        
        // Update hero buttons
        const heroButton1 = document.getElementById('hero-button1');
        if (heroButton1) {
            if (settings.hero_button1_visible === 1 && settings.hero_button1_text) {
                heroButton1.textContent = settings.hero_button1_text;
                if (settings.hero_button1_url) {
                    heroButton1.href = settings.hero_button1_url;
                }
                heroButton1.style.display = 'inline-block';
            } else {
                heroButton1.style.display = 'none';
            }
        }
        
        const heroButton2 = document.getElementById('hero-button2');
        if (heroButton2) {
            if (settings.hero_button2_visible === 1 && settings.hero_button2_text) {
                heroButton2.textContent = settings.hero_button2_text;
                if (settings.hero_button2_url) {
                    heroButton2.href = settings.hero_button2_url;
                }
                heroButton2.style.display = 'inline-block';
            } else {
                heroButton2.style.display = 'none';
            }
        }
        
        // Update hero image
        const heroImage = document.getElementById('hero-image');
        if (heroImage) {
            if (settings.hero_image_url && settings.hero_image_visible !== 0) {
                heroImage.src = `http://localhost:8000${settings.hero_image_url}`;
                heroImage.style.display = 'block';
            } else {
                heroImage.style.display = 'none';
            }
        }
        
        // Update hero background image
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            if (settings.hero_background_image_url && settings.hero_background_image_visible !== 0) {
                heroSection.style.backgroundImage = `url(http://localhost:8000${settings.hero_background_image_url})`;
                heroSection.style.backgroundSize = 'cover';
                heroSection.style.backgroundPosition = 'center';
                heroSection.style.backgroundRepeat = 'no-repeat';
                heroSection.style.backgroundAttachment = 'fixed';
                heroSection.classList.remove('bg-light');
            } else {
                heroSection.style.backgroundImage = 'none';
                heroSection.style.backgroundSize = '';
                heroSection.style.backgroundPosition = '';
                heroSection.style.backgroundRepeat = '';
                heroSection.style.backgroundAttachment = '';
                heroSection.classList.add('bg-light');
            }
        }
    } catch (error) {
        console.error('Error loading hero section:', error);
    }
}

// Load news/blog posts
async function loadNews() {
    try {
        const posts = await blogAPI.getAll();
        const container = document.getElementById('news-container');
        
        if (!posts || posts.length === 0) {
            container.innerHTML = '<div class="col-12"><p class="text-center text-muted">No news available.</p></div>';
            return;
        }
        
        // Show first 6 posts
        const recentPosts = posts.slice(0, 6);
        
        container.innerHTML = recentPosts.map(post => `
            <div class="col-md-6 col-lg-4">
                <div class="card h-100 shadow-sm">
                    ${post.image_url ? `<img src="http://localhost:8000${post.image_url}" class="card-img-top" alt="${escapeHtml(post.title)}" style="height: 200px; object-fit: cover;">` : ''}
                    <div class="card-body">
                        <h5 class="card-title">${escapeHtml(post.title)}</h5>
                        <p class="text-muted">${formatDate(post.created_at)}</p>
                        <a href="blog.html" class="btn btn-primary btn-sm">Read More »</a>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading news:', error);
        document.getElementById('news-container').innerHTML = 
            '<div class="col-12"><p class="text-center text-danger">Error loading news. Please try again later.</p></div>';
    }
}

// Load events
async function loadHomeEvents() {
    try {
        const events = await eventsAPI.getAll();
        const container = document.getElementById('events-container');
        
        if (!events || events.length === 0) {
            container.innerHTML = '<div class="col-12"><p class="text-center text-muted">No events scheduled.</p></div>';
            return;
        }
        
        // Show upcoming events (next 2-3 events)
        const upcomingEvents = events.filter(e => new Date(e.date) >= new Date()).slice(0, 2);
        
        if (upcomingEvents.length === 0) {
            container.innerHTML = events.slice(0, 2).map(event => `
                <div class="col-md-6">
                    <div class="card mb-3 shadow-sm" style="cursor: pointer;" onclick="viewEvent(${event.id})">
                        <div class="card-body">
                            <h5 class="card-title">${escapeHtml(event.title)}</h5>
                            <p class="text-muted mb-1"><i class="bi bi-calendar"></i> ${formatDate(event.date)}</p>
                            ${event.time ? `<p class="text-muted mb-1"><i class="bi bi-clock"></i> ${escapeHtml(event.time)}</p>` : ''}
                            ${event.location ? `<p class="text-muted"><i class="bi bi-geo-alt"></i> ${escapeHtml(event.location)}</p>` : ''}
                        </div>
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = upcomingEvents.map(event => `
                <div class="col-md-6">
                    <div class="card mb-3 shadow-sm" style="cursor: pointer;" onclick="viewEvent(${event.id})">
                        <div class="card-body">
                            <h5 class="card-title">${escapeHtml(event.title)}</h5>
                            <p class="text-muted mb-1"><i class="bi bi-calendar"></i> ${formatDate(event.date)}</p>
                            ${event.time ? `<p class="text-muted mb-1"><i class="bi bi-clock"></i> ${escapeHtml(event.time)}</p>` : ''}
                            ${event.location ? `<p class="text-muted"><i class="bi bi-geo-alt"></i> ${escapeHtml(event.location)}</p>` : ''}
                        </div>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading events:', error);
        document.getElementById('events-container').innerHTML = 
            '<div class="col-12"><p class="text-center text-danger">Error loading events. Please try again later.</p></div>';
    }
}

// Load partners
async function loadPartners() {
    try {
        const partners = await galleryAPI.getAll('partners');
        const container = document.getElementById('partners-container');
        
        if (!partners || partners.length === 0) {
            container.innerHTML = '<div class="col-12"><p class="text-center text-muted">No partners available.</p></div>';
            return;
        }
        
        container.innerHTML = partners.map(partner => `
            <div class="col-md-4 col-lg-3 text-center mb-4">
                <div class="partner-logo p-4 bg-light rounded shadow-sm" style="min-height: 150px; display: flex; align-items: center; justify-content: center;">
                    <img src="http://localhost:8000${partner.image_url}" alt="${escapeHtml(partner.title)}" class="img-fluid" style="max-height: 120px; max-width: 100%; object-fit: contain;">
                </div>
                ${partner.title ? `<p class="mt-2 mb-0"><strong>${escapeHtml(partner.title)}</strong></p>` : ''}
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading partners:', error);
        document.getElementById('partners-container').innerHTML = 
            '<div class="col-12"><p class="text-center text-danger">Error loading partners. Please try again later.</p></div>';
    }
}

// Load statistics
async function loadStatistics() {
    try {
        const [branches, departments, partners] = await Promise.all([
            branchesAPI.getAll(),
            departmentsAPI.getAll(),
            galleryAPI.getAll('partners')
        ]);
        
        // Update statistics (using branches as congregations, departments as institutions)
        const branchesCount = branches.length;
        const departmentsCount = departments.length;
        const partnersCount = partners.length;
        
        // You can customize these based on actual data you have
        // For now, using counts from branches and departments
        document.getElementById('branches-count-stat').textContent = branchesCount + '+';
        document.getElementById('departments-count-stat').textContent = departmentsCount + '+';
        document.getElementById('partners-count-stat').textContent = partnersCount + '+';
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// Load latest news (for the bottom section)
async function loadLatestNews() {
    try {
        const posts = await blogAPI.getAll();
        const container = document.getElementById('latest-news-container');
        
        if (!posts || posts.length === 0) {
            return;
        }
        
        // Show first 2 posts
        const latestPosts = posts.slice(0, 2);
        
        container.innerHTML = latestPosts.map(post => `
            <div class="col-md-6">
                <div class="card shadow-sm">
                    <div class="card-body">
                        <h5 class="card-title">${escapeHtml(post.title)}</h5>
                        <p class="text-muted">${formatDate(post.created_at)}</p>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading latest news:', error);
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

// View event details - navigate to events page
function viewEvent(eventId) {
    window.location.href = `events.html?id=${eventId}`;
}

// Load home page section visibility settings
async function loadHomePageSections() {
    try {
        // Try to get the "home" page from Pages API
        const page = await pagesAPI.getByName('home', false);
        
        // Apply visibility settings to sections
        const newsSection = document.querySelector('.news-section');
        if (newsSection) {
            newsSection.style.display = page.news_section_visible === 1 ? 'block' : 'none';
            if (page.news_section_title) {
                const titleEl = newsSection.querySelector('h2');
                if (titleEl) titleEl.textContent = page.news_section_title;
            }
        }
        
        const partnerSection = document.querySelector('.partner-section');
        if (partnerSection) {
            partnerSection.style.display = page.partner_section_visible === 1 ? 'block' : 'none';
            if (page.partner_section_title) {
                const titleEl = partnerSection.querySelector('h2');
                if (titleEl) titleEl.textContent = page.partner_section_title;
            }
            if (page.partner_section_content) {
                const contentEl = partnerSection.querySelector('p.lead');
                if (contentEl) contentEl.textContent = page.partner_section_content;
            }
            if (page.partner_section_button_text) {
                const buttonEl = partnerSection.querySelector('a.btn');
                if (buttonEl) {
                    buttonEl.textContent = page.partner_section_button_text;
                    if (page.partner_section_button_url) {
                        buttonEl.href = page.partner_section_button_url;
                    }
                }
            }
        }
        
        const eventsSection = document.querySelector('.events-section');
        if (eventsSection) {
            eventsSection.style.display = page.events_section_visible === 1 ? 'block' : 'none';
            if (page.events_section_title) {
                const titleEl = eventsSection.querySelector('h2');
                if (titleEl) titleEl.textContent = page.events_section_title;
            }
        }
        
        const statsSection = document.querySelector('.stats-section');
        if (statsSection) {
            statsSection.style.display = page.statistics_section_visible === 1 ? 'block' : 'none';
            if (page.statistics_section_title) {
                const titleEl = statsSection.querySelector('h2');
                if (titleEl) titleEl.textContent = page.statistics_section_title;
            }
        }
        
        const partnersSection = document.querySelector('.partners-section');
        if (partnersSection) {
            partnersSection.style.display = page.partners_faith_section_visible === 1 ? 'block' : 'none';
            if (page.partners_faith_section_title) {
                const titleEl = partnersSection.querySelector('h2');
                if (titleEl) titleEl.textContent = page.partners_faith_section_title;
            }
        }
        
        const testimonialsSection = document.querySelector('.testimonials-section');
        if (testimonialsSection) {
            testimonialsSection.style.display = page.testimonials_section_visible === 1 ? 'block' : 'none';
            
            // Update testimonial 1
            if (page.testimonial1_visible === 1 && page.testimonial1_title) {
                const testimonial1Card = testimonialsSection.querySelector('.col-md-6:first-child .card');
                if (testimonial1Card) {
                    const titleEl = testimonial1Card.querySelector('h4');
                    const contentEl = testimonial1Card.querySelector('p.card-text');
                    const authorEl = testimonial1Card.querySelector('p.text-end strong');
                    if (titleEl) titleEl.textContent = page.testimonial1_title;
                    if (contentEl) contentEl.textContent = page.testimonial1_content || '';
                    if (authorEl) authorEl.textContent = page.testimonial1_author ? `- ${page.testimonial1_author}` : '';
                    testimonial1Card.style.display = 'block';
                }
            } else {
                const testimonial1Card = testimonialsSection.querySelector('.col-md-6:first-child');
                if (testimonial1Card) testimonial1Card.style.display = 'none';
            }
            
            // Update testimonial 2
            if (page.testimonial2_visible === 1 && page.testimonial2_title) {
                const testimonial2Card = testimonialsSection.querySelector('.col-md-6:last-child .card');
                if (testimonial2Card) {
                    const titleEl = testimonial2Card.querySelector('h4');
                    const contentEl = testimonial2Card.querySelector('p.card-text');
                    const authorEl = testimonial2Card.querySelector('p.text-end strong');
                    if (titleEl) titleEl.textContent = page.testimonial2_title;
                    if (contentEl) contentEl.textContent = page.testimonial2_content || '';
                    if (authorEl) authorEl.textContent = page.testimonial2_author ? `- ${page.testimonial2_author}` : '';
                    testimonial2Card.style.display = 'block';
                }
            } else {
                const testimonial2Card = testimonialsSection.querySelector('.col-md-6:last-child');
                if (testimonial2Card) testimonial2Card.style.display = 'none';
            }
        }
        
        const latestNewsSection = document.querySelector('.latest-news-section');
        if (latestNewsSection) {
            latestNewsSection.style.display = page.latest_news_section_visible === 1 ? 'block' : 'none';
            if (page.latest_news_section_title) {
                const titleEl = latestNewsSection.querySelector('h2');
                if (titleEl) titleEl.textContent = page.latest_news_section_title;
            }
        }
        
        const newsletterSection = document.querySelector('.newsletter-section');
        if (newsletterSection) {
            newsletterSection.style.display = page.newsletter_section_visible === 1 ? 'block' : 'none';
            if (page.newsletter_section_title) {
                const titleEl = newsletterSection.querySelector('h2');
                if (titleEl) titleEl.textContent = page.newsletter_section_title;
            }
        }
    } catch (error) {
        // If page doesn't exist or not published, sections remain visible (default behavior)
        console.log('Home page settings not found, using defaults');
    }
}

// Initialize all content on page load
document.addEventListener('DOMContentLoaded', () => {
    loadHeroSection();
    loadNews();
    loadHomeEvents();
    loadPartners();
    loadStatistics();
    loadLatestNews();
    loadHomePageSections();
});

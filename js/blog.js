// Load blog posts from API
async function loadBlogPosts() {
    try {
        const posts = await blogAPI.getAll();
        const container = document.getElementById('blog-posts-container');
        
        if (!posts || posts.length === 0) {
            container.innerHTML = '<p class="text-center text-muted">No blog posts found.</p>';
            return;
        }
        
        container.innerHTML = posts.map(post => `
            <article class="card mb-4 shadow-sm">
                ${post.image_url ? `<img src="http://localhost:8000${post.image_url}" class="card-img-top" alt="${escapeHtml(post.title)}">` : ''}
                <div class="card-body">
                    <div class="mb-2">
                        <span class="badge bg-primary">News</span>
                        <span class="text-muted ms-2"><i class="bi bi-calendar"></i> ${formatDate(post.created_at)}</span>
                    </div>
                    <h2 class="card-title">${escapeHtml(post.title)}</h2>
                    <p class="card-text">${truncateText(post.content, 200)}</p>
                    <a href="blog-detail.html?id=${post.id}" class="btn btn-primary">Read More</a>
                </div>
            </article>
        `).join('');
    } catch (error) {
        console.error('Error loading blog posts:', error);
        document.getElementById('blog-posts-container').innerHTML = 
            '<p class="text-center text-danger">Error loading blog posts. Please try again later.</p>';
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return escapeHtml(text);
    return escapeHtml(text.substring(0, maxLength)) + '...';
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
        const page = await pagesAPI.getByName('blog', false);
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
        
        // Apply blog sections visibility
        const blogContent = document.querySelector('.blog-content');
        if (blogContent) {
            const blogPostsContainer = document.getElementById('blog-posts-container');
            const sidebar = blogContent.querySelector('.col-lg-4');
            
            if (blogPostsContainer) {
                blogPostsContainer.closest('.col-lg-8').style.display = page.blog_content_section_visible === 1 ? 'block' : 'none';
            }
            if (sidebar) {
                sidebar.style.display = page.blog_sidebar_section_visible === 1 ? 'block' : 'none';
                
                // Sidebar sections
                const recentPostsCard = sidebar.querySelector('.card:first-child');
                const categoriesCard = sidebar.querySelector('.card:nth-child(2)');
                const newsletterCard = sidebar.querySelector('.card:last-child');
                
                if (recentPostsCard) {
                    recentPostsCard.style.display = page.blog_recent_posts_section_visible === 1 ? 'block' : 'none';
                }
                if (categoriesCard) {
                    categoriesCard.style.display = page.blog_categories_section_visible === 1 ? 'block' : 'none';
                }
                if (newsletterCard) {
                    newsletterCard.style.display = page.blog_newsletter_section_visible === 1 ? 'block' : 'none';
                }
            }
        }
    } catch (error) {
        console.log('Page settings not found, using defaults');
    }
}

// Load blog posts when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadBlogPosts();
    loadPageSettings();
});

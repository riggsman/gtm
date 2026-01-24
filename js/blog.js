// Load blog posts from API
async function loadBlogPosts() {
    try {
        // Check if there's a category filter in URL
        const urlParams = new URLSearchParams(window.location.search);
        const category = urlParams.get('category');
        
        const allPosts = await blogAPI.getAll();
        const posts = category 
            ? allPosts.filter(p => p.category === category)
            : allPosts;
        const container = document.getElementById('blog-posts-container');
        
        if (!posts || posts.length === 0) {
            const message = category 
                ? `<p class="text-center text-muted">No blog posts found in category "${escapeHtml(category)}".</p>`
                : '<p class="text-center text-muted">No blog posts found.</p>';
            container.innerHTML = message;
            return;
        }
        
        // Show category filter indicator if filtering
        if (category) {
            const filterIndicator = document.createElement('div');
            filterIndicator.className = 'alert alert-info mb-4';
            filterIndicator.innerHTML = `
                Showing posts in category: <strong>${escapeHtml(category)}</strong> 
                <a href="blog.html" class="btn btn-sm btn-outline-primary ms-2">Show All Posts</a>
            `;
            container.insertBefore(filterIndicator, container.firstChild);
        }
        
        container.innerHTML = posts.map(post => `
            <article class="card mb-4 shadow-sm">
                ${post.image_url ? `<img src="http://localhost:8000${post.image_url}" class="card-img-top" alt="${escapeHtml(post.title)}">` : ''}
                <div class="card-body">
                    <div class="mb-2">
                        ${post.category ? `<span class="badge bg-primary">${escapeHtml(post.category)}</span>` : '<span class="badge bg-primary">News</span>'}
                        <span class="text-muted ms-2"><i class="bi bi-calendar"></i> ${formatDate(post.created_at)}</span>
                    </div>
                    <h2 class="card-title">${escapeHtml(post.title)}</h2>
                    ${post.author ? `<p class="text-muted mb-2"><i class="bi bi-person"></i> ${escapeHtml(post.author)}</p>` : ''}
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

// Load recent posts for sidebar
async function loadRecentPosts() {
    try {
        const posts = await blogAPI.getAll();
        const container = document.getElementById('recent-posts-list');
        
        if (!posts || posts.length === 0) {
            container.innerHTML = '<div class="list-group-item text-center text-muted">No recent posts</div>';
            return;
        }
        
        // Show most recent 5 posts
        const recentPosts = posts.slice(0, 5);
        
        container.innerHTML = recentPosts.map(post => `
            <a href="blog-detail.html?id=${post.id}" class="list-group-item list-group-item-action">
                <h6 class="mb-1">${escapeHtml(post.title)}</h6>
                <small class="text-muted">${formatDate(post.created_at)}</small>
            </a>
        `).join('');
    } catch (error) {
        console.error('Error loading recent posts:', error);
        const container = document.getElementById('recent-posts-list');
        if (container) {
            container.innerHTML = '<div class="list-group-item text-center text-danger">Error loading posts</div>';
        }
    }
}

// Load categories and link them to pages
async function loadCategories() {
    try {
        const posts = await blogAPI.getAll();
        const container = document.getElementById('categories-list');
        
        if (!posts || posts.length === 0) {
            container.innerHTML = '<div class="list-group-item text-center text-muted">No categories</div>';
            return;
        }
        
        // Extract unique categories from posts
        const categories = new Set();
        posts.forEach(post => {
            if (post.category && post.category.trim() !== '') {
                categories.add(post.category.trim());
            }
        });
        
        if (categories.size === 0) {
            container.innerHTML = '<div class="list-group-item text-center text-muted">No categories available</div>';
            return;
        }
        
        // Try to get pages to link categories to
        let pages = [];
        try {
            pages = await pagesAPI.getAll(false);
        } catch (error) {
            console.log('Could not load pages for category links');
        }
        
        // Create category links
        const categoryArray = Array.from(categories).sort();
        container.innerHTML = categoryArray.map(category => {
            // Try to find a matching page by name (case-insensitive)
            const matchingPage = pages.find(p => 
                p.is_published === 1 && 
                (p.page_name.toLowerCase() === category.toLowerCase() || 
                 p.title?.toLowerCase() === category.toLowerCase())
            );
            
            // If page found, link to it, otherwise link to blog with category filter
            const linkUrl = matchingPage 
                ? `${matchingPage.page_name}.html` 
                : `blog.html?category=${encodeURIComponent(category)}`;
            
            // Count posts in this category
            const categoryCount = posts.filter(p => p.category === category).length;
            
            return `
                <a href="${linkUrl}" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center">
                    <span>${escapeHtml(category)}</span>
                    <span class="badge bg-primary rounded-pill">${categoryCount}</span>
                </a>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading categories:', error);
        const container = document.getElementById('categories-list');
        if (container) {
            container.innerHTML = '<div class="list-group-item text-center text-danger">Error loading categories</div>';
        }
    }
}

// Load blog posts when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadBlogPosts();
    loadRecentPosts();
    loadCategories();
    loadPageSettings();
});

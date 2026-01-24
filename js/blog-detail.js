// Load blog post detail from API
async function loadBlogPostDetail() {
    try {
        // Get post ID from URL
        const urlParams = new URLSearchParams(window.location.search);
        const postId = urlParams.get('id');
        
        if (!postId) {
            showError('No post ID provided');
            return;
        }
        
        // Fetch post from API
        const post = await blogAPI.getById(parseInt(postId));
        
        if (!post) {
            showError('Post not found');
            return;
        }
        
        // Display post
        displayBlogPost(post);
        
    } catch (error) {
        console.error('Error loading blog post:', error);
        showError(error.message || 'Error loading blog post. Please try again later.');
    }
}

// Display blog post
function displayBlogPost(post) {
    // Hide loading state
    document.getElementById('loading-state').style.display = 'none';
    
    // Show content
    const contentDiv = document.getElementById('blog-post-content');
    contentDiv.style.display = 'block';
    
    // Set title
    document.getElementById('blog-title').textContent = post.title;
    document.getElementById('breadcrumb-title').textContent = post.title;
    document.title = `${post.title} - Glorious Church`;
    
    // Set author (if available)
    const titleElement = document.getElementById('blog-title');
    let authorElement = document.getElementById('blog-author');
    if (post.author) {
        if (!authorElement) {
            authorElement = document.createElement('p');
            authorElement.id = 'blog-author';
            authorElement.className = 'text-muted mb-3';
            titleElement.insertAdjacentElement('afterend', authorElement);
        }
        authorElement.innerHTML = `<i class="bi bi-person"></i> ${escapeHtml(post.author)}`;
        authorElement.style.display = 'block';
    } else if (authorElement) {
        authorElement.style.display = 'none';
    }
    
    // Set category badge
    const categoryBadge = document.querySelector('.card-body .badge');
    if (categoryBadge) {
        if (post.category) {
            categoryBadge.textContent = escapeHtml(post.category);
            categoryBadge.style.display = 'inline-block';
        } else {
            categoryBadge.textContent = 'News';
            categoryBadge.style.display = 'inline-block';
        }
    }
    
    // Set date
    const dateElement = document.getElementById('blog-date');
    dateElement.innerHTML = `<i class="bi bi-calendar"></i> ${formatDate(post.created_at)}`;
    
    // Set image
    const imageContainer = document.getElementById('blog-image-container');
    if (post.image_url) {
        imageContainer.innerHTML = `
            <img src="http://localhost:8000${post.image_url}" class="card-img-top" alt="${escapeHtml(post.title)}" style="max-height: 500px; object-fit: cover;">
        `;
    } else {
        imageContainer.innerHTML = '';
    }
    
    // Set content (preserve line breaks)
    const contentElement = document.getElementById('blog-content');
    if (post.content) {
        // Convert line breaks to <br> and escape HTML
        const formattedContent = escapeHtml(post.content).replace(/\n/g, '<br>');
        contentElement.innerHTML = `<div class="blog-text">${formattedContent}</div>`;
    } else {
        contentElement.innerHTML = '<p class="text-muted">No content available.</p>';
    }
}

// Show error state
function showError(message) {
    document.getElementById('loading-state').style.display = 'none';
    const errorDiv = document.getElementById('error-state');
    errorDiv.style.display = 'block';
    const errorMessage = errorDiv.querySelector('p');
    if (errorMessage && message) {
        errorMessage.textContent = message;
    }
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

// Escape HTML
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

// Load blog post when page loads
document.addEventListener('DOMContentLoaded', loadBlogPostDetail);

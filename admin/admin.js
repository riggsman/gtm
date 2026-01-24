// Admin Dashboard JavaScript

// Check authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }
    
    loadDashboard();
    showSection('dashboard');
    
    // Load admin panel title on page load
    loadAdminPanelTitle();
    
    // Load feature settings and update navigation visibility
    loadFeatureSettingsOnInit();
    
    // Initialize edit mode handlers for all forms
    setTimeout(() => {
        initializeEditModes();
    }, 500);
    
    // Load message count immediately after DOM is ready
    setTimeout(() => {
        updateMessageCount();
        updateUnpublishedCount();
    }, 100);
    
    // Update message count every 30 seconds
    setInterval(updateMessageCount, 30000);
    // Update unpublished count every 30 seconds
    setInterval(updateUnpublishedCount, 30000);
});

// Load feature settings on initialization
async function loadFeatureSettingsOnInit() {
    try {
        const settings = await settingsAPI.get();
        updateNavigationVisibility(settings);
    } catch (error) {
        console.error('Error loading feature settings:', error);
    }
}

// Section Navigation
async function showSection(sectionName) {
    // Check if feature is enabled before showing
    const isEnabled = await checkFeatureEnabled(sectionName);
    if (!isEnabled) {
        alert('This feature is currently disabled. Please enable it in Settings > Feature Management.');
        return;
    }
    
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Show selected section
    const section = document.getElementById(`${sectionName}-section`);
    if (section) {
        section.style.display = 'block';
        
        // Load section data
        switch(sectionName) {
            case 'dashboard':
                loadDashboard();
                break;
            case 'blog':
                loadBlogPosts();
                break;
            case 'branches':
                loadBranches();
                break;
            case 'departments':
                loadDepartments();
                break;
            case 'events':
                loadEvents();
                break;
            case 'gallery':
                loadGallery();
                break;
            case 'contact':
                loadContactMessages();
                updateMessageCount(); // Update count when viewing messages
                break;
            case 'about':
                loadAboutPreview();
                break;
            case 'navigation':
                loadNavigationItems();
                break;
            case 'settings':
                loadSiteSettings();
                break;
            case 'pages':
                loadPages();
                updateUnpublishedCount();
                break;
            case 'users':
                loadUsers();
                break;
        }
    }
    
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    if (event && event.target) {
        event.target.classList.add('active');
    }
}

// Dashboard
async function loadDashboard() {
    // Update message count when dashboard loads
    updateMessageCount();
    updateUnpublishedCount();
    
    try {
        const [blogs, branches, events, gallery] = await Promise.all([
            blogAPI.getAll(),
            branchesAPI.getAll(),
            eventsAPI.getAll(),
            galleryAPI.getAll()
        ]);
        
        document.getElementById('blog-count').textContent = blogs.length;
        document.getElementById('branches-count').textContent = branches.length;
        document.getElementById('events-count').textContent = events.length;
        document.getElementById('gallery-count').textContent = gallery.length;
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Blog Management
async function loadBlogPosts() {
    try {
        const posts = await blogAPI.getAll();
        const container = document.getElementById('blog-list');
        
        container.innerHTML = posts.map(post => `
            <div class="card mb-3">
                <div class="card-body">
                    <h5 class="card-title">${escapeHtml(post.title)}</h5>
                    <p class="text-muted">Created: ${formatDate(post.created_at)}</p>
                    <div class="btn-group">
                        <button class="btn btn-sm btn-primary" onclick="editBlogPost(${post.id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteBlogPost(${post.id})">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading blog posts:', error);
    }
}

function showBlogModal(post = null) {
    const modal = `
        <div class="modal fade" id="blogModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${post ? 'Edit' : 'Create'} Blog Post</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <form onsubmit="saveBlogPost(event, ${post?.id || null})">
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">Title</label>
                                <input type="text" class="form-control" id="blog-title" value="${post ? escapeHtml(post.title || '') : ''}" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Author</label>
                                <input type="text" class="form-control" id="blog-author" value="${post && post.author ? escapeHtml(post.author) : ''}" placeholder="e.g., John Doe">
                                <small class="form-text text-muted">Optional: Author name will be displayed below the title</small>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Content</label>
                                <textarea class="form-control" id="blog-content" rows="10" required>${post ? escapeHtml(post.content || '') : ''}</textarea>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Category</label>
                                <input type="text" class="form-control" id="blog-category" value="${post && post.category ? escapeHtml(post.category) : ''}" placeholder="e.g., News, Events, Ministry, Community">
                                <small class="form-text text-muted">Optional: Categorize this post for better organization</small>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Image</label>
                                <input type="file" class="form-control" id="blog-image" accept="image/*">
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Save</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('modal-container').innerHTML = modal;
    new bootstrap.Modal(document.getElementById('blogModal')).show();
}

async function saveBlogPost(event, postId) {
    event.preventDefault();
    
    const title = document.getElementById('blog-title').value;
    const author = document.getElementById('blog-author').value.trim() || null;
    const content = document.getElementById('blog-content').value;
    const category = document.getElementById('blog-category').value.trim() || null;
    const imageFile = document.getElementById('blog-image').files[0];
    
    try {
        if (postId) {
            await blogAPI.update(postId, { title, author, content, category }, imageFile);
        } else {
            await blogAPI.create({ title, author, content, category }, imageFile);
        }
        
        bootstrap.Modal.getInstance(document.getElementById('blogModal')).hide();
        loadBlogPosts();
        loadDashboard();
    } catch (error) {
        alert('Error saving blog post: ' + error.message);
    }
}

async function editBlogPost(id) {
    try {
        const post = await blogAPI.getById(id);
        console.log('Post data:', post); // Debug: Check if author is in response
        showBlogModal(post);
    } catch (error) {
        alert('Error loading blog post: ' + error.message);
    }
}

async function deleteBlogPost(id) {
    if (!confirm('Are you sure you want to delete this blog post?')) return;
    
    try {
        await blogAPI.delete(id);
        loadBlogPosts();
    } catch (error) {
        alert('Error deleting blog post: ' + error.message);
    }
}

// Branches Management
async function loadBranches() {
    try {
        const branches = await branchesAPI.getAll();
        const container = document.getElementById('branches-list');
        
        container.innerHTML = branches.map(branch => `
            <div class="card mb-3">
                <div class="card-body">
                    <h5 class="card-title">${escapeHtml(branch.name)}</h5>
                    <p class="text-muted">Location: ${escapeHtml(branch.location)}</p>
                    ${branch.description ? `<p>${escapeHtml(branch.description)}</p>` : ''}
                    <div class="btn-group">
                        <button class="btn btn-sm btn-primary" onclick="editBranch(${branch.id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteBranch(${branch.id})">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading branches:', error);
    }
}

function showBranchModal(branch = null) {
    const modal = `
        <div class="modal fade" id="branchModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${branch ? 'Edit' : 'Create'} Branch</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <form onsubmit="saveBranch(event, ${branch?.id || null})">
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">Name *</label>
                                <input type="text" class="form-control" id="branch-name" value="${escapeHtml(branch?.name || '')}" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Location *</label>
                                <input type="text" class="form-control" id="branch-location" value="${escapeHtml(branch?.location || '')}" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Description</label>
                                <textarea class="form-control" id="branch-description" rows="4">${escapeHtml(branch?.description || '')}</textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Save</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('modal-container').innerHTML = modal;
    new bootstrap.Modal(document.getElementById('branchModal')).show();
}

async function saveBranch(event, branchId) {
    event.preventDefault();
    
    const branchData = {
        name: document.getElementById('branch-name').value,
        location: document.getElementById('branch-location').value,
        description: document.getElementById('branch-description').value || null
    };
    
    try {
        if (branchId) {
            await branchesAPI.update(branchId, branchData);
        } else {
            await branchesAPI.create(branchData);
        }
        
        bootstrap.Modal.getInstance(document.getElementById('branchModal')).hide();
        loadBranches();
        loadDashboard();
    } catch (error) {
        alert('Error saving branch: ' + error.message);
    }
}

async function editBranch(id) {
    try {
        const branch = await branchesAPI.getById(id);
        showBranchModal(branch);
    } catch (error) {
        alert('Error loading branch: ' + error.message);
    }
}

async function deleteBranch(id) {
    if (!confirm('Are you sure you want to delete this branch?')) return;
    
    try {
        await branchesAPI.delete(id);
        loadBranches();
        loadDashboard();
    } catch (error) {
        alert('Error deleting branch: ' + error.message);
    }
}

// Departments Management
async function loadDepartments() {
    try {
        const departments = await departmentsAPI.getAll();
        const container = document.getElementById('departments-list');
        
        container.innerHTML = departments.map(dept => `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="row">
                        ${dept.image_url ? `
                            <div class="col-md-3">
                                <img src="http://localhost:8000${escapeHtml(dept.image_url)}" alt="${escapeHtml(dept.name)}" class="img-fluid rounded" style="max-height: 150px; object-fit: cover; width: 100%;">
                            </div>
                            <div class="col-md-9">
                        ` : '<div class="col-md-12">'}
                            <h5 class="card-title">${escapeHtml(dept.name)}</h5>
                            ${dept.description ? `<p>${escapeHtml(dept.description)}</p>` : ''}
                            ${dept.icon ? `<p class="text-muted"><i class="${escapeHtml(dept.icon)}"></i> Icon: ${escapeHtml(dept.icon)}</p>` : ''}
                            <div class="btn-group mt-2">
                                <button class="btn btn-sm btn-primary" onclick="editDepartment(${dept.id})">Edit</button>
                                <button class="btn btn-sm btn-danger" onclick="deleteDepartment(${dept.id})">Delete</button>
                            </div>
                            </div>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading departments:', error);
    }
}

function showDepartmentModal(department = null) {
    const modal = `
        <div class="modal fade" id="departmentModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${department ? 'Edit' : 'Create'} Department</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <form onsubmit="saveDepartment(event, ${department?.id || null})" enctype="multipart/form-data">
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">Name *</label>
                                <input type="text" class="form-control" id="dept-name" value="${escapeHtml(department?.name || '')}" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Description</label>
                                <textarea class="form-control" id="dept-description" rows="4">${escapeHtml(department?.description || '')}</textarea>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Icon Class (e.g., bi-heart-fill)</label>
                                <input type="text" class="form-control" id="dept-icon" value="${escapeHtml(department?.icon || '')}" placeholder="bi-heart-fill">
                                <small class="form-text text-muted">Bootstrap Icons class name</small>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Department Image</label>
                                <input type="file" class="form-control" id="dept-image" accept="image/*">
                                <small class="form-text text-muted">Upload an image for this department</small>
                                ${department?.image_url ? `
                                    <div class="mt-2">
                                        <p class="small text-muted mb-1">Current image:</p>
                                        <img src="http://localhost:8000${escapeHtml(department.image_url)}" alt="${escapeHtml(department.name)}" class="img-thumbnail" style="max-width: 200px; max-height: 200px; object-fit: cover;">
                                        <div class="mt-2">
                                            <button type="button" class="btn btn-sm btn-danger" onclick="removeDepartmentImage(${department.id})">Remove Image</button>
                                        </div>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Save</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('modal-container').innerHTML = modal;
    new bootstrap.Modal(document.getElementById('departmentModal')).show();
}

async function saveDepartment(event, deptId) {
    event.preventDefault();
    
    const deptData = {
        name: document.getElementById('dept-name').value,
        description: document.getElementById('dept-description').value || null,
        icon: document.getElementById('dept-icon').value || null
    };
    
    const imageFile = document.getElementById('dept-image')?.files[0] || null;
    
    try {
        if (deptId) {
            await departmentsAPI.update(deptId, deptData, imageFile, false);
        } else {
            await departmentsAPI.create(deptData, imageFile);
        }
        
        bootstrap.Modal.getInstance(document.getElementById('departmentModal')).hide();
        loadDepartments();
        loadDashboard();
    } catch (error) {
        alert('Error saving department: ' + error.message);
    }
}

async function removeDepartmentImage(deptId) {
    if (!confirm('Are you sure you want to remove the image for this department?')) return;
    
    try {
        const deptData = {
            name: document.getElementById('dept-name').value,
            description: document.getElementById('dept-description').value || null,
            icon: document.getElementById('dept-icon').value || null
        };
        
        await departmentsAPI.update(deptId, deptData, null, true);
        
        // Reload the modal to show updated state
        const department = await departmentsAPI.getById(deptId);
        bootstrap.Modal.getInstance(document.getElementById('departmentModal')).hide();
        showDepartmentModal(department);
        loadDepartments();
    } catch (error) {
        alert('Error removing image: ' + error.message);
    }
}

async function editDepartment(id) {
    try {
        const department = await departmentsAPI.getById(id);
        showDepartmentModal(department);
    } catch (error) {
        alert('Error loading department: ' + error.message);
    }
}

async function deleteDepartment(id) {
    if (!confirm('Are you sure you want to delete this department?')) return;
    
    try {
        await departmentsAPI.delete(id);
        loadDepartments();
        loadDashboard();
    } catch (error) {
        alert('Error deleting department: ' + error.message);
    }
}

// Events Management
async function loadEvents() {
    try {
        const events = await eventsAPI.getAll();
        const container = document.getElementById('events-list');
        
        container.innerHTML = events.map(event => `
            <div class="card mb-3">
                <div class="card-body">
                    <h5 class="card-title">${escapeHtml(event.title)}</h5>
                    <p class="text-muted">Date: ${formatDate(event.date)}</p>
                    ${event.time ? `<p class="text-muted">Time: ${escapeHtml(event.time)}</p>` : ''}
                    ${event.location ? `<p class="text-muted">Location: ${escapeHtml(event.location)}</p>` : ''}
                    ${event.description ? `<p>${escapeHtml(event.description)}</p>` : ''}
                    <div class="btn-group">
                        <button class="btn btn-sm btn-primary" onclick="editEvent(${event.id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteEvent(${event.id})">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading events:', error);
    }
}

function showEventModal(event = null) {
    const eventDate = event ? new Date(event.date).toISOString().split('T')[0] : '';
    
    const modal = `
        <div class="modal fade" id="eventModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${event ? 'Edit' : 'Create'} Event</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <form onsubmit="saveEvent(event, ${event?.id || null})">
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">Title *</label>
                                <input type="text" class="form-control" id="event-title" value="${escapeHtml(event?.title || '')}" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Date *</label>
                                <input type="date" class="form-control" id="event-date" value="${eventDate}" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Time</label>
                                <input type="text" class="form-control" id="event-time" value="${escapeHtml(event?.time || '')}" placeholder="e.g., 09:00 am to 01:00 pm">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Location</label>
                                <input type="text" class="form-control" id="event-location" value="${escapeHtml(event?.location || '')}">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Description</label>
                                <textarea class="form-control" id="event-description" rows="4">${escapeHtml(event?.description || '')}</textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Save</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('modal-container').innerHTML = modal;
    new bootstrap.Modal(document.getElementById('eventModal')).show();
}

async function saveEvent(event, eventId) {
    event.preventDefault();
    
    const eventData = {
        title: document.getElementById('event-title').value,
        date: document.getElementById('event-date').value,
        time: document.getElementById('event-time').value || null,
        location: document.getElementById('event-location').value || null,
        description: document.getElementById('event-description').value || null
    };
    
    try {
        if (eventId) {
            await eventsAPI.update(eventId, eventData);
        } else {
            await eventsAPI.create(eventData);
        }
        
        bootstrap.Modal.getInstance(document.getElementById('eventModal')).hide();
        loadEvents();
        loadDashboard();
    } catch (error) {
        alert('Error saving event: ' + error.message);
    }
}

async function editEvent(id) {
    try {
        const event = await eventsAPI.getById(id);
        showEventModal(event);
    } catch (error) {
        alert('Error loading event: ' + error.message);
    }
}

async function deleteEvent(id) {
    if (!confirm('Are you sure you want to delete this event?')) return;
    
    try {
        await eventsAPI.delete(id);
        loadEvents();
        loadDashboard();
    } catch (error) {
        alert('Error deleting event: ' + error.message);
    }
}

// Gallery Management
async function loadGallery() {
    try {
        const images = await galleryAPI.getAll();
        const container = document.getElementById('gallery-list');
        
        container.innerHTML = images.map(image => `
            <div class="col-md-4 mb-3">
                <div class="card">
                    <img src="http://localhost:8000${image.image_url}" class="card-img-top" alt="${escapeHtml(image.title)}" style="height: 200px; object-fit: cover;">
                    <div class="card-body">
                        <h6 class="card-title">${escapeHtml(image.title)}</h6>
                        <p class="badge bg-info">${escapeHtml(image.category)}</p>
                        ${image.description ? `<p class="card-text small">${escapeHtml(image.description)}</p>` : ''}
                        <button class="btn btn-sm btn-danger" onclick="deleteGalleryImage(${image.id})">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading gallery:', error);
    }
}

function showGalleryModal() {
    const modal = `
        <div class="modal fade" id="galleryModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Upload Gallery Image</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <form onsubmit="saveGalleryImage(event)">
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">Title *</label>
                                <input type="text" class="form-control" id="gallery-title" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Description</label>
                                <textarea class="form-control" id="gallery-description" rows="3"></textarea>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Category *</label>
                                <select class="form-select" id="gallery-category" required>
                                    <option value="">Select category</option>
                                    <option value="events">Events</option>
                                    <option value="worship">Worship</option>
                                    <option value="community">Community</option>
                                    <option value="institutions">Institutions</option>
                                    <option value="partners">Partners</option>
                                </select>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Image *</label>
                                <input type="file" class="form-control" id="gallery-image" accept="image/*" required>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Upload</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('modal-container').innerHTML = modal;
    new bootstrap.Modal(document.getElementById('galleryModal')).show();
}

async function saveGalleryImage(event) {
    event.preventDefault();
    
    const title = document.getElementById('gallery-title').value;
    const description = document.getElementById('gallery-description').value || null;
    const category = document.getElementById('gallery-category').value;
    const imageFile = document.getElementById('gallery-image').files[0];
    
    if (!imageFile) {
        alert('Please select an image file');
        return;
    }
    
    try {
        await galleryAPI.create({ title, description, category }, imageFile);
        
        bootstrap.Modal.getInstance(document.getElementById('galleryModal')).hide();
        loadGallery();
        loadDashboard();
    } catch (error) {
        alert('Error uploading image: ' + error.message);
    }
}

async function deleteGalleryImage(id) {
    if (!confirm('Are you sure you want to delete this image?')) return;
    
    try {
        await galleryAPI.delete(id);
        loadGallery();
        loadDashboard();
    } catch (error) {
        alert('Error deleting image: ' + error.message);
    }
}

// Contact Messages
async function loadContactMessages() {
    try {
        const messages = await contactAPI.getAll();
        const container = document.getElementById('contact-list');
        
        container.innerHTML = messages.map(msg => `
            <div class="card mb-3">
                <div class="card-body">
                    <h5 class="card-title">${escapeHtml(msg.name)}</h5>
                    <p class="text-muted">Email: <a href="mailto:${escapeHtml(msg.email)}">${escapeHtml(msg.email)}</a></p>
                    ${msg.subject ? `<p><strong>Subject:</strong> ${escapeHtml(msg.subject)}</p>` : ''}
                    <p>${escapeHtml(msg.message)}</p>
                    <p class="text-muted small">Received: ${formatDate(msg.created_at)}</p>
                    <button class="btn btn-sm btn-danger" onclick="deleteContactMessage(${msg.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading contact messages:', error);
    }
}

async function deleteContactMessage(id) {
    if (!confirm('Are you sure you want to delete this message?')) return;
    
    try {
        await contactAPI.delete(id);
        loadContactMessages();
        updateMessageCount(); // Update count after deletion
    } catch (error) {
        alert('Error deleting message: ' + error.message);
    }
}

// Update message count in navigation
async function updateMessageCount() {
    try {
        const badge = document.getElementById('contact-message-badge');
        const navLink = document.getElementById('contact-nav-link');
        
        if (!badge || !navLink) {
            console.warn('Message count badge elements not found');
            return;
        }
        
        const messages = await contactAPI.getAll();
        const count = Array.isArray(messages) ? messages.length : 0;
        
        if (count > 0) {
            badge.textContent = count;
            badge.style.display = 'inline-block';
            navLink.classList.add('position-relative');
        } else {
            badge.style.display = 'none';
        }
    } catch (error) {
        console.error('Error updating message count:', error);
        // Hide badge on error
        const badge = document.getElementById('contact-message-badge');
        if (badge) {
            badge.style.display = 'none';
        }
    }
}

// About Management
async function loadAboutPreview() {
    try {
        const about = await aboutAPI.get();
        const container = document.getElementById('about-preview');
        
        container.innerHTML = `
            <div class="card-body">
                ${about.history ? `<div class="mb-3"><h5>History</h5><p>${escapeHtml(about.history.substring(0, 200))}...</p></div>` : ''}
                ${about.mission ? `<div class="mb-3"><h5>Mission</h5><p>${escapeHtml(about.mission.substring(0, 200))}...</p></div>` : ''}
                ${about.vision ? `<div class="mb-3"><h5>Vision</h5><p>${escapeHtml(about.vision.substring(0, 200))}...</p></div>` : ''}
                ${about.values ? `<div class="mb-3"><h5>Values</h5><p>${escapeHtml(about.values)}</p></div>` : ''}
                ${about.institutions ? `<div class="mb-3"><h5>Institutions</h5><p>${escapeHtml(about.institutions.substring(0, 200))}...</p></div>` : ''}
                ${!about.history && !about.mission && !about.vision ? '<p class="text-muted">No content set yet. Click "Edit Content" to add information.</p>' : ''}
            </div>
        `;
    } catch (error) {
        console.error('Error loading about preview:', error);
    }
}

function showAboutModal() {
    aboutAPI.get().then(about => {
        // Parse values if it's JSON
        let valuesText = about.values || '';
        try {
            const valuesList = JSON.parse(valuesText);
            valuesText = Array.isArray(valuesList) ? valuesList.join('\n') : valuesText;
        } catch (e) {
            // Keep as is if not JSON
        }
        
        const modal = `
            <div class="modal fade" id="aboutModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Edit About Page Content</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <form onsubmit="saveAbout(event)">
                            <div class="modal-body">
                                <div class="mb-3">
                                    <label class="form-label">History</label>
                                    <textarea class="form-control" id="about-history" rows="4">${escapeHtml(about.history || '')}</textarea>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Mission</label>
                                    <textarea class="form-control" id="about-mission" rows="4">${escapeHtml(about.mission || '')}</textarea>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Vision</label>
                                    <textarea class="form-control" id="about-vision" rows="4">${escapeHtml(about.vision || '')}</textarea>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Values (one per line or comma-separated)</label>
                                    <textarea class="form-control" id="about-values" rows="6" placeholder="Faith in Jesus Christ&#10;Community Service&#10;Education and Growth">${escapeHtml(valuesText)}</textarea>
                                    <small class="form-text text-muted">Enter each value on a new line or separated by commas</small>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Institutions</label>
                                    <textarea class="form-control" id="about-institutions" rows="4">${escapeHtml(about.institutions || '')}</textarea>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                                <button type="submit" class="btn btn-primary">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('modal-container').innerHTML = modal;
        new bootstrap.Modal(document.getElementById('aboutModal')).show();
    }).catch(error => {
        alert('Error loading about content: ' + error.message);
    });
}

async function saveAbout(event) {
    event.preventDefault();
    
    const history = document.getElementById('about-history').value || null;
    const mission = document.getElementById('about-mission').value || null;
    const vision = document.getElementById('about-vision').value || null;
    const institutions = document.getElementById('about-institutions').value || null;
    
    // Parse values - convert newlines/commas to JSON array
    let valuesText = document.getElementById('about-values').value.trim();
    let values = null;
    if (valuesText) {
        const valuesList = valuesText.split(/[,\n]/).map(v => v.trim()).filter(v => v);
        values = JSON.stringify(valuesList);
    }
    
    const aboutData = {
        history,
        mission,
        vision,
        values,
        institutions
    };
    
    try {
        await aboutAPI.update(aboutData);
        bootstrap.Modal.getInstance(document.getElementById('aboutModal')).hide();
        loadAboutPreview();
    } catch (error) {
        alert('Error saving about content: ' + error.message);
    }
}

// Navigation Management
async function loadNavigationItems() {
    try {
        const items = await navigationAPI.getAllForAdmin();
        const container = document.getElementById('navigation-list');
        
        if (!items || items.length === 0) {
            container.innerHTML = '<p class="text-muted">No navigation items. Click "Add Navigation Item" to create one.</p>';
            return;
        }
        
        container.innerHTML = `
            <div class="table-responsive">
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>Order</th>
                            <th>Label</th>
                            <th>URL</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.map(item => `
                            <tr>
                                <td>${item.order}</td>
                                <td>${escapeHtml(item.label)}</td>
                                <td>${escapeHtml(item.url)}</td>
                                <td>${item.is_active ? '<span class="badge bg-success">Active</span>' : '<span class="badge bg-secondary">Inactive</span>'}</td>
                                <td>
                                    <button class="btn btn-sm btn-primary" onclick="editNavigationItem(${item.id})">Edit</button>
                                    <button class="btn btn-sm btn-danger" onclick="deleteNavigationItem(${item.id})">Delete</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        console.error('Error loading navigation items:', error);
    }
}

function showNavigationModal(item = null) {
    const modal = `
        <div class="modal fade" id="navigationModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${item ? 'Edit' : 'Add'} Navigation Item</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <form onsubmit="saveNavigationItem(event, ${item?.id || null})">
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">Label *</label>
                                <input type="text" class="form-control" id="nav-label" value="${escapeHtml(item?.label || '')}" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Link Type</label>
                                <select class="form-select" id="nav-link-type" onchange="toggleNavUrlInput()">
                                    <option value="page" ${!item?.url || ['index.html', 'about.html', 'branches.html', 'departments.html', 'blog.html', 'gallery.html', 'contact.html', 'events.html'].includes(item?.url) ? 'selected' : ''}>Select Page</option>
                                    <option value="custom" ${item?.url && !['index.html', 'about.html', 'branches.html', 'departments.html', 'blog.html', 'gallery.html', 'contact.html', 'events.html'].includes(item?.url) ? 'selected' : ''}>Custom URL</option>
                                </select>
                            </div>
                            <div class="mb-3" id="nav-page-select-container" style="display: ${item?.url && !['index.html', 'about.html', 'branches.html', 'departments.html', 'blog.html', 'gallery.html', 'contact.html', 'events.html'].includes(item?.url) ? 'none' : 'block'};">
                                <label class="form-label">Page *</label>
                                <select class="form-select" id="nav-page-select">
                                    <option value="">-- Select a page --</option>
                                    <option value="index.html" ${item?.url === 'index.html' ? 'selected' : ''}>Home (index.html)</option>
                                    <option value="about.html" ${item?.url === 'about.html' ? 'selected' : ''}>About (about.html)</option>
                                    <option value="branches.html" ${item?.url === 'branches.html' ? 'selected' : ''}>Branches (branches.html)</option>
                                    <option value="departments.html" ${item?.url === 'departments.html' ? 'selected' : ''}>Departments (departments.html)</option>
                                    <option value="blog.html" ${item?.url === 'blog.html' ? 'selected' : ''}>Blog (blog.html)</option>
                                    <option value="gallery.html" ${item?.url === 'gallery.html' ? 'selected' : ''}>Gallery (gallery.html)</option>
                                    <option value="contact.html" ${item?.url === 'contact.html' ? 'selected' : ''}>Contact (contact.html)</option>
                                    <option value="events.html" ${item?.url === 'events.html' ? 'selected' : ''}>Events (events.html)</option>
                                </select>
                            </div>
                            <div class="mb-3" id="nav-url-input-container" style="display: ${item?.url && !['index.html', 'about.html', 'branches.html', 'departments.html', 'blog.html', 'gallery.html', 'contact.html', 'events.html'].includes(item?.url) ? 'block' : 'none'};">
                                <label class="form-label">URL *</label>
                                <input type="text" class="form-control" id="nav-url" value="${item?.url && !['index.html', 'about.html', 'branches.html', 'departments.html', 'blog.html', 'gallery.html', 'contact.html'].includes(item?.url) ? escapeHtml(item?.url) : ''}" placeholder="e.g., https://example.com or #">
                                <small class="form-text text-muted">Enter a custom URL or external link</small>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Order</label>
                                <input type="number" class="form-control" id="nav-order" value="${item?.order || 0}" min="0">
                                <small class="form-text text-muted">Lower numbers appear first</small>
                            </div>
                            <div class="mb-3">
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="nav-active" ${item?.is_active !== 0 ? 'checked' : ''}>
                                    <label class="form-check-label" for="nav-active">
                                        Active (visible in navigation)
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Save</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('modal-container').innerHTML = modal;
    new bootstrap.Modal(document.getElementById('navigationModal')).show();
}

// Toggle between page select and custom URL input
function toggleNavUrlInput() {
    const linkType = document.getElementById('nav-link-type').value;
    const pageSelectContainer = document.getElementById('nav-page-select-container');
    const urlInputContainer = document.getElementById('nav-url-input-container');
    const pageSelect = document.getElementById('nav-page-select');
    const urlInput = document.getElementById('nav-url');
    
    if (linkType === 'page') {
        pageSelectContainer.style.display = 'block';
        urlInputContainer.style.display = 'none';
        if (pageSelect) pageSelect.required = true;
        if (urlInput) urlInput.required = false;
        if (urlInput) urlInput.value = '';
    } else {
        pageSelectContainer.style.display = 'none';
        urlInputContainer.style.display = 'block';
        if (pageSelect) pageSelect.required = false;
        if (urlInput) urlInput.required = true;
        if (pageSelect) pageSelect.value = '';
    }
}

async function saveNavigationItem(event, itemId) {
    event.preventDefault();
    
    // Get URL based on link type
    const linkType = document.getElementById('nav-link-type').value;
    let url = '';
    
    if (linkType === 'page') {
        url = document.getElementById('nav-page-select').value;
    } else {
        url = document.getElementById('nav-url').value;
    }
    
    if (!url) {
        alert('Please select a page or enter a URL');
        return;
    }
    
    const itemData = {
        label: document.getElementById('nav-label').value,
        url: url,
        order: parseInt(document.getElementById('nav-order').value) || 0,
        is_active: document.getElementById('nav-active').checked ? 1 : 0
    };
    
    try {
        if (itemId) {
            await navigationAPI.update(itemId, itemData);
        } else {
            await navigationAPI.create(itemData);
        }
        
        bootstrap.Modal.getInstance(document.getElementById('navigationModal')).hide();
        loadNavigationItems();
    } catch (error) {
        alert('Error saving navigation item: ' + error.message);
    }
}

async function editNavigationItem(id) {
    try {
        const allItems = await navigationAPI.getAllForAdmin();
        const item = allItems.find(i => i.id === id);
        if (item) {
            showNavigationModal(item);
        }
    } catch (error) {
        alert('Error loading navigation item: ' + error.message);
    }
}

async function deleteNavigationItem(id) {
    if (!confirm('Are you sure you want to delete this navigation item?')) return;
    
    try {
        await navigationAPI.delete(id);
        loadNavigationItems();
    } catch (error) {
        alert('Error deleting navigation item: ' + error.message);
    }
}

// Helper function to manage form edit states
// States: 'view' (hidden/disabled), 'reference' (disabled but visible with values), 'edit' (enabled for editing)
function setFormMode(formId, buttonId, mode) {
    const form = document.getElementById(formId);
    const button = form ? form.querySelector('button[type="submit"]') : (buttonId ? document.getElementById(buttonId) : null);
    
    if (!form || !button) return;
    
    // Get all form inputs (excluding buttons and checkboxes/radios which should always be visible)
    const inputs = form.querySelectorAll('input:not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]), textarea, select');
    const checkboxes = form.querySelectorAll('input[type="checkbox"], input[type="radio"]');
    
    if (mode === 'view') {
        // Hide form inputs, show only button
        inputs.forEach(input => {
            input.style.display = 'none';
            input.disabled = true;
            input.readOnly = true;
        });
        // Keep checkboxes visible but disabled
        checkboxes.forEach(cb => {
            cb.disabled = true;
        });
        button.textContent = 'Edit';
        button.classList.remove('btn-primary');
        button.classList.add('btn-secondary');
    } else if (mode === 'reference') {
        // Show inputs but disabled - display current values for reference
        inputs.forEach(input => {
            input.style.display = '';
            input.disabled = true;
            input.readOnly = true;
            // Add visual indicator that these are reference values
            input.classList.add('bg-light');
        });
        checkboxes.forEach(cb => {
            cb.disabled = true;
        });
        button.textContent = 'Enable Editing';
        button.classList.remove('btn-secondary', 'btn-primary');
        button.classList.add('btn-info');
    } else if (mode === 'edit') {
        // Enable editing
        inputs.forEach(input => {
            input.style.display = '';
            input.disabled = false;
            input.readOnly = false;
            input.classList.remove('bg-light');
        });
        checkboxes.forEach(cb => {
            cb.disabled = false;
        });
        button.textContent = 'Save';
        button.classList.remove('btn-secondary', 'btn-info');
        button.classList.add('btn-primary');
    }
}

// Legacy function for backward compatibility - maps to new system
function toggleEditMode(formId, buttonId, isEditing) {
    // If isEditing is true, go to 'edit' mode, otherwise go to 'reference' mode
    setFormMode(formId, buttonId, isEditing ? 'edit' : 'reference');
}

// Initialize edit mode handlers for all forms
function initializeEditModes() {
    const forms = [
        'settings-form', 'theme-form', 'email-form', 'social-form', 
        'quick-links-form', 'contact-form', 'admin-panel-form', 
        'features-form', 'hero-form'
    ];
    
    forms.forEach(formId => {
        const form = document.getElementById(formId);
        if (form) {
            const button = form.querySelector('button[type="submit"]');
            if (button) {
                // Add click handler for multi-step edit process
                button.addEventListener('click', function(e) {
                    const buttonText = this.textContent.trim();
                    
                    if (buttonText === 'Edit') {
                        // Step 1: Click "Edit" -> Show values in reference mode (disabled)
                        e.preventDefault();
                        setFormMode(formId, '', 'reference');
                    } else if (buttonText === 'Enable Editing') {
                        // Step 2: Click "Enable Editing" -> Enable inputs for editing
                        e.preventDefault();
                        setFormMode(formId, '', 'edit');
                    } else if (buttonText.includes('Save')) {
                        // Step 3: Click "Save" -> Form submits normally
                        // Don't prevent default - let form submit
                    }
                });
            }
        }
    });
}

// Site Settings Management
async function loadSiteSettings() {
    try {
        const settings = await settingsAPI.get();
        
        // Set form to reference mode initially (disabled but showing values)
        setTimeout(() => setFormMode('settings-form', '', 'reference'), 100);
        
        // Site Name
        document.getElementById('site-name').value = settings.site_name || 'Glorious Church';
        document.getElementById('site-name-font-family').value = settings.site_name_font_family || 'inherit';
        document.getElementById('site-name-font-size').value = settings.site_name_font_size || '1.25rem';
        document.getElementById('site-name-font-weight').value = settings.site_name_font_weight || 'bold';
        document.getElementById('site-name-color').value = settings.site_name_color || 'inherit';
        
        // Tagline
        document.getElementById('site-tagline').value = settings.tagline || '';
        document.getElementById('tagline-font-family').value = settings.tagline_font_family || 'inherit';
        document.getElementById('tagline-font-size').value = settings.tagline_font_size || '0.7rem';
        document.getElementById('tagline-font-weight').value = settings.tagline_font_weight || 'normal';
        document.getElementById('tagline-color').value = settings.tagline_color || 'rgba(255,255,255,0.5)';
        
        // Display current site name and tagline
        updateCurrentDisplay(settings);
        
        // Update preview
        updateNavbarPreview(settings);
        
        const messageDiv = document.getElementById('settings-message');
        messageDiv.innerHTML = ''; // Clear message on load
        
        // Load theme colors
        loadThemeSettings(settings);
        
        // Load hero section settings
        loadHeroSettings(settings);
        loadEmailSettings(settings);
        
        // Load contact settings
        loadContactSettings(settings);
        
        // Load social settings
        loadSocialSettings(settings);
        
        // Load quick links settings
        loadQuickLinksSettings(settings);
        
        loadAdminPanelSettings(settings);
        
        // Load feature flags
        loadFeatureSettings(settings);
        
        // Add event listeners to update preview as user types
        setupPreviewUpdaters();
    } catch (error) {
        console.error('Error loading site settings:', error);
    }
}

// Update current display text
function updateCurrentDisplay(settings) {
    const siteNameDisplay = document.getElementById('current-site-name-display');
    const taglineDisplay = document.getElementById('current-tagline-display');
    
    if (siteNameDisplay) {
        siteNameDisplay.textContent = settings.site_name || 'Glorious Church';
    }
    if (taglineDisplay) {
        taglineDisplay.textContent = settings.tagline || 'Not set';
        if (!settings.tagline) {
            taglineDisplay.classList.add('text-muted');
            taglineDisplay.classList.remove('text-primary');
        } else {
            taglineDisplay.classList.remove('text-muted');
            taglineDisplay.classList.add('text-primary');
        }
    }
}

// Update navbar preview
function updateNavbarPreview(settings) {
    const previewSiteName = document.getElementById('preview-site-name');
    const previewTagline = document.getElementById('preview-tagline');
    
    if (previewSiteName) {
        // Apply site name typography
        const siteNameStyle = {
            fontFamily: settings.site_name_font_family || 'inherit',
            fontSize: settings.site_name_font_size || '1.25rem',
            fontWeight: settings.site_name_font_weight || 'bold',
            color: settings.site_name_color || 'inherit'
        };
        
        let siteNameStyles = Object.entries(siteNameStyle)
            .filter(([_, v]) => v !== 'inherit' && v !== null)
            .map(([k, v]) => `${k.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${v}`)
            .join('; ');
        
        previewSiteName.textContent = settings.site_name || 'Glorious Church';
        previewSiteName.style.cssText = siteNameStyles || '';
    }
    
    if (previewTagline) {
        if (settings.tagline) {
            // Apply tagline typography
            const taglineStyle = {
                fontFamily: settings.tagline_font_family || 'inherit',
                fontSize: settings.tagline_font_size || '0.7rem',
                fontWeight: settings.tagline_font_weight || 'normal',
                color: settings.tagline_color || 'rgba(255,255,255,0.8)'
            };
            
            let taglineStyles = Object.entries(taglineStyle)
                .filter(([_, v]) => v !== 'inherit' && v !== null)
                .map(([k, v]) => `${k.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${v}`)
                .join('; ');
            
            previewTagline.textContent = settings.tagline;
            previewTagline.style.cssText = taglineStyles || '';
            previewTagline.style.display = 'block';
        } else {
            previewTagline.textContent = '';
            previewTagline.style.display = 'none';
        }
    }
}

// Setup preview updaters - update preview as user types
function setupPreviewUpdaters() {
    // Site name changes
    const siteNameInput = document.getElementById('site-name');
    if (siteNameInput) {
        siteNameInput.addEventListener('input', () => {
            const previewSiteName = document.getElementById('preview-site-name');
            const currentSiteNameDisplay = document.getElementById('current-site-name-display');
            if (previewSiteName) previewSiteName.textContent = siteNameInput.value || 'Glorious Church';
            if (currentSiteNameDisplay) currentSiteNameDisplay.textContent = siteNameInput.value || 'Glorious Church';
        });
        
        // Typography changes for site name
        ['site-name-font-family', 'site-name-font-size', 'site-name-font-weight', 'site-name-color'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('change', updateNavbarPreviewFromForm);
            }
        });
    }
    
    // Tagline changes
    const taglineInput = document.getElementById('site-tagline');
    if (taglineInput) {
        taglineInput.addEventListener('input', () => {
            const previewTagline = document.getElementById('preview-tagline');
            const currentTaglineDisplay = document.getElementById('current-tagline-display');
            if (previewTagline) {
                if (taglineInput.value.trim()) {
                    previewTagline.textContent = taglineInput.value;
                    previewTagline.style.display = 'block';
                } else {
                    previewTagline.textContent = '';
                    previewTagline.style.display = 'none';
                }
            }
            if (currentTaglineDisplay) {
                currentTaglineDisplay.textContent = taglineInput.value.trim() || 'Not set';
                if (taglineInput.value.trim()) {
                    currentTaglineDisplay.classList.remove('text-muted');
                    currentTaglineDisplay.classList.add('text-primary');
                } else {
                    currentTaglineDisplay.classList.add('text-muted');
                    currentTaglineDisplay.classList.remove('text-primary');
                }
            }
        });
        
        // Typography changes for tagline
        ['tagline-font-family', 'tagline-font-size', 'tagline-font-weight', 'tagline-color'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('change', updateNavbarPreviewFromForm);
            }
        });
    }
}

// Update navbar preview from form values
function updateNavbarPreviewFromForm() {
    const settings = {
        site_name: document.getElementById('site-name').value || 'Glorious Church',
        tagline: document.getElementById('site-tagline').value.trim() || null,
        site_name_font_family: document.getElementById('site-name-font-family').value || 'inherit',
        site_name_font_size: document.getElementById('site-name-font-size').value || '1.25rem',
        site_name_font_weight: document.getElementById('site-name-font-weight').value || 'bold',
        site_name_color: document.getElementById('site-name-color').value || 'inherit',
        tagline_font_family: document.getElementById('tagline-font-family').value || 'inherit',
        tagline_font_size: document.getElementById('tagline-font-size').value || '0.7rem',
        tagline_font_weight: document.getElementById('tagline-font-weight').value || 'normal',
        tagline_color: document.getElementById('tagline-color').value || 'rgba(255,255,255,0.8)'
    };
    
    updateNavbarPreview(settings);
}

// Load theme settings
function loadThemeSettings(settings) {
    // Set form to reference mode initially
    setTimeout(() => setFormMode('theme-form', '', 'reference'), 100);
    // Set theme color values
    const themeColors = [
        { id: 'theme-primary', textId: 'theme-primary-text', value: settings.theme_primary || '#0d6efd' },
        { id: 'theme-secondary', textId: 'theme-secondary-text', value: settings.theme_secondary || '#6c757d' },
        { id: 'theme-success', textId: 'theme-success-text', value: settings.theme_success || '#198754' },
        { id: 'theme-danger', textId: 'theme-danger-text', value: settings.theme_danger || '#dc3545' },
        { id: 'theme-warning', textId: 'theme-warning-text', value: settings.theme_warning || '#ffc107' },
        { id: 'theme-info', textId: 'theme-info-text', value: settings.theme_info || '#0dcaf0' },
        { id: 'theme-light', textId: 'theme-light-text', value: settings.theme_light || '#f8f9fa' },
        { id: 'theme-dark', textId: 'theme-dark-text', value: settings.theme_dark || '#212529' }
    ];
    
    themeColors.forEach(({ id, textId, value }) => {
        const colorInput = document.getElementById(id);
        const textInput = document.getElementById(textId);
        if (colorInput) colorInput.value = value;
        if (textInput) textInput.value = value;
    });
    
    // Sync color picker with text input
    setupColorPickerSync();
}

// Setup color picker synchronization
function setupColorPickerSync() {
    const colorPairs = [
        { colorId: 'theme-primary', textId: 'theme-primary-text' },
        { colorId: 'theme-secondary', textId: 'theme-secondary-text' },
        { colorId: 'theme-success', textId: 'theme-success-text' },
        { colorId: 'theme-danger', textId: 'theme-danger-text' },
        { colorId: 'theme-warning', textId: 'theme-warning-text' },
        { colorId: 'theme-info', textId: 'theme-info-text' },
        { colorId: 'theme-light', textId: 'theme-light-text' },
        { colorId: 'theme-dark', textId: 'theme-dark-text' }
    ];
    
    colorPairs.forEach(({ colorId, textId }) => {
        const colorInput = document.getElementById(colorId);
        const textInput = document.getElementById(textId);
        
        if (colorInput && textInput) {
            // Sync color picker to text input
            colorInput.addEventListener('input', () => {
                textInput.value = colorInput.value;
            });
            
            // Sync text input to color picker
            textInput.addEventListener('input', () => {
                const value = textInput.value.trim();
                if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
                    colorInput.value = value;
                }
            });
        }
    });
}

// Load hero section settings
function loadHeroSettings(settings) {
    // Display current hero content
    const currentTitleDisplay = document.getElementById('current-hero-title-display');
    const currentSubtitleDisplay = document.getElementById('current-hero-subtitle-display');
    if (currentTitleDisplay) {
        currentTitleDisplay.textContent = settings.hero_title || 'Welcome To\nThe Presbyterian Church In Cameroon';
    }
    if (currentSubtitleDisplay) {
        currentSubtitleDisplay.textContent = settings.hero_subtitle || 'Grow your faith via our institutions and make a difference in knowing Jesus Christ';
    }
    setTimeout(() => setFormMode('hero-form', '', 'reference'), 100);
    
    // Load form values
    document.getElementById('hero-title').value = settings.hero_title || 'Welcome To\nThe Presbyterian Church In Cameroon';
    document.getElementById('hero-subtitle').value = settings.hero_subtitle || 'Grow your faith via our institutions and make a difference in knowing Jesus Christ';
    document.getElementById('hero-button1-text').value = settings.hero_button1_text || 'Live stream CBS Bamenda';
    document.getElementById('hero-button1-url').value = settings.hero_button1_url || '#';
    document.getElementById('hero-button1-visible').checked = settings.hero_button1_visible !== 0;
    document.getElementById('hero-button2-text').value = settings.hero_button2_text || 'Live Stream CBS Buea';
    document.getElementById('hero-button2-url').value = settings.hero_button2_url || '#';
    document.getElementById('hero-button2-visible').checked = settings.hero_button2_visible !== 0;
    
    // Load image visibility toggles
    const heroImageVisible = document.getElementById('hero-image-visible');
    if (heroImageVisible) {
        heroImageVisible.checked = settings.hero_image_visible !== 0;
    }
    const heroBgImageVisible = document.getElementById('hero-background-image-visible');
    if (heroBgImageVisible) {
        heroBgImageVisible.checked = settings.hero_background_image_visible !== 0;
    }
    
    // Display current images
    const currentHeroImage = document.getElementById('current-hero-image');
    if (currentHeroImage && settings.hero_image_url) {
        currentHeroImage.innerHTML = `
            <p class="text-muted mb-1"><strong>Current Image:</strong></p>
            <div class="position-relative d-inline-block">
                <img src="http://localhost:8000${settings.hero_image_url}" alt="Current hero image" class="img-thumbnail" style="max-width: 200px; max-height: 150px; object-fit: cover;">
                <button class="btn btn-sm btn-danger position-absolute top-0 end-0 m-1" onclick="deleteHeroImage('hero')" title="Delete image">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>
        `;
    } else if (currentHeroImage) {
        currentHeroImage.innerHTML = '<p class="text-muted"><em>No hero image set</em></p>';
    }
    
    const currentHeroBgImage = document.getElementById('current-hero-background-image');
    if (currentHeroBgImage && settings.hero_background_image_url) {
        currentHeroBgImage.innerHTML = `
            <p class="text-muted mb-1"><strong>Current Background Image:</strong></p>
            <div class="position-relative d-inline-block">
                <img src="http://localhost:8000${settings.hero_background_image_url}" alt="Current background image" class="img-thumbnail" style="max-width: 200px; max-height: 150px; object-fit: cover;">
                <button class="btn btn-sm btn-danger position-absolute top-0 end-0 m-1" onclick="deleteHeroImage('background')" title="Delete image">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>
        `;
    } else if (currentHeroBgImage) {
        currentHeroBgImage.innerHTML = '<p class="text-muted"><em>No background image set</em></p>';
    }
    
    // Setup image preview
    setupImagePreviews();
}

// Setup image previews for file inputs
function setupImagePreviews() {
    const heroImageInput = document.getElementById('hero-image');
    if (heroImageInput) {
        heroImageInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            const preview = document.getElementById('hero-image-preview');
            if (file && preview) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    preview.innerHTML = `
                        <p class="text-muted mb-1"><strong>New Image Preview:</strong></p>
                        <img src="${e.target.result}" alt="Preview" class="img-thumbnail" style="max-width: 200px; max-height: 150px; object-fit: cover;">
                    `;
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    const heroBgImageInput = document.getElementById('hero-background-image');
    if (heroBgImageInput) {
        heroBgImageInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            const preview = document.getElementById('hero-background-image-preview');
            if (file && preview) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    preview.innerHTML = `
                        <p class="text-muted mb-1"><strong>New Background Image Preview:</strong></p>
                        <img src="${e.target.result}" alt="Preview" class="img-thumbnail" style="max-width: 200px; max-height: 150px; object-fit: cover;">
                    `;
                };
                reader.readAsDataURL(file);
            }
        });
    }
}

// Save hero section settings
async function saveHeroSettings(event) {
    event.preventDefault();
    
    const formData = new FormData();
    
    // Add text fields
    formData.append('hero_title', document.getElementById('hero-title').value || '');
    formData.append('hero_subtitle', document.getElementById('hero-subtitle').value || '');
    formData.append('hero_button1_text', document.getElementById('hero-button1-text').value.trim() || '');
    formData.append('hero_button1_url', document.getElementById('hero-button1-url').value.trim() || '');
    formData.append('hero_button1_visible', document.getElementById('hero-button1-visible').checked ? '1' : '0');
    formData.append('hero_button2_text', document.getElementById('hero-button2-text').value.trim() || '');
    formData.append('hero_button2_url', document.getElementById('hero-button2-url').value.trim() || '');
    formData.append('hero_button2_visible', document.getElementById('hero-button2-visible').checked ? '1' : '0');
    
    // Add image visibility toggles
    const heroImageVisibleCheckbox = document.getElementById('hero-image-visible');
    if (heroImageVisibleCheckbox) {
        formData.append('hero_image_visible', heroImageVisibleCheckbox.checked ? '1' : '0');
    }
    const heroBgImageVisibleCheckbox = document.getElementById('hero-background-image-visible');
    if (heroBgImageVisibleCheckbox) {
        formData.append('hero_background_image_visible', heroBgImageVisibleCheckbox.checked ? '1' : '0');
    }
    
    // Add image files if selected
    const heroImageInput = document.getElementById('hero-image');
    if (heroImageInput && heroImageInput.files[0]) {
        formData.append('hero_image', heroImageInput.files[0]);
    }
    
    const heroBgImageInput = document.getElementById('hero-background-image');
    if (heroBgImageInput && heroBgImageInput.files[0]) {
        formData.append('hero_background_image', heroBgImageInput.files[0]);
    }
    
    const messageDiv = document.getElementById('hero-message');
    
    try {
        const token = localStorage.getItem('auth_token');
        const API_BASE_URL = 'http://localhost:8000/api';
        const response = await fetch(`${API_BASE_URL}/settings`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to save hero section');
        }
        
        const data = await response.json();
        messageDiv.innerHTML = '<div class="alert alert-success">Hero section saved successfully! Changes will be visible on the home page.</div>';
        
        // Update current display
        document.getElementById('current-hero-title-display').textContent = data.hero_title || '';
        document.getElementById('current-hero-subtitle-display').textContent = data.hero_subtitle || '';
        
        // Set form back to reference mode after save
        setFormMode('hero-form', '', 'reference');
        
        // Reload settings to update image previews
        setTimeout(() => {
            loadSiteSettings();
            messageDiv.innerHTML = '';
        }, 2000);
    } catch (error) {
        messageDiv.innerHTML = '<div class="alert alert-danger">Error saving hero section: ' + error.message + '</div>';
    }
}

// Delete hero image
async function deleteHeroImage(imageType) {
    if (!confirm(`Are you sure you want to delete the ${imageType === 'hero' ? 'hero' : 'background'} image?`)) {
        return;
    }
    
    const formData = new FormData();
    if (imageType === 'hero') {
        formData.append('hero_image_url', '');
    } else {
        formData.append('hero_background_image_url', '');
    }
    
    const messageDiv = document.getElementById('hero-message');
    
    try {
        const token = localStorage.getItem('auth_token');
        const API_BASE_URL = 'http://localhost:8000/api';
        const response = await fetch(`${API_BASE_URL}/settings`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to delete image');
        }
        
        messageDiv.innerHTML = `<div class="alert alert-success">${imageType === 'hero' ? 'Hero' : 'Background'} image deleted successfully!</div>`;
        
        // Reload settings to update display
        setTimeout(() => {
            loadSiteSettings();
            messageDiv.innerHTML = '';
        }, 1500);
    } catch (error) {
        messageDiv.innerHTML = '<div class="alert alert-danger">Error deleting image: ' + error.message + '</div>';
    }
}

// Save theme settings
async function saveThemeSettings(event) {
    event.preventDefault();
    
    const formData = new FormData();
    formData.append('theme_primary', document.getElementById('theme-primary').value || '');
    formData.append('theme_secondary', document.getElementById('theme-secondary').value || '');
    formData.append('theme_success', document.getElementById('theme-success').value || '');
    formData.append('theme_danger', document.getElementById('theme-danger').value || '');
    formData.append('theme_warning', document.getElementById('theme-warning').value || '');
    formData.append('theme_info', document.getElementById('theme-info').value || '');
    formData.append('theme_light', document.getElementById('theme-light').value || '');
    formData.append('theme_dark', document.getElementById('theme-dark').value || '');
    
    const messageDiv = document.getElementById('theme-message');
    
    try {
        const token = localStorage.getItem('auth_token');
        const API_BASE_URL = 'http://localhost:8000/api';
        const response = await fetch(`${API_BASE_URL}/settings`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to save theme colors');
        }
        
        messageDiv.innerHTML = '<div class="alert alert-success">Theme colors saved successfully! Changes will be visible on the frontend.</div>';
        
        // Set form back to reference mode after save
        setFormMode('theme-form', '', 'reference');
        
        setTimeout(() => {
            messageDiv.innerHTML = '';
        }, 3000);
    } catch (error) {
        messageDiv.innerHTML = '<div class="alert alert-danger">Error saving theme colors: ' + error.message + '</div>';
    }
}

async function saveSiteSettings(event) {
    event.preventDefault();
    
    const siteName = document.getElementById('site-name').value;
    const tagline = document.getElementById('site-tagline').value.trim() || null;
    
    // Site Name Typography
    const siteNameFontFamily = document.getElementById('site-name-font-family').value || null;
    const siteNameFontSize = document.getElementById('site-name-font-size').value.trim() || null;
    const siteNameFontWeight = document.getElementById('site-name-font-weight').value || null;
    const siteNameColor = document.getElementById('site-name-color').value.trim() || null;
    
    // Tagline Typography
    const taglineFontFamily = document.getElementById('tagline-font-family').value || null;
    const taglineFontSize = document.getElementById('tagline-font-size').value.trim() || null;
    const taglineFontWeight = document.getElementById('tagline-font-weight').value || null;
    const taglineColor = document.getElementById('tagline-color').value.trim() || null;
    
    const messageDiv = document.getElementById('settings-message');
    
    const formData = new FormData();
    formData.append('site_name', siteName);
    if (tagline) formData.append('tagline', tagline);
    if (siteNameFontFamily) formData.append('site_name_font_family', siteNameFontFamily);
    if (siteNameFontSize) formData.append('site_name_font_size', siteNameFontSize);
    if (siteNameFontWeight) formData.append('site_name_font_weight', siteNameFontWeight);
    if (siteNameColor) formData.append('site_name_color', siteNameColor);
    if (taglineFontFamily) formData.append('tagline_font_family', taglineFontFamily);
    if (taglineFontSize) formData.append('tagline_font_size', taglineFontSize);
    if (taglineFontWeight) formData.append('tagline_font_weight', taglineFontWeight);
    if (taglineColor) formData.append('tagline_color', taglineColor);
    
    try {
        const token = localStorage.getItem('auth_token');
        const API_BASE_URL = 'http://localhost:8000/api';
        const response = await fetch(`${API_BASE_URL}/settings`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to save settings');
        }
        
        const data = await response.json();
        messageDiv.innerHTML = '<div class="alert alert-success">Site settings saved successfully! The preview has been updated.</div>';
        
        // Update current display
        updateCurrentDisplay({
            site_name: siteName,
            tagline: tagline
        });
        
        // Update preview
        updateNavbarPreviewFromForm();
        
        // Set form back to reference mode after save (showing updated values)
        setFormMode('settings-form', '', 'reference');
        
        setTimeout(() => {
            loadSiteSettings();
        }, 1000);
    } catch (error) {
        messageDiv.innerHTML = '<div class="alert alert-danger">Error saving settings: ' + error.message + '</div>';
    }
}

// Load email settings
function loadEmailSettings(settings) {
    document.getElementById('admin-emails').value = settings.admin_emails || '';
    setTimeout(() => setFormMode('email-form', '', 'reference'), 100);
}

// Load contact settings
function loadContactSettings(settings) {
    document.getElementById('contact-section-visible').checked = settings.contact_section_visible === 1;
    document.getElementById('contact-email').value = settings.contact_email || '';
    document.getElementById('contact-phone').value = settings.contact_phone || '';
    document.getElementById('contact-address').value = settings.contact_address || '';
    document.getElementById('contact-office-hours').value = settings.contact_office_hours || '';
    setTimeout(() => setFormMode('contact-form', '', 'reference'), 100);
}

// Load social settings
function loadSocialSettings(settings) {
    document.getElementById('social-section-visible').checked = settings.social_section_visible === 1;
    document.getElementById('social-facebook').value = settings.social_facebook_url || '';
    document.getElementById('social-twitter').value = settings.social_twitter_url || '';
    document.getElementById('social-instagram').value = settings.social_instagram_url || '';
    document.getElementById('social-youtube').value = settings.social_youtube_url || '';
    document.getElementById('social-linkedin').value = settings.social_linkedin_url || '';
    setTimeout(() => setFormMode('social-form', '', 'reference'), 100);
}

// Load quick links settings
async function loadQuickLinksSettings(settings) {
    document.getElementById('quick-links-section-visible').checked = settings.quick_links_section_visible === 1;
    
    // Load available pages
    try {
        const pages = await pagesAPI.getAll(false);
        const selectedPages = settings.quick_links_pages ? JSON.parse(settings.quick_links_pages) : [];
        
        const pagesList = document.getElementById('quick-links-pages-list');
        pagesList.innerHTML = '';
        
        // Standard pages that are always available
        const standardPages = [
            { page_name: 'index', title: 'Home', url: 'index.html' },
            { page_name: 'about', title: 'About', url: 'about.html' },
            { page_name: 'branches', title: 'Branches', url: 'branches.html' },
            { page_name: 'departments', title: 'Departments', url: 'departments.html' },
            { page_name: 'contact', title: 'Contact', url: 'contact.html' },
            { page_name: 'gallery', title: 'Gallery', url: 'gallery.html' },
            { page_name: 'blog', title: 'Blog', url: 'blog.html' },
            { page_name: 'events', title: 'Events', url: 'events.html' }
        ];
        
        // Add standard pages
        standardPages.forEach(page => {
            const isChecked = selectedPages.includes(page.page_name);
            const div = document.createElement('div');
            div.className = 'form-check';
            div.innerHTML = `
                <input class="form-check-input" type="checkbox" value="${page.page_name}" id="quick-link-${page.page_name}" ${isChecked ? 'checked' : ''}>
                <label class="form-check-label" for="quick-link-${page.page_name}">
                    ${page.title}
                </label>
            `;
            pagesList.appendChild(div);
        });
        
        // Add custom pages
        if (pages && pages.length > 0) {
            const customPages = pages.filter(p => p.is_published === 1 && !standardPages.find(sp => sp.page_name === p.page_name));
            if (customPages.length > 0) {
                const hr = document.createElement('hr');
                pagesList.appendChild(hr);
                
                customPages.forEach(page => {
                    const isChecked = selectedPages.includes(page.page_name);
                    const div = document.createElement('div');
                    div.className = 'form-check';
                    div.innerHTML = `
                        <input class="form-check-input" type="checkbox" value="${page.page_name}" id="quick-link-${page.page_name}" ${isChecked ? 'checked' : ''}>
                        <label class="form-check-label" for="quick-link-${page.page_name}">
                            ${page.title || page.page_name}
                        </label>
                    `;
                    pagesList.appendChild(div);
                });
            }
        }
        setTimeout(() => setFormMode('quick-links-form', '', 'reference'), 100);
    } catch (error) {
        console.error('Error loading pages for quick links:', error);
        document.getElementById('quick-links-pages-list').innerHTML = '<div class="text-danger">Error loading pages</div>';
    }
}

// Save email settings
async function saveEmailSettings(event) {
    event.preventDefault();
    
    const formData = new FormData();
    formData.append('admin_emails', document.getElementById('admin-emails').value.trim());
    
    const messageDiv = document.getElementById('email-message');
    
    try {
        const token = localStorage.getItem('auth_token');
        const API_BASE_URL = 'http://localhost:8000/api';
        const response = await fetch(`${API_BASE_URL}/settings`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to save email settings');
        }
        
        messageDiv.innerHTML = '<div class="alert alert-success">Email settings saved successfully!</div>';
        
        // Set form back to reference mode after save
        setFormMode('email-form', '', 'reference');
        
        setTimeout(() => {
            loadSiteSettings();
            messageDiv.innerHTML = '';
        }, 2000);
    } catch (error) {
        messageDiv.innerHTML = '<div class="alert alert-danger">Error saving email settings: ' + error.message + '</div>';
    }
}

// Save social settings
async function saveSocialSettings(event) {
    event.preventDefault();
    
    const formData = new FormData();
    formData.append('social_section_visible', document.getElementById('social-section-visible').checked ? '1' : '0');
    formData.append('social_facebook_url', document.getElementById('social-facebook').value.trim() || '');
    formData.append('social_twitter_url', document.getElementById('social-twitter').value.trim() || '');
    formData.append('social_instagram_url', document.getElementById('social-instagram').value.trim() || '');
    formData.append('social_youtube_url', document.getElementById('social-youtube').value.trim() || '');
    formData.append('social_linkedin_url', document.getElementById('social-linkedin').value.trim() || '');
    
    const messageDiv = document.getElementById('social-message');
    
    try {
        const token = localStorage.getItem('auth_token');
        const API_BASE_URL = 'http://localhost:8000/api';
        const response = await fetch(`${API_BASE_URL}/settings`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to save social settings');
        }
        
        messageDiv.innerHTML = '<div class="alert alert-success">Social links saved successfully!</div>';
        
        // Set form back to reference mode after save
        setFormMode('social-form', '', 'reference');
        
        setTimeout(() => {
            loadSiteSettings();
            messageDiv.innerHTML = '';
        }, 1500);
    } catch (error) {
        messageDiv.innerHTML = '<div class="alert alert-danger">Error saving social settings: ' + error.message + '</div>';
    }
}

// Save quick links settings
async function saveQuickLinksSettings(event) {
    event.preventDefault();
    
    const checkedBoxes = document.querySelectorAll('#quick-links-pages-list input[type="checkbox"]:checked');
    const selectedPages = Array.from(checkedBoxes).map(cb => cb.value);
    
    const formData = new FormData();
    const isVisible = document.getElementById('quick-links-section-visible').checked;
    formData.append('quick_links_section_visible', isVisible ? '1' : '0');
    formData.append('quick_links_pages', JSON.stringify(selectedPages));
    
    // Debug log
    console.log('Saving quick links:', {
        visible: isVisible,
        visibleValue: isVisible ? '1' : '0',
        selectedPages: selectedPages
    });
    
    const messageDiv = document.getElementById('quick-links-message');
    
    try {
        const token = localStorage.getItem('auth_token');
        const API_BASE_URL = 'http://localhost:8000/api';
        const response = await fetch(`${API_BASE_URL}/settings`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to save quick links settings');
        }
        
        messageDiv.innerHTML = '<div class="alert alert-success">Quick links saved successfully!</div>';
        
        // Set form back to reference mode after save
        setFormMode('quick-links-form', '', 'reference');
        
        setTimeout(() => {
            loadSiteSettings();
            messageDiv.innerHTML = '';
        }, 1500);
    } catch (error) {
        messageDiv.innerHTML = '<div class="alert alert-danger">Error saving quick links settings: ' + error.message + '</div>';
    }
}

// Save contact settings
async function saveContactSettings(event) {
    event.preventDefault();
    
    const formData = new FormData();
    formData.append('contact_section_visible', document.getElementById('contact-section-visible').checked ? '1' : '0');
    formData.append('contact_email', document.getElementById('contact-email').value.trim() || '');
    formData.append('contact_phone', document.getElementById('contact-phone').value.trim() || '');
    formData.append('contact_address', document.getElementById('contact-address').value.trim() || '');
    formData.append('contact_office_hours', document.getElementById('contact-office-hours').value.trim() || '');
    
    const messageDiv = document.getElementById('contact-message');
    
    try {
        const token = localStorage.getItem('auth_token');
        const API_BASE_URL = 'http://localhost:8000/api';
        const response = await fetch(`${API_BASE_URL}/settings`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to save contact settings');
        }
        
        messageDiv.innerHTML = '<div class="alert alert-success">Contact information saved successfully!</div>';
        
        // Set form back to reference mode after save
        setFormMode('contact-form', '', 'reference');
        
        setTimeout(() => {
            loadSiteSettings();
            messageDiv.innerHTML = '';
        }, 1500);
    } catch (error) {
        messageDiv.innerHTML = '<div class="alert alert-danger">Error saving contact settings: ' + error.message + '</div>';
    }
}

// Load admin panel title on page load
async function loadAdminPanelTitle() {
    try {
        const settings = await settingsAPI.get();
        updateAdminPanelTitle(settings.admin_panel_title || 'Glorious Church CMS');
    } catch (error) {
        console.error('Error loading admin panel title:', error);
    }
}

// Load admin panel settings
function loadAdminPanelSettings(settings) {
    const input = document.getElementById('admin-panel-title-input');
    if (input) {
        input.value = settings.admin_panel_title || 'Glorious Church CMS';
    }
    updateAdminPanelTitle(settings.admin_panel_title || 'Glorious Church CMS');
    setTimeout(() => setFormMode('admin-panel-form', '', 'reference'), 100);
}

// Update admin panel title in UI
function updateAdminPanelTitle(title) {
    const sidebarTitle = document.getElementById('admin-panel-title');
    const pageTitle = document.getElementById('admin-page-title');
    
    if (sidebarTitle) {
        sidebarTitle.textContent = title;
    }
    if (pageTitle) {
        pageTitle.textContent = `Admin Dashboard - ${title}`;
    }
}

// Save admin panel settings
async function saveAdminPanelSettings(event) {
    event.preventDefault();
    
    const formData = new FormData();
    formData.append('admin_panel_title', document.getElementById('admin-panel-title-input').value.trim());
    
    const messageDiv = document.getElementById('admin-panel-message');
    
    try {
        const token = localStorage.getItem('auth_token');
        const API_BASE_URL = 'http://localhost:8000/api';
        const response = await fetch(`${API_BASE_URL}/settings`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to save admin panel settings');
        }
        
        const data = await response.json();
        messageDiv.innerHTML = '<div class="alert alert-success">Admin panel settings saved successfully!</div>';
        
        // Set form back to reference mode after save
        setFormMode('admin-panel-form', '', 'reference');
        
        // Update title immediately
        updateAdminPanelTitle(data.admin_panel_title || 'Glorious Church CMS');
        
        setTimeout(() => {
            loadSiteSettings();
            messageDiv.innerHTML = '';
        }, 2000);
    } catch (error) {
        messageDiv.innerHTML = '<div class="alert alert-danger">Error saving admin panel settings: ' + error.message + '</div>';
    }
}

// Load feature settings
function loadFeatureSettings(settings) {
    // Set feature toggle checkboxes based on settings (default to 1 if not set)
    const features = [
        'dashboard', 'blog', 'branches', 'departments', 'events', 
        'gallery', 'contact', 'pages', 'about', 'navigation', 'users', 'settings'
    ];
    
    features.forEach(feature => {
        const checkbox = document.getElementById(`feature-${feature}`);
        if (checkbox) {
            const featureValue = settings[`feature_${feature}`];
            checkbox.checked = featureValue !== null && featureValue !== undefined ? featureValue === 1 : true;
        }
    });
    
    // Update navigation visibility based on feature flags
    updateNavigationVisibility(settings);
    setTimeout(() => setFormMode('features-form', '', 'reference'), 100);
}

// Update navigation visibility based on feature flags
function updateNavigationVisibility(settings) {
    const featureMap = {
        'dashboard': 'dashboard',
        'blog': 'blog',
        'branches': 'branches',
        'departments': 'departments',
        'events': 'events',
        'gallery': 'gallery',
        'contact': 'contact',
        'pages': 'pages',
        'about': 'about',
        'navigation': 'navigation',
        'users': 'users',
        'settings': 'settings'
    };
    
    Object.entries(featureMap).forEach(([feature, sectionName]) => {
        const navLink = document.querySelector(`a[onclick="showSection('${sectionName}')"]`)?.closest('.nav-item');
        if (navLink) {
            const featureValue = settings[`feature_${feature}`];
            const isEnabled = featureValue !== null && featureValue !== undefined ? featureValue === 1 : true;
            navLink.style.display = isEnabled ? 'block' : 'none';
        }
    });
}

// Save feature settings
async function saveFeatureSettings(event) {
    event.preventDefault();
    
    const formData = new FormData();
    const features = [
        'dashboard', 'blog', 'branches', 'departments', 'events', 
        'gallery', 'contact', 'pages', 'about', 'navigation', 'users', 'settings'
    ];
    
    features.forEach(feature => {
        const checkbox = document.getElementById(`feature-${feature}`);
        if (checkbox) {
            formData.append(`feature_${feature}`, checkbox.checked ? '1' : '0');
        }
    });
    
    const messageDiv = document.getElementById('features-message');
    
    try {
        const token = localStorage.getItem('auth_token');
        const API_BASE_URL = 'http://localhost:8000/api';
        const response = await fetch(`${API_BASE_URL}/settings`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to save feature settings');
        }
        
        const data = await response.json();
        messageDiv.innerHTML = '<div class="alert alert-success">Feature settings saved successfully! Navigation menu updated.</div>';
        
        // Set form back to reference mode after save
        setFormMode('features-form', '', 'reference');
        
        // Update navigation visibility
        updateNavigationVisibility(data);
        
        // Reload settings to ensure consistency
        setTimeout(() => {
            loadSiteSettings();
            messageDiv.innerHTML = '';
        }, 2000);
    } catch (error) {
        messageDiv.innerHTML = '<div class="alert alert-danger">Error saving feature settings: ' + error.message + '</div>';
    }
}

// Update showSection to check feature flags
function showSection(sectionName) {
    // Check if feature is enabled before showing
    checkFeatureEnabled(sectionName).then(isEnabled => {
        if (!isEnabled) {
            alert('This feature is currently disabled. Please enable it in Settings > Feature Management.');
            return;
        }
        
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.style.display = 'none';
        });
        
        // Show selected section
        const section = document.getElementById(`${sectionName}-section`);
        if (section) {
            section.style.display = 'block';
            
            // Load section data
            switch(sectionName) {
                case 'dashboard':
                    loadDashboard();
                    break;
                case 'blog':
                    loadBlogPosts();
                    break;
                case 'branches':
                    loadBranches();
                    break;
                case 'departments':
                    loadDepartments();
                    break;
                case 'events':
                    loadEvents();
                    break;
                case 'gallery':
                    loadGallery();
                    break;
                case 'contact':
                    loadContactMessages();
                    updateMessageCount(); // Update count when viewing messages
                    break;
                case 'about':
                    loadAboutPreview();
                    break;
                case 'navigation':
                    loadNavigationItems();
                    break;
                case 'settings':
                    loadSiteSettings();
                    break;
                case 'pages':
                    loadPages();
                    updateUnpublishedCount();
                    break;
                case 'users':
                    loadUsers();
                    break;
            }
        }
        
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        if (event && event.target) {
            event.target.classList.add('active');
        }
    });
}

// Check if a feature is enabled
async function checkFeatureEnabled(sectionName) {
    try {
        const settings = await settingsAPI.get();
        const featureMap = {
            'dashboard': 'feature_dashboard',
            'blog': 'feature_blog',
            'branches': 'feature_branches',
            'departments': 'feature_departments',
            'events': 'feature_events',
            'gallery': 'feature_gallery',
            'contact': 'feature_contact',
            'pages': 'feature_pages',
            'about': 'feature_about',
            'navigation': 'feature_navigation',
            'users': 'feature_users',
            'settings': 'feature_settings'
        };
        
        const featureKey = featureMap[sectionName];
        if (!featureKey) return true; // Default to enabled if not found
        
        const featureValue = settings[featureKey];
        return featureValue !== null && featureValue !== undefined ? featureValue === 1 : true;
    } catch (error) {
        console.error('Error checking feature:', error);
        return true; // Default to enabled on error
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

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        authAPI.logologout();
    }
}

// ============ PAGES MANAGEMENT ============
async function loadPages() {
    try {
        const pages = await pagesAPI.getAll(true);
        const unpublishedPages = pages.filter(p => p.is_published === 0);
        loadUnpublishedPages(unpublishedPages);
    } catch (error) {
        console.error('Error loading pages:', error);
    }
}

async function loadSelectedPage() {
    const pageName = document.getElementById('page-select').value;
    if (!pageName) {
        document.getElementById('page-editor-container').innerHTML = '';
        document.getElementById('unpublished-pages-list').innerHTML = '';
        return;
    }
    
    try {
        // Try to get the page (including drafts)
        const page = await pagesAPI.getByName(pageName, true);
        showPageEditor(page);
    } catch (error) {
        // Page doesn't exist (404) or other error - show empty editor for new page
        if (error.status === 404 || error.message?.includes('not found') || error.message?.includes('Not found')) {
            // Page doesn't exist yet, show empty editor to create it
            showPageEditor(null, pageName);
        } else {
            // Other error - show error message
            console.error('Error loading page:', error);
            document.getElementById('page-editor-container').innerHTML = `
                <div class="alert alert-danger">
                    <h5>Error Loading Page</h5>
                    <p>${escapeHtml(error.message || 'Unknown error occurred')}</p>
                    <button class="btn btn-primary" onclick="loadSelectedPage()">Retry</button>
                </div>
            `;
        }
    }
    
    // Always reload unpublished pages list
    await loadPages();
}

// Page configuration - defines sections for each page type based on actual HTML structure
const PAGE_CONFIG = {
    'home': {
        sections: [
            { type: 'section', name: 'news_section', label: 'News Section', titleField: 'news_section_title' },
            { type: 'partner', name: 'partner_section', label: 'Partner Section' },
            { type: 'section', name: 'events_section', label: 'Events Section', titleField: 'events_section_title' },
            { type: 'section', name: 'statistics_section', label: 'Statistics Section (OUR NUMBERS)', titleField: 'statistics_section_title' },
            { type: 'section', name: 'partners_faith_section', label: 'Partners in Faith Section', titleField: 'partners_faith_section_title' },
            { type: 'testimonials', name: 'testimonials_section', label: 'Testimonials Section' },
            { type: 'section', name: 'latest_news_section', label: 'Latest News Section', titleField: 'latest_news_section_title' },
            { type: 'section', name: 'newsletter_section', label: 'Newsletter Section', titleField: 'newsletter_section_title' }
        ]
    },
    'about': {
        sections: [
            { type: 'field', name: 'history', label: 'History' },
            { type: 'field', name: 'mission', label: 'Mission' },
            { type: 'field', name: 'vision', label: 'Vision' },
            { type: 'field', name: 'values', label: 'Values' },
            { type: 'field', name: 'institutions', label: 'Institutions' },
            { type: 'field', name: 'content1', label: 'Content 1', labelField: 'content1_label' },
            { type: 'field', name: 'content2', label: 'Content 2', labelField: 'content2_label' },
            { type: 'field', name: 'content3', label: 'Content 3', labelField: 'content3_label' }
        ]
    },
    'branches': {
        sections: [
            { type: 'section', name: 'branches_content', label: 'Branches Content Section', titleField: null },
            { type: 'field', name: 'content1', label: 'Introduction', labelField: 'content1_label' },
            { type: 'field', name: 'content2', label: 'Content 2', labelField: 'content2_label' },
            { type: 'field', name: 'content3', label: 'Content 3', labelField: 'content3_label' }
        ]
    },
    'departments': {
        sections: [
            { type: 'section', name: 'departments_content', label: 'Departments Content Section', titleField: null },
            { type: 'field', name: 'content1', label: 'Introduction', labelField: 'content1_label' },
            { type: 'field', name: 'content2', label: 'Content 2', labelField: 'content2_label' },
            { type: 'field', name: 'content3', label: 'Content 3', labelField: 'content3_label' }
        ]
    },
    'events': {
        sections: [
            { type: 'section', name: 'events_content', label: 'Events Content Section', titleField: null },
            { type: 'field', name: 'content1', label: 'Introduction', labelField: 'content1_label' }
        ]
    },
    'blog': {
        sections: [
            { type: 'section', name: 'blog_content', label: 'Blog Content Section', titleField: null },
            { type: 'section', name: 'blog_sidebar', label: 'Blog Sidebar Section', titleField: null },
            { type: 'section', name: 'blog_recent_posts', label: 'Recent Posts Section', titleField: null },
            { type: 'section', name: 'blog_categories', label: 'Categories Section', titleField: null },
            { type: 'section', name: 'blog_newsletter', label: 'Newsletter Section', titleField: null }
        ]
    },
    'gallery': {
        sections: [
            { type: 'section', name: 'gallery_filter', label: 'Gallery Filter Section', titleField: null },
            { type: 'section', name: 'gallery_content', label: 'Gallery Content Section', titleField: null }
        ]
    },
    'contact': {
        sections: [
            { type: 'section', name: 'contact_info', label: 'Contact Information Section', titleField: null },
            { type: 'section', name: 'contact_form', label: 'Contact Form Section', titleField: null },
            { type: 'partner', name: 'contact_partner', label: 'Partner With Us Section' }
        ]
    }
};

function showPageEditor(page = null, pageName = null) {
    const pageNameValue = page ? page.page_name : pageName;
    const pageId = page ? page.id : null;
    const pageConfig = PAGE_CONFIG[pageNameValue] || PAGE_CONFIG['about']; // Default to about if not found
    
    // For about, branches, and departments pages, always show ALL sections regardless of visibility/content
    // For other pages, only show existing sections
    const isAboutPage = pageNameValue === 'about';
    const isBranchesPage = pageNameValue === 'branches';
    const isDepartmentsPage = pageNameValue === 'departments';
    const sectionsToShow = (isAboutPage || isBranchesPage || isDepartmentsPage)
        ? (pageConfig.sections || [])  // Show all sections for about, branches, and departments pages
        : getExistingSections(page, pageConfig);  // Show only existing for other pages
    
    // Build editor fields based on sections to show
    let editorFields = `
        <div class="mb-3">
            <label class="form-label">Page Title</label>
            <input type="text" class="form-control" id="page-title" value="${page ? escapeHtml(page.title || '') : ''}" placeholder="Page Title">
        </div>
        
        <h5 class="mt-4 mb-3">Page Header</h5>
        ${createPageHeaderEditor(page)}
    `;
    
    // Add page-specific sections
    if (sectionsToShow.length > 0) {
        editorFields += `
            <div class="d-flex justify-content-between align-items-center mt-4 mb-3">
                <h5 class="mb-0">Page Sections</h5>
                ${!(isAboutPage || isBranchesPage || isDepartmentsPage) ? createAddSectionButton(pageNameValue, sectionsToShow, pageConfig) : ''}
            </div>
        `;
        
        sectionsToShow.forEach(section => {
            switch(section.type) {
                case 'field':
                    editorFields += createFieldEditor(section.name, section.label, page, section.labelField, false);
                    break;
                case 'section':
                    editorFields += createSectionEditor(section.name, section.label, page, section.titleField, false);
                    break;
                case 'partner':
                    if (section.name === 'partner_section') {
                        editorFields += createPartnerSectionEditor(page, false);
                    } else if (section.name === 'contact_partner') {
                        editorFields += createContactPartnerEditor(page, false);
                    }
                    break;
                case 'testimonials':
                    editorFields += createTestimonialsEditor(page, false);
                    break;
            }
        });
    } else {
        // No sections exist yet, show add section button (only for non-about, non-branches, and non-departments pages)
        if (!(isAboutPage || isBranchesPage || isDepartmentsPage)) {
            editorFields += `
                <div class="d-flex justify-content-between align-items-center mt-4 mb-3">
                    <h5 class="mb-0">Page Sections</h5>
                    ${createAddSectionButton(pageNameValue, sectionsToShow, pageConfig)}
                </div>
                <div class="alert alert-info">
                    <i class="bi bi-info-circle"></i> No sections added yet. Click "Add Section" to add sections to this page.
                </div>
            `;
        }
    }
    
    // For pages not in config, show generic content fields if they exist
    if (!PAGE_CONFIG[pageNameValue]) {
        const genericFields = ['content1', 'content2', 'content3'];
        const existingGenericFields = genericFields.filter(fieldName => {
            return page && (page[fieldName] || page[`${fieldName}_visible`] !== undefined);
        });
        
        if (existingGenericFields.length > 0) {
            editorFields += `<h5 class="mt-4 mb-3">Content Sections</h5>`;
            existingGenericFields.forEach(fieldName => {
                editorFields += createFieldEditor(fieldName, `Content ${fieldName.slice(-1)}`, page, `${fieldName}_label`, true);
            });
        }
    }
    
    const editor = `
        <div class="card">
            <div class="card-header">
                <h5 class="mb-0">Edit Page: ${escapeHtml(pageNameValue)}</h5>
                ${page && page.is_published === 0 ? '<span class="badge bg-warning ms-2">Draft</span>' : ''}
            </div>
            <div class="card-body">
                <div id="page-editor-form">
                    ${editorFields}
                    
                    <div class="mt-4">
                        <button type="button" class="btn btn-secondary" onclick="savePageAsDraft(${pageId || 'null'}, '${pageNameValue}')">Save as Draft</button>
                        <button type="button" class="btn btn-primary ms-2" onclick="savePageAndPublish(${pageId || 'null'}, '${pageNameValue}')">${page && page.is_published === 0 ? 'Publish' : 'Save & Publish'}</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('page-editor-container').innerHTML = editor;
}

// Get sections that exist in the page (have data or visibility field set)
function getExistingSections(page, pageConfig) {
    if (!pageConfig || !pageConfig.sections) {
        return [];
    }
    
    // For the 'about', 'branches', and 'departments' pages, always return all sections from their config
    if (page && (page.page_name === 'about' || page.page_name === 'branches' || page.page_name === 'departments')) {
        return pageConfig.sections;
    }
    
    return pageConfig.sections.filter(section => {
        // Check if section exists in page data
        if (!page) {
            return false; // No page data, so no existing sections
        }
        
        switch(section.type) {
            case 'field':
                // Field exists if visibility is explicitly set (0 or 1) OR it has content
                const visibleField = page[`${section.name}_visible`];
                const hasContent = page[section.name] !== null && page[section.name] !== undefined && page[section.name] !== '';
                // Section exists if visibility is set (even if 0) or has content
                return (visibleField !== null && visibleField !== undefined) || hasContent;
            
            case 'section':
                // Section exists if visibility is explicitly set (0 or 1)
                const sectionVisible = page[`${section.name}_visible`];
                return sectionVisible !== null && sectionVisible !== undefined;
            
            case 'partner':
                if (section.name === 'partner_section') {
                    const partnerVisible = page.partner_section_visible;
                    return (partnerVisible !== null && partnerVisible !== undefined) ||
                           page.partner_section_title || page.partner_section_content;
                } else if (section.name === 'contact_partner') {
                    const contactPartnerVisible = page.contact_partner_section_visible;
                    return (contactPartnerVisible !== null && contactPartnerVisible !== undefined) ||
                           page.contact_partner_title || page.contact_partner_content;
                }
                return false;
            
            case 'testimonials':
                const testimonialsVisible = page.testimonials_section_visible;
                return (testimonialsVisible !== null && testimonialsVisible !== undefined) ||
                       page.testimonial1_title || page.testimonial2_title;
            
            default:
                return false;
        }
    });
}

// Create "Add Section" button with dropdown
function createAddSectionButton(pageName, existingSections, pageConfig) {
    if (!pageConfig || !pageConfig.sections) {
        return '';
    }
    
    // Get available sections (not yet added)
    const availableSections = pageConfig.sections.filter(section => {
        return !existingSections.some(existing => existing.name === section.name);
    });
    
    if (availableSections.length === 0) {
        return '<span class="text-muted small">All sections added</span>';
    }
    
    // Create dropdown options
    const dropdownOptions = availableSections.map(section => {
        return `<a class="dropdown-item" href="#" onclick="addSectionToEditor('${section.name}', '${section.type}', '${escapeHtml(section.label)}', '${section.titleField || ''}', '${section.labelField || ''}'); return false;">${escapeHtml(section.label)}</a>`;
    }).join('');
    
    return `
        <div class="dropdown">
            <button class="btn btn-sm btn-outline-primary dropdown-toggle" type="button" id="addSectionDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                <i class="bi bi-plus-circle"></i> Add Section
            </button>
            <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="addSectionDropdown">
                ${dropdownOptions}
            </ul>
        </div>
    `;
}

// Add a section to the editor dynamically
function addSectionToEditor(sectionName, sectionType, sectionLabel, titleField, labelField) {
    const pageName = document.getElementById('page-select')?.value;
    const pageId = document.getElementById('page-editor-container')?.querySelector('.card-header')?.textContent?.match(/Edit Page: (\w+)/)?.[1];
    
    // Get current page data if available
    let currentPage = null;
    const pageIdMatch = document.getElementById('page-editor-form')?.innerHTML?.match(/savePageAsDraft\((\d+)/);
    if (pageIdMatch) {
        // Try to get page data from API
        pagesAPI.getById(parseInt(pageIdMatch[1])).then(page => {
            currentPage = page;
            insertSectionIntoEditor(sectionName, sectionType, sectionLabel, titleField, labelField, currentPage);
        }).catch(() => {
            insertSectionIntoEditor(sectionName, sectionType, sectionLabel, titleField, labelField, null);
        });
    } else {
        insertSectionIntoEditor(sectionName, sectionType, sectionLabel, titleField, labelField, null);
    }
}

// Insert section HTML into editor
function insertSectionIntoEditor(sectionName, sectionType, sectionLabel, titleField, labelField, page) {
    const sectionsArea = document.querySelector('#page-editor-form');
    if (!sectionsArea) {
        console.error('Page editor form not found');
        return;
    }
    
    // Check if section already exists
    if (document.getElementById(`section-${sectionName}`)) {
        alert('This section is already added to the editor.');
        return;
    }
    
    // Find or create sections header
    let sectionsHeader = Array.from(sectionsArea.querySelectorAll('h5')).find(h5 => h5.textContent.includes('Page Sections'))?.parentElement;
    
    if (!sectionsHeader) {
        // Create sections container if it doesn't exist
        sectionsHeader = document.createElement('div');
        sectionsHeader.className = 'd-flex justify-content-between align-items-center mt-4 mb-3';
        const pageName = document.getElementById('page-select')?.value;
        sectionsHeader.innerHTML = `
            <h5 class="mb-0">Page Sections</h5>
            ${createAddSectionButton(pageName, [], PAGE_CONFIG[pageName] || {})}
        `;
        // Insert after page header
        const pageHeader = Array.from(sectionsArea.querySelectorAll('h5')).find(h5 => h5.textContent.includes('Page Header'))?.parentElement;
        if (pageHeader) {
            pageHeader.insertAdjacentElement('afterend', sectionsHeader);
        } else {
            sectionsArea.insertAdjacentElement('afterbegin', sectionsHeader);
        }
    }
    
    // Create section HTML based on type
    let sectionHTML = '';
    
    switch(sectionType) {
        case 'field':
            sectionHTML = createFieldEditor(sectionName, sectionLabel, page, labelField, true);
            break;
        case 'section':
            sectionHTML = createSectionEditor(sectionName, sectionLabel, page, titleField, true);
            break;
        case 'partner':
            if (sectionName === 'partner_section') {
                sectionHTML = createPartnerSectionEditor(page, true);
            } else if (sectionName === 'contact_partner') {
                sectionHTML = createContactPartnerEditor(page, true);
            }
            break;
        case 'testimonials':
            sectionHTML = createTestimonialsEditor(page, true);
            break;
    }
    
    if (!sectionHTML) {
        console.error('Failed to create section HTML');
        return;
    }
    
    // Find where to insert (before the alert or at the end of sections)
    const alertBox = sectionsArea.querySelector('.alert-info');
    if (alertBox) {
        alertBox.insertAdjacentHTML('beforebegin', sectionHTML);
        alertBox.remove(); // Remove the "no sections" message
    } else {
        // Insert after sections header or before save buttons
        if (sectionsHeader) {
            sectionsHeader.insertAdjacentHTML('afterend', sectionHTML);
        } else {
            const saveButtons = sectionsArea.querySelector('.mt-4');
            if (saveButtons) {
                saveButtons.insertAdjacentHTML('beforebegin', sectionHTML);
            } else {
                sectionsArea.insertAdjacentHTML('beforeend', sectionHTML);
            }
        }
    }
    
    // Update the add section dropdown without reloading the entire editor
    updateAddSectionDropdownInline();
}

// Update the add section dropdown inline without reloading the entire editor
function updateAddSectionDropdownInline() {
    const pageSelect = document.getElementById('page-select');
    if (!pageSelect) return;
    
    const pageName = pageSelect.value;
    const pageConfig = PAGE_CONFIG[pageName] || {};
    
    // Get currently existing sections from the DOM
    const existingSectionIds = Array.from(document.querySelectorAll('#page-editor-form [id^="section-"]'))
        .map(el => el.id.replace('section-', ''));
    
    // Get available sections (not yet added)
    const availableSections = pageConfig.sections ? pageConfig.sections.filter(section => {
        return !existingSectionIds.includes(section.name);
    }) : [];
    
    // Update the dropdown button
    const dropdownButton = document.getElementById('addSectionDropdown');
    const dropdownMenu = dropdownButton?.nextElementSibling;
    
    if (!dropdownButton || !dropdownMenu) return;
    
    if (availableSections.length === 0) {
        dropdownButton.disabled = true;
        dropdownButton.innerHTML = '<i class="bi bi-check-circle"></i> All Sections Added';
        if (dropdownMenu) dropdownMenu.innerHTML = '';
    } else {
        dropdownButton.disabled = false;
        dropdownButton.innerHTML = '<i class="bi bi-plus-circle"></i> Add Section';
        
        // Update dropdown menu
        const dropdownOptions = availableSections.map(section => {
            return `<a class="dropdown-item" href="#" onclick="addSectionToEditor('${section.name}', '${section.type}', '${escapeHtml(section.label)}', '${section.titleField || ''}', '${section.labelField || ''}'); return false;">${escapeHtml(section.label)}</a>`;
        }).join('');
        
        dropdownMenu.innerHTML = dropdownOptions;
    }
}

// Update the add section dropdown after adding a section (reloads editor - use sparingly)
function updateAddSectionDropdown() {
    // Get current page data to refresh the dropdown
    const pageSelect = document.getElementById('page-select');
    if (!pageSelect) return;
    
    const pageName = pageSelect.value;
    const pageIdMatch = document.querySelector('#page-editor-form')?.innerHTML?.match(/savePageAsDraft\((\d+)/);
    
    if (pageIdMatch) {
        // Reload page data and refresh editor
        pagesAPI.getById(parseInt(pageIdMatch[1])).then(page => {
            showPageEditor(page, pageName);
        }).catch(() => {
            // If page not found, just refresh with page name
            showPageEditor(null, pageName);
        });
    } else {
        // Just refresh with page name
        showPageEditor(null, pageName);
    }
}

function createFieldEditor(fieldName, label, page, labelField = null, showRemoveButton = false) {
    // Get current values from page or defaults - ensure we get actual database values
    let value = '';
    if (page && page[fieldName] !== null && page[fieldName] !== undefined) {
        value = String(page[fieldName]);
    }
    
    // Get visibility - explicitly check for 0 or 1, default to 1 if not set
    let visible = 1; // Default to visible
    if (page) {
        const visibleValue = page[`${fieldName}_visible`];
        // Check if visibility is explicitly set (including 0)
        if (visibleValue !== null && visibleValue !== undefined) {
            // Convert to number - handle both string and number inputs
            const numValue = typeof visibleValue === 'string' ? parseInt(visibleValue, 10) : Number(visibleValue);
            // NaN check - if conversion fails, default to 1
            visible = isNaN(numValue) ? 1 : (numValue === 0 ? 0 : 1);
        }
        // If not set, keep default of 1
    }
    
    // Get label value
    const labelValue = labelField && page && page[labelField] ? page[labelField] : label;
    
    return `
        <div class="mb-3 border p-3 rounded" id="section-${fieldName}">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <label class="form-label mb-0 fw-bold">${escapeHtml(labelValue)}</label>
                <div class="d-flex align-items-center gap-2">
                    <div class="form-check form-switch">
                        <input class="form-check-input" type="checkbox" id="${fieldName}-visible" ${visible === 1 ? 'checked' : ''}>
                        <label class="form-check-label" for="${fieldName}-visible">Visible</label>
                    </div>
                    ${showRemoveButton ? `
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="removeSection('${fieldName}')" title="Remove Section">
                            <i class="bi bi-trash"></i>
                        </button>
                    ` : ''}
                </div>
            </div>
            ${labelField ? `
                <input type="text" class="form-control mb-2" id="${fieldName}-label" value="${escapeHtml(labelValue)}" placeholder="Field Label">
            ` : ''}
            <textarea class="form-control" id="${fieldName}-value" rows="4" placeholder="Enter ${label.toLowerCase()}...">${escapeHtml(value)}</textarea>
        </div>
    `;
}

// Create section editor for home page sections (title + visibility)
function createSectionEditor(sectionName, label, page, titleField = null, showRemoveButton = false) {
    const titleValue = titleField && page && page[titleField] ? page[titleField] : label;
    // Explicitly handle 0 as a valid value
    let visible = 1; // Default to visible
    if (page) {
        const visibleValue = page[`${sectionName}_visible`];
        // Check if visibility is explicitly set (including 0)
        if (visibleValue !== null && visibleValue !== undefined) {
            // Convert to number - handle both string and number inputs
            const numValue = typeof visibleValue === 'string' ? parseInt(visibleValue, 10) : Number(visibleValue);
            // NaN check - if conversion fails, default to 1
            visible = isNaN(numValue) ? 1 : (numValue === 0 ? 0 : 1);
        }
        // If not set, keep default of 1
    }
    
    return `
        <div class="mb-3 border p-3 rounded" id="section-${sectionName}">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <label class="form-label mb-0 fw-bold">${escapeHtml(label)}</label>
                <div class="d-flex align-items-center gap-2">
                    <div class="form-check form-switch">
                        <input class="form-check-input" type="checkbox" id="${sectionName}-visible" ${visible === 1 ? 'checked' : ''}>
                        <label class="form-check-label" for="${sectionName}-visible">Visible</label>
                    </div>
                    ${showRemoveButton ? `
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="removeSection('${sectionName}')" title="Remove Section">
                            <i class="bi bi-trash"></i>
                        </button>
                    ` : ''}
                </div>
            </div>
            ${titleField ? `
                <div class="mb-2">
                    <label class="form-label small">Section Title</label>
                    <input type="text" class="form-control form-control-sm" id="${titleField}" value="${escapeHtml(titleValue)}" placeholder="Section Title">
                </div>
            ` : ''}
        </div>
    `;
}

// Create partner section editor (has title, content, button text, and URL)
function createPartnerSectionEditor(page, showRemoveButton = false) {
    const title = page?.partner_section_title || 'Become a Partner';
    const content = page?.partner_section_content || '';
    const buttonText = page?.partner_section_button_text || 'Partner With Us';
    const buttonUrl = page?.partner_section_button_url || 'contact.html';
    // Explicitly handle 0 as a valid value
    let visible = 1;
    if (page && page.partner_section_visible !== null && page.partner_section_visible !== undefined) {
        // Explicitly convert to number - 0 is a valid value
        const visibleValue = parseInt(page.partner_section_visible);
        visible = (visibleValue === 0) ? 0 : 1;
    }
    
    return `
        <div class="mb-3 border p-3 rounded">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <label class="form-label mb-0 fw-bold">Partner Section (Become a Partner)</label>
                <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="partner_section-visible" ${visible === 1 ? 'checked' : ''}>
                    <label class="form-check-label" for="partner_section-visible">Visible</label>
                </div>
            </div>
            <div class="mb-2">
                <label class="form-label small">Section Title</label>
                <input type="text" class="form-control form-control-sm" id="partner_section_title" value="${escapeHtml(title)}" placeholder="Section Title">
            </div>
            <div class="mb-2">
                <label class="form-label small">Content</label>
                <textarea class="form-control" id="partner_section_content" rows="3" placeholder="Partner section content...">${escapeHtml(content)}</textarea>
            </div>
            <div class="row">
                <div class="col-md-6 mb-2">
                    <label class="form-label small">Button Text</label>
                    <input type="text" class="form-control form-control-sm" id="partner_section_button_text" value="${escapeHtml(buttonText)}" placeholder="Button Text">
                </div>
                <div class="col-md-6 mb-2">
                    <label class="form-label small">Button URL</label>
                    <input type="text" class="form-control form-control-sm" id="partner_section_button_url" value="${escapeHtml(buttonUrl)}" placeholder="Button URL">
                </div>
            </div>
        </div>
    `;
}

// Create testimonials editor
function createTestimonialsEditor(page, showRemoveButton = false) {
    // Explicitly handle 0 as a valid value
    let testimonialsVisible = 1;
    if (page && page.testimonials_section_visible !== null && page.testimonials_section_visible !== undefined) {
        const visibleValue = parseInt(page.testimonials_section_visible);
        testimonialsVisible = (visibleValue === 0) ? 0 : 1;
    }
    
    let testimonial1Visible = 1;
    if (page && page.testimonial1_visible !== null && page.testimonial1_visible !== undefined) {
        const visibleValue = parseInt(page.testimonial1_visible);
        testimonial1Visible = (visibleValue === 0) ? 0 : 1;
    }
    
    let testimonial2Visible = 1;
    if (page && page.testimonial2_visible !== null && page.testimonial2_visible !== undefined) {
        const visibleValue = parseInt(page.testimonial2_visible);
        testimonial2Visible = (visibleValue === 0) ? 0 : 1;
    }
    
    return `
        <div class="mb-3 border p-3 rounded" id="section-testimonials_section">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <label class="form-label mb-0 fw-bold">Testimonials Section</label>
                <div class="d-flex align-items-center gap-2">
                    <div class="form-check form-switch">
                        <input class="form-check-input" type="checkbox" id="testimonials_section-visible" ${testimonialsVisible === 1 ? 'checked' : ''}>
                        <label class="form-check-label" for="testimonials_section-visible">Visible</label>
                    </div>
                    ${showRemoveButton ? `
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="removeSection('testimonials_section')" title="Remove Section">
                            <i class="bi bi-trash"></i>
                        </button>
                    ` : ''}
                </div>
            </div>
            
            <div class="mb-3 p-2 bg-light rounded">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <label class="form-label small mb-0">Testimonial 1</label>
                    <div class="form-check form-switch">
                        <input class="form-check-input" type="checkbox" id="testimonial1-visible" ${testimonial1Visible === 1 ? 'checked' : ''}>
                        <label class="form-check-label small" for="testimonial1-visible">Visible</label>
                    </div>
                </div>
                <input type="text" class="form-control form-control-sm mb-2" id="testimonial1_title" value="${escapeHtml(page?.testimonial1_title || '')}" placeholder="Testimonial 1 Title">
                <textarea class="form-control form-control-sm mb-2" id="testimonial1_content" rows="2" placeholder="Testimonial 1 Content">${escapeHtml(page?.testimonial1_content || '')}</textarea>
                <input type="text" class="form-control form-control-sm" id="testimonial1_author" value="${escapeHtml(page?.testimonial1_author || '')}" placeholder="Author Name">
            </div>
            
            <div class="p-2 bg-light rounded">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <label class="form-label small mb-0">Testimonial 2</label>
                    <div class="form-check form-switch">
                        <input class="form-check-input" type="checkbox" id="testimonial2-visible" ${testimonial2Visible === 1 ? 'checked' : ''}>
                        <label class="form-check-label small" for="testimonial2-visible">Visible</label>
                    </div>
                </div>
                <input type="text" class="form-control form-control-sm mb-2" id="testimonial2_title" value="${escapeHtml(page?.testimonial2_title || '')}" placeholder="Testimonial 2 Title">
                <textarea class="form-control form-control-sm mb-2" id="testimonial2_content" rows="2" placeholder="Testimonial 2 Content">${escapeHtml(page?.testimonial2_content || '')}</textarea>
                <input type="text" class="form-control form-control-sm" id="testimonial2_author" value="${escapeHtml(page?.testimonial2_author || '')}" placeholder="Author Name">
            </div>
        </div>
    `;
}

// Create page header editor (common to all pages)
function createPageHeaderEditor(page) {
    const headerTitle = page?.page_header_title || '';
    const headerSubtitle = page?.page_header_subtitle || '';
    // Explicitly handle 0 as a valid value
    let headerVisible = 1;
    if (page && page.page_header_visible !== null && page.page_header_visible !== undefined) {
        // Explicitly convert to number - 0 is a valid value
        const visibleValue = parseInt(page.page_header_visible);
        headerVisible = (visibleValue === 0) ? 0 : 1;
    }
    
    return `
        <div class="mb-3 border p-3 rounded">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <label class="form-label mb-0 fw-bold">Page Header</label>
                <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="page_header-visible" ${headerVisible === 1 ? 'checked' : ''}>
                    <label class="form-check-label" for="page_header-visible">Visible</label>
                </div>
            </div>
            <div class="mb-2">
                <label class="form-label small">Header Title</label>
                <input type="text" class="form-control form-control-sm" id="page_header_title" value="${escapeHtml(headerTitle)}" placeholder="Page Header Title">
            </div>
            <div class="mb-2">
                <label class="form-label small">Header Subtitle</label>
                <input type="text" class="form-control form-control-sm" id="page_header_subtitle" value="${escapeHtml(headerSubtitle)}" placeholder="Page Header Subtitle">
            </div>
        </div>
    `;
}

// Create contact partner section editor
function createContactPartnerEditor(page, showRemoveButton = false) {
    const title = page?.contact_partner_title || 'Partner With Us';
    const content = page?.contact_partner_content || '';
    const buttonText = page?.contact_partner_button_text || 'Get Started';
    const buttonUrl = page?.contact_partner_button_url || '#contact-form';
    // Explicitly handle 0 as a valid value
    let visible = 1;
    if (page && page.contact_partner_section_visible !== null && page.contact_partner_section_visible !== undefined) {
        // Explicitly convert to number - 0 is a valid value
        const visibleValue = parseInt(page.contact_partner_section_visible);
        visible = (visibleValue === 0) ? 0 : 1;
    }
    
    return `
        <div class="mb-3 border p-3 rounded">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <label class="form-label mb-0 fw-bold">Contact Partner Section</label>
                <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="contact_partner-visible" ${visible === 1 ? 'checked' : ''}>
                    <label class="form-check-label" for="contact_partner-visible">Visible</label>
                </div>
            </div>
            <div class="mb-2">
                <label class="form-label small">Section Title</label>
                <input type="text" class="form-control form-control-sm" id="contact_partner_title" value="${escapeHtml(title)}" placeholder="Section Title">
            </div>
            <div class="mb-2">
                <label class="form-label small">Content</label>
                <textarea class="form-control" id="contact_partner_content" rows="3" placeholder="Partner section content...">${escapeHtml(content)}</textarea>
            </div>
            <div class="row">
                <div class="col-md-6 mb-2">
                    <label class="form-label small">Button Text</label>
                    <input type="text" class="form-control form-control-sm" id="contact_partner_button_text" value="${escapeHtml(buttonText)}" placeholder="Button Text">
                </div>
                <div class="col-md-6 mb-2">
                    <label class="form-label small">Button URL</label>
                    <input type="text" class="form-control form-control-sm" id="contact_partner_button_url" value="${escapeHtml(buttonUrl)}" placeholder="Button URL">
                </div>
            </div>
        </div>
    `;
}

function getPageDataFromForm() {
    const pageName = document.getElementById('page-select')?.value;
    const pageConfig = PAGE_CONFIG[pageName] || {};
    
    // Base page data
    const pageHeaderVisibleEl = document.getElementById('page_header-visible');
    const pageData = {
        title: document.getElementById('page-title')?.value || null,
        // Page header (common to all pages)
        page_header_title: document.getElementById('page_header_title')?.value || null,
        page_header_subtitle: document.getElementById('page_header_subtitle')?.value || null,
        page_header_visible: pageHeaderVisibleEl ? (pageHeaderVisibleEl.checked ? 1 : 0) : 1,
    };
    
    // Dynamically collect data based on page configuration
    if (pageConfig.sections && pageConfig.sections.length > 0) {
        pageConfig.sections.forEach(section => {
            switch(section.type) {
                case 'field':
                    // Collect field value, visibility, and label if applicable
                    const valueEl = document.getElementById(`${section.name}-value`);
                    const visibleEl = document.getElementById(`${section.name}-visible`);
                    const labelEl = section.labelField ? document.getElementById(`${section.name}-label`) : null;
                    
                    if (valueEl) {
                        pageData[section.name] = valueEl.value || null;
                    }
                    // Always include visibility field (0 or 1) - explicitly check checkbox state
                    if (visibleEl) {
                        pageData[`${section.name}_visible`] = visibleEl.checked ? 1 : 0;
                    } else {
                        // If checkbox doesn't exist, default to 1 (visible)
                        pageData[`${section.name}_visible`] = 1;
                    }
                    if (labelEl) {
                        pageData[section.labelField] = labelEl.value || section.label;
                    }
                    break;
                    
                case 'section':
                    // Collect section visibility and title if applicable
                    const sectionVisibleEl = document.getElementById(`${section.name}-visible`);
                    // Always include visibility field (0 or 1) - explicitly check checkbox state
                    if (sectionVisibleEl) {
                        pageData[`${section.name}_visible`] = sectionVisibleEl.checked ? 1 : 0;
                    } else {
                        // If checkbox doesn't exist, default to 1 (visible)
                        pageData[`${section.name}_visible`] = 1;
                    }
                    if (section.titleField) {
                        const titleEl = document.getElementById(section.titleField);
                        if (titleEl) {
                            pageData[section.titleField] = titleEl.value || null;
                        }
                    }
                    break;
                    
                case 'partner':
                    if (section.name === 'partner_section') {
                        // Home page partner section
                        pageData.partner_section_title = document.getElementById('partner_section_title')?.value || null;
                        pageData.partner_section_content = document.getElementById('partner_section_content')?.value || null;
                        pageData.partner_section_button_text = document.getElementById('partner_section_button_text')?.value || null;
                        pageData.partner_section_button_url = document.getElementById('partner_section_button_url')?.value || null;
                        // Always include visibility field (0 or 1)
                        const partnerVisibleEl = document.getElementById('partner_section-visible');
                        pageData.partner_section_visible = partnerVisibleEl && partnerVisibleEl.checked ? 1 : 0;
                    } else if (section.name === 'contact_partner') {
                        // Contact page partner section
                        pageData.contact_partner_title = document.getElementById('contact_partner_title')?.value || null;
                        pageData.contact_partner_content = document.getElementById('contact_partner_content')?.value || null;
                        pageData.contact_partner_button_text = document.getElementById('contact_partner_button_text')?.value || null;
                        pageData.contact_partner_button_url = document.getElementById('contact_partner_button_url')?.value || null;
                        // Always include visibility field (0 or 1)
                        const contactPartnerVisibleEl = document.getElementById('contact_partner-visible');
                        pageData.contact_partner_section_visible = contactPartnerVisibleEl && contactPartnerVisibleEl.checked ? 1 : 0;
                    }
                    break;
                    
                case 'testimonials':
                    // Testimonials section - always include all visibility fields (0 or 1)
                    const testimonialsVisibleEl = document.getElementById('testimonials_section-visible');
                    pageData.testimonials_section_visible = testimonialsVisibleEl && testimonialsVisibleEl.checked ? 1 : 0;
                    pageData.testimonial1_title = document.getElementById('testimonial1_title')?.value || null;
                    pageData.testimonial1_content = document.getElementById('testimonial1_content')?.value || null;
                    pageData.testimonial1_author = document.getElementById('testimonial1_author')?.value || null;
                    const testimonial1VisibleEl = document.getElementById('testimonial1-visible');
                    pageData.testimonial1_visible = testimonial1VisibleEl && testimonial1VisibleEl.checked ? 1 : 0;
                    pageData.testimonial2_title = document.getElementById('testimonial2_title')?.value || null;
                    pageData.testimonial2_content = document.getElementById('testimonial2_content')?.value || null;
                    pageData.testimonial2_author = document.getElementById('testimonial2_author')?.value || null;
                    const testimonial2VisibleEl = document.getElementById('testimonial2-visible');
                    pageData.testimonial2_visible = testimonial2VisibleEl && testimonial2VisibleEl.checked ? 1 : 0;
                    break;
            }
        });
    }
    
    // For pages not in config or if they have generic content fields, collect those too
    // Check if content fields exist in the form (they might be added for pages not in config)
    const genericFields = ['history', 'mission', 'vision', 'values', 'institutions', 'content1', 'content2', 'content3'];
    genericFields.forEach(fieldName => {
        const valueEl = document.getElementById(`${fieldName}-value`);
        const visibleEl = document.getElementById(`${fieldName}-visible`);
        const labelEl = document.getElementById(`${fieldName}-label`);
        
        // Only add if the element exists and we haven't already collected it
        if (valueEl && !pageData.hasOwnProperty(fieldName)) {
            pageData[fieldName] = valueEl.value || null;
        }
        if (visibleEl && !pageData.hasOwnProperty(`${fieldName}_visible`)) {
            pageData[`${fieldName}_visible`] = visibleEl.checked ? 1 : 0;
        }
        if (labelEl && (fieldName === 'content1' || fieldName === 'content2' || fieldName === 'content3') && !pageData.hasOwnProperty(`${fieldName}_label`)) {
            pageData[`${fieldName}_label`] = labelEl.value || `Content ${fieldName.slice(-1)}`;
        }
    });
    
    // Collect ALL sections that exist in the DOM (including dynamically added ones)
    // This ensures we capture sections that were added but not in the original page data
    const allSectionElements = document.querySelectorAll('#page-editor-form [id^="section-"]');
    allSectionElements.forEach(sectionEl => {
        const sectionId = sectionEl.id.replace('section-', '');
        
        // Check if this section has a visibility checkbox
        const visibleCheckbox = sectionEl.querySelector(`#${sectionId}-visible, input[type="checkbox"][id*="${sectionId}"]`);
        if (visibleCheckbox && !pageData.hasOwnProperty(`${sectionId}_visible`)) {
            pageData[`${sectionId}_visible`] = visibleCheckbox.checked ? 1 : 0;
        }
        
        // For field types, also collect the value
        const valueTextarea = sectionEl.querySelector(`#${sectionId}-value`);
        if (valueTextarea && !pageData.hasOwnProperty(sectionId)) {
            pageData[sectionId] = valueTextarea.value || null;
        }
        
        // For sections with title fields, collect them
        const titleInput = sectionEl.querySelector(`input[id*="${sectionId}_title"], input[id*="title"]`);
        if (titleInput && titleInput.id && !pageData.hasOwnProperty(titleInput.id)) {
            pageData[titleInput.id] = titleInput.value || null;
        }
    });
    
    // Ensure visibility fields are always included (even if 0)
    return pageData;
}

async function savePageAsDraft(pageId, pageName) {
    try {
        const pageData = getPageDataFromForm();
        
        // Validate that we have the required data
        if (!pageData) {
            throw new Error('Failed to collect page data from form');
        }
        
        console.log('Saving page data:', pageData); // Debug log
        
        let savedPage;
        if (pageId && pageId !== 'null' && pageId !== null) {
            // Update existing page as draft
            savedPage = await pagesAPI.update(parseInt(pageId), { ...pageData, is_published: 0 }, false);
        } else {
            // Create new page as draft
            const newPage = { ...pageData, page_name: pageName, is_published: 0 };
            savedPage = await pagesAPI.create(newPage);
        }
        
        if (!savedPage) {
            throw new Error('No response from server');
        }
        
        alert('Page saved as draft!');
        
        // Reload the page editor with updated data to reflect changes
        await loadSelectedPage();
        // Refresh unpublished list
        await loadPages();
        updateUnpublishedCount();
    } catch (error) {
        console.error('Error saving page as draft:', error);
        alert('Error saving page as draft: ' + (error.message || 'Unknown error') + '\n\nCheck console for details.');
    }
}

async function savePageAndPublish(pageId, pageName) {
    try {
        const pageData = getPageDataFromForm();
        
        // Validate that we have the required data
        if (!pageData) {
            throw new Error('Failed to collect page data from form');
        }
        
        console.log('Publishing page data:', pageData); // Debug log
        
        let savedPage;
        if (pageId && pageId !== 'null' && pageId !== null) {
            // Update and publish existing page
            savedPage = await pagesAPI.update(parseInt(pageId), pageData, true);
        } else {
            // Create new page as draft first, then publish
            const newPage = { ...pageData, page_name: pageName, is_published: 0 };
            savedPage = await pagesAPI.create(newPage);
            // Publish the newly created page
            if (savedPage && savedPage.id) {
                savedPage = await pagesAPI.update(savedPage.id, pageData, true);
            }
        }
        
        if (!savedPage) {
            throw new Error('No response from server');
        }
        
        alert('Page published successfully!');
        
        // Reload the page editor with updated data to reflect changes
        await loadSelectedPage();
        // Refresh unpublished list
        await loadPages();
        updateUnpublishedCount();
    } catch (error) {
        console.error('Error publishing page:', error);
        alert('Error publishing page: ' + (error.message || 'Unknown error') + '\n\nCheck console for details.');
    }
}

function loadUnpublishedPages(pages) {
    const container = document.getElementById('unpublished-pages-list');
    if (!pages || pages.length === 0) {
        container.innerHTML = '';
        return;
    }
    
    container.innerHTML = `
        <div class="card">
            <div class="card-header bg-warning">
                <h5 class="mb-0">Unpublished Pages (${pages.length})</h5>
            </div>
            <div class="card-body">
                ${pages.map(page => `
                    <div class="d-flex justify-content-between align-items-center mb-2 p-2 border rounded">
                        <div>
                            <strong>${escapeHtml(page.page_name)}</strong>
                            ${page.title ? `<span class="text-muted ms-2">- ${escapeHtml(page.title)}</span>` : ''}
                        </div>
                        <div>
                            <button class="btn btn-sm btn-primary" onclick="viewPageDraft('${page.page_name}')">View</button>
                            <button class="btn btn-sm btn-success" onclick="publishPage(${page.id})">Publish</button>
                            <button class="btn btn-sm btn-danger" onclick="deletePage(${page.id})">Delete</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

async function viewPageDraft(pageName) {
    document.getElementById('page-select').value = pageName;
    await loadSelectedPage();
}

async function publishPage(pageId) {
    try {
        const page = await pagesAPI.getAll(true);
        const pageData = page.find(p => p.id === pageId);
        if (pageData) {
            await pagesAPI.update(pageId, {}, true);
            alert('Page published successfully!');
            updateUnpublishedCount();
            loadPages();
            if (document.getElementById('page-select').value === pageData.page_name) {
                loadSelectedPage();
            }
        }
    } catch (error) {
        alert('Error publishing page: ' + error.message);
    }
}

async function deletePage(pageId) {
    if (!confirm('Are you sure you want to delete this page?')) return;
    try {
        await pagesAPI.delete(pageId);
        alert('Page deleted successfully!');
        updateUnpublishedCount();
        loadPages();
    } catch (error) {
        alert('Error deleting page: ' + error.message);
    }
}

async function updateUnpublishedCount() {
    try {
        const result = await pagesAPI.getDraftsCount();
        const badge = document.getElementById('unpublished-count-badge');
        if (result.count > 0) {
            badge.textContent = result.count;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    } catch (error) {
        console.error('Error updating unpublished count:', error);
    }
}

// ============ USERS MANAGEMENT ============
async function loadUsers() {
    try {
        const users = await usersAPI.getAll();
        const container = document.getElementById('users-list');
        
        container.innerHTML = users.map(user => `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h5 class="card-title">${escapeHtml(user.username)}</h5>
                            <p class="text-muted mb-1">${escapeHtml(user.email)}</p>
                            <span class="badge bg-${user.role === 'super_admin' ? 'danger' : user.role === 'admin' ? 'primary' : 'secondary'}">${user.role}</span>
                            ${user.is_active === 0 ? '<span class="badge bg-danger ms-2">Inactive</span>' : ''}
                        </div>
                        <div>
                            <button class="btn btn-sm btn-primary" onclick="editUser(${user.id})">Edit</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteUser(${user.id})" ${user.role === 'super_admin' ? 'disabled' : ''}>Delete</button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading users:', error);
        alert('Error loading users: ' + error.message);
    }
}

function showUserModal(user = null) {
    const modal = `
        <div class="modal fade" id="userModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${user ? 'Edit' : 'Add'} User</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <form onsubmit="saveUser(event, ${user?.id || null})">
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">Username *</label>
                                <input type="text" class="form-control" id="user-username" value="${user ? escapeHtml(user.username) : ''}" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Email *</label>
                                <input type="email" class="form-control" id="user-email" value="${user ? escapeHtml(user.email) : ''}" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Password ${user ? '(leave blank to keep current)' : '*'}</label>
                                <input type="password" class="form-control" id="user-password" ${user ? '' : 'required'}>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Role *</label>
                                <select class="form-select" id="user-role" required>
                                    <option value="contributor" ${user?.role === 'contributor' ? 'selected' : ''}>Contributor</option>
                                    <option value="admin" ${user?.role === 'admin' ? 'selected' : ''}>Admin</option>
                                    <option value="super_admin" ${user?.role === 'super_admin' ? 'selected' : ''}>Super Admin</option>
                                </select>
                            </div>
                            <div class="mb-3">
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="user-active" ${user?.is_active !== 0 ? 'checked' : ''}>
                                    <label class="form-check-label" for="user-active">Active</label>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Save</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('modal-container').innerHTML = modal;
    new bootstrap.Modal(document.getElementById('userModal')).show();
}

async function saveUser(event, userId) {
    event.preventDefault();
    
    const userData = {
        username: document.getElementById('user-username').value,
        email: document.getElementById('user-email').value,
        role: document.getElementById('user-role').value,
        is_active: document.getElementById('user-active').checked ? 1 : 0
    };
    
    const password = document.getElementById('user-password').value;
    if (password) {
        userData.password = password;
    }
    
    try {
        if (userId) {
            await usersAPI.update(userId, userData);
        } else {
            await usersAPI.create(userData);
        }
        bootstrap.Modal.getInstance(document.getElementById('userModal')).hide();
        loadUsers();
    } catch (error) {
        alert('Error saving user: ' + error.message);
    }
}

async function editUser(id) {
    try {
        const users = await usersAPI.getAll();
        const user = users.find(u => u.id === id);
        if (user) {
            showUserModal(user);
        }
    } catch (error) {
        alert('Error loading user: ' + error.message);
    }
}

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
        await usersAPI.delete(id);
        loadUsers();
    } catch (error) {
        alert('Error deleting user: ' + error.message);
    }
}

// Remove a section from the editor
function removeSection(sectionName) {
    if (!confirm(`Are you sure you want to remove this section? This will hide it on the live site.`)) {
        return;
    }
    
    const sectionElement = document.getElementById(`section-${sectionName}`);
    if (sectionElement) {
        // Set visibility to 0 before removing
        const visibleCheckbox = sectionElement.querySelector(`#${sectionName}-visible, #${sectionName.replace('_section', '')}-visible`);
        if (visibleCheckbox) {
            visibleCheckbox.checked = false;
        }
        
        // Remove the section from DOM
        sectionElement.remove();
        
        // Show message if no sections left
        const sectionsArea = document.querySelector('#page-editor-form');
        if (sectionsArea) {
            const existingSections = sectionsArea.querySelectorAll('[id^="section-"]');
            if (existingSections.length === 0) {
                const sectionsHeader = Array.from(sectionsArea.querySelectorAll('h5')).find(h5 => h5.textContent.includes('Page Sections'))?.parentElement;
                if (sectionsHeader) {
                    sectionsHeader.insertAdjacentHTML('afterend', `
                        <div class="alert alert-info">
                            <i class="bi bi-info-circle"></i> No sections added yet. Click "Add Section" to add sections to this page.
                        </div>
                    `);
                }
            }
        }
        
        // Update add section dropdown
        updateAddSectionDropdown();
    }
}

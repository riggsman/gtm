// API Configuration
const API_BASE_URL = 'http://localhost:8000/api';

// Helper function to get auth token from localStorage
function getAuthToken() {
    return localStorage.getItem('auth_token');
}

// Helper function to set auth token
function setAuthToken(token) {
    localStorage.setItem('auth_token', token);
}

// Helper function to remove auth token
function removeAuthToken() {
    localStorage.removeItem('auth_token');
}

// Helper function to check if user is authenticated
function isAuthenticated() {
    return !!getAuthToken();
}

// Generic API request function
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = getAuthToken();
    
    const defaultHeaders = {
        'Content-Type': 'application/json',
    };
    
    if (token && !options.headers?.skipAuth) {
        defaultHeaders['Authorization'] = `Bearer ${token}`;
    }
    
    const config = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
    };
    
    try {
        const response = await fetch(url, config);
        
        if (!response.ok) {
            // Try to parse error response as JSON
            let errorData;
            try {
                errorData = await response.json();
            } catch (e) {
                // If response is not JSON, create a generic error
                errorData = { detail: `HTTP ${response.status}: ${response.statusText}` };
            }
            
            // For 404 errors, create a more specific error that can be caught
            if (response.status === 404) {
                const notFoundError = new Error(errorData.detail || 'Not found');
                notFoundError.status = 404;
                throw notFoundError;
            }
            throw new Error(errorData.detail || 'An error occurred');
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        // Only log non-404 errors to console (404s are expected for missing pages)
        if (error.status !== 404 && !error.message?.includes('Not found')) {
            console.error('API Error:', error);
        }
        throw error;
    }
}

// Auth API
const authAPI = {
    login: async (username, password) => {
        // const formData = new FormData();
        // formData.append('username', username);
        // formData.append('password', password);

        const body = {
            "username": username,
            "password": password,
        }
        
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Login failed');
        }
        
        const data = await response.json();
        setAuthToken(data.access_token);
        return data;
    },
    logout: () => {
        removeAuthToken();
        window.location.href = '/';
    }
};

// Branches API
const branchesAPI = {
    getAll: () => apiRequest('/branches'),
    getById: (id) => apiRequest(`/branches/${id}`),
    create: (branch) => apiRequest('/branches', {
        method: 'POST',
        body: JSON.stringify(branch),
    }),
    update: (id, branch) => apiRequest(`/branches/${id}`, {
        method: 'PUT',
        body: JSON.stringify(branch),
    }),
    delete: (id) => apiRequest(`/branches/${id}`, {
        method: 'DELETE',
    }),
};

// Departments API
const departmentsAPI = {
    getAll: () => apiRequest('/departments'),
    getById: (id) => apiRequest(`/departments/${id}`),
    create: async (department, imageFile) => {
        const formData = new FormData();
        formData.append('name', department.name);
        if (department.description) {
            formData.append('description', department.description);
        }
        if (department.icon) {
            formData.append('icon', department.icon);
        }
        if (imageFile) {
            formData.append('image', imageFile);
        }
        
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/departments`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            body: formData,
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to create department');
        }
        
        return response.json();
    },
    update: async (id, department, imageFile, removeImage = false) => {
        const formData = new FormData();
        formData.append('name', department.name);
        if (department.description) {
            formData.append('description', department.description);
        }
        if (department.icon) {
            formData.append('icon', department.icon);
        }
        if (imageFile) {
            formData.append('image', imageFile);
        }
        if (removeImage) {
            formData.append('image_url', ''); // Empty string signals deletion
        }
        
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/departments/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            body: formData,
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to update department');
        }
        
        return response.json();
    },
    delete: (id) => apiRequest(`/departments/${id}`, {
        method: 'DELETE',
    }),
};

// Blog API
const blogAPI = {
    getAll: () => apiRequest('/blog'),
    getById: (id) => apiRequest(`/blog/${id}`),
    create: async (post, imageFile) => {
        const formData = new FormData();
        formData.append('title', post.title);
        formData.append('content', post.content);
        if (post.author) {
            formData.append('author', post.author);
        }
        if (post.category) {
            formData.append('category', post.category);
        }
        if (imageFile) {
            formData.append('image', imageFile);
        }
        
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/blog`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            body: formData,
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to create blog post');
        }
        
        return response.json();
    },
    update: async (id, post, imageFile) => {
        const formData = new FormData();
        formData.append('title', post.title);
        formData.append('content', post.content);
        if (post.author !== undefined) {
            formData.append('author', post.author || '');
        }
        if (post.category !== undefined) {
            formData.append('category', post.category || '');
        }
        if (imageFile) {
            formData.append('image', imageFile);
        }
        
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/blog/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            body: formData,
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to update blog post');
        }
        
        return response.json();
    },
    delete: (id) => apiRequest(`/blog/${id}`, {
        method: 'DELETE',
    }),
};

// Contact API
const contactAPI = {
    create: (message) => apiRequest('/contact', {
        method: 'POST',
        body: JSON.stringify(message),
        headers: { skipAuth: true },
    }),
    getAll: () => apiRequest('/contact'),
    delete: (id) => apiRequest(`/contact/${id}`, {
        method: 'DELETE',
    }),
};

// Events API
const eventsAPI = {
    getAll: () => apiRequest('/events'),
    getById: (id) => apiRequest(`/events/${id}`),
    create: (event) => apiRequest('/events', {
        method: 'POST',
        body: JSON.stringify(event),
    }),
    update: (id, event) => apiRequest(`/events/${id}`, {
        method: 'PUT',
        body: JSON.stringify(event),
    }),
    delete: (id) => apiRequest(`/events/${id}`, {
        method: 'DELETE',
    }),
};

// Gallery API
const galleryAPI = {
    getAll: (category) => {
        const endpoint = category ? `/gallery?category=${category}` : '/gallery';
        return apiRequest(endpoint);
    },
    create: async (imageData, imageFile) => {
        const formData = new FormData();
        formData.append('title', imageData.title);
        formData.append('description', imageData.description || '');
        formData.append('category', imageData.category);
        formData.append('image', imageFile);
        
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/gallery`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            body: formData,
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to upload image');
        }
        
        return response.json();
    },
    delete: (id) => apiRequest(`/gallery/${id}`, {
        method: 'DELETE',
    }),
};

// About API
const aboutAPI = {
    get: () => apiRequest('/about'),
    create: (about) => apiRequest('/about', {
        method: 'POST',
        body: JSON.stringify(about),
    }),
    update: (about) => apiRequest('/about', {
        method: 'PUT',
        body: JSON.stringify(about),
    }),
};

// Navigation API
const navigationAPI = {
    getAll: () => apiRequest('/navigation'),
    getAllForAdmin: () => apiRequest('/navigation/all'),
    create: (item) => apiRequest('/navigation', {
        method: 'POST',
        body: JSON.stringify(item),
    }),
    update: (id, item) => apiRequest(`/navigation/${id}`, {
        method: 'PUT',
        body: JSON.stringify(item),
    }),
    delete: (id) => apiRequest(`/navigation/${id}`, {
        method: 'DELETE',
    }),
};

// Site Settings API
const settingsAPI = {
    get: () => apiRequest('/settings'),
    update: (settings) => apiRequest('/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
    }),
};

// Pages API
const pagesAPI = {
    getAll: (includeDrafts = false) => apiRequest(`/pages?include_drafts=${includeDrafts}`),
    getByName: (pageName, includeDraft = false) => apiRequest(`/pages/${pageName}?include_draft=${includeDraft}`),
    getDraftsCount: () => apiRequest('/pages/drafts/count'),
    create: (page) => apiRequest('/pages', {
        method: 'POST',
        body: JSON.stringify(page),
    }),
    update: (id, page, publish = false) => apiRequest(`/pages/${id}?publish=${publish}`, {
        method: 'PUT',
        body: JSON.stringify(page),
    }),
    delete: (id) => apiRequest(`/pages/${id}`, {
        method: 'DELETE',
    }),
};

// Users API
const usersAPI = {
    getAll: () => apiRequest('/users'),
    create: (user) => apiRequest('/users', {
        method: 'POST',
        body: JSON.stringify(user),
    }),
    update: (id, user) => apiRequest(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(user),
    }),
    delete: (id) => apiRequest(`/users/${id}`, {
        method: 'DELETE',
    }),
};

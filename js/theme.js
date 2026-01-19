// Theme configuration and application using CSS custom properties

// Apply theme colors to CSS variables
async function applyTheme() {
    try {
        const settings = await settingsAPI.get();
        const root = document.documentElement;
        
        // Apply theme colors as CSS custom properties
        if (settings.theme_primary) {
            root.style.setProperty('--bs-primary', settings.theme_primary);
            root.style.setProperty('--bs-primary-rgb', hexToRgb(settings.theme_primary));
        }
        if (settings.theme_secondary) {
            root.style.setProperty('--bs-secondary', settings.theme_secondary);
            root.style.setProperty('--bs-secondary-rgb', hexToRgb(settings.theme_secondary));
        }
        if (settings.theme_success) {
            root.style.setProperty('--bs-success', settings.theme_success);
            root.style.setProperty('--bs-success-rgb', hexToRgb(settings.theme_success));
        }
        if (settings.theme_danger) {
            root.style.setProperty('--bs-danger', settings.theme_danger);
            root.style.setProperty('--bs-danger-rgb', hexToRgb(settings.theme_danger));
        }
        if (settings.theme_warning) {
            root.style.setProperty('--bs-warning', settings.theme_warning);
            root.style.setProperty('--bs-warning-rgb', hexToRgb(settings.theme_warning));
        }
        if (settings.theme_info) {
            root.style.setProperty('--bs-info', settings.theme_info);
            root.style.setProperty('--bs-info-rgb', hexToRgb(settings.theme_info));
        }
        if (settings.theme_light) {
            root.style.setProperty('--bs-light', settings.theme_light);
            root.style.setProperty('--bs-light-rgb', hexToRgb(settings.theme_light));
        }
        if (settings.theme_dark) {
            root.style.setProperty('--bs-dark', settings.theme_dark);
            root.style.setProperty('--bs-dark-rgb', hexToRgb(settings.theme_dark));
        }
    } catch (error) {
        console.error('Error applying theme:', error);
        // Use default Bootstrap colors if API fails
    }
}

// Convert hex color to RGB format for Bootstrap
function hexToRgb(hex) {
    if (!hex) return '13, 110, 253'; // Default primary RGB
    
    // Remove # if present
    hex = hex.replace('#', '');
    
    // Parse hex values
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    return `${r}, ${g}, ${b}`;
}

// Apply theme on page load
document.addEventListener('DOMContentLoaded', applyTheme);

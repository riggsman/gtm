// Social Links Loader - Fetches social links from server settings

// Load and apply social links from settings API
async function loadSocialLinks() {
    try {
        const settings = await settingsAPI.get();
        
        // Check if social section should be visible
        const hasSocialLinks = settings.social_facebook_url || settings.social_twitter_url || 
                              settings.social_instagram_url || settings.social_youtube_url || 
                              settings.social_linkedin_url;
        // Handle both string "1" and integer 1
        const sectionVisible = settings.social_section_visible;
        const isSectionVisible = (sectionVisible === 1 || sectionVisible === '1' || sectionVisible === true) && hasSocialLinks;
        
        // Show/hide social section based on visibility setting
        const socialSections = document.querySelectorAll('[data-social-section]');
        socialSections.forEach(section => {
            if (isSectionVisible) {
                section.style.display = '';
            } else {
                section.style.display = 'none';
            }
        });
        
        // Map of social platform names to their settings field names
        const socialMappings = {
            'facebook': settings.social_facebook_url,
            'twitter': settings.social_twitter_url,
            'instagram': settings.social_instagram_url,
            'youtube': settings.social_youtube_url,
            'linkedin': settings.social_linkedin_url
        };
        
        // Find all social link elements with data-social attribute
        const socialLinks = document.querySelectorAll('.social-links a[data-social]');
        
        socialLinks.forEach(link => {
            const platform = link.getAttribute('data-social').toLowerCase();
            const url = socialMappings[platform];
            
            // Only update if URL exists in settings
            if (url && url !== '#' && url.trim() !== '') {
                link.href = url;
                link.style.display = '';
            } else {
                // Hide link if no URL
                link.style.display = 'none';
            }
        });
    } catch (error) {
        console.error('Error loading social links:', error);
        // On error, keep sections hidden
        const socialSections = document.querySelectorAll('[data-social-section]');
        socialSections.forEach(section => {
            section.style.display = 'none';
        });
    }
}

// Load social links when DOM is ready
document.addEventListener('DOMContentLoaded', loadSocialLinks);

// Theme toggle functionality
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// Function to set theme
function setTheme(theme) {
    if (theme === 'dark') {
        body.classList.add('dark-mode');
        if (themeToggle) themeToggle.textContent = '☀️'; // Sun icon for light mode
    } else {
        body.classList.remove('dark-mode');
        if (themeToggle) themeToggle.textContent = '🌙'; // Moon icon for dark mode
    }
    // Secure localStorage save
    try {
        localStorage.setItem('theme', theme);
    } catch (e) {
        console.warn('localStorage not available:', e);
    }
}

// Function to toggle theme
function toggleTheme() {
    const currentTheme = body.classList.contains('dark-mode') ? 'dark' : 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
}

// Load saved theme on page load
document.addEventListener('DOMContentLoaded', () => {
    let savedTheme = 'light';
    try {
        savedTheme = localStorage.getItem('theme') || 'light';
    } catch (e) {
        console.warn('localStorage not available:', e);
    }
    setTheme(savedTheme);

    // Add event listener to theme toggle button
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
});

// Smooth scrolling for navigation links
document.querySelectorAll('nav a').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        // e.preventDefault();
        const targetId = this.getAttribute('href').substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Rate limiting for form submissions
function checkRateLimit() {
    const now = Date.now();
    const lastSubmission = localStorage.getItem('lastFormSubmission');
    const submissions = JSON.parse(localStorage.getItem('formSubmissions') || '[]');

    // Clean old submissions (older than 1 hour)
    const oneHourAgo = now - (60 * 60 * 1000);
    const recentSubmissions = submissions.filter(time => time > oneHourAgo);

    // Check rate limits
    if (recentSubmissions.length >= 3) { // Max 3 submissions per hour
        return false;
    }

    if (lastSubmission && (now - parseInt(lastSubmission)) < 60000) { // Min 1 minute between submissions
        return false;
    }

    return true;
}

function recordSubmission() {
    const now = Date.now();
    const submissions = JSON.parse(localStorage.getItem('formSubmissions') || '[]');
    submissions.push(now);

    // Keep only recent submissions
    const oneHourAgo = now - (60 * 60 * 1000);
    const recentSubmissions = submissions.filter(time => time > oneHourAgo);

    localStorage.setItem('lastFormSubmission', now.toString());
    localStorage.setItem('formSubmissions', JSON.stringify(recentSubmissions));
}

// Form submission handling with Formspree integration and rate limiting
document.getElementById('contact-form').addEventListener('submit', function (e) {
    e.preventDefault(); // Prevent default submission

    const submitBtn = document.getElementById('submit-btn');
    const originalText = submitBtn.textContent;

    // Check rate limiting
    if (!checkRateLimit()) {
        alert('Too many submissions. Please wait before sending another message.');
        return;
    }

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');

    // Sanitize inputs
    const name = sanitizeInput(nameInput.value.trim());
    const email = sanitizeInput(emailInput.value.trim());
    const message = sanitizeInput(messageInput.value.trim());

    // Clear previous error messages
    clearErrors();

    // Validate inputs
    let isValid = true;
    if (!validateName(name)) {
        showError(nameInput, 'Please enter a valid name (letters and spaces only, 2-50 characters).');
        isValid = false;
    }
    if (!validateEmail(email)) {
        showError(emailInput, 'Please enter a valid email address.');
        isValid = false;
    }
    if (!validateMessage(message)) {
        showError(messageInput, 'Please enter a message (10-1000 characters).');
        isValid = false;
    }

    if (isValid) {
        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        // Prepare form data for AJAX submission
        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        formData.append('message', message);

        // Submit to Formspree via AJAX
        fetch('https://formspree.io/f/YOUR_FORM_ID', {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.ok) {
                alert('Thank you for your message! I will get back to you soon.');
                recordSubmission(); // Record successful submission
                this.reset();
            } else {
                throw new Error('Form submission failed');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('There was an error sending your message. Please try again later.');
        })
        .finally(() => {
            // Re-enable button
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        });
    }
});

// Sanitize input function
function sanitizeInput(input) {
    // Remove HTML tags and escape special characters
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML.replace(/[<>'"&]/g, function (match) {
        const escapeMap = {
            '<': '<',
            '>': '>',
            "'": '&#39;',
            '"': '"',
            '&': '&amp;'
        };
        return escapeMap[match];
    });
}

// Validation functions
function validateName(name) {
    const nameRegex = /^[a-zA-Z\s]{2,50}$/;
    return nameRegex.test(name);
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validateMessage(message) {
    return message.length >= 10 && message.length <= 1000;
}

// Error handling functions
function showError(input, message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.color = 'red';
    errorDiv.style.fontSize = '0.8rem';
    errorDiv.style.marginTop = '5px';
    input.parentNode.insertBefore(errorDiv, input.nextSibling);
    input.style.borderColor = 'red';
}

function clearErrors() {
    const errors = document.querySelectorAll('.error-message');
    errors.forEach(error => error.remove());
    const inputs = document.querySelectorAll('#contact-form input, #contact-form textarea');
    inputs.forEach(input => input.style.borderColor = '#ccc');
}

// Portfolio filtering and search functionality
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search-input');
    const clearSearchBtn = document.getElementById('clear-search');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectItems = document.querySelectorAll('.project-item');
    const noResults = document.getElementById('no-results');
    const clearFiltersBtn = document.getElementById('clear-filters');

    let currentFilter = 'all';
    let currentSearch = '';

    // Filter projects
    function filterProjects() {
        let visibleCount = 0;

        projectItems.forEach(item => {
            const category = item.dataset.category;
            const title = item.dataset.title.toLowerCase();
            const searchTerm = currentSearch.toLowerCase();

            const matchesFilter = currentFilter === 'all' || category === currentFilter;
            const matchesSearch = title.includes(searchTerm);

            if (matchesFilter && matchesSearch) {
                item.style.display = 'block';
                visibleCount++;
            } else {
                item.style.display = 'none';
            }
        });

        // Show/hide no results message
        if (visibleCount === 0) {
            noResults.style.display = 'block';
        } else {
            noResults.style.display = 'none';
        }
    }

    // Search input handler
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value;
            filterProjects();
        });
    }

    // Clear search button
    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', () => {
            if (searchInput) {
                searchInput.value = '';
                currentSearch = '';
                filterProjects();
            }
        });
    }

    // Filter button handlers
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Update current filter
            currentFilter = button.dataset.filter;
            filterProjects();
        });
    });

    // Clear all filters button
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            // Reset search
            if (searchInput) {
                searchInput.value = '';
                currentSearch = '';
            }

            // Reset filter to 'all'
            currentFilter = 'all';
            filterButtons.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.filter === 'all');
            });

            filterProjects();
        });
    }

    // Initialize filtering
    filterProjects();
});

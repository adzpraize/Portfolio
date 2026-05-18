# Dark/Light Mode Implementation TODO

## 1. Update styles.css
- [x] Define CSS custom properties (variables) for light theme colors
- [x] Define CSS custom properties for dark theme colors
- [x] Add .dark-mode class styles to switch to dark theme
- [x] Update existing styles to use CSS variables

## 2. Update script.js
- Add event listener for theme toggle button
- Implement logic to toggle .dark-mode class on body
- Add secure localStorage save for theme preference
- Add logic to load saved theme on page load

## 3. Update HTML files
- Add theme toggle button (moon/sun icon) to header navigation in home.html
- Add theme toggle button to header navigation in about.html
- Add theme toggle button to header navigation in portfolio.html
- Add theme toggle button to header navigation in contact.html

## 4. Testing and Verification
- [x] Test toggle functionality on each page
- [x] Verify localStorage persistence across browser sessions and pages
- [x] Ensure responsive design and accessibility
- [x] Conduct comprehensive cross-browser testing

## 5. Performance Optimizations
- [x] Implement lazy loading for gallery images
- [ ] Compress images using tools like ImageOptim, TinyPNG, or WebP conversion

## 6. Portfolio Enhancements
- [x] Add project filtering by category (Branding, Illustration, Digital Art, Print Design)
- [x] Implement search functionality for project titles
- [x] Add project overlays with titles and descriptions
- [x] Create responsive filter and search controls
- [x] Update CSS styles for new portfolio components
- [x] Resize portfolio images to show full images without cropping

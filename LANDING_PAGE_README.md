# WorkSphere Landing Page

Premium SaaS marketing landing page for WorkSphere workforce and productivity management platform, designed for the Indian market.

## 🎨 Design Features

- **Modern SaaS Structure**: 13-section premium landing page flow
- **Color Scheme**: Violet/Cyan gradient theme (#7c3aed → #06b6d4)
- **India-Focused**: INR pricing (₹499/₹999), Indian company references, local support details
- **Visual Hierarchy**: Large spacing, white backgrounds, light section blocks (#f8fafc)
- **Animations**: Scroll-reveal effects, hover transforms, smooth transitions
- **Responsive**: Mobile-first design with hamburger menu, adaptive grids

## 📐 Section Structure

1. **Navbar** - Sticky navigation with scroll behavior
2. **Hero** - Primary value proposition with product visual
3. **Logo Strip** - Social proof with Indian company names
4. **Core Features** - 6-card grid (Team, Time, Reports, Tasks, Leave, Performance)
5. **Feature Blocks** - 3 alternating image+text sections (Time Tracking, Team Management, Analytics)
6. **Benefits** - 4-card outcome highlights
7. **Product Screens** - 4 UI preview cards
8. **Solutions** - 4 use cases (Remote Teams, Agencies, Enterprises, Startups)
9. **Analytics Showcase** - Dedicated insights section with metrics
10. **Testimonials** - 3 customer reviews with Indian names
11. **Pricing** - 3 tiers (Starter ₹499, Professional ₹999, Enterprise Custom)
12. **FAQ** - 4-question accordion
13. **Final CTA** - Conversion section
14. **Footer** - 4-column layout with India contact details

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Access the Landing Page

Development: `http://localhost:5173/`

The landing page is the default route configured in the React Router setup.

## 🗂️ File Structure

```
frontend/src/
├── pages/landing/
│   └── LandingPage.jsx          # Main composition
├── components/landing/
│   ├── Navbar.jsx               # Sticky navigation
│   ├── Hero.jsx                 # Hero section
│   ├── LogoStrip.jsx            # Social proof companies
│   ├── Features.jsx             # Core features grid
│   ├── FeatureBlocks.jsx        # Alternating layouts
│   ├── Benefits.jsx             # Outcome cards
│   ├── Screenshots.jsx          # Product previews
│   ├── Solutions.jsx            # Use cases
│   ├── AnalyticsShowcase.jsx   # Insights highlight
│   ├── Testimonials.jsx         # Customer reviews
│   ├── Pricing.jsx              # Pricing tiers
│   ├── FAQ.jsx                  # Accordion questions
│   ├── FinalCTA.jsx            # Conversion section
│   ├── Footer.jsx               # Footer links
│   └── Reveal.jsx               # Scroll animation wrapper
└── styles/
    └── landing.css              # All landing page styles
```

## 🎯 Key Components

### Navbar
- Sticky positioning with scroll-triggered solid background
- Mobile hamburger menu
- Login + Get Started CTAs

### FeatureBlocks
- Alternating image-left/image-right layout
- 3 detailed feature explanations
- Large visuals with hover effects

### Solutions
- 4-card grid for different team types
- Emoji icons for visual appeal
- Hover animations with gradient borders

### AnalyticsShowcase
- Two-column layout (content + visual)
- 3 key metrics with gradient numbers
- Highlighted with light gradient background

### Pricing
- 3 tiers with "recommended" badge
- INR currency (Indian market)
- Feature lists with checkmarks

## 🎨 Color Palette

```css
Primary Gradient: linear-gradient(135deg, #7c3aed, #06b6d4)
Background: #ffffff
Light Sections: #f8fafc
Text: #0f172a
Text Secondary: #475569, #64748b
Borders: #e2e8f0, #dbeafe
```

## 📱 Responsive Breakpoints

- Desktop: > 1024px (full grid layouts)
- Tablet: 768px - 1024px (2-column grids)
- Mobile: < 768px (hamburger menu, stacked layouts)
- Small Mobile: < 520px (single column)

## 🛠️ Customization Guide

### Update Pricing
Edit `frontend/src/components/landing/Pricing.jsx`:
```jsx
const plans = [
  { name: 'Starter', price: '₹499', ... },
  // Modify price values
]
```

### Change Company Logos
Edit `frontend/src/components/landing/LogoStrip.jsx`:
```jsx
const companies = ['AaravTech', 'NexaWorks', ...]
// Add/remove company names
```

### Modify Feature Blocks
Edit `frontend/src/components/landing/FeatureBlocks.jsx`:
```jsx
const blocks = [
  { title: '...', text: '...', image: '...', reverse: false },
  // Add new blocks or edit existing
]
```

### Update Color Theme
Edit `frontend/src/styles/landing.css`:
```css
/* Find and replace gradient values */
background: linear-gradient(135deg, #7c3aed, #06b6d4);
```

## 🖼️ Image Placeholders

All images use `placehold.co` service with gradient backgrounds:
- Hero: 900×620px
- Feature Blocks: 960×540px
- Screenshots: 720×420px
- Analytics: 920×520px

Replace with actual product screenshots by updating image URLs in respective component files.

## 📊 Performance

Current build size:
- CSS: 24.77 kB (5.47 kB gzipped)
- JS: 684.31 kB (197.29 kB gzipped)

Consider implementing code splitting for production to improve load times.

## 🌐 Browser Support

- Chrome (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)
- Edge (last 2 versions)

## 📝 Tech Stack

- **React** v18.3.1
- **Vite** v5.4.21
- **React Router DOM** v7.1.3
- **React Icons** v5.4.0
- **Standard CSS** (no preprocessing)

## 🔄 Future Enhancements

- [ ] Replace placeholder images with actual product screenshots
- [ ] Add form validation for demo booking
- [ ] Implement lazy loading for images
- [ ] Add analytics tracking (Google Analytics/Mixpanel)
- [ ] Create dark mode variant
- [ ] Add animation performance optimizations
- [ ] Implement A/B testing framework

## 📞 Support

For questions or customization requests, contact: hello@worksphere.in

---

Built for Indian businesses with ❤️

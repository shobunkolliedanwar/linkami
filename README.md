# LinKami - Premium Entertainment Platform

A modern, premium entertainment platform with a beautiful landing page and powerful admin panel for managing categories.

## Features

### 🎨 Landing Page
- **Hero Section** - Eye-catching gradient design with compelling headlines
- **Category Showcase** - Interactive category cards with smooth hover effects
- **Stats Section** - Display platform metrics and achievements
- **Responsive Design** - Works perfectly on all devices
- **Smooth Animations** - Modern transitions and interactions

### 🛠️ Admin Panel
- **Add Categories** - Create new entertainment categories
- **Edit Categories** - Update existing category information
- **Delete Categories** - Remove categories from the platform
- **Category Management** - View all categories in an organized grid
- **Local Storage** - Data persists between sessions

## Project Structure

```
linkkami-app/
├── public/
│   └── index.html           # HTML entry point
├── src/
│   ├── App.jsx              # Main React component
│   └── index.js             # React entry point
├── package.json             # Dependencies and scripts
└── README.md               # This file
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Steps

1. **Extract the ZIP file**
```bash
unzip linkkami-app.zip
cd linkkami-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm start
```

The application will open in your browser at `http://localhost:3000`

## Usage

### Landing Page
- View the premium landing page with all categories
- Click **Admin Panel** button to access the admin dashboard
- Hover over category cards to see interactive effects

### Admin Panel
1. **Add a Category**
   - Enter category name (e.g., "Music")
   - Select an emoji icon (e.g., 🎵)
   - Choose a color for the category
   - Add a description
   - Click "Add Category"

2. **Edit a Category**
   - Click the "Edit" button on any category card
   - Modify the information
   - Click "Update Category"

3. **Delete a Category**
   - Click the "Delete" button on any category card
   - The category will be removed instantly

4. **Back to Landing**
   - Click "Back to Landing" to view the updated landing page

## Customization

### Change Brand Name
Edit the brand name in `src/App.jsx`:
```jsx
<div style={{ fontSize: '28px', fontWeight: '700', ... }}>Your Brand Name</div>
```

### Modify Colors
The app uses these main colors:
- **Primary Purple**: `#8B5CF6`
- **Secondary Pink**: `#EC4899`
- **Accent Cyan**: `#06B6D4`
- **Dark Background**: `#0f172a`

Change these hex values throughout `src/App.jsx` to match your brand.

### Update Hero Text
Modify the headline and description in the hero section:
```jsx
<h1>Your Custom Title</h1>
<p>Your custom description</p>
```

### Add More Stats
Edit the stats array in the landing page:
```jsx
[
  { number: '10K+', label: 'Content Items' },
  // Add more stats here
]
```

## Building for Production

To create an optimized production build:

```bash
npm run build
```

This creates a `build` folder with optimized files ready for deployment.

## Deployment

You can deploy this app to various platforms:

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Then drag and drop the 'build' folder to Netlify
```

### GitHub Pages
Update `package.json` with your repository URL and run:
```bash
npm run build
npm run deploy
```

## Technologies Used

- **React 18** - UI library
- **Lucide React** - Icon library
- **CSS-in-JS** - Inline styles for component styling
- **Local Storage** - Client-side data persistence

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Features Coming Soon

- User authentication
- Dark mode toggle
- Search functionality
- Category analytics
- Backend integration
- Mobile app version

## License

This project is provided as-is for educational and commercial use.

## Support

For issues or questions, please refer to the inline code comments or modify the application as needed.

## Credits

Built with ✨ for entertainment platform creators

---

**Happy Building!** 🚀

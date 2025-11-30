// tailwind.config.js

/** @type {import('tailwindcss').Config} */
module.exports = {
  // The 'content' array tells Tailwind where your classes are being used.
  // Tailwind will scan these files to determine which styles to include 
  // in the final compiled main.css file, ensuring unused styles are removed (purging).
  content: [
    "./templates/**/*.html", // Look in all HTML files within the templates folder
    "./static/ts/**/*.ts",     // Look in TypeScript files for dynamic class application
    "./static/js/**/*.js",      // Look in compiled JavaScript files
  ],
  theme: {
    // You can extend or override Tailwind's default theme here
    extend: {
      // Custom colors for the BookMaster AI brand
      colors: {
        'book-primary': '#4f46e5',   // Indigo 600
        'book-secondary': '#10b981', // Emerald 500
        'book-background': '#f9fafb',// Gray 50
      },
      // Custom font families
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Use Inter or your preferred learning app font
      },
      // Custom animations/keyframes for UI polish
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        }
      },
      animation: {
        fadeIn: 'fadeIn 0.5s ease-in-out',
      }
    },
  },
  plugins: [
    // Recommended plugin for better typography (e.g., summaries/scripts)
    require('@tailwindcss/typography'),
    // Recommended plugin for common form styling (e.g., file upload input)
    require('@tailwindcss/forms'),
  ],
}
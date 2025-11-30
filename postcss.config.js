// postcss.config.js

module.exports = {
  // PostCSS plugins are applied sequentially to your CSS files.
  plugins: {
    // 1. Tailwind CSS is the core utility framework.
    // It reads your input.css and tailwind.config.js to generate the necessary styles.
    'tailwindcss': {},
    
    // 2. Autoprefixer adds vendor prefixes to CSS rules 
    // (e.g., -webkit-box-shadow) where necessary, based on popular browsers.
    'autoprefixer': {},
  }
}
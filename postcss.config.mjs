/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    '@tailwindcss/postcss': {
      // update primary color of tailwind classes
      primaryColor: '#1d4ed8', // Example primary color
      // update secondary color of tailwind classes
      secondaryColor: '#6b21a8', // Example secondary color
    },
  },
};

export default config;

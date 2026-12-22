/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Reading floor: nothing visible under the 18px base (the root is 112.5%, so 1rem is 18px).
      fontSize: { xs: ['1rem', { lineHeight: '1.5rem' }], sm: ['1rem', { lineHeight: '1.5rem' }] },
    },
  },
  plugins: [],
}

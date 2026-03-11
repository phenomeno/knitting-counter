/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'yarn-pink': '#FFB6C1',
        'yarn-purple': '#DDA0DD',
        'yarn-blue': '#ADD8E6',
        'yarn-yellow': '#FFFACD',
        'yarn-green': '#98FB98',
      },
      fontFamily: {
        'cutesy': ['Comic Sans MS', 'Chalkboard', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

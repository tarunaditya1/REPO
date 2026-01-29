/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./storybook/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Tokenized color system
        grid: {
          border: 'rgb(229, 231, 235)',
          'border-hover': 'rgb(209, 213, 219)',
          header: 'rgb(249, 250, 251)',
          'header-hover': 'rgb(243, 244, 246)',
          cell: 'rgb(255, 255, 255)',
          'cell-hover': 'rgb(249, 250, 251)',
          'cell-selected': 'rgb(239, 246, 255)',
          'cell-editing': 'rgb(255, 255, 255)',
          focus: 'rgb(59, 130, 246)',
          'focus-ring': 'rgba(59, 130, 246, 0.5)',
        },
      },
      spacing: {
        'grid-cell': '0.5rem',
        'grid-header': '0.75rem',
      },
    },
  },
  plugins: [],
};

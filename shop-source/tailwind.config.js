/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { cream: 'rgb(var(--c-cream) / <alpha-value>)', cream2: 'rgb(var(--c-cream2) / <alpha-value>)', forest: 'rgb(var(--c-forest) / <alpha-value>)', forest2: 'rgb(var(--c-forest2) / <alpha-value>)', terra: 'rgb(var(--c-terra) / <alpha-value>)', char: 'rgb(var(--c-char) / <alpha-value>)' },
    fontFamily: { display: ['Fraunces', '"Hind Siliguri"', 'serif'], sans: ['"Hind Siliguri"', 'Inter', 'system-ui', 'sans-serif'] },
  } },
  plugins: [],
}

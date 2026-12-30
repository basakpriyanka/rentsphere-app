export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { navy: { 50: '#f1f5fb', 100: '#e0e9f5', 600: '#1d4274', 700: '#163661', 800: '#0f2a4a', 900: '#0a1d35' } },
    fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
    boxShadow: { soft: '0 1px 2px rgba(15,42,74,.06), 0 8px 24px -12px rgba(15,42,74,.18)' },
  } },
};

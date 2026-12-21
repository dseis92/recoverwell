/** @type {import('tailwindcss').Config} */
// Cosmic-journey palette: existing utility classes remapped so every
// screen (tools, tracker, settings, auth...) joins the new theme.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      screens: { xs: '360px' },
      height: { dvh: ['100vh', '100dvh'] },
      minHeight: { dvh: ['100vh', '100dvh'] },
      maxHeight: { dvh: ['100vh', '100dvh'] },
      maxWidth: { app: '28rem', 'app-md': '42rem' },
      fontFamily: { sans: ['Nunito', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'] },
      borderRadius: { xl: '1.25rem', '2xl': '1.75rem', '3xl': '2rem' },
      colors: {
        gray: {
          50: '#F6F3FF', 100: '#ECE7FA', 200: '#E6E0F5', 300: '#D8D0EE',
          400: '#C9C2E0', 500: '#9A92B8', 600: '#5B4A8A', 700: '#3A2766',
          800: '#2E1E52', 900: '#241447', 950: '#17102E',
        },
        // Primary CTA pink (was emerald)
        emerald: { 100: '#FDECEF', 200: '#FBD9DF', 300: '#F7C8C8', 400: '#F7C8C8', 500: '#F2A9B8', 600: '#EE93A8', 700: '#7A3B52', 800: '#5C2A44', 900: '#3E1C33' },
        green: { 300: '#8FE3B0', 400: '#6FD598', 500: '#4FC98A', 600: '#3AA873', 700: '#1F5C44', 800: '#17452F', 900: '#10301F' },
        blue: { 300: '#A5E3F2', 400: '#67D7E8', 500: '#4FC3D9', 600: '#35A3BC', 700: '#1E5F73', 800: '#173F52', 900: '#102A3A' },
        cyan: { 300: '#A5F0EE', 400: '#6FE3E0', 500: '#4FC3D9', 600: '#35A3BC', 900: '#0F2E33' },
        purple: { 300: '#D9C2F5', 400: '#C993F5', 500: '#B678E8', 600: '#9A55D6', 700: '#5B2E8A', 800: '#3F1F63', 900: '#2A1547' },
        pink: { 300: '#F7C8C8', 400: '#F7A9E2', 500: '#EE93A8', 600: '#E56B8C', 900: '#3E1C33' },
        yellow: { 200: '#FBE3A1', 300: '#F8D47C', 400: '#F6C453', 500: '#F5C542', 600: '#F2B33D', 700: '#8A6420', 800: '#5C4214', 900: '#3A2A0E' },
        orange: { 300: '#F8C39A', 400: '#F5A65B', 500: '#F2994A', 600: '#E07F33', 900: '#3A2410' },
        red: { 300: '#F5A3A3', 400: '#F27059', 500: '#E85D4D', 600: '#D64541', 700: '#B03030', 800: '#7A2020', 900: '#451717' },
      },
    },
  },
  plugins: [],
};

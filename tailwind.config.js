/** @type {import('tailwindcss').Config} */
// RecoverWell restyle (Dribbble "Recovery" reference, style inspiration only).
// Existing utility classes are kept; their color scales are remapped to the
// calm periwinkle/lavender palette so every screen updates consistently.
// - `emerald` was the old primary/CTA color -> now brand periwinkle #577AFF.
// - `gray` is a navy-indigo neutral scale for the dark theme; the `.light`
//   overrides in src/index.css map the same classes to the pale-lavender
//   light theme from the reference.
// - Accent scales map to the reference accents (success green, heart
//   red-pink, warning terracotta, yellow, pink, purple).
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', '-apple-system', 'BlinkMacSystemFont', "'Segoe UI'", 'Roboto', 'sans-serif'],
      },
      colors: {
        gray: { 50:'#F4F6FB',100:'#ECEEFF',200:'#DDE3FF',300:'#C6CDF5',400:'#A8B0E0',500:'#8B94C7',600:'#5B639B',700:'#343B78',800:'#262C63',900:'#1E2350',950:'#141838' },
        emerald: { 50:'#EEF2FF',100:'#DDE3FF',200:'#D6DCFF',300:'#B9C4FF',400:'#93A3FF',500:'#577AFF',600:'#4666E8',700:'#3A54C4',800:'#2E439E',900:'#232A6B',950:'#1A2050' },
        blue: { 50:'#EEF2FF',100:'#DDE3FF',200:'#D6DCFF',300:'#B9C4FF',400:'#93A3FF',500:'#6E8BFF',600:'#577AFF',700:'#4666E8',800:'#3A54C4',900:'#232A6B',950:'#1A2050' },
        red: { 50:'#FDEEF1',100:'#FBDCE2',200:'#F6BCC8',300:'#F2A0B2',400:'#E86A84',500:'#E14664',600:'#D13352',700:'#B02A45',800:'#8A2138',900:'#5C1626',950:'#420E1B' },
        purple: { 50:'#FAF3FE',100:'#F3E6FD',200:'#EBD8FC',300:'#DDB4FA',400:'#C993F5',500:'#B273E8',600:'#9A55D6',700:'#7E3FB5',800:'#63308F',900:'#43205F',950:'#2E1542' },
        pink: { 50:'#FEF2FA',100:'#FDE4F5',200:'#FBD2EF',300:'#FBC6EE',400:'#F7A9E2',500:'#F086D2',600:'#E05FBE',700:'#C2439B',800:'#9A357C',900:'#662455',950:'#471738' },
        yellow: { 50:'#FFF9E6',100:'#FFF1C2',200:'#FFE9A8',300:'#FFD75E',400:'#FFC01F',500:'#F0A90C',600:'#D18D06',700:'#A66E05',800:'#7A5004',900:'#523603',950:'#382503' },
        amber: { 50:'#FFF7E8',100:'#FFEBC4',200:'#FFD98F',300:'#FFC35C',400:'#F5A623',500:'#E8930C',600:'#C47608',700:'#9A5C07',800:'#6E4205',900:'#4A2C03',950:'#331E02' },
        orange: { 50:'#FDF0EC',100:'#FBE0D7',200:'#F7C4B2',300:'#F2A58C',400:'#F08A6B',500:'#E76F51',600:'#D15538',700:'#AC4229',800:'#82311F',900:'#572114',950:'#3D170D' },
        cyan: { 50:'#EBF8FB',100:'#D2EFF5',200:'#AEE2EE',300:'#9ADBE8',400:'#5FC4D6',500:'#35A5BC',600:'#27869A',700:'#1E6B7C',800:'#17505D',900:'#10363F',950:'#0A262C' },
        green: { 50:'#EFF9F0',100:'#D9F2DC',200:'#B4E5B9',300:'#8ED695',400:'#66C770',500:'#4CAF5A',600:'#3B8F47',700:'#2E7238',800:'#22562A',900:'#173B1D',950:'#0F2914' },
      },
      borderRadius: {
        sm: '0.625rem',
        DEFAULT: '0.875rem',
        md: '1rem',
        lg: '1.125rem',
        xl: '1.5rem',
        '2xl': '1.75rem',
        '3xl': '2rem',
      },
      boxShadow: {
        sm: '0 4px 14px rgba(87, 122, 255, 0.07)',
        DEFAULT: '0 8px 24px rgba(87, 122, 255, 0.08)',
        md: '0 8px 24px rgba(87, 122, 255, 0.10)',
        lg: '0 12px 32px rgba(87, 122, 255, 0.12)',
        xl: '0 16px 40px rgba(87, 122, 255, 0.14)',
      },
    },
  },
  plugins: [],
};

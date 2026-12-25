<div align="center">

# mmcal

**A modern, interactive Myanmar (Burmese) calendar**

Myanmar calendar with moon phases, traditional holidays, and astrological days — built for the web.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Built with React](https://img.shields.io/badge/react-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/typescript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

---

## Screenshots

![Month view — Myanmar (light)](.github/screenshots/month-mm-light.jpeg)
![Month view — Myanmar (dark)](.github/screenshots/month-mm-dark.jpeg)
![Phones — month and week](.github/screenshots/phone-mm.jpeg)
![Week view — Myanmar (light)](.github/screenshots/week-mm-light.jpeg)
![Week view — Myanmar (dark)](.github/screenshots/week-mm-dark.jpeg)
![Year view — Myanmar (light)](.github/screenshots/year-mm-light.jpeg)
![Month view — English (dark)](.github/screenshots/month-en-dark.jpeg)

---

## Features

- **Month / Week / Year views** — navigate with keyboard shortcuts or swipe
- **Living moon** — a photographic moon at the true phase of the selected day, waxing and waning as you move between dates
- **Moon chart** — the whole year as a grid of moons, with holidays ringed
- **Myanmar holidays** — government holidays, traditional festivals, and notable days
- **Astrological days** — yatyaza, pyathada, sabbath, mahabote, nakhat, and nagahle
- **Burmese first** — typeset for MiSans Myanmar, with a full English interface one click away
- **Dark mode** — system-aware with manual override
- **Search** — `Cmd+K` to jump to any date or switch views
- **Share cards** — save or share any day as an image
- **Keyboard navigation** — arrow keys, `T` for today, `M`/`W`/`Y` for views
- **PWA** — installable, works offline
- **Responsive** — separate layouts for phones, foldables, tablets, and desktops

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | [React 19](https://react.dev) + [TypeScript](https://typescriptlang.org) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) |
| Animations | [Framer Motion](https://motion.dev) |
| Components | [Radix UI](https://radix-ui.com) + [shadcn/ui](https://ui.shadcn.com) |
| Command Palette | [cmdk](https://cmdk.paco.me) |
| Build | [Vite](https://vite.dev) + [Bun](https://bun.sh) |
| Calendar Algorithm | Based on [Cool Emerald's algorithm](https://cool-emerald.blogspot.com/2013/06/algorithm-program-and-calculation-of.html) |

## Getting Started

Requires [Bun](https://bun.sh) 1.5 or later.

```bash
# Clone the repository
git clone https://github.com/khzaw/mmcal.git
cd mmcal

# Install dependencies
bun install

# Start development server
bun run dev

# Run tests
bun run test:run

# Build for production
bun run build
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `←` `→` | Previous / Next (month, week, or year) |
| `T` | Go to today |
| `M` | Month view |
| `W` | Week view |
| `Y` | Year view |
| `Cmd+K` | Search |

## Algorithm

The calendar calculations are based on the [Myanmar Calendar Algorithm](https://cool-emerald.blogspot.com/2013/06/algorithm-program-and-calculation-of.html) by Cool Emerald. It handles:

- Gregorian ↔ Julian Day Number ↔ Myanmar date conversions
- Moon phase calculations (full moon, new moon, waxing, waning)
- Traditional holiday and astrological day lookups
- Sabbath day calculations
- Year type classification (common, little watat, big watat)

## Credits

- Moon photograph: [NASA's Scientific Visualization Studio](https://svs.gsfc.nasa.gov/5048)
- Typefaces: MiSans Myanmar by Xiaomi, and [Geist](https://vercel.com/font) under the [Open Font License](src/fonts/licenses/Geist-OFL.txt)

## Author

**Kaung Htet** — [@khzaw](https://github.com/khzaw)

## License

MIT

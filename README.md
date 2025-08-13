# Currency Calculator 💰

A simple currency converter with commission fees. Uses real exchange rates from the European Central Bank.

## Features

- Convert between any currencies
- Set commission fees (global or per currency pair)
- Mobile-friendly interface
- Real-time exchange rates

## Quick Start

```bash
# Clone and install
git clone <your-repo-url>
cd currency-calculator
npm install

# Run the app
npm run dev
```

Open `http://localhost:5173` in your browser.

## How it works

1. Enter amount and select currencies
2. App calculates: `(amount - commission) × exchange_rate`
3. Commission can be global (3%) or specific (USD→EUR: 1.5%)

## Build for production

```bash
npm run build
```

Upload the `dist/` folder to any web server.

## Tech stack

- React + TypeScript
- SCSS styling
- ECB API for exchange rates
- Vite build tool

---

That's it! 🎉

```

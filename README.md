# Urban Chess

A modern chess analysis platform powered by Stockfish 19 engine, built with SvelteKit 5.

## Features

- **Interactive Chess Board**: Drag-and-drop pieces, flip board, and navigate move history
- **Stockfish 19 Engine**: Real-time position analysis with multiple candidates
- **3-Column Layout**: Ad spaces on left/right with chess board and side panel in the center
- **Edit Mode**: Set up custom positions with piece palette
- **FEN Support**: Load and save positions using FEN notation
- **Responsive Design**: Works on desktop and mobile devices
- **Google AdSense Ready**: Pre-configured ad slots for monetization

## Tech Stack

- **Framework**: SvelteKit 5
- **Chess Logic**: chess.js
- **Engine**: Stockfish 19 (WASM)
- **Styling**: Custom CSS with responsive design
- **Deployment**: Cloudflare Pages

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- npm, yarn, or pnpm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Visit http://localhost:5173 to see the app.

### Building for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

**Quick deploy to Cloudflare Pages:**

1. Push code to GitHub
2. Connect repository to Cloudflare Pages
3. Configure build settings:
   - Framework preset: SvelteKit
   - Build command: `npm run build`
   - Build output directory: `.svelte-kit/output`
4. Connect custom domain (urbanchess.org)

## Project Structure

```
urbanchess/
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── ChessBoard.svelte      # Main chess board component
│   │   │   ├── SidePanel.svelte       # Side panel with controls
│   │   │   ├── ChessPiece.svelte      # Chess piece SVG rendering
│   │   │   └── MoveComparison.svelte  # Engine analysis display
│   │   ├── engine/
│   │   │   └── engineAnalyzer.ts      # Stockfish integration
│   │   ├── stores/
│   │   │   └── gameStore.svelte.ts    # Game state management
│   │   ├── config/
│   │   │   └── ads.ts                 # Google AdSense configuration
│   │   └── utils/
│   │       └── chess.ts               # Chess utilities
│   ├── routes/
│   │   └── +page.svelte               # Main page
│   ├── app.html                       # HTML template
│   └── app.css                        # Global styles
├── static/                            # Static assets
│   ├── engine/                        # Stockfish WASM files
│   └── pieces/                        # Chess piece SVGs
└── package.json
```

## Configuration

### Google AdSense

Update `src/lib/config/ads.ts` with your AdSense Publisher ID and slot IDs:

```typescript
export const AD_CONFIG = {
  publisherId: 'ca-pub-YOUR_ID',
  slots: {
    leftSkyscraper: 'SLOT_ID_1',
    rightSkyscraper: 'SLOT_ID_2',
    bottomBanner: 'SLOT_ID_3',
  },
};
```

## Development

### Code Quality

```bash
# Type checking
npm run check

# Linting
npm run lint
```

### Testing

```bash
cd test_suite
npx playwright test
```

## License

All rights reserved. This project is proprietary and confidential.

## Credits

- Chess engine: [Stockfish](https://stockfishchess.org/)
- Chess logic: [chess.js](https://github.com/jhlywa/chess.js)
- Framework: [SvelteKit](https://kit.svelte.dev/)

## Support

For issues or questions, please open an issue on the project repository.

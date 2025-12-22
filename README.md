# work-buddy

A minimal Electron application built with TypeScript.

## Project Structure

```
work-buddy/
├── src/
│   ├── main.ts          # Main Electron process
│   ├── preload.ts       # Preload script for secure context bridge
│   └── renderer/
│       └── index.html   # Renderer HTML file
├── dist/                # Compiled JavaScript output (generated)
├── package.json         # Project dependencies and scripts
├── tsconfig.json        # TypeScript configuration
└── README.md            # This file
```

## Installation

1. Install dependencies:
```bash
npm install
```

## Usage

### Development

Build the TypeScript files and start the application:
```bash
npm start
```

For development with watch mode (auto-rebuild on changes):
```bash
npm run dev
```

### Build

Compile TypeScript to JavaScript:
```bash
npm run build
```

## Features

- TypeScript support for type safety
- Secure context isolation with preload script
- Modern Electron best practices
- Minimal starter template ready for extension

## License

MIT

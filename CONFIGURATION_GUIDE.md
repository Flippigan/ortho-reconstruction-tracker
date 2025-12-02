# Configuration Files Guide

This document specifies the exact configuration and setup files needed for the Ortho Reconstruction Limit Tracker project.

## 1. package.json

**Location**: `/workspace/package.json`

```json
{
  "name": "ortho-reconstruction-tracker",
  "version": "1.0.0",
  "description": "Drone survey program cost and image usage tracker",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "dev": "webpack serve --mode development",
    "build": "webpack --mode production",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "type-check": "tsc --noEmit",
    "lint": "eslint src --ext .ts",
    "format": "prettier --write \"src/**/*.{ts,css}\"",
    "clean": "rm -rf dist build",
    "serve": "http-server dist -p 8080"
  },
  "dependencies": {},
  "devDependencies": {
    "@types/jest": "^29.5.0",
    "@types/node": "^20.0.0",
    "@typescript-eslint/eslint-plugin": "^6.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "css-loader": "^6.8.0",
    "eslint": "^8.40.0",
    "html-webpack-plugin": "^5.5.0",
    "jest": "^29.5.0",
    "prettier": "^3.0.0",
    "style-loader": "^3.3.0",
    "ts-jest": "^29.1.0",
    "ts-loader": "^9.4.0",
    "typescript": "^5.0.0",
    "webpack": "^5.88.0",
    "webpack-cli": "^5.1.0",
    "webpack-dev-server": "^4.15.0"
  },
  "engines": {
    "node": ">=16.0.0",
    "npm": ">=8.0.0"
  },
  "keywords": [
    "drone",
    "survey",
    "cost-tracking",
    "image-management",
    "budget-planning"
  ],
  "author": "Your Name",
  "license": "MIT"
}
```

## 2. tsconfig.json

**Location**: `/workspace/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "outDir": "./dist",
    "rootDir": "./src",
    "baseUrl": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "alwaysStrict": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "build", "tests"]
}
```

## 3. webpack.config.js

**Location**: `/workspace/webpack.config.js`

```javascript
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = (env, argv) => {
  const isDevelopment = argv.mode === 'development';
  const isProduction = argv.mode === 'production';

  return {
    entry: './src/index.ts',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: isProduction
        ? 'js/[name].[contenthash].js'
        : 'js/[name].js',
      chunkFilename: isProduction
        ? 'js/[name].[contenthash].chunk.js'
        : 'js/[name].chunk.js',
      publicPath: '/',
      clean: true
    },
    mode: argv.mode || 'development',
    devtool: isDevelopment ? 'source-map' : 'source-map',
    devServer: {
      port: 3000,
      hot: true,
      historyApiFallback: true,
      compress: true,
      open: true
    },
    module: {
      rules: [
        {
          test: /\.ts$/,
          use: 'ts-loader',
          exclude: /node_modules/
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader'],
          exclude: /node_modules/
        }
      ]
    },
    resolve: {
      extensions: ['.ts', '.js'],
      alias: {
        '@': path.resolve(__dirname, 'src/')
      }
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: './public/index.html',
        favicon: './public/assets/icons/favicon.ico',
        minify: isProduction
          ? {
              removeComments: true,
              collapseWhitespace: true,
              removeRedundantAttributes: true,
              useShortDoctype: true,
              removeEmptyAttributes: true,
              removeStyleLinkTypeAttributes: true,
              keepClosingSlash: true,
              minifyJS: true,
              minifyCSS: true,
              minifyURLs: true
            }
          : false
      })
    ],
    optimization: isProduction
      ? {
          minimize: true,
          splitChunks: {
            chunks: 'all',
            cacheGroups: {
              vendor: {
                test: /[\\/]node_modules[\\/]/,
                name: 'vendors',
                priority: 10,
                reuseExistingChunk: true
              },
              common: {
                minChunks: 2,
                priority: 5,
                reuseExistingChunk: true,
                name: 'common'
              }
            }
          },
          runtimeChunk: 'single'
        }
      : {}
  };
};
```

## 4. jest.config.js

**Location**: `/workspace/jest.config.js`

```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/tests', '<rootDir>/src'],
  testMatch: ['**/?(*.)+(spec|test).ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/index.ts',
    '!src/main.css',
    '!src/styles/**'
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts']
};
```

## 5. tsconfig for Tests

**Location**: `/workspace/tests/tsconfig.json`

```json
{
  "extends": "../tsconfig.json",
  "compilerOptions": {
    "jsx": "react",
    "noUnusedLocals": false,
    "noUnusedParameters": false
  },
  "include": ["**/*.test.ts", "**/*.spec.ts", "setup.ts"]
}
```

## 6. .gitignore

**Location**: `/workspace/.gitignore`

```
# Dependencies
node_modules/
package-lock.json
yarn.lock

# Build outputs
dist/
build/
*.tsbuildinfo

# IDE
.vscode/
.idea/
*.swp
*.swo
*~
.DS_Store

# Environment
.env
.env.local
.env.*.local

# Testing
coverage/
.nyc_output/

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Temporary files
*.tmp
.cache/

# OS
.DS_Store
Thumbs.db
```

## 7. .prettierrc.json

**Location**: `/workspace/.prettierrc.json`

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

## 8. .prettierignore

**Location**: `/workspace/.prettierignore`

```
node_modules
dist
build
coverage
*.lock
public
```

## 9. .eslintrc.json

**Location**: `/workspace/.eslintrc.json`

```json
{
  "parser": "@typescript-eslint/parser",
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:@typescript-eslint/recommended-requiring-type-checking"
  ],
  "parserOptions": {
    "ecmaVersion": 2020,
    "sourceType": "module",
    "project": "./tsconfig.json"
  },
  "env": {
    "browser": true,
    "es2020": true,
    "node": true,
    "jest": true
  },
  "rules": {
    "@typescript-eslint/explicit-function-return-types": "warn",
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/strict-boolean-expressions": "warn",
    "no-console": "warn",
    "prefer-const": "error",
    "no-var": "error"
  },
  "ignorePatterns": ["dist", "build", "node_modules", "coverage"]
}
```

## 10. public/manifest.json

**Location**: `/workspace/public/manifest.json`

```json
{
  "name": "Ortho Reconstruction Limit Tracker",
  "short_name": "Ortho Tracker",
  "description": "Manage drone survey programs and track image usage against annual allotments",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait-primary",
  "background_color": "#ffffff",
  "theme_color": "#0066cc",
  "categories": ["productivity", "business"],
  "screenshots": [
    {
      "src": "/assets/images/screenshot-mobile.png",
      "sizes": "540x720",
      "type": "image/png",
      "form_factor": "narrow"
    },
    {
      "src": "/assets/images/screenshot-tablet.png",
      "sizes": "1280x800",
      "type": "image/png",
      "form_factor": "wide"
    }
  ],
  "icons": [
    {
      "src": "/assets/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/assets/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/assets/icons/maskable-icon.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    }
  ],
  "shortcuts": [
    {
      "name": "New Mission",
      "short_name": "New Mission",
      "description": "Create a new survey mission",
      "url": "/mission/new",
      "icons": [{ "src": "/assets/icons/new-mission.png", "sizes": "192x192" }]
    },
    {
      "name": "Dashboard",
      "short_name": "Dashboard",
      "description": "View aggregate mission data",
      "url": "/dashboard",
      "icons": [{ "src": "/assets/icons/dashboard.png", "sizes": "192x192" }]
    }
  ]
}
```

## 11. public/index.html

**Location**: `/workspace/public/index.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="Manage drone survey programs and track image usage"
    />
    <meta name="theme-color" content="#0066cc" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="Ortho Tracker" />

    <link rel="manifest" href="/manifest.json" />
    <link rel="icon" href="/assets/icons/favicon.ico" />
    <link rel="apple-touch-icon" href="/assets/icons/icon-192.png" />

    <title>Ortho Reconstruction Limit Tracker</title>
  </head>
  <body>
    <div id="root"></div>

    <noscript>
      <p>This application requires JavaScript to run. Please enable JavaScript in your browser.</p>
    </noscript>
  </body>
</html>
```

## 12. README.md

**Location**: `/workspace/README.md`

```markdown
# Ortho Reconstruction Limit Tracker

A browser-based application to plan and manage drone survey programs by tracking image usage,
calculating mission costs, and providing aggregate reporting for budgeting and capacity planning.

## Features

- **Mission Management**: Create and manage individual drone survey missions
- **Cost Tracking**: Calculate per-mission and annual costs
- **Image Allotment**: Track image usage against 150,000 annual limit
- **Dashboard**: View aggregate costs, flight times, and remaining capacity
- **Offline Support**: Works completely offline with localStorage persistence
- **Responsive Design**: Works on mobile, tablet, and desktop devices

## Quick Start

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens browser at `http://localhost:3000` with hot module reloading.

### Build

```bash
npm run build
```

Outputs production build to `/dist/` directory.

### Testing

```bash
npm test              # Run all tests
npm run test:watch   # Watch mode
npm run test:coverage # Coverage report
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed architecture documentation.

### Key Classes

- **DroneProgram**: Main controller managing all missions
- **SurveyMission**: Represents individual survey missions
- **ImagePackage**: Abstract base for image package types
  - **ThermalImagePackage**: Thermal imaging implementation
  - **NonThermalImagePackage**: Standard RGB imaging
- **OutputProduct**: Abstract base for output types
  - **Orthomosaic**: Stitched aerial imagery
  - **PointCloud**: 3D point cloud data
  - **Mesh3D**: 3D mesh surface

## Project Structure

```
src/
├── models/           # Domain models and business logic
├── services/         # Business operations (storage, validation, calculations)
├── ui/              # User interface components
├── styles/          # CSS stylesheets
├── types/           # TypeScript types and enums
└── utils/           # Utility functions
```

## Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Features

### Current (v1.0)

- Mission creation and management
- Cost calculation per mission and annually
- Image usage tracking
- Responsive dashboard
- localStorage persistence
- Offline capability

### Planned (v2.0+)

- Export to PDF/Excel
- Multi-year tracking
- Integration with flight planning software
- Advanced filtering and search
- Team/project organization
- API cost synchronization

## Data Storage

All data is stored in browser localStorage. No server or network connection required.
Data persists across browser sessions.

### Export/Import

Use the dashboard export feature to backup data as JSON or restore from previous backups.

## Browser Console

The application is built with TypeScript for full type safety. No external runtime dependencies.

## Contributing

See CONTRIBUTING.md for development guidelines.

## License

MIT

## Support

For issues and feature requests, please open an issue on GitHub.

## Technical Details

- **Language**: TypeScript 5+
- **Bundler**: Webpack 5
- **Testing**: Jest
- **Linting**: ESLint + Prettier
- **Target Browsers**: Modern browsers (ES2020+)

## Offline Capability

The application is designed to work completely offline:

1. All data stored in localStorage
2. No external API calls required
3. All calculations performed client-side
4. Can be installed as PWA for app-like experience
```

## Configuration Summary

| File | Purpose |
|------|---------|
| package.json | Project metadata and dependencies |
| tsconfig.json | TypeScript compiler options |
| webpack.config.js | Module bundler configuration |
| jest.config.js | Test runner configuration |
| .eslintrc.json | Code quality rules |
| .prettierrc.json | Code formatting rules |
| .gitignore | Git ignore rules |
| manifest.json | PWA app manifest |
| index.html | HTML entry point |
| README.md | Project documentation |

All configurations use strict modes and enforce best practices:
- TypeScript strict mode enabled
- No `any` types allowed
- All variables must be used
- ESLint enforced code quality
- Prettier enforced code formatting

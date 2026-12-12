# Kotlin Website Development Guidelines

This document provides guidelines and instructions for developing and maintaining the Kotlin Website project. It is intended for advanced developers who are already familiar with the technologies used in the project.

## Topic-Specific Guidelines

Besides this document, read the topic files that apply to your task:

- [testing.md](testing.md) - Testing framework, test coverage requirements, test selector best practices, and visual regression testing
- [ci-cd.md](ci-cd.md) - TeamCity build system, GitHub Actions workflows, PDF generation, Algolia search index, Dokka templates, and grammar generation
- [content-data.md](content-data.md) - Documentation system, external integrations, data files, and the redirect system
- [skills/create-landing-page](skills/create-landing-page/README.md) - Workflow for creating or redesigning campaign/landing pages from a brief (text, Figma, or Lovable prototype input). Follow it for any landing-page work; its conventions are binding for the pages it produces.

## Project Overview

The Kotlin Website project (kotlinlang.org) is the official website for the Kotlin programming language. It serves as the primary resource for developers to learn about Kotlin, access documentation, tutorials, and community resources. The website provides comprehensive information about the language, its features, and its ecosystem.

### Project Goals

- Provide comprehensive documentation for the Kotlin programming language
- Showcase Kotlin features and capabilities
- Support the Kotlin community with resources and information
- Offer interactive code examples through Kotlin Playground
- Provide API reference documentation
- Facilitate learning through tutorials and educational resources

## Technology Stack

The Kotlin Website is built using Next.js for page generation:

1. **Next.js-based Pages**:
   - Next.js (React framework) for modern, interactive pages
   - React for UI components
   - TypeScript for type checking
   - CSS Modules for component-specific styling
   - Static site generation for performance

2. **Shared Frontend Technologies**:
   - Webpack for bundling the `dokka-template` API reference assets
   - SCSS/Sass and PostCSS for styling
   - Kotlin Playground for interactive code examples

3. **Build and Testing**:
   - npm for package management (ships with Node.js)
   - Playwright for end-to-end testing

4. **Documentation Tools**:
   - Markdown for content
   - JetBrains Writerside for documentation
   - Dokka for API documentation generation

## Build/Configuration Instructions

### Prerequisites

- Node.js (version specified in `.nvmrc`)
- npm (bundled with Node.js)

### Setup

1. Clone the repository
2. Install Node.js dependencies:
   ```bash
   npm ci
   ```

### Scripts and Commands

The Kotlin Website project includes various scripts defined in `package.json` for different purposes. Understanding these scripts is essential for efficient development and testing. Below is a comprehensive guide to all available scripts, organized by category.

#### Development Scripts (Long-running Processes)

These scripts start development servers that continue running until manually stopped. They are not "builds" in the traditional sense and should not be expected to complete on their own.

- **`npm run start`**: Starts the Next.js development server on port 3000.
  - **Purpose**: Main development server for the website.
  - **Behavior**: Long-running process that continues until manually stopped (Ctrl+C).
  - **Details**:
    - Serves the website on http://localhost:3000
    - Provides fast refresh for React components
  - **When to use**: For general website development.

#### Build Scripts (One-time Commands)

These scripts perform build operations and complete when the build is finished. They produce static output files that can be deployed or served.

- **`npm run build`**: Builds the entire website for production.
  - **Purpose**: Creates a complete production build of the website.
  - **Behavior**: One-time command that completes when the build is finished.
  - **Details**: 
    - Runs both `build:production` and `next-build-static` sequentially
    - Outputs webpack assets to `dist/` directory
    - Outputs Next.js static files to `out/` directory
  - **When to use**: When preparing the website for production deployment.

- **`npm run build:production`**: Builds webpack assets for production.
  - **Purpose**: Creates optimized webpack bundles for production.
  - **Behavior**: One-time command that completes when the build is finished.
  - **Details**: 
    - Sets NODE_ENV to 'production'
    - Outputs optimized assets to `dist/` directory
    - Minifies JavaScript and CSS
  - **When to use**: When you need to build only the webpack assets without the Next.js part.

- **`npm run next-build-static`**: Builds and exports the Next.js static site.
  - **Purpose**: Creates static HTML files from Next.js pages.
  - **Behavior**: One-time command that completes when the build is finished.
  - **Details**: 
    - Runs `next build --webpack` (static export via `output: 'export'` in `next.config.js`)
    - Outputs static files to `out/` directory
  - **When to use**: When you need to build only the Next.js part without the webpack assets.

#### Testing Scripts

These scripts run tests using Playwright. Some are one-time commands that complete when tests finish, while others may open browser windows for interactive testing.

- **`npm run test`**: Runs all Playwright tests.
  - **Purpose**: Executes all automated tests.
  - **Behavior**: One-time command that completes when tests finish.
  - **Prerequisite**: Development server should be running on http://localhost:3000 (`npm run start`).
  - **When to use**: For comprehensive testing before submitting changes.

- **`npm run test:production`**: Runs production tests.
  - **Purpose**: Tests production-specific functionality.
  - **Behavior**: One-time command that completes when tests finish.
  - **Prerequisite**: Development server should be running on http://localhost:3000 (`npm run start`).
  - **When to use**: To verify production-specific features.

- **`npm run test:production:ci`**: Runs production tests in CI environment.
  - **Purpose**: Tests production-specific functionality in continuous integration.
  - **Behavior**: One-time command that completes when tests finish.
  - **Details**: Sets CI=true and uses kotlinlang.org as the base URL.
  - **When to use**: In CI/CD pipelines.

- **`npm run test:production:headed`**: Runs production tests with visible browser.
  - **Purpose**: Tests production-specific functionality with visible browser windows.
  - **Behavior**: One-time command that completes when tests finish, but opens browser windows.
  - **Prerequisite**: Development server should be running on http://localhost:3000 (`npm run start`).
  - **When to use**: For debugging production tests visually.

- **`npm run test:production:debug`**: Runs production tests in debug mode.
  - **Purpose**: Debugs production tests with Playwright's debugging tools.
  - **Behavior**: Interactive process that opens Playwright's debugging interface.
  - **Prerequisite**: Development server should be running on http://localhost:3000 (`npm run start`).
  - **When to use**: For detailed debugging of production tests.

- **`npm run test:e2e`**: Runs end-to-end tests.
  - **Purpose**: Tests end-to-end functionality.
  - **Behavior**: One-time command that completes when tests finish.
  - **Prerequisite**: Development server should be running on http://localhost:3000 (`npm run start`).
  - **When to use**: To verify end-to-end functionality.

- **`npm run test:e2e:ci`**: Runs end-to-end tests in CI environment.
  - **Purpose**: Tests end-to-end functionality in continuous integration.
  - **Behavior**: One-time command that completes when tests finish.
  - **Details**: Sets CI=true.
  - **When to use**: In CI/CD pipelines.

- **`npm run test:e2e:headed`**: Runs end-to-end tests with visible browser.
  - **Purpose**: Tests end-to-end functionality with visible browser windows.
  - **Behavior**: One-time command that completes when tests finish, but opens browser windows.
  - **Prerequisite**: Development server should be running on http://localhost:3000 (`npm run start`).
  - **When to use**: For debugging end-to-end tests visually.

- **`npm run test:e2e:debug`**: Runs end-to-end tests in debug mode.
  - **Purpose**: Debugs end-to-end tests with Playwright's debugging tools.
  - **Behavior**: Interactive process that opens Playwright's debugging interface.
  - **Prerequisite**: Development server should be running on http://localhost:3000 (`npm run start`).
  - **When to use**: For detailed debugging of end-to-end tests.

- **`npm run test:e2e:update`**: Updates test snapshots.
  - **Purpose**: Updates visual regression test snapshots.
  - **Behavior**: One-time command that completes when snapshots are updated.
  - **Prerequisite**: Development server should be running on http://localhost:3000 (`npm run start`).
  - **When to use**: When intentional UI changes cause snapshot tests to fail.

- **`npm run test:e2e:new`**: Generates new Playwright tests.
  - **Purpose**: Creates new test scripts using Playwright's codegen tool.
  - **Behavior**: Interactive process that opens Playwright's codegen interface.
  - **Prerequisite**: Development server should be running on http://localhost:3000 (`npm run start`).
  - **When to use**: When creating new automated tests.

#### Utility Scripts

These scripts perform various utility functions and are typically one-time commands.

- **`npm run generate-data`**: Generates the gitignored site data (`public/data/*.json`) from `data/*.yml`.
  - **Purpose**: Publishes the YAML files listed in `scripts/generate-data.mjs` (currently `universities.yml`) as JSON at `/data/*.json` on the site. Pages don't read these files; they import the YAML directly.
  - **Behavior**: One-time command that completes when the files are written.
  - **Details**: Implemented in `scripts/generate-data.mjs`. Nothing runs it on install; `npm run build` runs it before the Next.js build, so the JSON ends up in `out/data/`.
  - **When to use**: Not needed for local development; run it only to check the published JSON.

- **`npm run lint`**: Runs ESLint on the codebase.
  - **Purpose**: Checks code quality and style.
  - **Behavior**: One-time command that completes when linting is finished.
  - **Details**: Runs ESLint on `blocks`, `components` and `pages` with the flat config in `eslint.config.mjs` (`eslint-config-next` + `eslint-config-prettier`).
  - **When to use**: Before committing changes to ensure code quality.

### Production Build

To build the website for production:

```bash
npm run build
```

This command:
1. Runs the production webpack build (`npm run build:production`)
2. Generates the site data in `public/data/` (`npm run generate-data`)
3. Builds and exports the Next.js static site (`npm run next-build-static`)
4. Generates the redirect pages (`npm run generate-redirects`)

The production build outputs to:
- `dist/` - Webpack output
- `out/` - Next.js static export

## Project Architecture

The Kotlin Website uses a modern architecture based on Next.js and React.

### Component Structure

1. **Frontend Framework (Next.js/React)**:
   - Modern frontend framework that provides interactive UI components
   - Key directories: `blocks/` (page-specific section components), `components/` (reusable UI components), `pages/` (Next.js pages)
   - Technologies: Next.js, React, TypeScript, CSS Modules

2. **Documentation System**:
   - Comprehensive documentation for the Kotlin language
   - Key directory: `docs/` (documentation files), `dokka-templates/` (API documentation templates)
   - Technologies: Markdown, JetBrains Writerside, Dokka

3. **Configuration and Data**:
   - Configuration files and data that define the website's structure and content
   - Key directory: `data/` (data files in YAML and JSON formats)
   - Technologies: YAML, JSON

### Architecture Overview

1. **Next.js-based Pages**:
   - Modern, interactive pages built with Next.js and React
   - Written in TypeScript (.tsx files)
   - Located in `pages/` directory (e.g., `index.tsx`, `404.tsx`)
   - UI components located in `components/` directory (reusable UI elements)
   - Page sections located in `blocks/` directory (larger page components)
   - Styled with CSS Modules
   - Key pages: Home page (`/`), Community section (`/community/`), 404 error page
   - Asset management: CSS Modules, Global CSS, React components, Static assets
   - Build process: `next dev --webpack` for development, `next build --webpack` (static export) for production
   - Client-side rendered with static generation for production
   - Components are imported directly in Next.js pages

### Next.js Component Organization: Blocks vs Components

The Next.js part of the Kotlin Website follows a specific organizational pattern for React components, dividing them into two main directories:

1. **`blocks/` Directory**:
   - Contains **page-specific section components** that represent major sections of a page
   - Organized by page or section (e.g., `main/`, `community/`, `404/`)
   - Each block typically represents a complete, self-contained section of a page
   - Blocks are larger, more complex components that often contain multiple nested elements
   - They may import data from YAML files or other sources
   - Examples: `HeroSection`, `LatestNews`, `KotlinUsageHighlights`, `WhyKotlin`
   - Usage pattern: Imported and used directly in page components (in the `pages/` directory)

2. **`components/` Directory**:
   - Contains **reusable UI components** that can be used across different pages
   - Not tied to specific pages or sections
   - Smaller, focused components with specific functionality
   - Designed for reusability and composability
   - Often used by multiple blocks or pages
   - Examples: `Layout`, `StickyHeader`, `CodeBlock`
   - Usage pattern: Imported and used in both page components and block components

**When to use which directory:**

- Use `blocks/` for:
  - Major sections of a page (hero sections, feature highlights, etc.)
  - Components that are specific to a particular page or section
  - Components that represent a complete piece of content or functionality
  - Components that are unlikely to be reused elsewhere

- Use `components/` for:
  - UI elements that can be reused across multiple pages
  - Generic functionality that isn't tied to specific content
  - Building blocks for larger components
  - Components that provide common layout or behavior patterns

This organization helps maintain a clear separation between page-specific sections and reusable UI elements, making the codebase more maintainable and easier to navigate.

## Code Style

- TypeScript for Next.js/React components
- ESLint and Prettier for JavaScript/TypeScript linting and formatting
- Follow existing patterns for consistency

To lint the code:

```bash
npm run lint
```

## Common Issues and Solutions

1. **Missing dependencies**: Ensure Node.js dependencies are installed.
2. **Port conflicts**: The development server uses port 3000. Ensure it's available.
3. **Test failures**: Visual regression tests may fail due to minor UI changes. Update snapshots if needed.
4. **Build errors**: Check webpack and Next.js configurations if build fails.

## Performance Considerations

- The website uses static site generation for performance
- Use code splitting and lazy loading for large components
- Optimize images and assets for web delivery

## CSS Modules in React Components

The Kotlin Website uses CSS Modules for styling React components. CSS Modules provide local scoping of CSS by automatically creating unique class names when styles are imported into JavaScript/TypeScript files.

### How CSS Modules Work

1. **File Naming**: CSS Module files use the `.module.css` extension (e.g., `layout.module.css`)
2. **Importing Styles**: Components import styles from CSS Module files:
   ```typescript
   import styles from './layout.module.css';
   ```
3. **Using Styles**: Components apply styles using the imported object:
   ```tsx
   <div className={styles.wrapper}>
     {children}
   </div>
   ```
4. **Generated Class Names**: During build time, CSS Modules generate unique class names by adding a hash to the original class name:
   ```html
   <!-- Original class in CSS file: .wrapper -->
   <!-- Generated class in HTML: -->
   <div class="layout_wrapper_SNPG7">
     <!-- content -->
   </div>
   ```

The hash (e.g., `_SNPG7`) ensures that class names are unique across the application, preventing style conflicts between components.

For testing components that use CSS Modules, see "Test Selectors Best Practices" in [testing.md](testing.md).

## File Structure

The repository is organized with the following top-level directories:

- `_assets/` - Asset files for development
- `.github/` - GitHub Actions workflows and configurations
- `.idea/` - JetBrains IDE configuration files
- `.teamcity/` - TeamCity DSL configuration files for CI/CD pipelines
- `assets/` - Additional assets for the website
- `blocks/` - Block components for page sections
- `build/` - Build output directory
- `components/` - UI components for the website
- `data/` - Data files for website content
- `dist/` - Distribution files for production
- `docs/` - Documentation content and configuration
- `dokka-templates/` - Templates for API documentation generation
- `pages/` - Next.js page components
- `pdf/` - PDF generation assets and templates
- `public/` - Public assets served directly by Next.js
- `scripts/` - Utility scripts for development and deployment
- `static/` - Static assets for the website (the `dokka-template` webpack bundle)
- `test/` - Test files for automated testing

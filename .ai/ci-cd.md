# CI/CD and Build Systems

This file is part of the [Kotlin Website Development Guidelines](guidelines.md). It covers the CI/CD pipelines and the build systems used to build, test, and deploy the website: GitHub Actions, TeamCity, and the PDF, Algolia search index, Dokka template, and grammar generation systems.

## CI/CD Pipeline

The project uses:
- GitHub Actions for continuous integration
- TeamCity for deployment automation

The TeamCity configuration is defined in the `.teamcity/` directory using Kotlin DSL.

## GitHub Workflows

The project uses GitHub Actions for continuous integration and automation:

- Workflows defined in `.github/workflows/` directory
- Key workflows:
  - `e2e-checks.yml` - Playwright checks on PRs: `Functional verification` (e2e against an in-workflow static build, required check) and `UI verification` (screenshot tests, advisory). Both fire only when Next.js-related files change (shared filter in `.github/actions/frontend-changes`), are force-run with the `full-ci` label, and are skipped on fork PRs (no `@webteam` npm registry token)
  - `lint-checks.yml` - `Lint` (eslint) and `Typecheck` (`tsc --noEmit`) checks on PRs, same trigger rules as e2e-checks
  - `autoupdate.yml` - Automatically updating dependencies or content
  - `close-stale-pr.yml` - Automatically closing stale pull requests
  - `qodana-code-quality-check.yml` - Running Qodana code quality checks
  - `validate-user-groups-data.yml` - Validating user groups data
  - `verify-samples.yml` - Verifying code samples

## TeamCity Build System

The project uses TeamCity for CI/CD with Kotlin DSL configuration. The TeamCity builds are responsible for building, testing, and deploying the website, as well as generating API references and search indexes.

### Main TeamCity Components

- Configuration in `.teamcity/` directory
- Main components:
  - `settings.kts` - Main TeamCity project configuration
  - `BuildParams.kt` - Central configuration with version information
  - `kotlinlang/` - Main website build configurations
  - `references/` - API reference build configurations
  - `tests/` - Test configurations
  - `templates/` - Build templates

### Key Build Configurations

- **BuildJsAssets**: Builds JavaScript assets for the website
- **BuildKotlinGrammar**: Generates the Kotlin grammar reference
- **BuildKotlinSpec**: Builds the Kotlin language specification
- **BuildReferenceDocs**: Generates reference documentation
- **BuildSearchIndex**: Builds the Algolia search index
- **BuildSitePages**: Builds the main site pages
- **FetchBlogNews**: Fetches blog news from external sources
- **PageViews**: Collects page view statistics
- **PdfGenerator**: Generates PDF documentation

### Build Triggers

TeamCity builds are triggered by:
- VCS changes (when code is pushed to the repository)
- Scheduled triggers (e.g., the search index is rebuilt every 2 days)
- Dependencies (when a dependent build completes)

### Build Artifacts

Each build produces artifacts that can be used by other builds or deployed to production:
- HTML pages
- JavaScript and CSS assets
- API reference documentation
- Search indexes
- PDF documentation

## PDF Generator System

The project includes a specialized system for generating PDF documentation:

- Core implementation in `scripts/pdf/generate-pdf.js`, using `@vivliostyle/cli` to render HTML documentation to PDF
- Triggered via `npm run generate-pdf` (`generate-pdf:html` + `generate-pdf:convert`)
- Integrated into the TeamCity `PdfGenerator` build configuration (manual build that uses artifacts from `BuildSitePages`)

## Algolia Search Index Generation System

The project includes a specialized system for generating and updating the Algolia search index, which powers the search functionality across the website. This system also generates a sitemap.xml file and produces statistics about the website content.

### Search Index Generation Process

1. **Data Collection**: The system collects data from the built website pages in the `dist/` directory
2. **Metadata Extraction**: For each page, metadata is extracted including title, content, and other relevant information
3. **Index Generation**: The metadata is processed and formatted into search records
4. **Algolia Upload**: The search records are uploaded to Algolia using the Algolia API
5. **Sitemap Generation**: A sitemap.xml file is generated with URLs, priorities, and last modified dates
6. **Statistics Generation**: Reports are generated with statistics about file types and content

### Key Components

- **Node.js Scripts**: Located in `scripts/dist/` directory
  - `analyzer/index.ts` - Main entry point for the analyzer
  - `analyzer/reports/write.ts` - Generates reports including the search index, sitemap, and statistics
  - `analyzer/reports/utils.ts` - Utility functions for generating sitemap items and statistics reports
  - `lib/search/algolia.ts` - Handles uploading the index to Algolia
  - `lib/search/records.ts` - Processes and formats search records
  - `lib/files/index.ts` - Defines folder locations for input and output

### Generated Outputs

1. **Search Index**: Uploaded to Algolia for powering the website's search functionality
2. **Sitemap.xml**: Generated in the `dist/` directory, containing:
   - URLs for all pages on the website
   - Priority values based on page type (home page and documentation have the highest priority)
   - Last modified dates when available
3. **Statistics Reports**: Generated in the `reports/` directory, including:
   - `files-list.json5` - A list of all files processed
   - `files-unknown.txt` - A list of files with unknown types
   - `files-redirects.txt` - A list of redirect files
   - `file-types.csv` - Statistics about file types and their counts

### TeamCity Integration

The search index generation is integrated into the TeamCity CI/CD pipeline:

1. **Build Configuration**: `BuildSearchIndex` in `.teamcity/kotlinlang/builds/BuildSearchIndex.kt`
2. **Template**: `TemplateSearchIndex` in `.teamcity/templates/TemplateSearchIndex.kt`
3. **Build Steps**:
   - Install Node.js dependencies
   - Run the `generate-metadata` script to analyze the website and generate the search index, sitemap, and statistics
4. **Environment Variables**:
   - `ALGOLIA_INDEX_NAME` - The name of the Algolia index
   - `WH_SEARCH_USER` - Algolia application ID
   - `WH_SEARCH_WRITE_KEY` - Algolia write API key

### Scheduled Execution

The search index, sitemap, and statistics are automatically rebuilt from time to time to ensure they stay up-to-date with the website content.

## Dokka Template Generator System

The project includes a custom template generator for Dokka, which is used to create personalized HTML templates for API documentation. This system allows the Kotlin website to maintain a consistent look and feel across all API documentation pages while providing library-specific customizations.

### Template Structure

- **Base Template**: Located in `dokka-templates/base.ftl`, this Freemarker template defines the overall HTML structure for API documentation pages
- **Include Templates**: Located in `dokka-templates/includes/`, these templates provide reusable components for headers, footers, metadata, and source set selectors
- **React Components**: Located in `static/js/page/dokka-template/`, these components provide interactive UI elements that are rendered into the templates

### Template Generation Process

The template generation process uses Node.js to render React components into HTML:

1. The `scripts/dokka/generate-templates.js` script walks through the `dokka-templates` directory
2. It finds Freemarker template files (`.ftl` extension)
3. It parses the content of these files looking for special `ktl_component` tags
4. For each component found, it calls a Node.js script to render the component
5. The component is rendered using React's server-side rendering capabilities
6. The rendered HTML replaces the component tag in the template
7. The updated template is saved back to the file system

### React Component Rendering

The React component rendering is handled by:

1. `scripts/react-renderer/compile.js` - Sets up Babel configuration for server-side rendering
2. `scripts/react-renderer/render.js` - Imports and renders React components to HTML strings
3. Components are imported from `static/js/page/dokka-template/` directory
4. React's `renderToString` function is used to convert components to HTML

### Key Components

- **Header**: Customized version of the global Kotlin website header with search functionality
- **Footer**: Customized version of the global Kotlin website footer with theme support
- **Feedback System**: Interactive feedback form for users to provide feedback on documentation

### TeamCity Integration

The Dokka template generator is integrated into the TeamCity CI/CD pipeline:

1. **Template Definition**: `PrepareDokkaTemplate` in `.teamcity/references/templates/PrepareDokkaTemplate.kt` defines the build steps
2. **Build Steps**:
   - Fix npm sharp platform-related issues
   - Install dependencies using npm ci
   - Build templates by running the `generate-templates.js` script using Node.js
3. **Library-Specific Configurations**: Each library (e.g., kotlinx.coroutines, kotlinx.serialization) has its own build configuration that:
   - Uses the `PrepareDokkaTemplate` template
   - Sets environment variables for customization (e.g., Algolia index name, API reference name)
4. **Artifact Publishing**: The generated templates are published as build artifacts and used in subsequent API documentation generation steps

### Environment Variables

The template generation process uses several environment variables for customization:

- `ALGOLIA_INDEX_NAME` - The Algolia search index name for the library
- `API_REFERENCE_NAME` - The display name of the API reference
- `DOKKA_CUSTOM_BODY` - Custom CSS classes for the body element
- `DOKKA_FEEDBACK` - Flag to enable/disable the feedback form

### Usage in Development

To generate templates locally:

```bash
node ./scripts/dokka/generate-templates.js
```

This will process all templates in the `dokka-templates` directory and update them with rendered components.

## Kotlin Grammar Generation

The grammar reference is generated from the Kotlin grammar definition stored in the kotlin-spec repository.

### TeamCity Integration

The grammar reference generation is integrated into the TeamCity CI/CD pipeline:

1. **Build Configuration**: `BuildKotlinGrammar` in the TeamCity configuration
2. **Build Steps**:
   - Clone the kotlin-spec repository to access the grammar definition
   - Run the website-grammar-generator tool to generate grammar.xml
   - Place the generated file in the project root
3. **Dependencies**: This build is a dependency for the main website build

### Usage in Development

During local development, the grammar.xml file needs to be present in the project root for the grammar page to render correctly. If the file is missing, the page will display an error message.

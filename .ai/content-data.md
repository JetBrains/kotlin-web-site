# Content, Data Files, and Redirects

This file is part of the [Kotlin Website Development Guidelines](guidelines.md). It covers the documentation system, external integrations, the data files system, and the redirect system.

## Documentation System

The project uses multiple documentation systems:

1. Markdown files in `docs/` directory
2. JetBrains Writerside for structured documentation
3. Dokka for API documentation generation

## Integration Points

The project integrates several systems and services:

1. **Content Integration**:
   - Documentation from separate repositories (coroutines, lincheck, Dokka, etc.)
   - API reference generated from Kotlin source code using Dokka
   - Grammar reference generated from grammar definition
   - External blog posts and articles referenced in the content

2. **External Services**:
   - GitHub for source code management and issue tracking
   - Google Maps API for displaying Kotlin User Groups
   - Algolia for search functionality
   - Google Analytics for usage tracking
   - YouTube for embedded video content
   - Twitter/X for social media integration

## Data Files System

The Kotlin Website uses a centralized data files system to manage content and configuration across the website. This system provides a structured way to store and access data that is used by various components of the website, primarily Next.js components. This approach separates content from presentation, making it easier to update website content without changing code.

The data files are stored in the `data/` directory at the project root. These files are primarily in YAML format (with some JSON files for specific purposes) and contain structured data that defines various aspects of the website:

1. **Configuration Files**:
   - `releases.yml` - Information about Kotlin releases, including the latest version
   - `release-banner.yml` - Configuration for release announcement banners

2. **Content Files**:
   - `universities.yml` - List of universities teaching Kotlin, with courses and geographical information
   - `user-groups.yml` - List of Kotlin User Groups worldwide with contact information

### Data Loading and Processing

Data files are loaded and processed by Next.js components:

- Next.js components directly import data files using ES6 import syntax
- For example: `import releasesDataRaw from '../data/releases.yml'`
- This is possible because the Next.js configuration includes loaders for YAML files
- The imported data can be used directly in React components as JavaScript objects
- This approach allows for static site generation with the data embedded in the built pages

### Data Usage Examples

The data files are used throughout the website for various purposes:

1. **Next.js Components**:
   - The homepage imports `releases.yml` to display the latest Kotlin version
   - The user groups page imports `user-groups.yml` to display Kotlin User Groups on a map
   - The 404 page imports `releases.yml` to provide links to the latest Kotlin version

### Data Validation

Some data files have associated JSON Schema files in the `data/schemas/` directory that define the expected structure of the data. These schemas are used for validation in GitHub Actions workflows to ensure that the data files conform to the expected format.

For example, the `user-groups.yml` file has a corresponding schema in `data/schemas/user-groups.json` that defines the expected structure of user group entries.

### Adding or Updating Data

To add or update data in the website:

1. **Identify the appropriate data file** based on the type of content you want to add or update
2. **Follow the existing structure** of the file to ensure consistency
3. **Validate your changes** against any associated JSON Schema if available
4. **Test your changes** locally to ensure they appear correctly on the website
5. **Submit a pull request** with your changes

For some data files, there are specific instructions in the README.md file for adding or updating content, such as the process for adding a Kotlin User Group.

### Data Files in CI/CD

The data files are an integral part of the CI/CD pipeline:

1. **Validation Workflows**:
   - GitHub Actions workflows validate data files against their schemas
   - For example, the `validate-user-groups-data.yml` workflow validates the user-groups.yml file

2. **Build Process**:
   - The data files are included in the build process and deployed with the website
   - Some data files may be transformed or processed during the build
   - For example, YAML files may be converted to JSON for consumption by client-side JavaScript

## Redirect System

The Kotlin Website includes a comprehensive redirect system that handles URL redirects for deprecated or moved pages. This system is particularly important for maintaining backward compatibility with external links and bookmarks. It ensures that users and search engines can still find content that has been moved or reorganized, providing a seamless user experience and preserving SEO value.

### Redirect Files Structure

Redirect files are stored in the `redirects/` directory at the project root. These files are organized by topic or section (e.g., `api.yml`, `stdlib-redirects.yml`) and are in YAML format. Each file contains mappings from source URLs (old paths) to target URLs (new paths):

```yaml
- from: /old/path.html
  to: /new/path.html
- from: /another/old/path.html
  to: /another/new/path.html
```

Each entry in a redirect file contains:
- `from`: The source URL path that should be redirected
- `to`: The target URL path where the user should be redirected to

The `from` field can also be a list of URLs, all of which will redirect to the same target:

```yaml
- from: 
  - /old/path1.html
  - /old/path2.html
  to: /new/path.html
```

### Redirect Generation

For some parts of the website, redirects are generated automatically rather than being manually defined:

1. **Standard Library Redirects**:
   - The `scripts/stdlib/generate-redirects.js` script generates redirects for the Standard Library API
   - It uses the `redirect-collector.js` module to collect and process redirects from the API documentation
   - The script analyzes the structure of the API documentation to create mappings from old URL patterns to new ones
   - The generated redirects are written to `redirects/stdlib-redirects.yml`

### Redirect Tracking

The build process includes tracking and reporting of redirects:

1. **Redirect Reports**:
   - The `scripts/dist/analyzer/reports/write.ts` script generates a report of all redirect files
   - The report is saved as `files-redirects.txt` in the `reports/` directory

2. **File Type Statistics**:
   - Redirects are counted as a separate file type in the `file-types.csv` report
   - This helps track the number of redirects in the website

### Usage in Development

When developing the website, you may need to add or modify redirects:

1. **Adding a New Redirect**:
   - Identify the appropriate redirect file or create a new one
   - Add an entry with the `from` and `to` URLs
   - Ensure the paths start with a forward slash (`/`)

2. **Testing Redirects**:
   - Start the development server
   - Access the source URL to verify that it redirects correctly
   - Check that hash fragments are preserved in the redirect

3. **Debugging Redirects**:
   - If a redirect isn't working, check that the URL rule was created correctly
   - Verify that the redirect file was loaded and parsed correctly
   - Check for conflicting routes or URL patterns

# Testing Guidelines

This file is part of the [Kotlin Website Development Guidelines](guidelines.md). It covers everything related to testing: the framework, test structure, coverage requirements, selector best practices, and visual regression testing.

## Testing Framework

The project uses Playwright for end-to-end testing. Tests are written in TypeScript and located in the `test/` directory.

## Test Structure

- `test/e2e/` - End-to-end tests
- `test/production/` - Production tests
- `test/page/` - Page object models
- `test/snapshots/` - Visual regression test snapshots

## Running Tests

Before running tests, ensure the development server is running on http://localhost:3000:

```bash
npm run start
```

Tests are configured to use port 3000 by default.

To run all tests:

```bash
npm run test
```

To run only end-to-end tests:

```bash
npm run test:e2e
```

To run production tests:

```bash
npm run test:production
```

For debugging tests:

```bash
npm run test:e2e:debug
```

For visual testing with headed browser:

```bash
npm run test:e2e:headed
```

## Creating New Tests

1. Create a new test file in the appropriate directory
2. Use the Playwright test framework
3. Follow the page object model pattern for complex pages
4. Use descriptive test names and organize tests in describe blocks
5. Use semantic selectors (see "Test Selectors Best Practices" below)

### Example Test

Here's a simple test that checks if the homepage loads correctly:

```typescript
import { expect, test } from '@playwright/test';

test.describe('Homepage', () => {
  test('should load correctly', async ({ page }) => {
    // Navigate to the homepage
    await page.goto('/');
    
    // Check if the page title contains "Kotlin"
    const title = await page.title();
    expect(title).toContain('Kotlin');
    
    // Check if the main content is visible using semantic selector
    const mainContent = page.getByRole('main');
    await expect(mainContent).toBeVisible();
  });
});
```

## Test Coverage Requirements

Tests are an integral part of feature development, not an optional add-on. When modifying code in the Kotlin Website project, you must ensure that your changes are properly tested. This is especially important when working with code that isn't already covered by tests.

### Adding Tests for Modified Code

When you modify code that isn't covered by tests:

1. **Create new tests** that specifically target the functionality you've modified
2. **Place tests in the appropriate directory**:
   - `test/e2e/` for end-to-end tests of user-facing features
   - `test/production/` for production-specific functionality
   - `test/component/` for isolated component tests
   
3. **Test both the happy path and edge cases**:
   - Verify that the feature works as expected under normal conditions
   - Test boundary conditions and error handling
   - Consider accessibility and different user interactions

4. **Follow existing test patterns** in the project:
   - Use the Page Object Model for complex pages
   - Use semantic selectors for stable tests
   - Write descriptive test names that explain what's being tested

### Identifying Code That Needs Test Coverage

To identify whether code you're modifying needs test coverage:

1. **Search for existing tests** that cover the component or functionality
2. **Check test coverage** if coverage reports are available
3. **When in doubt, add tests** - it's better to have redundant tests than missing tests

### Example: Adding Tests for a Modified Component

If you modify a component like the site header:

```typescript
// test/component/header.spec.ts
import { expect, test } from '@playwright/test';

test.describe('Site Header', () => {
  test('should display the correct navigation items', async ({ page }) => {
    // ..
    // Test the specific functionality you modified
    const docsLink = page.getByRole('link', { name: 'Docs' });
    await expect(docsLink).toBeVisible();
    await docsLink.click();
    await expect(page.url()).toContain('/docs/');
  });
  
  // Add more tests for other aspects of your changes
});
```

Remember that tests are part of your deliverable. Code changes without corresponding test coverage are considered incomplete.

## Test Selectors Best Practices

When writing tests, prefer semantic selectors over class identifiers. This approach makes tests more resilient to UI changes and better reflects the user's interaction with the page.

### Semantic Selectors Priority

Use selectors in the following order of preference:

1. **Semantic Selectors**: These target elements based on their role, text content, or accessibility attributes
   - `getByRole`: Select elements by their ARIA role
     ```typescript
     // Find a link with specific text
     const getStartedButton = page.getByRole('link', { name: 'Get started' });
     
     // Find a button with specific text
     const submitButton = page.getByRole('button', { name: 'Submit' });
     ```
   
   - `getByText`: Select elements by their text content
     ```typescript
     // Find an element containing specific text
     const heading = page.getByText('Get involved in the community');
     ```
   
   - `getByTestId`: Select elements by their data-test attribute
     ```typescript
     // Find an element with a specific data-test attribute
     const heroBlock = page.getByTestId('hero-block');
     ```

2. **Data Attributes**: Use the `testSelector` utility function for elements that need specific identification
   ```typescript
   import { testSelector } from '../../utils';
   
   // Find an element with data-test="layout-wrapper"
   const wrapper = page.locator(testSelector('layout-wrapper'));
   ```

3. **CSS Selectors**: Use only when necessary to precisely identify the scope of semantics
   ```typescript
   // Only use when semantic selectors or data attributes aren't suitable
   const element = page.locator('nav ul.toc').first();
   ```

### Avoid Using Class Identifiers

Avoid using class identifiers directly, especially with CSS Modules where class names include generated hashes:

❌ **Avoid This**:
```typescript
// Using CSS Module class names with hashes (unstable)
const element = page.locator('[class*="ktl-quotes-slider-module_quotes-slider"]');
```

✅ **Do This Instead**:
```typescript
// Using semantic selector
const element = page.getByRole('region', { name: 'Customer Quotes' });
```

```typescript
// Or using data-test attribute
const element = page.locator(testSelector('quotes-slider'));
```

### Testing with CSS Modules

When writing tests for components that use CSS Modules, avoid using the generated class names with hashes as selectors, as these hashes can change between builds. Instead:

1. **Use Data Attributes**: Add data attributes to elements for testing purposes:
   ```tsx
   <div className={styles.wrapper} data-test="layout-wrapper">
     {children}
   </div>
   ```

2. **Use the `testSelector` Utility**: The project provides a utility function for selecting elements with data-test attributes:
   ```typescript
   import { testSelector } from '../../utils';
   
   // In your test:
   const wrapper = page.locator(testSelector('layout-wrapper'));
   ```

3. **Use Stable Selectors**: If data attributes aren't available, use other stable selectors like element types, IDs, or non-hashed class names.

This approach ensures that tests remain stable even when the CSS Module hashes change between builds. See also "CSS Modules in React Components" in [guidelines.md](guidelines.md) for how the hashing works.

### Real-World Example

Here's an example from the project that demonstrates good selector usage:

```typescript
test('Hero section Get started button', async ({ page }) => {
    // Using getByTestId to find the container
    // Using getByRole to find the link by its role and text
    const getStartedButton = page.getByTestId('hero-block').getByRole('link', { name: 'Get started' });
    await expect(getStartedButton).toBeVisible();
    await getStartedButton.click();
    await expect(page.url()).toContain('/docs/getting-started.html');
    
    // Using semantic locator for the page title
    const pageTitle = page.locator('h1').first();
    await expect(pageTitle).toContainText('Get started with Kotlin');
});
```

## Visual Regression Testing

The project uses Playwright's snapshot testing for visual regression testing:

1. Take a screenshot of an element:
   ```typescript
   const screenshot = await page.locator('selector').screenshot();
   ```

2. Compare with a baseline:
   ```typescript
   expect(screenshot).toMatchSnapshot('name.png');
   ```

3. Update snapshots when needed:
   ```bash
   npm run test:e2e:update
   ```

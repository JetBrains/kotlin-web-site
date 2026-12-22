# Add a new case study to kotlinlang.org

## Purpose and scope

This algorithm shows how you add one or more case studies to the website. The work starts with a YouTrack issue. The user gives the issue in the prompt. First, a gate checks the issue data. If the gate passes, you do the build. If the gate fails, you stop.

A typical change has these new files:

- One entry in `data/case-studies/case-studies.yml`.
- One logo SVG in `public/images/case-studies/`.
- One card image preview (PNG) in `public/images/case-studies/`, when it is available.

An internal case study needs one more file: a markdown page under `data/case-studies/<type>/`.

## Input

The user gives the YouTrack issue id in the prompt. You read the case study data from the issue description or from the issue comments. The data has these items:

- The company name and the id (example: `radio-france`). When the issue does not give the id, make the id from the company name. Use kebab-case.
- The type: `multiplatform`, `backend`, or `ai`. You can also give a list of these values. `KMP` in the issue means `multiplatform`.
- The description. You can use Markdown. Put the company name in bold.
- The platforms. Use only these values: `android`, `ios`, `desktop`, `frontend`, `backend`, `compose-multiplatform`. The issue can give the platforms explicitly. When the type is `KMP` and the issue gives no platforms, use `android` and `ios`. `CMP` means `compose-multiplatform`.
- The link. An external story has an absolute URL. An internal story has the path `/case-studies/<id>/`.
- The media. Give a YouTube `videoId` or an image path.
- The signature: name and position.
- The source. This must be a public article, a video, or a quote.
- The name or id of the case study that comes before the new entry in the list. When the issue does not give this item, post a comment on the issue and ask for the position. Then stop.

The issue attachments must have the logo file (SVG). The attachments can also have a card image preview (PNG).

One issue can hold the data for more than one case study. When it does, apply the gate and the build to every case study. Use one branch, one commit, and one PR for all of them.

Some input items are not necessary for every case study. If an item is not available, do not use that field.

## Procedure

### Gate

1. Read the YouTrack issue that the user gives in the prompt. Use the YouTrack MCP tools. Read the issue description and all the comments.
2. Check that the issue includes the company name, the type, and the description. The id is not necessary: when the issue does not give the id, make the id from the company name. Use kebab-case.
3. Check the issue attachments. You must have one logo file. When the logo file is not an SVG file, do not stop: record a warning in step 8.
4. Read `data/case-studies/case-studies.yml`. Check that no entry uses the same id.
5. Check that the issue gives the position: the name or id of the case study that comes before the new entry. When the issue does not give the position, post a comment on the issue and ask for it. Then stop. Do not make a branch. Do not change any file.
6. If a check fails, report the problem and stop. Do not make a branch. Do not change any file. This is also true when only one case study in the issue fails a check.

### Build

The build covers every case study in the issue.

7. Update the local `master` from the remote. Make a new branch from `master`. Give the branch this name: `ktl-XXXX-add-<company-name>-case-study`. When the issue holds more than one case study, use the name `ktl-XXXX-add-case-studies`. `XXXX` is the YouTrack issue number. The branch can already exist, and a PR for it can already be open: this happens when the automation runs again. In that case, do not make a new branch and do not open a second PR. Check out the existing branch and add your changes as new commits on it.
8. Download the logo file from the issue attachments. The attachment can have a different name. Put the file in `public/images/case-studies/`. Give the file this name: `<company-name>-logo.svg`. Every logo file — the main logo, an `alternateLogo`, a carousel logo — goes into `public/images/case-studies/`, with no subfolders. When the issue has a second logo file and an explicit note that it can be used as `alternateLogo`, download that file too. Give it this name: `<company-name>-alternate-logo.svg`. Then check the attachments:
    - When the logo file is not an SVG file, record a warning about it.
    - When the logo is not 64 px in height, scale it, with the same proportions, to a height of 64 px. Record a warning about the scaling.
    - When the logo does not work on a dark background and the issue does not give a second logo file for `alternateLogo`, record a warning about it.
    - Give the recorded warnings in step 16: put them into the PR description and into a comment on the issue. The dark-background warning must ask the user to attach a new logo and to run the workflow again.
9. Download the PNG card image preview from the issue attachments, if it is available. Put the file in `public/images/case-studies/`. Give the file this name: `<company-name>-card-preview.png`. When the preview file is not a PNG file, record a warning about it.
10. Add one new entry to the `items` list in `data/case-studies/case-studies.yml`. Put the new entry after the case study that the input names. Keep the `#---…` divider comments between the entries. Follow `data/schemas/case-studies.json` and the example file `data/case-studies/_case-study.example.yaml`.
11. Use these field rules:
    - `logo` is a list of paths. The list has a maximum of two items.
    - Add `alternateLogo` only when the issue has a second logo file and an explicit note that this file can be used as `alternateLogo`. Without that file and that note, a logo that does not work on a dark background gives a warning (step 8).
    - For an external story, set `isExternal: true` and give the absolute `link`. Use `linkText` for different link text.
    - For an internal story, set `link: /case-studies/<id>/`. The link must end with a slash.
    - `media` has two forms: `type: youtube` with `videoId`, or `type: image` with `path`. For `type: image`, use the path of the card image preview: `/images/case-studies/<company-name>-card-preview.png`.
    - `signature` must have the name and the position together.
    - Add `carousel` only when the issue explicitly asks for it. `carousel: true` puts the case study in the carousel on the `/multiplatform` page. `carousel: {logo, link}` gives a special logo and link for that carousel. Omit `carousel` when the issue does not ask for it.
    - Do not use fields that the schema does not permit.
12. Check the data against the schema.
13. Run `npm run lint`.
14. Make a screenshot of every new case study card, for the PR description:
    - Start the local server on port 3000 (`npm run start`).
    - Write a one-off Playwright script. The repo has `@playwright/test` as a dependency.
    - The script opens `http://localhost:3000/case-studies/`, finds the card of the case study by the company name, and captures the card element with `locator.screenshot()`.
    - Save the PNG as `<company-name>-screenshot.png` in the repository root. Do not commit the PNG.
    - When no tool can upload the PNG to the issue or to the PR, convert the PNG to base64 and attach it through an SVG insertion: a base64 data URI inside an SVG element, in the PR description and in the issue comment.
15. Commit the change. Use this style: `chore(ktl-XXXX): add <company> case study`. When the issue holds more than one case study, use `chore(ktl-XXXX): add case studies`. Follow the repository rules for LLM-written commit messages, comments, and PR text.
16. Push the branch. Open a PR to `master`. When a PR is already open, do not open a second PR. Put the recorded warnings into the PR description. Attach the screenshot to the PR description: upload the PNG when a tool can do it; when no tool can upload it, use the base64 SVG insertion from step 14. When the build recorded warnings, post them as a comment on the issue. The dark-background warning must ask the user to attach a new logo and to run the workflow again.
17. Stop. A human does the review and the merge.

## Never

- Do not merge or approve a PR.
- Do not push to `master`.
- Do not change other entries in `case-studies.yml`.
- Do not use fields that the schema does not permit.
- Do not create an image asset yourself. If the issue attachments do not have the logo file, report this and stop. Two exceptions: you may scale the attached logo to 64 px height (step 8), and you may make the screenshot (step 14).
- Do not wait for interactive input.
- Do not guess the insert position of the new entry. Ask for it in a comment on the issue.
- Do not open a PR when a gate does not pass.

## Failure rule 

If a command fails, report the reason and stop.

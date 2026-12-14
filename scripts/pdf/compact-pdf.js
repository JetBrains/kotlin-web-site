const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const VIVLIOSTYLE_PACKAGE = '@vivliostyle/cli';

function findVivliostylePackage(cliEntryPath) {
  let directory = path.dirname(cliEntryPath);

  while (directory !== path.dirname(directory)) {
    const packageJsonPath = path.join(directory, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      if (packageJson.name === VIVLIOSTYLE_PACKAGE) {
        return directory;
      }
    }
    directory = path.dirname(directory);
  }

  throw new Error(`Could not resolve ${VIVLIOSTYLE_PACKAGE} from its CLI entrypoint.`);
}

function setMinimumPdfVersion(document, minimumVersion) {
  if (document.getVersion() >= minimumVersion) {
    return;
  }

  const trailer = document.getTrailer();
  const catalog = trailer.get('Root');
  const version = document.newName(`${Math.trunc(minimumVersion / 10)}.${minimumVersion % 10}`);

  try {
    catalog.put('Version', version);
  } finally {
    version.destroy();
    catalog.destroy();
    trailer.destroy();
  }
}

async function compactPdf(inputPath, outputPath, rootFolder) {
  const cliLinkPath = path.join(rootFolder, 'node_modules', '.bin', 'vivliostyle');
  if (!fs.existsSync(cliLinkPath)) {
    throw new Error(`Vivliostyle CLI not found: ${cliLinkPath}. Install project dependencies and retry.`);
  }

  const cliEntryPath = fs.realpathSync(cliLinkPath);
  const packageDirectory = findVivliostylePackage(cliEntryPath);
  const mupdfEntryPath = require.resolve('mupdf', { paths: [packageDirectory] });
  const mupdf = await import(pathToFileURL(mupdfEntryPath).href);
  const document = new mupdf.PDFDocument(inputPath);

  try {
    setMinimumPdfVersion(document, 17);
    document.save(outputPath, 'compress,objstms=yes,garbage=1');
  } finally {
    document.destroy();
  }
}

module.exports = { compactPdf };
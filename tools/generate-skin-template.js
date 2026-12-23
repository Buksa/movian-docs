#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const examplesRoot = path.resolve(__dirname, '..', 'docs', 'ui', 'theming', 'examples');

function copyDirectory(source, destination) {
  if (!fs.existsSync(source) || !fs.statSync(source).isDirectory()) {
    throw new Error(`Directory not found: ${source}`);
  }

  const relativeDestination = path.relative(path.resolve(source), path.resolve(destination));
  if (
    relativeDestination === '' ||
    (relativeDestination !== '..' &&
      !relativeDestination.startsWith(`..${path.sep}`) &&
      !path.isAbsolute(relativeDestination))
  ) {
    throw new Error(`Output must not be inside source directory: ${source}`);
  }

  fs.mkdirSync(destination, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      copyDirectory(sourcePath, destinationPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(sourcePath, destinationPath);
    }
  }
}

function parseArgs(args = process.argv.slice(2)) {
  if (args.includes('--help') || args.includes('-h')) {
    return { help: true };
  }
  if (args.length === 0) {
    throw new Error('Missing <skin-name>. Run with --help for usage.');
  }

  const [skinName, ...options] = args;
  if (!/^[a-zA-Z0-9_-]+$/.test(skinName) || skinName.startsWith('-')) {
    throw new Error('Skin name can contain only letters, numbers, hyphens, and underscores.');
  }

  const result = {
    skinName,
    type: 'minimal',
    outputPath: './generated-skins',
    movianSource: null
  };

  for (const option of options) {
    const separator = option.indexOf('=');
    if (separator < 0) {
      throw new Error(`Expected --option=value, got: ${option}`);
    }
    const name = option.slice(0, separator);
    const value = option.slice(separator + 1);
    if (!value) {
      throw new Error(`Missing value for ${name}.`);
    }

    switch (name) {
      case '--type':
        result.type = value;
        break;
      case '--output':
        result.outputPath = value;
        break;
      case '--movian-source':
        result.movianSource = value;
        break;
      default:
        throw new Error(`Unknown option: ${name}`);
    }
  }

  if (!['minimal', 'advanced'].includes(result.type)) {
    throw new Error(`Invalid type "${result.type}". Use minimal or advanced.`);
  }
  if (result.type === 'advanced' && !result.movianSource) {
    throw new Error('Advanced skins need --movian-source=/path/to/movian.');
  }
  if (result.type === 'minimal' && result.movianSource) {
    throw new Error('--movian-source is only used with --type=advanced.');
  }

  return result;
}

function printUsage() {
  console.log(`
Movian Skin Template Generator

Usage:
  node tools/generate-skin-template.js <skin-name> [options]

Options:
  --type=minimal|advanced    Example to copy (default: minimal)
  --output=PATH              Parent directory for the new skin (default: ./generated-skins)
  --movian-source=PATH       Movian source root for an advanced skin; copies glwskins/flat first
  --help, -h                 Show this help message

Examples:
  node tools/generate-skin-template.js my-skin
  node tools/generate-skin-template.js my-skin --type=advanced --movian-source=/path/to/movian
  node tools/generate-skin-template.js my-skin --output=./skins
`);
}

function generateMinimalSkin(skinName, outputPath) {
  const destination = path.join(path.resolve(outputPath), skinName);
  copyDirectory(path.join(examplesRoot, 'minimal-skin'), destination);
  return destination;
}

function generateAdvancedSkin(skinName, outputPath, movianSource) {
  const destination = path.join(path.resolve(outputPath), skinName);
  const flatSkin = path.join(path.resolve(movianSource), 'glwskins', 'flat');

  // The advanced example is an overlay: Flat supplies its universe and shared files.
  copyDirectory(flatSkin, destination);
  copyDirectory(path.join(examplesRoot, 'advanced-skin'), destination);
  return destination;
}

function main(args = process.argv.slice(2)) {
  let options;
  try {
    options = parseArgs(args);
    if (options.help) {
      printUsage();
      return 0;
    }

    const destination = path.join(path.resolve(options.outputPath), options.skinName);
    if (fs.existsSync(destination)) {
      throw new Error(`Output already exists: ${destination}`);
    }

    const generated = options.type === 'minimal'
      ? generateMinimalSkin(options.skinName, options.outputPath)
      : generateAdvancedSkin(options.skinName, options.outputPath, options.movianSource);
    console.log(`Generated ${options.type} skin: ${generated}`);
    return 0;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    return 1;
  }
}

if (require.main === module) {
  process.exitCode = main();
}

module.exports = { copyDirectory, generateMinimalSkin, generateAdvancedSkin, parseArgs };

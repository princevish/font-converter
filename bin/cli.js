#!/usr/bin/env node

const { program } = require('commander');
const path = require('path');
const { convertFont } = require('../src/converter');

program
  .name('font-converter-cli')
  .description('CLI tool to convert WOFF and WOFF2 fonts to TTF format')
  .version('1.0.0');

program
  .command('convert')
  .description('Convert WOFF or WOFF2 font to TTF format')
  .argument('<input>', 'Input font file (WOFF or WOFF2)')
  .option('-o, --output <output>', 'Output TTF file path')
  .option('-v, --verbose', 'Enable verbose logging')
  .action(async (input, options) => {
    try {
      const inputPath = path.resolve(input);
      let outputPath;
      
      if (options.output) {
        outputPath = path.resolve(options.output);
      } else {
        // Generate output filename based on input
        const ext = path.extname(inputPath);
        const baseName = path.basename(inputPath, ext);
        const dir = path.dirname(inputPath);
        outputPath = path.join(dir, `${baseName}.ttf`);
      }

      if (options.verbose) {
        console.log(`Converting: ${inputPath}`);
        console.log(`Output: ${outputPath}`);
      }

      await convertFont(inputPath, outputPath, options.verbose);
      console.log(`✅ Successfully converted to: ${outputPath}`);
    } catch (error) {
      console.error('❌ Conversion failed:', error.message);
      process.exit(1);
    }
  });

program
  .command('batch')
  .description('Convert multiple font files in a directory')
  .argument('<directory>', 'Directory containing WOFF/WOFF2 files')
  .option('-o, --output-dir <dir>', 'Output directory for TTF files')
  .option('-r, --recursive', 'Search subdirectories recursively')
  .option('-v, --verbose', 'Enable verbose logging')
  .action(async (directory, options) => {
    try {
      const { batchConvert } = require('../src/converter');
      const inputDir = path.resolve(directory);
      const outputDir = options.outputDir ? path.resolve(options.outputDir) : inputDir;
      
      if (options.verbose) {
        console.log(`Batch converting from: ${inputDir}`);
        console.log(`Output directory: ${outputDir}`);
        if (options.recursive) {
          console.log('Recursive mode: searching subdirectories');
        }
      }

      const results = await batchConvert(inputDir, outputDir, options.verbose, options.recursive);
      console.log(`✅ Successfully converted ${results.success} files`);
      if (results.failed > 0) {
        console.log(`⚠️  Failed to convert ${results.failed} files`);
      }
    } catch (error) {
      console.error('❌ Batch conversion failed:', error.message);
      process.exit(1);
    }
  });

program.parse();
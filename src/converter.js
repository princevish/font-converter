const fs = require('fs').promises;
const path = require('path');
const fontkit = require('fontkit');
const wawoff2 = require('wawoff2');
const { validateConversionInputs, validateBatchInputs } = require('./validator');

/**
 * Convert WOFF buffer to TTF buffer
 * @param {Buffer} woffBuffer - Input WOFF buffer
 * @returns {Buffer} TTF buffer
 */
function woffToTtf(woffBuffer) {
  // WOFF format consists of a header followed by compressed table data
  // We need to decompress the WOFF format to get the original TTF data
  
  // Read WOFF header
  const signature = woffBuffer.readUInt32BE(0);
  if (signature !== 0x774F4646) { // 'wOFF'
    throw new Error('Invalid WOFF file signature');
  }
  
  const flavor = woffBuffer.readUInt32BE(4);
  const length = woffBuffer.readUInt32BE(8);
  const numTables = woffBuffer.readUInt16BE(12);
  const reserved = woffBuffer.readUInt16BE(14);
  const totalSfntSize = woffBuffer.readUInt32BE(16);
  
  // Create TTF header
  const ttfBuffer = Buffer.alloc(totalSfntSize);
  
  // Write TTF header
  ttfBuffer.writeUInt32BE(flavor, 0); // sfnt version
  ttfBuffer.writeUInt16BE(numTables, 4); // numTables
  
  // Calculate searchRange, entrySelector, rangeShift
  let searchRange = 1;
  let entrySelector = 0;
  while (searchRange * 2 <= numTables) {
    searchRange *= 2;
    entrySelector++;
  }
  searchRange *= 16;
  const rangeShift = numTables * 16 - searchRange;
  
  ttfBuffer.writeUInt16BE(searchRange, 6);
  ttfBuffer.writeUInt16BE(entrySelector, 8);
  ttfBuffer.writeUInt16BE(rangeShift, 10);
  
  // Read table directory
  let woffOffset = 44; // After WOFF header
  let ttfTableDirOffset = 12; // After TTF header
  let ttfDataOffset = 12 + numTables * 16; // After table directory
  
  for (let i = 0; i < numTables; i++) {
    const tag = woffBuffer.readUInt32BE(woffOffset);
    const offset = woffBuffer.readUInt32BE(woffOffset + 4);
    const compLength = woffBuffer.readUInt32BE(woffOffset + 8);
    const origLength = woffBuffer.readUInt32BE(woffOffset + 12);
    const origChecksum = woffBuffer.readUInt32BE(woffOffset + 16);
    
    // Write table directory entry
    ttfBuffer.writeUInt32BE(tag, ttfTableDirOffset);
    ttfBuffer.writeUInt32BE(origChecksum, ttfTableDirOffset + 4);
    ttfBuffer.writeUInt32BE(ttfDataOffset, ttfTableDirOffset + 8);
    ttfBuffer.writeUInt32BE(origLength, ttfTableDirOffset + 12);
    
    // Decompress table data
    const compressedData = woffBuffer.slice(offset, offset + compLength);
    let tableData;
    
    if (compLength === origLength) {
      // Not compressed
      tableData = compressedData;
    } else {
      // Compressed with zlib
      const zlib = require('zlib');
      tableData = zlib.inflateSync(compressedData);
    }
    
    // Copy table data
    tableData.copy(ttfBuffer, ttfDataOffset);
    
    // Pad to 4-byte boundary
    const padding = (4 - (origLength % 4)) % 4;
    ttfDataOffset += origLength + padding;
    
    woffOffset += 20;
    ttfTableDirOffset += 16;
  }
  
  return ttfBuffer;
}

/**
 * Convert WOFF2 buffer to TTF buffer
 * @param {Buffer} woff2Buffer - Input WOFF2 buffer
 * @returns {Buffer} TTF buffer
 */
async function woff2ToTtf(woff2Buffer) {
  try {
    // Use the wawoff2 library to decompress
    const ttfBuffer = await wawoff2.decompress(woff2Buffer);
    return Buffer.from(ttfBuffer);
  } catch (error) {
    throw new Error(`WOFF2 decompression failed: ${error.message}`);
  }
}

/**
 * Detect font format from file extension and buffer
 * @param {string} filePath - Path to the font file
 * @param {Buffer} buffer - Font file buffer
 * @returns {string} Font format ('woff', 'woff2', 'ttf', 'unknown')
 */
function detectFontFormat(filePath, buffer) {
  const ext = path.extname(filePath).toLowerCase();
  
  // Check by extension first
  if (ext === '.woff') return 'woff';
  if (ext === '.woff2') return 'woff2';
  if (ext === '.ttf') return 'ttf';
  
  // Check by magic bytes
  if (buffer.length >= 4) {
    const signature = buffer.readUInt32BE(0);
    if (signature === 0x774F4646) return 'woff'; // 'wOFF'
    if (signature === 0x774F4632) return 'woff2'; // 'wOF2'
    if (signature === 0x00010000 || signature === 0x74727565) return 'ttf'; // TTF signatures
  }
  
  return 'unknown';
}

/**
 * Convert a font file to TTF format
 * @param {string} inputPath - Path to input font file
 * @param {string} outputPath - Path to output TTF file
 * @param {boolean} verbose - Enable verbose logging
 */
async function convertFont(inputPath, outputPath, verbose = false) {
  try {
    // Validate inputs comprehensively
    const validation = await validateConversionInputs(inputPath, outputPath);
    const { inputBuffer, format } = validation;
    
    if (verbose) {
      console.log(`Detected format: ${format}`);
      console.log(`Input file size: ${inputBuffer.length} bytes`);
    }
    
    let ttfBuffer;
    
    switch (format) {
      case 'woff':
        if (verbose) console.log('Converting WOFF to TTF...');
        ttfBuffer = woffToTtf(inputBuffer);
        break;
        
      case 'woff2':
        if (verbose) console.log('Converting WOFF2 to TTF...');
        ttfBuffer = await woff2ToTtf(inputBuffer);
        break;
        
      default:
        throw new Error(`Unsupported font format: ${format}`);
    }
    
    // Validate the converted TTF using fontkit
    try {
      const font = fontkit.create(ttfBuffer);
      if (verbose) {
        console.log(`Font family: ${font.familyName}`);
        console.log(`Font style: ${font.subfamilyName}`);
        console.log(`Number of glyphs: ${font.numGlyphs}`);
      }
    } catch (validationError) {
      console.warn('Warning: TTF validation failed, but file will still be saved');
    }
    
    // Write TTF file
    await fs.writeFile(validation.outputPath, ttfBuffer);
    
    if (verbose) {
      console.log(`Output file size: ${ttfBuffer.length} bytes`);
    }
    
  } catch (error) {
    throw new Error(`Font conversion failed: ${error.message}`);
  }
}

/**
 * Find font files recursively in directory
 * @param {string} dir - Directory to search
 * @param {boolean} recursive - Whether to search recursively
 * @returns {Array} Array of font file objects with path and name
 */
async function findFontFiles(dir, recursive = false) {
  const fontFiles = [];
  
  async function scanDirectory(currentDir, relativePath = '') {
    const files = await fs.readdir(currentDir, { withFileTypes: true });
    
    for (const file of files) {
      const fullPath = path.join(currentDir, file.name);
      const relativeFilePath = path.join(relativePath, file.name);
      
      if (file.isDirectory() && recursive) {
        await scanDirectory(fullPath, relativeFilePath);
      } else if (file.isFile()) {
        const ext = path.extname(file.name).toLowerCase();
        if (ext === '.woff' || ext === '.woff2') {
          fontFiles.push({
            fullPath,
            relativePath: relativeFilePath,
            name: file.name,
            directory: currentDir
          });
        }
      }
    }
  }
  
  await scanDirectory(dir);
  return fontFiles;
}

/**
 * Batch convert fonts in a directory
 * @param {string} inputDir - Input directory path
 * @param {string} outputDir - Output directory path
 * @param {boolean} verbose - Enable verbose logging
 * @param {boolean} recursive - Search subdirectories recursively
 * @returns {Object} Results with success and failed counts
 */
async function batchConvert(inputDir, outputDir, verbose = false, recursive = false) {
  try {
    // Validate inputs comprehensively
    const validation = await validateBatchInputs(inputDir, outputDir);
    
    // Find font files (recursively if specified)
    const fontFiles = await findFontFiles(validation.inputDir, recursive);
    
    if (fontFiles.length === 0) {
      const searchMode = recursive ? 'recursively' : 'in directory';
      throw new Error(`No WOFF or WOFF2 files found ${searchMode}: ${validation.inputDir}`);
    }
    
    if (verbose) {
      console.log(`Found ${fontFiles.length} font files to convert`);
      if (recursive) {
        console.log('Files found in subdirectories:');
        fontFiles.forEach(file => {
          console.log(`  ${file.relativePath}`);
        });
      }
    }
    
    let success = 0;
    let failed = 0;
    
    for (const fontFile of fontFiles) {
      try {
        const baseName = path.basename(fontFile.name, path.extname(fontFile.name));
        let outputPath;
        
        if (recursive) {
          // Maintain directory structure in output
          const relativeDirPath = path.dirname(fontFile.relativePath);
          const outputSubDir = path.join(validation.outputDir, relativeDirPath);
          await fs.mkdir(outputSubDir, { recursive: true });
          outputPath = path.join(outputSubDir, `${baseName}.ttf`);
        } else {
          outputPath = path.join(validation.outputDir, `${baseName}.ttf`);
        }
        
        if (verbose) {
          console.log(`Converting: ${fontFile.relativePath}`);
        }
        
        await convertFont(fontFile.fullPath, outputPath, false);
        success++;
        
        if (verbose) {
          const outputRelative = path.relative(validation.outputDir, outputPath);
          console.log(`✅ ${fontFile.relativePath} -> ${outputRelative}`);
        }
      } catch (error) {
        failed++;
        console.error(`❌ Failed to convert ${fontFile.relativePath}: ${error.message}`);
      }
    }
    
    return { success, failed };
    
  } catch (error) {
    throw new Error(`Batch conversion failed: ${error.message}`);
  }
}

module.exports = {
  convertFont,
  batchConvert,
  detectFontFormat,
  woffToTtf,
  woff2ToTtf,
  findFontFiles
};
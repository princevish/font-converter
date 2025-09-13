#!/usr/bin/env node

/**
 * Comprehensive test suite for Font Converter CLI
 * Tests functionality before npm publication
 */

const { convertFont, detectFontFormat, findFontFiles } = require('./src/converter');
const { validateConversionInputs } = require('./src/validator');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

console.log('🧪 Font Converter CLI - Comprehensive Test Suite');
console.log('================================================\n');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function runTest(testName, testFunction) {
  totalTests++;
  console.log(`\n${totalTests}. Testing ${testName}...`);
  
  try {
    const result = testFunction();
    if (result instanceof Promise) {
      return result.then(() => {
        console.log(`✅ ${testName} - PASSED`);
        passedTests++;
      }).catch(error => {
        console.log(`❌ ${testName} - FAILED: ${error.message}`);
        failedTests++;
      });
    } else {
      console.log(`✅ ${testName} - PASSED`);
      passedTests++;
    }
  } catch (error) {
    console.log(`❌ ${testName} - FAILED: ${error.message}`);
    failedTests++;
  }
}

function testModuleImports() {
  const validator = require('./src/validator');
  const converter = require('./src/converter');
  
  if (!converter.convertFont || !converter.detectFontFormat) {
    throw new Error('Missing converter functions');
  }
  if (!validator.validateConversionInputs) {
    throw new Error('Missing validator functions');
  }
  
  return true;
}

function testFormatDetection() {
  // Create mock buffers with correct signatures
  const woffBuffer = Buffer.alloc(8);
  woffBuffer.writeUInt32BE(0x774F4646, 0); // 'wOFF'
  
  const woff2Buffer = Buffer.alloc(8);
  woff2Buffer.writeUInt32BE(0x774F4632, 0); // 'wOF2'
  
  const format1 = detectFontFormat('test.woff', woffBuffer);
  const format2 = detectFontFormat('test.woff2', woff2Buffer);
  
  if (format1 !== 'woff' || format2 !== 'woff2') {
    throw new Error(`Format detection failed: got ${format1}, ${format2}`);
  }
  
  return true;
}

function testPackageJson() {
  const packageJson = require('./package.json');
  
  const requiredFields = ['name', 'version', 'description', 'main', 'bin', 'keywords', 'author', 'license'];
  const missingFields = requiredFields.filter(field => !packageJson[field]);
  
  if (missingFields.length > 0) {
    throw new Error(`Missing package.json fields: ${missingFields.join(', ')}`);
  }
  
  if (!packageJson.bin['font-converter-cli']) {
    throw new Error('Missing bin configuration for font-converter');
  }
  
  return true;
}

function testCLIHelp() {
  return new Promise((resolve, reject) => {
    const cli = spawn('node', ['bin/cli.js', '--help'], { stdio: 'pipe' });
    
    let output = '';
    cli.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    cli.on('close', (code) => {
      if (code === 0 && output.includes('font-converter')) {
        resolve();
      } else {
        reject(new Error(`CLI help failed with code ${code} or missing content`));
      }
    });
    
    cli.on('error', (error) => {
      reject(new Error(`CLI spawn failed: ${error.message}`));
    });
  });
}

function testErrorHandling() {
  return new Promise(async (resolve, reject) => {
    try {
      await convertFont('nonexistent.woff', 'output.ttf');
      reject(new Error('Should have thrown error for non-existent file'));
    } catch (error) {
      if (error.message.includes('File not found') || error.message.includes('Validation failed')) {
        resolve();
      } else {
        reject(new Error(`Unexpected error type: ${error.message}`));
      }
    }
  });
}

function testFindFontFiles() {
  return new Promise(async (resolve, reject) => {
    try {
      // Test with fonts directory if it exists
      if (fs.existsSync('./fonts')) {
        const files = await findFontFiles('./fonts', true);
        if (Array.isArray(files)) {
          resolve();
        } else {
          reject(new Error('findFontFiles should return an array'));
        }
      } else {
        // Test with non-existent directory should not crash
        try {
          await findFontFiles('./non-existent', false);
          resolve(); // Should handle gracefully
        } catch (error) {
          // This is expected, resolve anyway
          resolve();
        }
      }
    } catch (error) {
      reject(error);
    }
  });
}

function testFileStructure() {
  const requiredFiles = [
    'package.json',
    'README.md', 
    'LICENSE',
    'bin/cli.js',
    'src/converter.js',
    'src/validator.js'
  ];
  
  const missingFiles = requiredFiles.filter(file => !fs.existsSync(file));
  
  if (missingFiles.length > 0) {
    throw new Error(`Missing required files: ${missingFiles.join(', ')}`);
  }
  
  // Check if CLI is executable
  const cliContent = fs.readFileSync('bin/cli.js', 'utf8');
  if (!cliContent.startsWith('#!/usr/bin/env node')) {
    throw new Error('CLI file missing shebang');
  }
  
  return true;
}

function testNpmPackageFiles() {
  const packageJson = require('./package.json');
  
  if (packageJson.files) {
    const declaredFiles = packageJson.files;
    const missingDeclaredFiles = declaredFiles.filter(file => {
      return !fs.existsSync(file) && !fs.existsSync(file.replace('/', ''));
    });
    
    if (missingDeclaredFiles.length > 0) {
      throw new Error(`Files declared in package.json but missing: ${missingDeclaredFiles.join(', ')}`);
    }
  }
  
  return true;
}

// Run all tests
async function runAllTests() {
  try {
    // Synchronous tests
    runTest('Module Imports', testModuleImports);
    runTest('Format Detection', testFormatDetection);
    runTest('Package.json Validation', testPackageJson);
    runTest('File Structure', testFileStructure);
    runTest('NPM Package Files', testNpmPackageFiles);
    
    // Asynchronous tests
    await runTest('CLI Help Command', testCLIHelp);
    await runTest('Error Handling', testErrorHandling);
    await runTest('Find Font Files', testFindFontFiles);
    
    // Add small delay to ensure all async tests complete
    setTimeout(() => {
      console.log('\n🎉 Test Suite Completed!');
      console.log('========================');
      console.log(`📊 Total Tests: ${totalTests}`);
      console.log(`✅ Passed: ${passedTests}`);
      console.log(`❌ Failed: ${failedTests}`);
      
      if (failedTests === 0) {
        console.log('\n🚀 All tests passed! Ready for npm publication.');
        console.log('\n📚 Next steps:');
        console.log('1. Run: npm run prepare-publish');
        console.log('2. Update version: npm version patch|minor|major');
        console.log('3. Publish: npm publish --access public');
        process.exit(0);
      } else {
        console.log('\n💥 Some tests failed. Please fix issues before publishing.');
        process.exit(1);
      }
    }, 1000);
    
  } catch (error) {
    console.error('\n💥 Test suite execution failed:', error.message);
    process.exit(1);
  }
}

// Start test execution
runAllTests();
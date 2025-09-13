#!/usr/bin/env node

/**
 * Pre-publish script to prepare the package for npm publication
 * This script performs various checks and validations before publishing
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Preparing Font Converter CLI for npm publication...\n');

// Check Node.js version
const nodeVersion = process.version;
const requiredVersion = 'v14.0.0';
console.log(`📋 Node.js version: ${nodeVersion}`);
if (nodeVersion < requiredVersion) {
  console.error(`❌ Node.js ${requiredVersion} or higher is required`);
  process.exit(1);
}

// Check package.json
console.log('📦 Validating package.json...');
try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  
  // Required fields
  const requiredFields = ['name', 'version', 'description', 'main', 'bin', 'keywords', 'author', 'license', 'repository'];
  const missingFields = requiredFields.filter(field => !packageJson[field]);
  
  if (missingFields.length > 0) {
    console.error(`❌ Missing required fields in package.json: ${missingFields.join(', ')}`);
    process.exit(1);
  }
  
  // Check if name is scoped (recommended for npm packages)
  if (!packageJson.name.startsWith('@')) {
    console.warn('⚠️  Package name is not scoped. Consider using @princevish/package-name format');
  }
  
  console.log(`✅ Package: ${packageJson.name}@${packageJson.version}`);
  
} catch (error) {
  console.error('❌ Invalid package.json:', error.message);
  process.exit(1);
}

// Check required files
console.log('📁 Checking required files...');
const requiredFiles = ['README.md', 'LICENSE', 'CHANGELOG.md', 'bin/cli.js', 'src/converter.js'];
const missingFiles = requiredFiles.filter(file => !fs.existsSync(file));

if (missingFiles.length > 0) {
  console.error(`❌ Missing required files: ${missingFiles.join(', ')}`);
  process.exit(1);
}
console.log('✅ All required files present');

// Run tests
console.log('🧪 Running tests...');
try {
  execSync('npm test', { stdio: 'inherit' });
  console.log('✅ All tests passed');
} catch (error) {
  console.error('❌ Tests failed');
  process.exit(1);
}

// Check dependencies
console.log('📦 Checking dependencies...');
try {
  execSync('npm audit --audit-level=moderate', { stdio: 'pipe' });
  console.log('✅ No security vulnerabilities found');
} catch (error) {
  console.warn('⚠️  Security vulnerabilities detected. Run "npm audit fix" to resolve');
}

// Validate CLI functionality
console.log('🔧 Validating CLI functionality...');
try {
  const helpOutput = execSync('node bin/cli.js --help', { encoding: 'utf8' });
  if (!helpOutput.includes('font-converter')) {
    throw new Error('CLI help output seems incorrect');
  }
  console.log('✅ CLI functionality validated');
} catch (error) {
  console.error('❌ CLI validation failed:', error.message);
  process.exit(1);
}

// Check git status
console.log('📝 Checking git status...');
try {
  const gitStatus = execSync('git status --porcelain', { encoding: 'utf8' });
  if (gitStatus.trim()) {
    console.warn('⚠️  You have uncommitted changes:');
    console.warn(gitStatus);
    console.warn('Consider committing changes before publishing');
  } else {
    console.log('✅ Working directory clean');
  }
} catch (error) {
  console.warn('⚠️  Not a git repository or git not available');
}

// Final checklist
console.log('\n📋 Pre-publish checklist:');
console.log('✅ Package.json validated');
console.log('✅ Required files present');
console.log('✅ Tests passing');
console.log('✅ CLI functionality verified');
console.log('✅ Dependencies checked');

console.log('\n🎯 Ready for publication!');
console.log('\n📚 Next steps:');
console.log('1. Update version: npm version patch|minor|major');
console.log('2. Create git tag: git tag v1.0.0');
console.log('3. Push changes: git push && git push --tags');
console.log('4. Publish to npm: npm publish --access public');
console.log('5. Verify installation: npm install -g @princevish/font-converter-cli');

console.log('\n💡 Tips:');
console.log('- Use "npm publish --dry-run" to test before actual publishing');
console.log('- Check your npm auth: npm whoami');
console.log('- For scoped packages, use: npm publish --access public');

console.log('\n🎉 Good luck with your npm package publication!');
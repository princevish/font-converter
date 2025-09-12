# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-12-09

### Added
- Initial release of Font Converter CLI
- Support for WOFF to TTF conversion
- Support for WOFF2 to TTF conversion using wawoff2 library
- Single file conversion with `convert` command
- Batch directory conversion with `batch` command
- **Recursive directory scanning** with `--recursive` flag
- Directory structure preservation in output
- Comprehensive file validation and error handling
- Verbose logging option with `--verbose` flag
- Font validation using FontKit library
- Cross-platform support (Windows, macOS, Linux)
- Command-line help system
- File size constraints (100 bytes - 50MB)
- Format signature validation
- Path sanitization for security
- Exit codes for automation integration

### Technical Details
- Uses commander.js for CLI argument parsing
- FontKit integration for font validation and metadata extraction
- wawoff2 library for high-performance WOFF2 decompression
- Custom WOFF decompression using zlib
- Comprehensive error handling with detailed messages
- Memory-optimized processing for large font collections

### Documentation
- Complete README with usage examples
- CLI help system with command-specific guidance
- Examples directory with sample scripts
- Troubleshooting guide for common issues
- Technical documentation of conversion algorithms

## [Unreleased]

### Planned
- GUI version with Electron
- Watch mode for automatic conversion
- Configuration files support (JSON/YAML)
- Plugin system for custom pipelines
- Font optimization and subsetting
- Metadata preservation
- Progress bar for large batches
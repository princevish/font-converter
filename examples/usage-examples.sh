#!/bin/bash

# Font Converter CLI Examples
# This script demonstrates various usage scenarios

echo "=== Font Converter CLI Examples ==="
echo ""

# Example 1: Single file conversion
echo "1. Converting a single WOFF file:"
echo "   font-converter convert example.woff"
echo ""

# Example 2: Single file with custom output
echo "2. Converting with custom output path:"
echo "   font-converter convert example.woff -o ./output/converted.ttf"
echo ""

# Example 3: WOFF2 conversion with verbose output
echo "3. Converting WOFF2 with verbose logging:"
echo "   font-converter convert example.woff2 --verbose"
echo ""

# Example 4: Batch conversion
echo "4. Batch converting all fonts in a directory:"
echo "   font-converter batch ./font-directory"
echo ""

# Example 5: Batch conversion with output directory
echo "5. Batch conversion with custom output directory:"
echo "   font-converter batch ./source-fonts -o ./converted-fonts"
echo ""

# Example 6: Get help
echo "6. Display help information:"
echo "   font-converter --help"
echo "   font-converter convert --help"
echo "   font-converter batch --help"
echo ""

# Example 7: Check version
echo "7. Check version:"
echo "   font-converter --version"
echo ""

echo "=== Common Use Cases ==="
echo ""

echo "Web Font Migration:"
echo "  # Convert all web fonts to TTF for desktop use"
echo "  font-converter batch ./web-assets/fonts -o ./desktop-fonts --verbose"
echo ""

echo "Development Workflow:"
echo "  # Convert downloaded web fonts for local development"
echo "  font-converter convert downloaded-font.woff2 -o ./src/assets/fonts/font.ttf"
echo ""

echo "Font Library Conversion:"
echo "  # Convert entire font library"
echo "  for dir in ./font-collections/*/; do"
echo "    font-converter batch \"\$dir\" -o \"./ttf-fonts/\$(basename \"\$dir\")\""
echo "  done"
echo ""

echo "=== Error Examples ==="
echo ""

echo "File not found:"
echo "  font-converter convert nonexistent.woff"
echo "  # Output: ❌ Conversion failed: Validation failed: File not found: nonexistent.woff"
echo ""

echo "Invalid format:"
echo "  font-converter convert image.png"
echo "  # Output: ❌ Conversion failed: Validation failed: Unsupported file extension: .png"
echo ""

echo "Permission denied:"
echo "  font-converter convert font.woff -o /system/fonts/font.ttf"
echo "  # Output: ❌ Conversion failed: Validation failed: Permission denied: cannot write to /system/fonts/"
echo ""
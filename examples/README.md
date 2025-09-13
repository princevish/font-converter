# Font Converter Examples

This directory contains examples and sample scripts for using the Font Converter CLI.

## Files

- `usage-examples.sh` - Shell script with various usage examples
- `README.md` - This file

## Running Examples

### View Examples
```bash
# View all examples
cat examples/usage-examples.sh

# Run the examples script (displays commands, doesn't execute them)
bash examples/usage-examples.sh
```

### Test with Sample Fonts

To test the converter, you'll need some sample WOFF or WOFF2 files. You can:

1. **Download from Google Fonts:**
   ```bash
   # Download a font from Google Fonts (they serve WOFF2)
   curl -o font.woff2 "https://fonts.gstatic.com/s/opensans/v40/memSYaGs126MiZpBA-UvWbX2vVnXBbObj2OVZyOOSr4dVJWUgsg-1x4gaVQUwaEQbjB_mQ.woff2"
   ```

2. **Use existing web fonts** from your projects

3. **Convert online TTF to WOFF/WOFF2** first, then test conversion back

### Quick Test

```bash
# If you have a WOFF or WOFF2 file
font-converter-cli convert your-font.woff --verbose

# For batch testing
mkdir test-fonts
# Put your WOFF/WOFF2 files in test-fonts/
font-converter-cli batch test-fonts --verbose
```

## Example Outputs

### Successful Conversion
```
$ font-converter-cli convert OpenSans-Regular.woff --verbose
Detected format: woff
Input file size: 23456 bytes
Converting WOFF to TTF...
Font family: Open Sans
Font style: Regular
Number of glyphs: 937
Output file size: 45678 bytes
✅ Successfully converted to: OpenSans-Regular.ttf
```

### Batch Conversion
```
$ font-converter-cli batch ./fonts --verbose
Found 3 font files to convert
Converting: font1.woff
✅ font1.woff -> font1.ttf
Converting: font2.woff2
✅ font2.woff2 -> font2.ttf
Converting: font3.woff
✅ font3.woff -> font3.ttf
✅ Successfully converted 3 files
```

### Error Example
```
$ font-converter-cli convert invalid.txt
❌ Conversion failed: Validation failed: Unsupported file extension: .txt. Supported formats: .woff, .woff2
```
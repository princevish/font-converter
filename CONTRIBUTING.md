# Contributing to Font Converter CLI

Thank you for your interest in contributing to Font Converter CLI! This document provides guidelines and information for contributors.

## Code of Conduct

This project adheres to a code of conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to the project maintainers.

## How to Contribute

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When you create a bug report, please include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples** with sample files if possible
- **Describe the behavior you observed** and what you expected
- **Include screenshots** if applicable
- **Specify your environment**: OS, Node.js version, npm version
- **Include relevant logs** with `--verbose` output

### Suggesting Enhancements

Enhancement suggestions are welcome! Please provide:

- **Use a clear and descriptive title**
- **Provide a detailed description** of the suggested enhancement
- **Explain why this enhancement would be useful**
- **List any alternatives you've considered**
- **Include mockups or examples** if applicable

### Development Setup

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/yourusername/font-converter-cli.git
   cd font-converter-cli
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run tests**
   ```bash
   npm test
   ```

4. **Test the CLI locally**
   ```bash
   node bin/cli.js --help
   node bin/cli.js convert --help
   node bin/cli.js batch --help
   ```

### Development Guidelines

#### Code Style
- Use consistent indentation (2 spaces)
- Follow existing naming conventions
- Add comments for complex logic
- Use meaningful variable and function names
- Follow JSDoc standards for documentation

#### Testing
- Add tests for new functionality
- Ensure existing tests pass
- Test on multiple platforms if possible
- Include edge cases in tests
- Test with various font files

#### Documentation
- Update README.md for new features
- Add examples for new functionality
- Update CLI help text
- Document breaking changes
- Include JSDoc comments for functions

### Pull Request Process

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Write clean, tested code
   - Follow the style guidelines
   - Update documentation

3. **Test thoroughly**
   ```bash
   npm test
   # Test with various font files
   # Test on different operating systems if possible
   ```

4. **Commit with clear messages**
   ```bash
   git commit -m "feat: add support for OTF conversion"
   git commit -m "fix: handle corrupted WOFF2 files gracefully"
   git commit -m "docs: update README with new examples"
   ```

5. **Push and create pull request**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Pull request checklist**
   - [ ] Tests pass
   - [ ] Documentation updated
   - [ ] CHANGELOG.md updated (if applicable)
   - [ ] No breaking changes (or clearly documented)
   - [ ] Code follows style guidelines

### Commit Message Format

Use conventional commits format:

- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or fixing tests
- `chore:` - Maintenance tasks

Examples:
```
feat: add recursive directory scanning
fix: handle WOFF2 decompression errors
docs: update installation instructions
test: add tests for batch conversion
```

### Areas for Contribution

We welcome contributions in these areas:

#### High Priority
- 🐛 **Bug fixes** - Fix conversion issues
- 📝 **Documentation** - Improve guides and examples
- 🧪 **Testing** - Add test coverage
- 🌍 **Cross-platform** - Ensure compatibility

#### Medium Priority
- ⚡ **Performance** - Optimize conversion speed
- 🎨 **UX Improvements** - Better error messages
- 📦 **Dependencies** - Update and maintain deps
- 🔒 **Security** - Path validation and sanitization

#### Future Features
- 🖥️ **GUI Version** - Electron desktop app
- 👀 **Watch Mode** - Auto-convert on file changes
- ⚙️ **Configuration** - Config file support
- 🔌 **Plugins** - Extensible architecture

### Getting Help

- **Documentation**: Check README.md and examples/
- **Issues**: Search existing issues for solutions
- **Discussions**: Start a discussion for questions
- **CLI Help**: Use `--help` flag with commands

### Recognition

Contributors will be recognized in:
- CHANGELOG.md for significant contributions
- README.md contributors section
- GitHub contributors graph
- Release notes for major features

Thank you for contributing to Font Converter CLI! 🚀
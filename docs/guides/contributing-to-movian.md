# Contributing to Movian

Guide for contributing to the Movian project.

## Ways to Contribute

- Report bugs
- Suggest features
- Write documentation
- Submit code patches
- Create plugins
- Test releases
- Help other users

## Getting Started

### Fork Repository

```bash
git clone -b movian6 https://github.com/YOUR_USERNAME/movian.git   # your GitHub fork of Buksa/movian
cd movian
```

### Build from Source

See [Build System](../installation/build-system.md) for platform-specific instructions.

### Create Branch

```bash
git checkout -b feature/my-feature movian6
```

## Code Contributions

### Coding Standards

- Follow existing code style
- Add comments for complex logic
- Write clear commit messages
- Test your changes

### Commit Messages

```
Short summary (50 chars or less)

Detailed explanation if needed. Wrap at 72 characters.

- Bullet points for multiple changes
- Reference issues: Fixes #123
```

### Pull Requests

1. Push branch to your fork
2. Create pull request on GitHub
3. Describe changes clearly
4. Wait for review
5. Address feedback

## Documentation

### Writing Docs

- Use clear, concise language
- Include code examples
- Test examples work
- Follow existing format

### Documentation Structure

See [Documentation Standards](../meta/documentation-standards.md).

## Testing

CI does not build Movian. It checks plugin API metadata
(`python3 support/devtools/metadata/gen.py --check` and
`python3 -m unittest discover -s tests/tooling/metadata -v`), GLW geometry unit
tests, and whitespace with `git diff --check`.

- Test on multiple platforms
- Test edge cases
- Verify no regressions
- Update tests if needed

## Community

- Be respectful
- Help others
- Share knowledge

## See Also

- [Development Setup](development-setup.md)
- [Build System](../installation/build-system.md)
- [Architecture Overview](../architecture/overview.md)

# Contributing Guide

## Development Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd aoi-creation
```

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

4. **Run tests**
```bash
npm run test:e2e
```

## Code Style

- **TypeScript** for all source files
- **Tailwind CSS** for styling (no inline styles)
- **ESLint** for linting
- **Prettier** for formatting (coming soon)

## Component Guidelines

1. **Use functional components** with hooks
2. **TypeScript interfaces** for all props
3. **Descriptive names** (e.g., `AOIPanel`, not `Panel`)
4. **Single responsibility** - one concern per component

## Testing Guidelines

1. **Test user workflows**, not implementation
2. **Focus on critical paths**
3. **Use descriptive test names**
4. **Add comments explaining test strategy**

Example:
```typescript
test('should allow user to draw and save AOI', async ({ page }) => {
  // Setup
  await page.goto('/');
  
  // Action
  await page.click('.draw-polygon-button');
  // ... draw polygon
  
  // Assert
  expect(await page.locator('.aoi-list').count()).toBe(1);
});
```

## Git Workflow

1. **Create feature branch**
```bash
git checkout -b feature/your-feature-name
```

2. **Make changes and commit**
```bash
git add .
git commit -m "feat: add geocoding search functionality"
```

3. **Push and create PR**
```bash
git push origin feature/your-feature-name
```

## Commit Message Format

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting)
- `refactor:` Code refactoring
- `test:` Adding or updating tests
- `chore:` Build process or auxiliary tool changes

## Pull Request Process

1. **Update tests** for new features
2. **Update documentation** (README, comments)
3. **Ensure build passes** (`npm run build`)
4. **Request review** from maintainers

## Questions?

Open an issue or contact the development team.

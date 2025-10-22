# Contributing to mHYPER Risk Dashboard

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/yourusername/mhyper-risk-dashboard.git
   cd mhyper-risk-dashboard
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Create a branch** for your feature:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Workflow

### Code Style

- **React**: Functional components with hooks (no class components)
- **Naming**:
  - Components: PascalCase (e.g., `MetricCard.jsx`)
  - Hooks: camelCase with `use` prefix (e.g., `useMetrics.js`)
  - Utils: camelCase (e.g., `riskCalculator.js`)
- **Styling**: Tailwind CSS utility classes (avoid custom CSS)
- **Comments**: JSDoc format for functions
- **Imports**: Group by external, internal, then styles

### Example Component Structure

```jsx
import { useState, useEffect } from 'react';
import { someUtil } from '../utils/helpers';

/**
 * Brief component description
 * @param {Object} props - Component props
 * @param {string} props.title - Title text
 */
export default function MyComponent({ title }) {
  const [state, setState] = useState(initialValue);

  useEffect(() => {
    // Effect logic
  }, [dependencies]);

  return <div className="tailwind-classes">{/* JSX */}</div>;
}
```

### Linting

Run before committing:

```bash
npm run lint
```

Fix auto-fixable issues:

```bash
npm run lint -- --fix
```

## Areas for Contribution

### 🐛 Bug Fixes

- Check [GitHub Issues](https://github.com/yourusername/mhyper-risk-dashboard/issues) for `bug` label
- Reproduce the bug locally
- Add tests if applicable
- Submit PR with clear description

### ✨ New Features

- Open an issue first to discuss the feature
- Follow the existing code structure
- Add documentation in README
- Update CHANGELOG (if exists)

### 📊 New Metrics

To add a new metric:

1. **Add API fetch function** in `src/utils/api.js`:

   ```javascript
   export async function fetchNewMetric() {
     return retryFetch(async () => {
       const response = await axios.get('api-endpoint');
       return processedData;
     });
   }
   ```

2. **Add threshold configuration** in `src/utils/riskCalculator.js`:

   ```javascript
   export const THRESHOLDS = {
     // ... existing
     newMetric: {
       green: { max: 50 },
       yellow: { min: 50, max: 75 },
       red: { min: 75 },
     },
   };
   ```

3. **Update composite score weights**:

   ```javascript
   export const WEIGHTS = {
     // ... existing
     newMetric: 0.1, // Adjust existing weights to sum to 1.0
   };
   ```

4. **Add to useMetrics hook** in `src/hooks/useMetrics.js`:

   ```javascript
   const newMetricHistory = useHistoricalData('new-metric-history');

   // In fetchMetrics():
   if (data.newMetric !== null) {
     newMetricHistory.addDataPoint(data.newMetric);
   }
   ```

5. **Create MetricCard** in `src/App.jsx`:
   ```jsx
   <MetricCard
     title="New Metric"
     value={metrics.newMetric}
     status={metrics.statuses.newMetric}
     format="percentage"
     description="Brief description"
     history={metrics.history.newMetric}
     threshold="Red: >X, Yellow: Y-X, Green: <Y"
   />
   ```

### 📝 Documentation

- Improve README clarity
- Add code comments
- Create examples or tutorials
- Fix typos

### 🎨 UI/UX Improvements

- Mobile responsiveness
- Accessibility (ARIA labels, keyboard nav)
- Color contrast (WCAG AA)
- Loading states
- Error messages

## Pull Request Process

1. **Update your branch** with latest main:

   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Test thoroughly**:

   - Development build: `npm run dev`
   - Production build: `npm run build && npm run preview`
   - Linting: `npm run lint`
   - Check browser console for errors

3. **Commit messages**:

   - Use present tense: "Add feature" not "Added feature"
   - Be descriptive: "Add funding rate sparkline chart"
   - Reference issues: "Fix #123: Resolve peg deviation calculation"

4. **Submit PR** with:

   - Clear title and description
   - Screenshots/GIFs for UI changes
   - Test steps for reviewers
   - Link to related issues

5. **Code review**:
   - Address feedback promptly
   - Keep discussion professional
   - Be open to suggestions

## Testing Guidelines

### Manual Testing Checklist

- [ ] All metrics load without errors
- [ ] Charts render correctly
- [ ] Portfolio form calculates exposure accurately
- [ ] Alerts trigger on threshold breach
- [ ] Dark mode works
- [ ] Mobile responsive (Chrome DevTools)
- [ ] localStorage persists data across refreshes
- [ ] Settings panel functions correctly

### Browser Testing

Test in:

- Chrome (latest)
- Firefox (latest)
- Safari (if on Mac)
- Edge (if on Windows)

## Project Priorities

1. **Performance**: Keep bundle size < 500KB gzipped
2. **Accessibility**: WCAG AA compliance
3. **Privacy**: No external analytics or tracking
4. **Simplicity**: Prefer clear code over clever code
5. **Documentation**: Code should be self-explanatory

## Questions?

- Open a [Discussion](https://github.com/yourusername/mhyper-risk-dashboard/discussions)
- Ask in PR comments
- Check existing Issues for similar questions

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on the code, not the person
- Help newcomers

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing! 🙏

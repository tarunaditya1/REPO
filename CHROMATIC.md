# Chromatic Setup Guide

## Publishing Storybook to Chromatic

1. **Install Chromatic CLI** (if not already installed):
   ```bash
   npm install --save-dev @chromatic-com/storybook
   ```

2. **Get your project token** from [chromatic.com](https://www.chromatic.com)

3. **Update `.chromatic/config.json`** with your project token:
   ```json
   {
     "projectToken": "your-project-token-here"
   }
   ```

4. **Build Storybook**:
   ```bash
   npm run build-storybook
   ```

5. **Publish to Chromatic**:
   ```bash
   npx chromatic --project-token=your-project-token
   ```

   Or add to `package.json`:
   ```json
   {
     "scripts": {
       "chromatic": "chromatic --project-token=your-project-token"
     }
   }
   ```

6. **For CI/CD**, add the Chromatic step to your workflow.

## Public Storybook

To publish Storybook publicly:

1. **Build Storybook**:
   ```bash
   npm run build-storybook
   ```

2. **Deploy to a hosting service**:
   - **Netlify**: Connect your repo and set build command to `npm run build-storybook` and publish directory to `storybook-static`
   - **Vercel**: Similar setup
   - **GitHub Pages**: Use `gh-pages` package
   - **Storybook Cloud**: Use Chromatic's hosting

3. **Example with GitHub Pages**:
   ```bash
   npm install --save-dev gh-pages
   ```
   
   Add to `package.json`:
   ```json
   {
     "scripts": {
       "deploy-storybook": "gh-pages -d storybook-static"
     }
   }
   ```

## Notes

- Storybook must be publicly accessible for the assignment
- Chromatic provides both visual testing and hosting
- Ensure all stories pass Chromatic's visual regression tests

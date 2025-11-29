# Deployment Guide

## Quick Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## Quick Deploy to Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod
```

## Build Configuration

### Vercel (`vercel.json`)
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "devCommand": "npm run dev",
  "installCommand": "npm install"
}
```

### Netlify (`netlify.toml`)
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## Environment Variables

Currently no environment variables needed (using Nominatim free tier).

For production with custom geocoding:
```bash
VITE_GEOCODING_API_KEY=your_key_here
VITE_MAPBOX_TOKEN=your_token_here
```

## Performance Optimization

1. **Enable Gzip/Brotli compression** (automatic on Vercel/Netlify)
2. **CDN caching** for static assets
3. **HTTP/2** for parallel loading

## Custom Domain

### Vercel
```bash
vercel domains add yourdomain.com
```

### Netlify
```bash
netlify domains:add yourdomain.com
```

## SSL/HTTPS

Both Vercel and Netlify provide automatic SSL certificates via Let's Encrypt.

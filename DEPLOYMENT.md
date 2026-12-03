# Urban Chess - Deployment Guide

## Cloudflare Pages Deployment

### Prerequisites
- GitHub/GitLab/Bitbucket repository
- Cloudflare account (free)
- Domain: urbanchess.org (already owned)

### Deployment Steps

#### Option 1: Via Cloudflare Dashboard (Recommended)

1. **Push code to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push -u origin master
   ```

2. **Connect to Cloudflare Pages**
   - Go to https://dash.cloudflare.com
   - Select "Pages" from the sidebar
   - Click "Create a project"
   - Choose "Connect to Git"
   - Select your repository

   3. **Configure Build Settings**
   ```
   Framework preset: SvelteKit
   Build command: npm run build
   Build output directory: .svelte-kit/cloudflare
   ```

4. **Environment Variables** (if needed)
   - None required for basic deployment

5. **Deploy**
   - Click "Save and Deploy"
   - First deployment takes 2-3 minutes

6. **Connect Custom Domain**
   - Go to your project in Cloudflare Pages
   - Click "Custom domains" → "Set up a custom domain"
   - Enter: `urbanchess.org`
   - Follow DNS configuration instructions
   - Cloudflare will provide DNS records to add

7. **Verify Deployment**
   - Visit https://urbanchess.org
   - Test the chess board functionality
   - Verify Google Ads load (after AdSense approval)

#### Option 2: Via Wrangler CLI

1. **Install Wrangler**
   ```bash
   npm install -g wrangler
   wrangler login
   ```

2. **Deploy**
   ```bash
   npm run build
   wrangler pages deploy .svelte-kit/cloudflare --project-name=urbanchess
   ```

### Auto-Deployments

Cloudflare Pages automatically deploys:
- **Main branch** → Production
- **Pull requests** → Preview URLs
- **Branches** → Preview URLs (if configured)

### Environment Variables

No environment variables needed for the basic chess app.

For Google AdSense (after approval):
- Update `src/lib/config/ads.ts` with your Publisher ID and slot IDs
- Commit and push to trigger redeploy

### Custom Domain Setup

1. **In Cloudflare Pages**
   - Project Settings → Custom domains
   - Add: `urbanchess.org`
   - Add: `www.urbanchess.org` (optional)

2. **DNS Configuration**
   Cloudflare will provide these records:
   ```
   Type: CNAME
   Name: urbanchess.org
   Target: <project>.pages.dev
   Proxy status: Proxied (orange cloud)
   ```

3. **SSL Certificate**
   - Cloudflare automatically provisions SSL
   - Wait 5-10 minutes for propagation

### Monitoring

- **Build logs**: Cloudflare Dashboard → Pages → Your project → Deployments
- **Analytics**: Cloudflare Dashboard → Analytics
- **Custom metrics**: Pages → Your project → Analytics

### Updating Deployment

```bash
# Make changes
git add .
git commit -m "Update description"
git push origin master

# Cloudflare automatically deploys
```

### Rollback

- Go to Pages → Your project → Deployments
- Click the three dots (⋯) on a previous deployment
- Select "Rollback to this deployment"

### Troubleshooting

**Build fails:**
- Check build logs in Cloudflare Dashboard
- Verify `npm run build` works locally
- Ensure all dependencies are in package.json

**Site not loading:**
- Check DNS propagation: https://dnschecker.org
- Verify build output directory is correct
- Check for console errors in browser dev tools

**Google Ads not showing:**
- Ads require AdSense approval (1-2 weeks)
- Verify Publisher ID is correct in ads.ts
- Check AdSense account status

### Performance Tips

1. **Enable caching headers** (Cloudflare handles this automatically)
2. **Optimize images** in static/ folder
3. **Monitor Core Web Vitals** in Cloudflare Analytics

### Cost

- **Free tier**: Unlimited bandwidth and requests for static sites
- **Custom domain**: Free SSL and CDN
- **No surprises**: No per-request or bandwidth charges

---

## Local Development

```bash
npm install
npm run dev
```

Visit http://localhost:5173

## Production Preview

```bash
npm run build
npm run preview
```

Visit the URL shown in terminal (usually http://localhost:4173)

Worker `aiss-site`, on the Cloudflare account that holds aiss.studio. Deployed through the Cloudflare connector, always from this file.

1. aiss.studio and www.aiss.studio show the site from aiss-site.replit.app.
2. privacy.aiss.studio shows its /privacy/ page. Any other page there goes to aiss.studio.
3. To undo it: remove the Worker's custom domains in Cloudflare. aiss-site.replit.app keeps working either way.

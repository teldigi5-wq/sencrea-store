# Deploy Sencrea to Vercel

This folder is ready to deploy as-is. It is a static website: no build
step, no framework, no environment variables.

    index.html     the site
    vercel.json    caching rules for images, 3D model and scripts
    .vercelignore  keeps the local-testing files out of the deployment
    vendor/ models/ hero/ img/   assets (about 16 MB in total)

Pick ONE method.

----------------------------------------------------------------------
## Method A — Vercel CLI (fastest, about 3 minutes)

You need Node.js 18 or newer: https://nodejs.org (LTS version).

1. Unzip this folder and open a terminal inside it
   - Windows: open the folder, click the address bar, type  cmd  and Enter
   - Mac: right-click the folder > New Terminal at Folder

2. Log in to Vercel (opens your browser once):

       npx vercel login

3. Deploy to production:

       npx vercel --prod

4. Answer the questions:
   - Set up and deploy?                      -> Y
   - Which scope?                            -> teldigi5-wq's projects
   - Link to existing project?               -> N
   - Project name?                           -> sencrea-store
   - In which directory is your code located? -> ./   (just press Enter)
   - Want to modify these settings?          -> N
     (Vercel detects "Other" framework with no build command — correct.)

5. When it finishes it prints the live address, e.g.
   https://sencrea-store.vercel.app

To publish an update later: run  npx vercel --prod  again in this folder.

----------------------------------------------------------------------
## Method B — GitHub + Vercel dashboard (no terminal)

1. Create a new repository on https://github.com/new
   (name: sencrea-store, Public or Private both work).
2. On the empty repository page click "uploading an existing file".
   Drag in EVERYTHING inside this folder (index.html, vercel.json,
   .vercelignore and the vendor, models, hero, img folders) and click
   "Commit changes".
   - Tip: files starting with a dot can be hidden on Mac (Cmd+Shift+.)
     and Windows (View > Hidden items). .vercelignore is optional.
   - GitHub's web upload allows up to 100 files per batch and 25 MB per
     file; this site has about 50 files and the largest is ~10 MB, so one
     upload works.
3. Go to https://vercel.com/new, choose "Import Git Repository" and pick
   sencrea-store (connect GitHub if asked).
4. On the configure screen:
   - Framework Preset:  Other
   - Root Directory:    ./
   - Build Command:     leave empty (toggle Override off)
   - Output Directory:  leave empty
   Click Deploy.
5. Every later commit to the repository redeploys the site automatically.

----------------------------------------------------------------------
## After deploying — check these

- The loading screen shows the rotating 3D shoe and reaches 100%.
- Click a shoe, pick a size, add to bag, open checkout.
- Open the site on your phone.
- In Vercel > Project > Settings > Domains you can rename the address
  (e.g. sencrea.vercel.app if free) or add your own domain such as
  sencrea.lk.

## Troubleshooting

- Blank page / stuck at 0%: open the browser console (F12). A 404 for
  models/shoe.json or vendor/*.js means a folder was not uploaded —
  upload the whole folder, keeping the folder names.
- "No framework detected" warning: that is expected — choose Other.
- Old version still showing: hard refresh (Ctrl+Shift+R / Cmd+Shift+R).
- Do not upload the .zip itself; unzip first.

Note: this is a concept prototype. Payments, SMS, accounts and the
WhatsApp number (+94 77 123 4567) are not real; prices, stock and
reviews are examples. Photos are from Unsplash and Nike product images
used for a private concept; a public launch should use licensed images.

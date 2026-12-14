# OUR FOREVER — Cinematic Wedding Experience

A motion-led, responsive wedding website template built with **vanilla HTML, CSS and JavaScript**. No framework, build step or package installation is required.

## Your workflow: add original content only

The template already contains the structure, animation system, interactions and sample copy. Your customisation should mainly be:
1. Edit `js/config.js` with the couple's names, initials, date, year and story.
2. Replace the images in `assets/images/` with the couple's photographs (keep the filenames).
3. Add a licensed soundtrack at `assets/audio/your-wedding-song.mp3`.
4. Edit the five timeline entries and any gallery labels in `index.html` to match the actual day.
5. Update the page title and description in `index.html`, then deploy to Vercel or Netlify.

## Included experience
- Animated preloader and cinematic welcome screen
- Choreographed title reveals
- Image-mask reveals and gentle parallax
- Scroll-triggered section reveals and timeline progression
- Scroll progress indicator
- Custom desktop cursor (automatically disabled on touch and reduced-motion devices)
- Full-screen responsive gallery with keyboard and swipe navigation
- Slide-in chapter navigation
- Wedding soundtrack that starts on the first experience interaction and pauses when the tab is hidden
- Guest memory wall demo
- Native sharing with clipboard fallback
- Mobile responsive layouts and reduced-motion accessibility support

## Gallery photo collections
The gallery is organised into six themed collections. Each card opens a lightbox that cycles through the photographs assigned to that collection.

Edit the `gallerySections` array in `js/config.js` to change a collection's cover, captions, or photographs. Each collection contains an array of image objects with `src`, `alt`, and `caption` values.

The current gallery uses the wedding photographs already stored in `assets/images/`. Replace those files or update the configured paths if you want to use different photographs.

Use compressed WebP or JPG photographs for production. If you use other filenames, update both `index.html` and `js/config.js`.

## Music
Set `audioPath` in `js/config.js` to your licensed soundtrack. The page starts the audio muted for browser autoplay and unmutes it when the visitor enters the experience. Browsers require a visitor interaction before audible playback. The soundtrack pauses when the tab is hidden and resumes when the visitor returns.

## Memory Wall — important limitation
The guestbook currently uses browser `localStorage`, so messages are saved only in the browser/device where they are submitted. It is a visual front-end demo, not a shared guestbook. To receive messages from all guests, connect a backend (for example Supabase or Firebase), add validation/moderation and spam protection, and never expose secret keys in browser JavaScript.

## Performance and accessibility
- No JavaScript animation framework is used.
- Animations respect `prefers-reduced-motion`.
- The desktop custom cursor is disabled on touch devices.
- For best mobile performance, resize images to the display dimensions and compress them before upload.
- Google Fonts are loaded online; self-host fonts if you need offline operation.

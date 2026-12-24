# Nook website scripts

The cookie notice and tracking code for nookonthehill.com.au. Showit (Site Settings > Integrations > Custom Code 1 > End of page HTML) holds one line that loads `dist/nook-site.js` from this repo's GitHub Pages site:

    <script src="https://nook-on-the-hill.github.io/nook-site/dist/nook-site.js" async></script>

GitHub Pages tells browsers to keep it for 10 minutes, so a push to main reaches every visitor within minutes. Until 25 Nov 2026 the line used jsDelivr (`https://cdn.jsdelivr.net/gh/Nook-On-The-Hill/Nook-On-The-Hill.github.io@main/nook-site/dist/nook-site.js`), which browsers cached for 7 days; it serves the same file and still works as a fallback.

- `src/consent.js`: cookie notice and Google Consent Mode. Australian visitors (browser timezone Australia/*) get a notice with tracking on and a way to opt out; everyone else gets the opt-in banner.
- `src/gift.js`: gift certificate source tracking. `src/clickid.js`: ad click ID to GA4.
- `src/events.js`: website events for visitors who allow analytics: Book clicks (nook_book_click), dates searched (nook_date_search), enquiries (nook_enquiry), newsletter sign-ups (nook_signup), gallery, video link and key sections read (nook_engage). Nothing personal.
- `src/blocks.js`: nearest-block prompt on the book page. When a guest picks Mon to Wed or Tue to Thu, a card under Lodgify's search bar offers the Monday to Thursday block. Before showing, it asks Lodgify's checkout price service for both stays and shows only when Monday to Thursday costs no more than the dates picked, quoting that price (so holiday weeks, Christmas and weeks the Midweek Reset promotion doesn't cover show nothing). Live for every visitor since 9 Dec 2026 (`LIVE = true`); set it to false to switch it off, and then only a browser that opens any page with `?nook_preview=blocks` sees it (`?nook_preview=off` stops).
- `src/alerts.js`: date alerts card on the book page (11 Dec 2026). Tapping a crossed-out (taken) date in Lodgify's calendar, before a check-in is picked, opens a card under the search bar asking for check-in, check-out, first name and email, with a tick to agree. It checks the house rules and posts to the public Nook Beacon (kind `alert`), which adds a row to the vault's Date Alerts tab; NookOS (NookDateAlerts) sends the confirmation, watches Lodgify hourly and sends the alert only after Benj's Yes in the Decide tab. Name and email never go to Google Analytics. Not live yet (`LIVE = false`): only a browser that opens any page with `?nook_preview=alerts` sees it (`?nook_preview=off` stops).
- `src/share.js`: share dates on the book page (24 Dec 2026). "Send these dates to someone" under Lodgify's search bar opens the phone's share menu, or copies the message and link where there is none (Android's in-app browsers). Coming back from the checkout in the same tab shows "Still thinking it over?", and opening a shared link (`/book?dates=2027-02-12_2027-02-14&guests=2`) shows the dates with Lodgify's price and a Book button, or says they have gone. The link carries utm_source=share and no click IDs. Live for every visitor since 24 Dec 2026 (`LIVE = true`); set it to false to switch it off, and then only a browser that opens any page with `?nook_preview=share` sees it (`?nook_preview=off` stops). It sends nook_engage with nook_what `share`, which the vault's Site Events tab already collects.
- `preview/book.html`: a test copy of the book page with the real Lodgify search bar and the midweek prompt, date alerts card and share dates always on, at https://nook-on-the-hill.github.io/nook-site/preview/book.html. Not linked anywhere and marked noindex. The checkout it opens is the real one.
- `src/banner.css`, `src/banner.html`: the banner's look and wording.
- Showit has two publishing systems with different names in the page. The scripts work on both: elements are `.se` (current) or `.shwt-element` (new), galleries `.cycle-slide` or `.shwt-gallery`, sections an `id` or a `data-slug`, and the contact form's SUBMIT a link or a `role="button"` box. The "New Showit" tests cover the new names.
- Edit `src/`, run `node build.cjs`, run `npm test`. On push to main, a GitHub Action tests the code and refreshes jsDelivr's cache (live within minutes).
- Roll back by reverting the commit. Public on purpose (jsDelivr needs that); nothing secret belongs here.

## Also in this repo

- `llms.txt` (repo root): the Nook's summary for AI tools, published at https://nook-on-the-hill.github.io/llms.txt. Cloudflare serves it at https://nookonthehill.com.au/llms.txt (Tom Parkes set up the Cloudflare side). Edit it here and push to main; it updates within about an hour. Keep it factual: awards with category and year, review count with month, prices only as they appear on the website.


# CG website maintenance

This is a static website. The existing GitHub Pages deployment and Cloudflare Workers build run from `main`. The public, canonical website is https://www.cgmobiledetailing.com/. Keep the existing domain and deployment settings. Check both build results and the actual public website after publishing; a successful build alone does not prove the public version changed.

## Before publishing

Run `python3 scripts/check_site.py`, `node --check home.js` and `node --check script.js`. Preview the home page, Sale, a long town name, and service-areas.html at 360, 768 and 1440 pixels. Check the menu, all twelve mobile/drop-off service-finder combinations plus the advice option, phone links, photo viewer, comparison slider and reduced-motion/no-JavaScript fallbacks. The Website integrity Action repeats the static checks on pushes and pull requests. It reports problems; it is not an enforced Cloudflare deployment gate. Prefer a reviewed pull request with passing checks for later releases.

## Business details and booking

- Public domain: https://www.cgmobiledetailing.com/
- Phone: 0436 288 675; email: help@cgmobiledetailing.com
- Booking root: https://book.squareup.com/appointments/6gp7r1n2oogeyd/location/LA8QSYT1S3P4X/services
- Showroom: 3ERQLOR2FJU225FZSK3HXTOD; mobile price $427; drop-off $405
- Full Exterior: 5NWSJYHGN25BPZDH3TYJ3RZP; from $135
- Full Interior: QRHCEUZNEHRJYEJKGIQLNVP4; from $185
- Presale: UZTNVHE2IVPF6RAFAPEDXRQQ; from $377
- Ceramic: 4ZTKRYKTDI6QQLCDJFJASRHL; from $997
- Ultra Valet: PHLGCYRSJML54WTJJX42PKY3; from $290

When changing prices, update the page copy and the finder in home.js together, then verify the matching Square service. The final live Square check on 12 December 2026 showed mobile Showroom at $427 and drop-off Showroom at $405; the owner confirmed matching the website to these current Square prices. Square now has separate mobile and drop-off service categories. Some drop-off descriptions still say “No drop-offs”, so the owner should reconcile that copy; local pickup requires a phone arrangement. Website buttons do not configure Square services or prove a completed booking. No test bookings or messages were sent.

The service finder is optional client-side guidance. It does not collect or store customer information. Existing direct booking links remain available without JavaScript. No analytics vendor or tracking account has been added. To measure actual conversion, use consent-appropriate analytics and Square appointment reporting with real account access; outbound clicks alone are not confirmed bookings.

## SEO and content

All 86 existing HTML routes remain. Canonicals, social URLs, business identity, sitemap.xml and robots.txt use the public domain. Keep these consistent when adding or removing a page. Only existing routes belong in sitemap.xml. Town pages share substantial service information; improve them over time with genuine local job photos and useful, verified local details. Do not mass-produce near-identical pages, invent reviews, or claim an address or service coverage that is not accurate. Confirm distant-address travel before booking.

Business schema uses AutomotiveBusiness and the stable /#business entity. No fabricated street address, ratings, opening hours or claims of rich-result eligibility have been added. Submit the sitemap and inspect coverage in the owner's Google Search Console; indexing and rankings cannot be guaranteed. Review the Google Business Profile separately with account access.

## Images, accessibility and performance

Use CG's real job photographs. Before/after comparisons must depict the same job and vehicle. Store responsive WebP images in images/optimized; preserve source photographs separately. The image-import workflow is now manual so routine releases do not redownload original assets or create extra bot commits. Run it only when intentionally refreshing originals, then regenerate optimized versions as needed.

Maintain keyboard focus, descriptive controls, safe-area mobile booking buttons and reduced-motion support. Content must remain readable if JavaScript fails. Do not add loaders, autoplay video, blocking trackers or huge photos without testing performance on a real mobile connection.

## Release and recovery

After publishing, wait for the Cloudflare build, then reload the public site and check the changed copy, versioned assets and actual Square destinations. Restore a prior known-good commit through a normal revert if necessary; do not rewrite main or change DNS. DNS, Square, Search Console and business-profile settings are outside the repository.

## Final Square catalogue check (12 December 2026)

| Service | Mobile | Drop-off |
| --- | ---: | ---: |
| Exterior Valet | $135 | $125 |
| Interior Valet | $185 | $165 |
| Ultra Valet | $290 | $250 |
| Pre-Sale | $377 | $360 |
| Showroom | $427 | $405 |
| Ceramic | $997 | $950 |

The website’s non-Showroom mobile prices have been aligned with this catalogue. The owner approved replacing the original $419 Showroom offer with Square’s current $427 mobile / $405 drop-off pricing. The service finder now offers both booking modes with their matching service IDs. The Square catalogue also links to /refund-policy, which returned a GitHub Pages 404 during the final live check and is absent from this repository. Do not invent contractual refund terms; restore the owner-approved policy and its actual route when provided.

Drop-off service IDs: Showroom FMLHV2O46EMBER3SK67M37LQ; Interior RC52Q2DLTCJC5NB26PZ7ZVR2; Exterior PRH7KV7B2VV4CBZBUTLLUHWA; Pre-Sale 7IKD3WJAVJNXZADISY3WE324; Ceramic 4JY6SPUSU5FDPBHZOVYCCFDD; Ultra RRJXLCBTDQ4NAVPMI57MANOZ.

## Historical URL recovery

`scripts/legacy-redirects.json` maps 22 known old website routes to their relevant current destinations. Run `python3 scripts/build_redirects.py` after editing it. `_redirects` provides exact 301 rules for hosts that support it; matching folder/index.html files provide immediate meta-refresh redirects and canonical links for GitHub Pages, which does not consume `_redirects`. These fallback pages are intentionally excluded from the sitemap. Verify the live route after deployment; do not claim an HTTP 301 when the host is using the HTML fallback.

Only use redirects for genuine page moves. Keep removed carts, internal artefacts, unverified service locations and unavailable policies out of the mapping. Do not redirect unrelated missing pages to the homepage just to reduce an error count. Restore approved policy content separately when available. Google's indexing reports reflect earlier crawls and do not clear immediately after publication.

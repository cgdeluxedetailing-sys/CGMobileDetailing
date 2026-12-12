# CG website maintenance

This is a static website. The existing Cloudflare Workers build publishes `main` to https://www.cgmobiledetailing.com/. Keep the existing domain and deployment settings. GitHub Pages also has a deployment; it is not the canonical website.

## Before publishing

Run `python3 scripts/check_site.py`, `node --check home.js` and `node --check script.js`. Preview the home page, Sale, a long town name, and service-areas.html at 360, 768 and 1440 pixels. Check the menu, service finder, phone links, photo viewer, comparison slider and reduced-motion/no-JavaScript fallbacks. The Website integrity Action repeats the static checks on pushes and pull requests. It reports problems; it is not an enforced Cloudflare deployment gate. Prefer a reviewed pull request with passing checks for later releases.

## Business details and booking

- Public domain: https://www.cgmobiledetailing.com/
- Phone: 0436 288 675; email: help@cgmobiledetailing.com
- Booking root: https://book.squareup.com/appointments/6gp7r1n2oogeyd/location/LA8QSYT1S3P4X/services
- Showroom: 3ERQLOR2FJU225FZSK3HXTOD; website price $419
- Full Exterior: 5NWSJYHGN25BPZDH3TYJ3RZP; from $99
- Full Interior: QRHCEUZNEHRJYEJKGIQLNVP4; from $140
- Presale: UZTNVHE2IVPF6RAFAPEDXRQQ; from $375
- Ceramic: 4ZTKRYKTDI6QQLCDJFJASRHL; from $750
- Ultra Valet: PHLGCYRSJML54WTJJX42PKY3; from $250

When changing prices, update the page copy and the finder in home.js together, then verify the matching Square service. Square currently showed Showroom at $417 during the December 2026 review; the owner-requested website price is $419. Reconcile this in Square before advertising a single consistent price. Square also describes mobile service; drop-off in Sale and local pickup require a phone arrangement. Website buttons do not configure Square services or prove a completed booking. No test bookings or messages were sent.

The service finder is optional client-side guidance. It does not collect or store customer information. Existing direct booking links remain available without JavaScript. No analytics vendor or tracking account has been added. To measure actual conversion, use consent-appropriate analytics and Square appointment reporting with real account access; outbound clicks alone are not confirmed bookings.

## SEO and content

All 86 existing HTML routes remain. Canonicals, social URLs, business identity, sitemap.xml and robots.txt use the public domain. Keep these consistent when adding or removing a page. Only existing routes belong in sitemap.xml. Town pages share substantial service information; improve them over time with genuine local job photos and useful, verified local details. Do not mass-produce near-identical pages, invent reviews, or claim an address or service coverage that is not accurate. Confirm distant-address travel before booking.

Business schema uses AutomotiveBusiness and the stable /#business entity. No fabricated street address, ratings, opening hours or claims of rich-result eligibility have been added. Submit the sitemap and inspect coverage in the owner's Google Search Console; indexing and rankings cannot be guaranteed. Review the Google Business Profile separately with account access.

## Images, accessibility and performance

Use CG's real job photographs. Before/after comparisons must depict the same job and vehicle. Store responsive WebP images in images/optimized; preserve source photographs separately. The image-import workflow is now manual so routine releases do not redownload original assets or create extra bot commits. Run it only when intentionally refreshing originals, then regenerate optimized versions as needed.

Maintain keyboard focus, descriptive controls, safe-area mobile booking buttons and reduced-motion support. Content must remain readable if JavaScript fails. Do not add loaders, autoplay video, blocking trackers or huge photos without testing performance on a real mobile connection.

## Release and recovery

After publishing, wait for the Cloudflare build, then reload the public site and check the changed copy, versioned assets and actual Square destinations. Restore a prior known-good commit through a normal revert if necessary; do not rewrite main or change DNS. DNS, Square, Search Console and business-profile settings are outside the repository.

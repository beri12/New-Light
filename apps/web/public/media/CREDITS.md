# Media in this folder

Real photographs are in `photos/`, the home film in `film/`, and illustrated
placeholders directly here. When you replace a file with different content,
give it a **new name** (for example `photos/lalibela-2.webp`) and point the
destination or gallery item at it: browsers keep `/media` files for a day,
so a new file under an old name can stay hidden behind the old one.

## Real media (supplied by the site operator)

| File | What it shows | Source shown on the media |
| --- | --- | --- |
| `film/ilkee.mp4`, `film/ilkee-mobile.mp4`, `photos/ilkee-poster.webp` | Coffee picking and drying at the Ilkee eco-tourism site, Oromia (silent, trimmed to the footage, without the title and end cards) | Visit Oromia, SOKO (end card of the original film) |
| `photos/oromia-beadwork.webp` | Beadwork and welcome in Oromia | Abenezer Yonas / Visit Oromia (watermark) |
| `photos/oromia-winding-road.webp` | Aerial view of a winding road | Visit Oromia (watermark) |
| `photos/oromia-olive-baboon.webp` | Olive baboon on the road | Visit Oromia (watermark) |
| `photos/oromia-farmland-aerial.webp` | Orchards from the air | Visit Oromia (watermark) |
| `photos/oromo-cultural-dress.webp` | Group in traditional Oromo dress | Not stated: add the photographer in Admin, Gallery, Credit |
| `photos/highland-viewpoint.webp` | Traveller above highland valleys | Not stated: add the photographer in Admin, Gallery, Credit |
| `photos/lalibela.webp`, `photos/simien-mountains.webp`, `photos/danakil-depression.webp`, `photos/lake-tana.webp`, `photos/gondar.webp`, `photos/omo-valley.webp`, `photos/blue-nile-falls.webp`, `photos/blue-nile-gorge.webp`, `photos/omo-valley-travellers.webp` | Destination photos supplied in December 2026 | **Not stated.** Confirm you hold a licence for each before launch, and record the photographer in Admin, Gallery, Credit |

These supplied photos are 390 to 680 pixels wide, so they look soft as
full-screen page backgrounds. Replace them with originals at least 1920 pixels
wide when you have them, under the same file names.

Photos with a stock-library watermark (Alamy, Getty, iStock, Shutterstock) are
previews, not licensed files, and are deliberately not used here. Buy the
licence and upload the clean file instead.

Before launch, confirm you hold permission to use each of these on a commercial
site, in particular the Visit Oromia material, and that the people pictured
have agreed to appear.

## Illustrated placeholders

Every other image here (`axum`, `bale-mountains`, `harar`, `addis-ababa`,
`rift-valley`, `awash-national-park`, `gelada`, `coffee-ceremony`, `timkat`,
`injera-food`, `guides-highlands`, `highland-village`) is a stylised drawing made by
`scripts/generate-placeholder-media.mjs`, not a photograph. Replace them with
photography you hold a licence for:

- Upload through **Admin → Media** and pick the new file on the destination,
  tour, post or gallery item; or
- Add the file to `photos/` under a new name (at least 1920 pixels wide), add
  that name to `PHOTOS` in `packages/content/src/catalog.ts`, and run `npm run db:seed`.

Record the photographer and licence in the gallery item's "Credit" field: the
site shows it under the image.

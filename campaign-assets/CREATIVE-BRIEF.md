# Northline admissions campaign

A fictional institute campaign designed to match the Pragati Bais portfolio.

## Creative direction

Warm paper #f5f1e8, ink #24211e and brick red #a73529. Bold Arial headlines pair with italic Georgia accents. Fine architectural linework and a subtle paper texture carry across the pieces.

## Design brief

- Poster — “Admissions are open.” A 1080 × 1350 editorial admissions poster with a campus illustration and enquiry call to action.
- Carousel — Five 1080 × 1350 slides titled “Your future starts here,” “Find your focus,” “Learn with purpose,” “Build your momentum” and “Ready for what’s next?”
- Reel — A silent 15-second 1080 × 1920 motion sequence using the carousel artwork, gentle zooms, crossfades and a progress indicator.

## Files

The final poster, carousel slides and MP4 are in campaign-assets. The WebM is an alternate video export. The website references the MP4. The rendering source is in campaign-tools.

The artwork is a concept. Replace the fictional institute name and admissions year with confirmed details before using it for a real campaign.

To regenerate the campaign, run node campaign-tools/server.cjs, open http://127.0.0.1:4174/render.html and select Render campaign. After the MP4 export, run node campaign-tools/finalize-mp4.cjs to create a standard 15-second MP4.

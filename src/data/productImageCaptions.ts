// Per-image descriptive captions keyed by the image file basename. Used to build
// unique, keyword-rich alt/title text for each gallery image (server-rendered in
// ProductDetailServer). Falls back to the generic product alt when not listed.

import {
  CARD_IMAGE_DISCLOSURE,
  CONCEPT_VIEW_LABEL,
  REFERENCE_IMAGE_LABEL,
  getCardImageDisclosure,
  imageFileBasename,
  isConceptViewImage,
  isPhotoNoticeImage,
} from "./productImageDisclosure";

export const productImageCaptions: Record<string, string> = {
  // Portable Cabin 40ft Bunkhouse
  "portable-cabin-40ft-bunkhouse-front.webp":
    "front view with glass sliding doors and furnished interior",
  "portable-cabin-40ft-bunkhouse-side.webp":
    "side elevation with windows and split AC unit",
  "portable-cabin-40ft-bunkhouse-angle.webp":
    "angled exterior view showing 40ft length and 10ft width",
  "portable-cabin-40ft-bunkhouse-dimensions.webp":
    "40ft length x 10ft width exterior dimensions",
  "portable-cabin-40ft-bunkhouse-rear-utilities.webp":
    "rear view with electrical and plumbing utility connections installed",
  // Steel Portable Cabin (id 46)
  "steel-portable-cabin-front.webp":
    "front elevation with timber-finish entrance door, two grilled sliding windows and exterior downlights",
  "steel-portable-cabin-angled-exterior.webp":
    "angled exterior showing the full 20ft length, entrance door and external utility cabinet",
  "steel-portable-cabin-interior-office.webp":
    "fitted-out interior with desks, storage unit, track lighting and vinyl flooring",
  "steel-portable-cabin-side-rear.webp":
    "blank side and rear elevation with ventilation louvres and rear window",
  "steel-portable-cabin-ventilated-unit.webp":
    "louvred site cabin finish in two-tone paint with steel flush door",
  "steel-portable-cabin-roof.webp":
    "overhead view of the sloping profiled steel roof and corner lifting points",
};

// Owner-specified alt text, keyed by file basename. Used verbatim as the alt and title in
// ProductDetailServer, in place of the "<product name> — <caption>" form built from the
// captions above. Only the images listed here are affected.
export const productImageAltText: Record<string, string> = {
  // Prefab Porta Cabin (id 23), lead image since 2026-12-04. Owner's caption, then only what the
  // illustration shows.
  "prefab-porta-cabin-20x20-illustration.webp":
    "Illustration of the 20 × 20 ft Prefab Porta Cabin: two joined modules with a grey frame, white wall panels, a flat roof and four visible windows, on concrete pads at a building site",
  // Luxury Prefab Villa G+1 (id 8). Owner-supplied render set with no recorded source file (no AI or
  // camera metadata), so each alt says "Reference image", then names only what is visible in the
  // frame (product SEO pass 2026-11-25; badge rule 2026-12-08).
  "luxury-prefab-villa-g1-front-elevation.webp":
    "Reference image of a two-storey prefab villa from the front, with a glazed ground-floor living room, an upper balcony with glass railings and a pool beside the lawn",
  "luxury-prefab-villa-g1-hillside-view.webp":
    "Reference image of the two-storey prefab villa at an angle on a hillside, showing the glazed ground floor, the upper balcony and an infinity pool",
  "luxury-prefab-villa-g1-corner-pool.webp":
    "Reference image of the villa's panel-clad side and rear beside a swimming pool, with a slatted upper window, sliding glass doors and an outdoor grill",
  "luxury-prefab-villa-g1-poolside-living.webp":
    "Reference image of the villa's ground-floor corner with sliding glass doors open to a living room, a dining table and a kitchen",
  "luxury-prefab-villa-g1-interior-living.webp":
    "Reference image of a wood-panelled living room with slatted sliding screens opening onto a terrace and garden",
  // Steel Portable Cabin (id 46). Owner-supplied renders (2026-09-04) with no recorded source file, so
  // each alt says "Reference image" and describes only what is visible — the priced build's door and
  // windows differ (gallery note).
  "steel-portable-cabin-front.webp":
    "Reference image of a dark grey steel portable cabin from the front, with a wood-finish door, two windows with steel grilles and outdoor wall lights",
  "steel-portable-cabin-angled-exterior.webp":
    "Reference image of the steel portable cabin at an angle, showing its full length, grilled windows, a small high window at one end and an equipment box",
  "steel-portable-cabin-interior-office.webp":
    "Reference image of a steel portable cabin fitted out as an office, with desks, office chairs, a storage unit and grilled windows",
  "steel-portable-cabin-side-rear.webp":
    "Reference image of the steel portable cabin's plain corrugated side wall with ventilation louvres and an equipment box at one end",
  "steel-portable-cabin-ventilated-unit.webp":
    "Reference image of a two-tone green and grey steel site cabin with louvred windows and a door, in a yard beside stacked containers",
  "steel-portable-cabin-roof.webp":
    "Reference image of the steel portable cabin's corrugated roof seen from above, with stepping slabs leading to the door",
  // Portable Shop Cabin (id 48). None is a photograph of a delivered cabin and none has a recorded
  // source file, so each alt says "Reference image" before describing the frame.
  "portable-shop-cabin-front-three-quarter.webp":
    "Reference image of a 10 ft × 10 ft portable shop cabin with a glazed display front, a lockable entrance door and a glazed side",
  "portable-shop-cabin-glazed-side.webp":
    "Reference image of the portable shop cabin's glazed side, with display shelving visible inside",
  "portable-shop-cabin-overhead.webp":
    "Reference image of the portable shop cabin from above, showing the roof, glazed front and entrance door",
  "portable-shop-cabin-rear-wall.webp":
    "Reference image of the portable shop cabin's solid rear wall, standing on corner blocks",
  // Workmen Accommodation (id 39), 2026-12-04 (#415 wording, moved to #431): its one gallery image is a
  // render with no source file or AI record on file, so under the badge rule (owner, 2026-12-08) the
  // alt says "Reference image" (was "Illustrative render") and names only what is visible (no size claim).
  "workmen-accommodation-g1-main.webp":
    "Reference image of two-storey prefab accommodation blocks with an upper walkway, railings and external steps",
  // 60 × 24 ft G+1 Workmen Accommodation (id 39, POC-WA-G1) gallery (owner's page copy, 2026-12-13).
  // All three are AI-generated: the three-quarter view with Ideogram 4.0 (signed C2PA content
  // credentials in the supplied original, created 2026-12-09), the front and room views with Google's
  // image model (C2PA in each original). Each served file carries the IPTC digital source type
  // "trainedAlgorithmicMedia" in its XMP. The owner asked for no "concept" or "illustrative" text on
  // them (2026-12-13, after the badge rule of 2026-12-08), so they have no label, are not listed in
  // CONCEPT_VIEW_IMAGES, and have no CARD_IMAGE_DISCLOSURE entry (where no label means a photograph);
  // each alt names only what is visible (no size claim) and never calls it a photograph.
  // POC-WA-G1 is enquiry-only and out of the Merchant feed.
  "workmen-accommodation-60x24-g1-three-quarter.webp":
    "Two-storey prefab accommodation block seen from a front corner, with an upper walkway and railings along the long side and an external steel staircase at the end wall",
  "workmen-accommodation-60x24-g1-front.webp":
    "Two-storey prefab accommodation block seen from the front, with doors and windows on both floors, a covered upper walkway with railings and an external steel staircase at the right end",
  "workmen-accommodation-60x24-g1-room.webp":
    "Sleeping room inside a prefab accommodation block, with two steel bunk beds, a wardrobe, a desk and chair, a window and a ceiling light",
  // 80 × 24 ft G+1 section of the same page (owner's 80 × 24 ft copy, 2026-12-13; images listed in
  // workmenAccommodationSizes.ts BLOCK_80X24_SECTION_IMAGES). All four are AI-generated (signed C2PA in
  // each original: Seedream 5.0 Pro via BytePlus ModelArk for the front, full-length and dormitory views,
  // Ideogram V_4_0 for the three-quarter view, all created 2026-12-09); each served file carries the IPTC
  // digital source type "trainedAlgorithmicMedia" in its XMP. Same rule as the 60 × 24 ft images: no
  // label, no card entry, each alt names only what is visible (no size claim) and never calls it a photograph.
  "workmen-accommodation-80x24-g1-front.webp":
    "Two-storey prefab accommodation block seen from the front, with white insulated wall panels and blue trim, a door and a window for each room on both floors, an upper walkway with green steel railings and an external steel staircase at the left end",
  "workmen-accommodation-80x24-g1-three-quarter.webp":
    "Two-storey prefab accommodation block seen from a front corner, with white insulated wall panels and blue trim, an upper walkway with green steel railings along the long side and an external steel staircase at the end wall",
  "workmen-accommodation-80x24-g1-front-full-length.webp":
    "The full length of a two-storey prefab accommodation block seen from the front, with six rooms on each floor, an upper walkway with green steel railings and an external steel staircase at the left end",
  "workmen-accommodation-80x24-g1-dormitory.webp":
    "Dormitory inside a prefab accommodation block, with a row of single steel beds under sliding windows, panelled walls and an exposed steel roof frame with hanging lamps",
  // 100 × 24 ft G+1 section of the same page (owner's three-size brief, 2026-12-14; images listed in
  // workmenAccommodationSizes.ts BLOCK_100X24_SECTION_IMAGES). Treated as AI-generated: the end view has
  // signed C2PA (Ideogram V_4_0, created 2026-12-09); the front, aerial and corridor files supplied by the
  // owner carry no metadata, no original was found, and they show the same building and scene. Each
  // served file carries the IPTC digital source type "trainedAlgorithmicMedia" in its XMP. Same rule as
  // the 60 × 24 ft and 80 × 24 ft images: no label, no card entry, each alt names only what is visible
  // (no size claim) and never calls it a photograph.
  "workmen-accommodation-100x24-g1-front.webp":
    "Two-storey prefab accommodation block seen from a front corner, with white insulated wall panels, windows on both floors, an upper walkway with dark steel railings along the long side and an external steel staircase at the right end",
  "workmen-accommodation-100x24-g1-aerial.webp":
    "Two-storey prefab accommodation block seen from above a front corner, with a dark sheet roof, white wall panels, windows on both floors, an upper walkway with steel railings along the long side and an external steel staircase at the right end",
  "workmen-accommodation-100x24-g1-end.webp":
    "Two-storey prefab accommodation block seen from the end wall, with an external steel staircase rising along the end to an upper walkway with steel railings on the long side",
  "workmen-accommodation-100x24-g1-corridor.webp":
    "Upper-floor corridor inside a prefab accommodation block, with sliding windows on the left and open sleeping rooms with steel bunk beds on the right",
  // 90 × 24 ft G+1 section of the same page (owner's 90 × 24 ft copy, 2026-12-16; images listed in
  // workmenAccommodationSizes.ts BLOCK_90X24_SECTION_IMAGES; all five of the owner's images since
  // 2026-12-17). All AI-generated (ChatGPT, signed C2PA in each original); each served file carries the
  // IPTC digital source type "trainedAlgorithmicMedia" in its XMP. Same rule as the other sizes: no label,
  // no card entry, each alt names only what is visible (no size claim) and never calls it a photograph.
  "workmen-accommodation-90x24-g1-front.webp":
    "Front of a two-storey prefab accommodation block, with white wall panels in a dark steel frame, a door and a barred window for each room on both floors, an upper walkway with steel railings along the full length and an external steel staircase with yellow treads at the right end",
  "workmen-accommodation-90x24-g1-rear.webp":
    "Rear wall of a long two-storey prefab accommodation block, with white wall panels in a dark steel frame, a row of nine barred windows on each floor and a sloped sheet roof, on a concrete base",
  "workmen-accommodation-90x24-g1-front-corner.webp":
    "Long two-storey prefab accommodation block seen from a front corner, with white wall panels, a door and a barred window for each room on both floors, a covered upper walkway with dark steel railings and an external steel staircase with yellow treads at the near end, on a concrete base",
  "workmen-accommodation-90x24-g1-three-quarter.webp":
    "Two-storey prefab accommodation block seen from a front corner, with white insulated wall panels, a door and a window for each room on both floors, an upper walkway with dark steel railings along the long side and an external steel staircase at each end",
  "workmen-accommodation-90x24-g1-room.webp":
    "Sleeping room inside a prefab accommodation block, with two steel bunk beds, a steel locker, a door, a barred sliding window and a ceiling light",
  // 120 × 24 ft G+1 section of the same page (owner's 120 × 24 ft copy, 2026-12-16; images listed in
  // workmenAccommodationSizes.ts BLOCK_120X24_SECTION_IMAGES; all four of the owner's images since
  // 2026-12-17). All AI-generated (ChatGPT, signed C2PA in each original); each served file carries the
  // IPTC digital source type "trainedAlgorithmicMedia" in its XMP. Same rule as the other sizes: no label,
  // no card entry, each alt names only what is visible (no size claim, no staircase count) and never
  // calls it a photograph.
  "workmen-accommodation-120x24-g1-front.webp":
    "Front of a long two-storey prefab accommodation block, with sage-green wall panels in a dark steel frame, cream doors and barred windows on both floors, a covered upper walkway with steel railings along the full length and an external steel staircase with yellow treads at each end",
  "workmen-accommodation-120x24-g1-three-quarter.webp":
    "Long two-storey prefab accommodation block seen from a front corner, with sage-green wall panels, cream doors and barred windows on both floors, a covered upper walkway with dark steel railings, an external steel staircase at each end and a sloped sheet roof, on a concrete base",
  "workmen-accommodation-120x24-g1-rear.webp":
    "Rear wall of a long two-storey prefab accommodation block, with sage-green wall panels, a row of barred windows with cream frames on each floor and a sloped sheet roof, on a concrete base",
  "workmen-accommodation-120x24-g1-room.webp":
    "Sleeping room inside a prefab accommodation block, with two steel bunk beds, a steel locker, a barred sliding window, a ceiling light and an open door to a walkway with steel railings",
  // 40 × 24 ft G+1 section of the same page (owner's 40 × 24 ft copy, 2026-12-15; images listed in
  // workmenAccommodationSizes.ts BLOCK_40X24_SECTION_IMAGES). Treated as AI-generated: the five files the
  // owner supplied carry no metadata, no original was found, and they show one rendered scene in the
  // style of the 60, 80 and 100 × 24 ft sets. Each served file carries the IPTC digital source type
  // "trainedAlgorithmicMedia" in its XMP. Same rule as the other sizes: no label, no card entry, each alt
  // names only what is visible (no size claim) and never calls it a photograph.
  "workmen-accommodation-40x24-g1-three-quarter.webp":
    "Two-storey prefab accommodation block seen from a front corner, with cream insulated wall panels and blue steel posts, a door and a window for each room on both floors, an upper walkway with galvanised steel railings and an external steel staircase at the right end",
  "workmen-accommodation-40x24-g1-front.webp":
    "Two-storey prefab accommodation block seen from the front, with four rooms on each floor, each with a door and a window, an upper walkway with galvanised steel railings and an external steel staircase at the right end",
  "workmen-accommodation-40x24-g1-front-elevated.webp":
    "Two-storey prefab accommodation block seen from slightly above the front, with a sloped sheet roof, four rooms on each floor, an upper walkway with galvanised steel railings and an external steel staircase at the right end",
  "workmen-accommodation-40x24-g1-rear.webp":
    "Two-storey prefab accommodation block seen from a rear corner, with cream insulated wall panels, blue steel posts, windows on both floors, two ground-floor doors and a sloped sheet roof, on a concrete base",
  "workmen-accommodation-40x24-g1-room.webp":
    "Sleeping room inside a prefab accommodation block, with two steel bunk beds, two steel lockers, storage trunks under the beds, a sliding window, a door, a ceiling fan and a tube light",
  // Portable Cabin 40ft Bunkhouse (id 7, POC-PC-40BH): the four views in their own section after the
  // FAQs (owner, 2026-12-15; listed in productBuyerGuides.ts), NOT in the gallery, so the gallery,
  // the Product JSON-LD images and the Merchant feed image are unchanged. All four are AI-generated
  // (ChatGPT gpt-image, signed C2PA in each original, created 2026-12-15); each served file carries
  // the IPTC digital source type "trainedAlgorithmicMedia" in its XMP. The owner chose no visible
  // label (2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE
  // entry; each alt names only what is visible (no size claim) and never calls it a photograph. The
  // sleeping-area alt leaves out the lockers and ceiling fans in the image (the owner's copy makes no
  // locker claim; the specification lists two split ACs).
  "portable-cabin-40ft-bunkhouse-view-angled.webp":
    "Single-storey prefab bunkhouse cabin seen at an angle, with cream wall panels and navy trim, a pitched profiled-sheet roof, two doors and grilled sliding windows, set on a concrete plinth",
  "portable-cabin-40ft-bunkhouse-view-long-side.webp":
    "Long side of a single-storey prefab bunkhouse cabin, with cream wall panels and navy trim, two doors, three grilled sliding windows and a pitched roof, on a concrete plinth",
  "portable-cabin-40ft-bunkhouse-view-sleeping-area.webp":
    "Sleeping area inside a prefab bunkhouse cabin, with double steel bunks along one wall, grilled sliding windows and doors along the other and a pitched panelled ceiling",
  "portable-cabin-40ft-bunkhouse-view-roof.webp":
    "Top-down view of a long prefab cabin's pitched roof in blue-grey profiled sheet, standing on a gravel yard",
  // Portable Worker Sleeping Cabin (id 49, POC-SSC): the gallery, in the owner's order (2026-12-15). All
  // three are AI-generated (ChatGPT gpt-image, signed C2PA in each original, created 2026-12-15); each
  // served file carries the IPTC digital source type "trainedAlgorithmicMedia" in its XMP. The owner asked
  // for alt text and no visible caption, so they are not in CONCEPT_VIEW_IMAGES and have no
  // CARD_IMAGE_DISCLOSURE entry. Each alt names only what is visible and never calls it a photograph. It
  // states no size: the views themselves do not show it (since 2026-12-17 they are the 20 × 10 ft size's
  // views in the size selector, standaloneSleepingCabinSizes.ts). The owner's draft alts named things the
  // views do not show (an end door, three window bays, a roof overhang, a ceiling fan), so those words are
  // left out.
  "standalone-sleeping-cabin-front-corner.webp":
    "Single-room sleeping cabin seen from a front corner, with grey corrugated wall panels in a dark steel frame, a dark steel door near one end of the long side and two grilled sliding windows, standing on steel feet at a construction site",
  "standalone-sleeping-cabin-side.webp":
    "Long side of a single-room sleeping cabin, with grey corrugated wall panels in a dark steel frame and two grilled sliding windows, standing on steel feet at a construction site",
  // Not shown since 2026-12-22 (owner: "Hide interior for 20×10"; the view does not match the furnished
  // package). Its alt stays with the file in public/ in case the view is shown again.
  "standalone-sleeping-cabin-interior.webp":
    "Inside a sleeping cabin: four double steel bunks with mattresses along the two long walls, four grey steel lockers on the end wall, grilled sliding windows, LED tube lights and a grey vinyl floor",
  // The 30 × 10 ft size's views (owner's drop of 2026-12-17; standaloneSleepingCabinSizes.ts), same rules:
  // AI-generated (ChatGPT gpt-image, signed C2PA in each original, created 2026-12-17), the IPTC source
  // type in each served file's XMP, alt text only, no visible caption or label, no size and no photo claim.
  // These views do show a door in the end wall, so the alts say so. The interior shows more bunks than the
  // eight-berth package; its alt counts none.
  "standalone-sleeping-cabin-30x10-front.webp":
    "End wall of a single-room sleeping cabin, with cream ribbed wall panels in a dark steel frame, a pitched sheet roof and an open steel door showing two-tier steel bunks inside, with a two-step steel stair, standing on steel feet at a construction site",
  "standalone-sleeping-cabin-30x10-side.webp":
    "Single-room sleeping cabin seen from one corner, with cream ribbed wall panels in a dark steel frame, four grilled sliding windows along the long side and an open steel door with a two-step steel stair in the end wall, standing on steel feet at a construction site",
  "standalone-sleeping-cabin-30x10-interior.webp":
    "Inside a long sleeping cabin: rows of two-tier steel bunks with mattresses along both long walls, eight grey steel lockers on the end wall, grilled sliding windows, LED tube lights and a grey floor",
  // Prefab Workers’ Camp Package (id 50, POC-CWS): the gallery, in the owner's numbering (2026-12-15). All three
  // are AI-generated (ChatGPT gpt-image, signed C2PA in each original, created 2026-12-15); each served
  // file carries the IPTC digital source type "trainedAlgorithmicMedia" in its XMP. The owner asked for
  // no visible label and chose no gallery note ("All 3, no note"), so they are not in CONCEPT_VIEW_IMAGES
  // and have no CARD_IMAGE_DISCLOSURE entry. The aerial alt is the owner's, word for word; the other two
  // name only what is visible. No alt states a size or calls the view a photograph.
  "compact-workforce-site-aerial.webp":
    "Aerial view of a two-storey sleeping block, a separate dining unit and a washroom unit linked by a paved pedestrian path",
  "compact-workforce-site-sleeping-block-rear.webp":
    "Rear wall of a two-storey prefabricated sleeping block, with grey wall panels in a dark steel frame, six grilled windows on each floor and an external steel staircase at one end; a single-storey unit stands beyond each end",
  "compact-workforce-site-front.webp":
    "Ground-level view of a glazed dining unit with tables inside, a two-storey sleeping block with an upper-floor walkway behind it and a washroom unit with louvred vents, linked by a paved path",
  // 120 × 24 ft G+2 Labour Colony (id 51, POC-LC-120G2): all five of the owner's views (2026-12-16; the
  // three-quarter, front and aerial views added 2026-12-17, "Add all 3, fix text"). All are AI-generated
  // (ChatGPT gpt-image, signed C2PA in each original, created 2026-12-16); each served file carries the
  // IPTC digital source type "trainedAlgorithmicMedia" in its XMP. No visible label (owner rule,
  // 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. Each alt
  // names only what is visible; no alt states a size or calls the view a photograph.
  "labour-colony-120x24-g2-three-quarter.webp":
    "Three-storey prefabricated block seen from a front corner, with white wall panels in a dark steel frame, a door and a grilled window for each room on every floor, railed walkways along both upper floors under the roof and an external steel staircase with yellow treads at each end",
  "labour-colony-120x24-g2-front.webp":
    "Front of a three-storey prefabricated block in white wall panels within a dark steel frame, with a door and a grilled window for each room on every floor, railed walkways along both upper floors and an external steel staircase with yellow treads at each end",
  "labour-colony-120x24-g2-aerial.webp":
    "Overhead view of a long prefabricated block with a corrugated metal roof on a concrete base, with a row of steel columns along one long side and an external steel staircase at each end",
  "labour-colony-120x24-g2-rear.webp":
    "Rear wall of a three-storey prefabricated block in white wall panels within a dark steel frame, with a row of grilled windows on each floor and an external steel staircase at each end",
  "labour-colony-120x24-g2-room.webp":
    "Sleeping room with two steel double bunks, folded blankets, a grilled sliding window, a grey steel locker and a tube light on the panelled ceiling",
  // Portable Canteen Cabin for Workers (id 52, POC-WDH): both sizes' views (owner, 2026-12-17). The four 20 × 10 ft
  // views (three exteriors added later the same day, then the interior) are AI-generated (ChatGPT
  // gpt-image, signed C2PA in each original, created 2026-12-17), and each served file carries the IPTC
  // digital source type "trainedAlgorithmicMedia" in its XMP. No original of
  // the four 40 × 12 ft views is on record, so their files are served as the owner dropped them, with no
  // source claimed either way. The owner asked for no overlaid labels, so none is in CONCEPT_VIEW_IMAGES
  // or CARD_IMAGE_DISCLOSURE. Each alt names only what is visible and never calls the view a photograph.
  // The 40 × 12 ft interior shows more tables than the owner's "four bench tables", so its alts count none
  // (seating is confirmed with the final layout, owner's FAQ).
  "prefab-workmen-dining-hall-40x12-three-quarter.webp":
    "Long single-storey prefab dining hall seen from a front corner, with cream wall panels in a dark steel frame, three grilled sliding windows along the side and an open end door with steel steps, a steel handwash trough visible inside",
  "prefab-workmen-dining-hall-40x12-entrance.webp":
    "Open end door of a long prefab dining hall with steel steps, showing bench tables along both walls with a central aisle and a steel handwash trough beside the entrance",
  "prefab-workmen-dining-hall-40x12-top.webp":
    "Top-down view of a long prefab dining hall with a profiled sheet roof, three grilled windows along one side and steel steps at one end, on a gravel yard",
  "prefab-workmen-dining-hall-40x12-interior.webp":
    "Inside a long prefab dining hall: wood-finish bench tables on both sides of a central aisle, a stainless-steel serving counter across the far end, a steel handwash trough with two taps beside the door, ceiling fans and tube lights",
  "prefab-workmen-dining-hall-20x10-three-quarter.webp":
    "Small prefab dining cabin seen from a front corner, with sage-green profiled-sheet walls in a dark steel frame, two grilled sliding windows along the side and a charcoal steel door at the end above a concrete step, on concrete blocks",
  "prefab-workmen-dining-hall-20x10-entrance.webp":
    "Entrance end of a small prefab dining cabin: a charcoal steel door with a lever handle between sage-green profiled-sheet panels in a dark steel frame, above a concrete step",
  "prefab-workmen-dining-hall-20x10-rear.webp":
    "Plain rear end wall of a small prefab dining cabin, with sage-green profiled-sheet panels in a dark steel frame under the roof overhang, on concrete blocks",
  "prefab-workmen-dining-hall-20x10-interior.webp":
    "Inside a small prefab dining cabin: two wood-finish tables with fixed benches along one wall, a stainless-steel counter at the far end, a wall-mounted steel handwash basin beside the door, grilled sliding windows and a ceiling fan",
  // Prefab Toilet & Bathroom Block for Labour Camps (id 53, POC-PTSB-4010): the gallery, in the order the owner chose
  // ("Use all 3", 2026-12-17). All three are AI-generated (ChatGPT gpt-image, signed C2PA in each original,
  // created 2026-12-17); each served file carries the IPTC digital source type "trainedAlgorithmicMedia" in
  // its XMP. No visible label, caption or gallery note (owner rule, 2026-12-15), so they are not in
  // CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. Each alt names only what is visible: no
  // size, no fixture count (the interior view shows three urinals; the owner's layouts list two) and never
  // a photograph.
  "prefab-toilet-shower-block-side.webp":
    "Long side of a single-storey prefab washroom block, with cream wall panels in a dark steel frame, a band of high-level louvres under the roof, and a covered entrance with steel steps at each end, one signed Men and the other Ladies",
  "prefab-toilet-shower-block-interior.webp":
    "Inside the men’s section of a prefab washroom block: two washbasins with mirrors and urinals with privacy screens along one wall, a row of enclosed cubicles with doors along the other, a shower cubicle at the far end, high-level louvres and floor drains",
  "prefab-toilet-shower-block-roof.webp":
    "Overhead view of a long prefab washroom block's profiled-sheet roof, with a covered entrance canopy and steel steps at each end, on a gravel yard beside a fence",
  // Tool Store Container with Issue Counter (id 54, POC-TCIC-2008): the gallery, in the order the owner chose
  // ("All 4: order 2, 3, 4, 1", 2026-12-17). No original of these views is on record, so the files are
  // served exactly as the owner dropped them, with no source claimed either way. No visible label, caption
  // or logo. They are design visualisations made from the owner's image brief, identified as such in the
  // hidden alt only (owner, 2026-12-18): each alt opens with DESIGN_VISUALISATION_ALT_PREFIX and the hover
  // tooltip drops it (imageTitleFromAlt), as on the Portable Courtyard House. They are not in
  // CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry; the one visible disclosure is the gallery
  // note under the thumbnails (productGalleryNotes, owner 2026-12-18). Each alt names only what
  // is visible: no size, no cage or shelf count (the owner kept the copy's two cages and laminated counter
  // as written; the views show one cage and a steel counter) and never a photograph.
  "tool-crib-issue-counter-container-three-quarter.webp":
    "Design visualisation of a grey steel container seen from a front corner, with a rolling shutter raised along the long side over a steel counter on brackets, steel shelving with hand tools on a pegboard and a padlocked mesh cage inside, and a steel door in the end wall",
  "tool-crib-issue-counter-container-front.webp":
    "Design visualisation of the long side of a grey steel container with its rolling shutter raised over a steel counter on brackets, showing steel shelving with tool boxes, a pegboard of spanners and screwdrivers, a padlocked mesh cage and more shelving under tube lights",
  "tool-crib-issue-counter-container-roof.webp":
    "Design visualisation of a grey corrugated steel container roof from overhead, with a steel counter projecting along one long side, on a concrete pad in a gravel yard",
  "tool-crib-issue-counter-container-back.webp":
    "Design visualisation of the plain corrugated long wall of a grey steel container with no openings, standing on concrete blocks in a gravel yard",
  // Driver Rest Room Cabin for Warehouses (id 56, POC-DRDC-2010): the gallery, in the order the owner chose ("All
  // 3: order 3, 1, 2", 2026-12-17). No original of these views is on record, so the files are served
  // exactly as the owner dropped them, with no source claimed either way. No visible label, caption or
  // gallery note (owner rule, 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no
  // CARD_IMAGE_DISCLOSURE entry. Each alt names only what is visible: no size, no seat count, no outdoor
  // bench and no separate dispatch room (the views show neither; since 2026-12-22 the copy does not claim
  // them either), and never a photograph.
  "driver-rest-dispatch-cabin-three-quarter.webp":
    "Green corrugated cabin in a grey steel frame, seen from a front corner in a warehouse yard, with two barred sliding windows along the long side and an open door in the end wall under a small sheet awning, with steel steps and a steel bench visible inside",
  "driver-rest-dispatch-cabin-interior.webp":
    "Inside a cabin with wood-finish wall panels: a perforated steel bench, a wall shelf below socket and USB outlets, barred sliding windows looking out on a truck in a warehouse yard, a ceiling fan, a tube light, and a desk with a computer monitor at the far end",
  "driver-rest-dispatch-cabin-entrance.webp":
    "End wall of a green corrugated cabin straight on, with an open door under a small sheet awning, steel chequer-plate steps and a steel bench against a wood-finish wall inside, in a warehouse yard",
  // Portable Courtyard House (id 60, POC-PCH-2x3012): the owner's four views, in the gallery order the
  // owner set (corrections, 2026-12-18): exterior perspective, front view, top view, living room and
  // kitchen. They are design visualisations. The owner chose to identify them as such in the hidden alt
  // text only (DESIGN_VISUALISATION_ALT_PREFIX), with no visible label (owner, 2026-12-18), so they are not
  // in CONCEPT_VIEW_IMAGES, have no CARD_IMAGE_DISCLOSURE entry, and their hover tooltip drops the prefix
  // (imageTitleFromAlt). Each alt names only what is visible: no size and never a photograph. What the
  // price includes is said once, in the gallery note (productGalleryNotes), not in these alts.
  "portable-courtyard-house-front-corner.webp":
    "Design visualisation of the house from a front corner: two single-storey modules with cream panelled walls, timber-look trims and dark standing-seam metal roofs, joined by a covered sit-out with a timber-look ceiling, two cane chairs and a side table on a tiled floor with steps, a wide glazed sliding window looking into a living room and kitchen, and a timber door and windows on the second module, standing on concrete blocks in a gravel yard among palm trees",
  "portable-courtyard-house-front.webp":
    "Design visualisation of the front of the house straight on: two single-storey modules with cream panelled walls, timber-look trims and dark metal roofs on either side of a covered sit-out with two cane chairs, a wide glazed sliding window into the living room on the left, a timber door and windows on the right, and tiled steps, on concrete blocks in a gravel yard among palm trees",
  "portable-courtyard-house-aerial.webp":
    "Design visualisation of the house from overhead: the dark standing-seam metal roofs of the two modules with the lower sit-out roof between them, tiled steps at the front, and a gravel yard among palm trees",
  "portable-courtyard-house-living-kitchen.webp":
    "Design visualisation of the inside of the living and kitchen module: a sofa and coffee table, a round dining table with four chairs, a fridge, a kitchen with wood-finish upper and lower cabinets, a hob and a sink, and a wide glazed sliding door with curtains looking out onto the covered sit-out and a garden",
  // Portable Studio House, 30 × 12 ft (id 57, POC-PSH-3012): the gallery, in the order the owner chose
  // ("All 4: order 1, 2, 4, 3", 2026-12-17). No original of these views is on record, so the files are
  // served exactly as the owner dropped them, with no source claimed either way. No visible label or
  // caption (owner rule, 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no
  // CARD_IMAGE_DISCLOSURE entry. Each alt names only what is visible: no size and never a photograph. The
  // interior view shows furniture, appliances, upper cabinets and a bed down a corridor; what the price
  // includes is said once, in the gallery note (productGalleryNotes), not in these alts.
  "portable-studio-home-30x12-front-corner.webp":
    "Single-storey studio module seen from a front corner, with cream profiled-sheet walls in a dark frame, a dark metal roof, a wide sliding window with a curtain, a dark entrance door in a timber-clad surround under a small awning, concrete steps and a smaller window, standing on concrete blocks in a gravel yard",
  "portable-studio-home-30x12-living-kitchenette.webp":
    "Inside a studio module: a grey sofa, coffee table and floor lamp beside a wide sliding window, a ceiling fan, a galley kitchen along the opposite wall with upper and lower cabinets, a sink and a fridge, and a corridor leading to a bed at the far end",
  "portable-studio-home-30x12-front.webp":
    "Front of a studio module straight on, with a wide sliding window, a dark entrance door in a timber-clad surround under a small awning, concrete steps and a smaller window, on concrete blocks in a gravel yard",
  "portable-studio-home-30x12-back.webp":
    "Plain long wall of a studio module with cream profiled-sheet cladding in a dark frame and no openings, standing on concrete blocks in a gravel yard",
  // Portable 1BHK House (id 58, POC-P1BHK-4012): the gallery, in the order the owner chose ("All 4: order
  // 2, 3, 1, 4", 2026-12-17). No original of these views is on record, so the files are served exactly as
  // the owner dropped them, with no source claimed either way. No visible label or caption (owner rule,
  // 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. Each alt
  // names only what is visible: no size and never a photograph. The views show furniture, appliances,
  // kitchen cabinets and a front deck; what the price includes is said once, in the gallery note
  // (productGalleryNotes), not in these alts.
  "portable-1bhk-home-front-corner.webp":
    "Single-storey home seen from a front corner, with slate-blue vertical profiled-sheet walls, a dark metal roof with gutters, a covered front deck with two rattan chairs and potted plants, a timber-clad entrance door with a wall light, timber-faced steps, a wide sliding window looking into a living room and a smaller curtained window, standing on concrete blocks in a gravel yard among palm trees",
  "portable-1bhk-home-living-kitchenette.webp":
    "Inside a home with wood-finish walls: a beige sofa, an oval coffee table on a jute rug, a ceiling fan, a dining table with two chairs beside a wide sliding window, a fridge and a kitchenette along one long wall with upper and lower cabinets and a sink, a door on the right, and a bed seen through a doorway at the far end",
  "portable-1bhk-home-front.webp":
    "Front of a single-storey home straight on, with slate-blue vertical profiled-sheet walls, a covered deck with two rattan chairs at one end, a timber-clad entrance door, a wide sliding window looking into a living room, a smaller curtained window and a wall-mounted utility box, on concrete blocks in a gravel yard",
  "portable-1bhk-home-back.webp":
    "Plain long wall of a single-storey home with slate-blue vertical profiled-sheet cladding, a dark metal roof and downpipes at both ends, and no openings, standing on concrete blocks in a gravel yard among palm trees",
  // Prefab Laundry Room Cabin (id 62, POC-PLR-2010): the owner's three views (2026-12-18) with the owner's
  // own alt text for them, word for word: the main exterior view, the front and the back. The copy's
  // interior and floor-plan alts are not used, because those views were not supplied. The files are served
  // exactly as the owner dropped them; their AI-generated originals (with content credentials) stay in the
  // owner's private files. Nothing is written on or under any single picture (owner rule, 2026-12-15), so
  // they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry, and the alts stay the
  // owner's own. The owner's final corrections (2026-12-18) identify the views as design visualisations
  // once, in the gallery note (productGalleryNotes), which also says what the price leaves out of them.
  // The main image is served as the cleaned -v2 copy since 2026-12-23 (see products.ts); the alt is unchanged,
  // word for word.
  "prefab-laundry-room-cabin-three-quarter-v2.webp":
    "20 × 10 ft prefab laundry and linen room cabin with steel framework and insulated wall panels",
  "prefab-laundry-room-cabin-front.webp":
    "Front view of prefab laundry cabin with steel entrance door and glazed window",
  // The external water connection is quoted separately (the page's price note and "not included" list),
  // so the alt no longer names it (2026-12-22).
  "prefab-laundry-room-cabin-rear.webp":
    "Rear view of insulated laundry room cabin",
  // Prefab Farm Stay Cottage (id 59, POC-PFSR-2012): the gallery, in the order the owner chose ("All 4:
  // order 2, 1, 3, 4", 2026-12-17). No original of these views is on record, so the files are served
  // exactly as the owner dropped them, with no source claimed either way. No visible label or caption
  // (owner rule, 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE
  // entry. Each alt names only what is visible: no size and never a photograph. The views show the
  // optional covered sit-out, furniture and furnishings; what the price includes is said once, in the
  // gallery note (productGalleryNotes), not in these alts.
  "portable-farm-stay-room-front-corner.webp":
    "Single-storey guest room seen from a front corner, with terracotta profiled-sheet walls in a dark steel frame, a sheet roof running over a timber-decked sit-out with a railing, two cane chairs and a wall light beside a glazed entrance door, a wide sliding window with curtains, a small high window on the side wall and timber steps, standing on concrete blocks beside a gravel path among palm trees",
  "portable-farm-stay-room-bedroom.webp":
    "Inside a guest room from the entrance: a double bed with white linen, a bedside table, a slatted luggage bench with a bag, a wide sliding window with curtains looking out on green trees, light timber-finish wall panels, a grey tiled floor, and an open door to a bathroom with a washbasin, towel ring and frosted window",
  "portable-farm-stay-room-front.webp":
    "Front of a guest room straight on, with a covered timber-decked sit-out with a railing, two cane chairs and a wall light beside a glazed entrance door, a wide sliding window with curtains in terracotta profiled-sheet walls, and timber steps, on concrete blocks",
  "portable-farm-stay-room-back.webp":
    "Plain long wall of a guest room with terracotta profiled-sheet cladding in a dark steel frame and no openings, under a sheet roof, standing on concrete blocks on a gravel base among palm trees",
  // Weighbridge Operator Cabin (id 63, POC-WOC-1008): the gallery, in the order the owner chose ("All 5:
  // order 2, 1, 3, 4, 5", 2026-12-19). No original of these views is on record, so the files are served
  // exactly as the owner dropped them, with no source claimed either way. No visible label or caption
  // (owner rule, 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE
  // entry. The first two alts are the owner's, matched to the pictures (owner, 2026-12-19: "Match the
  // pictures"): the cabin stands on concrete blocks, not a steel stand, and the console runs along the back
  // wall beside the side window, which the interior view also shows, so the copy's console and side-window
  // alts are one. The copy's floor plan was not supplied; the last three alts name only what is visible,
  // and never a photograph. What the price leaves out of the views is said once, in the gallery note
  // (productGalleryNotes), not in these alts.
  // The main image is served as the cleaned -v2 copy since 2026-12-23 (see products.ts); the alt is unchanged,
  // word for word.
  "weighbridge-operator-cabin-three-quarter-v2.webp":
    "10 × 8 ft weighbridge operator cabin on concrete blocks beside a truck weighing platform",
  "weighbridge-operator-cabin-interior.webp":
    "Operator console along the back wall with weighing equipment, beside the side window overlooking the weighbridge approach",
  "weighbridge-operator-cabin-front.webp":
    "Front of the weighbridge operator cabin with a steel entrance door and a wide sliding window, on concrete blocks beside the weighing platform",
  "weighbridge-operator-cabin-rear.webp":
    "Plain back wall of the weighbridge operator cabin on concrete blocks beside the weighing platform",
  "weighbridge-operator-cabin-roof.webp":
    "Weighbridge operator cabin seen from above, with a lifting lug at each roof corner, beside the weighing platform",
  // Prefabricated Classroom (id 73, POC-PCR-3020): the gallery, in the order the owner chose ("All 4: order
  // 2, 3, 4, 1", 2026-12-19). No original of these views is on record, so the files are served exactly as
  // the owner dropped them, with no source claimed either way. No visible label or caption (owner rule,
  // 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. The copy's
  // alts are matched to the pictures (owner, 2026-12-19: "Match the pictures"): one door with a vision
  // panel, eight windows and a teaching board with the teacher's desk at floor level. The copy's separate
  // teaching-wall and seating views are one interior view here, and its floor plan was not supplied; the
  // alts name only what is visible, and never a photograph. What the price leaves out of the views is said
  // once, in the gallery note (productGalleryNotes), not in these alts.
  "prefabricated-classroom-front-corner.webp":
    "30 × 20 ft prefabricated classroom with grilled windows and a steel door on its long side, two windows in the end wall and steps up to the entrance, on a paved school ground",
  "prefabricated-classroom-interior.webp":
    "Inside the prefabricated classroom, with a teaching board and teacher’s desk at the front and rows of desks and benches beneath ceiling fans, with windows along both sides",
  "prefabricated-classroom-front.webp":
    "Long side of the prefabricated classroom straight on, with three grilled sliding windows and a steel door with a vision panel at one end",
  "prefabricated-classroom-back.webp":
    "Back wall of the prefabricated classroom with three grilled sliding windows under a pitched roof with gutters and downpipes",
  // Portable Bakery Outlet Cabin (id 72, POC-BKO-2010): the owner's four views in the order the owner chose
  // (2026-12-19, "All 4: order 2, 1, 3, 4"). The front corner carries the copy's exterior alt, word for word;
  // the interior carries the copy's display-and-billing alt without "L-shaped" (the pictured counter runs
  // straight; owner, "Match the pictures + note"); the front and the back get plain alts naming what is
  // visible. The copy's service-side and floor-plan alts are not used, because those views were not
  // supplied. The originals were found with their content credentials, so each file is the owner's picture
  // byte for byte plus the IPTC AI source type (2026-12-21). Nothing is written on or under any single
  // picture (owner rule, 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. What the
  // price leaves out of the views is said once, in the gallery note (productGalleryNotes), not in these alts.
  // The front corner is served as the cleaned -v2 copy since 2026-12-22 (owner's choice, version B; see
  // products.ts); the alt is unchanged, word for word.
  "portable-bakery-outlet-cabin-front-corner-v2.webp":
    "20 × 10 ft portable bakery outlet cabin with a glass entrance and display frontage",
  "portable-bakery-outlet-cabin-interior.webp":
    "Bakery counter showing the cake display bay, dry display and billing point beside the customer aisle",
  "portable-bakery-outlet-cabin-front.webp":
    "Front of the 20 × 10 ft portable bakery outlet cabin with three display panes, a glazed entrance door and a canopy",
  "portable-bakery-outlet-cabin-rear.webp":
    "Plain rear wall of the 20 × 10 ft portable bakery outlet cabin",
  // Portable School Library (id 75, POC-PSL-3012): the gallery, in the order the owner chose ("All 4: order
  // 2, 4, 3, 1", 2026-12-19). No original of these views is on record, so the files are served exactly as
  // the owner dropped them, with no source claimed either way. No visible label or caption (owner rule,
  // 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. The first
  // two alts are the owner's, matched to the pictures (owner, 2026-12-19: "Match pictures + note"): grilled
  // sliding windows and a steel door, not high-level windows and a glazed entrance, and no tier count for
  // the shelving. The copy's children's-corner and floor-plan views were not supplied; the last two alts
  // name only what is visible, and never a photograph. What the price leaves out of the views is said once,
  // in the gallery note (productGalleryNotes), not in these alts.
  "portable-school-library-front-corner.webp":
    "30 × 12 ft portable school library with grilled sliding windows and a steel entrance door under a small canopy, with entry steps",
  "portable-school-library-interior.webp":
    "Book shelving along the back wall and two reading tables with chairs inside the portable school library, with the librarian’s desk at the far end",
  "portable-school-library-front.webp":
    "Front of the portable school library with three grilled sliding windows and a steel entrance door with two steps",
  "portable-school-library-back.webp":
    "Plain back wall of the portable school library on steel feet and concrete pads",
  // Portable CCTV Monitoring Room Cabin (id 68, POC-CMR-2010): the owner's four views (2026-12-19), in the
  // order the owner chose (2, 3, 4, 1). The copy asks to "match the alt text to the selected images": the
  // exterior alt is the copy's with one wide sliding window in place of the "small windows" (the owner
  // chose to match the pictures); the interior alt is the copy's console alt, word for word, plus the rack
  // the picture shows beside the desk; the front and back views, which the copy does not list, name only
  // what each shows. The copy's equipment-bay and floor-plan views were not supplied. Nothing is written
  // on or under any single picture (owner rule, 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and
  // have no CARD_IMAGE_DISCLOSURE entry.
  // The main image is served as the cleaned -v2 copy since 2026-12-22 (see products.ts); the alt is unchanged,
  // word for word.
  "portable-cctv-monitoring-room-cabin-three-quarter-v2.webp":
    "20 × 10 ft portable CCTV monitoring room cabin with a steel entrance door and a wide sliding window",
  // The interior is the owner's view mirrored (-v2, 2026-12-21) so the door and window match the exterior
  // views; the alt is unchanged.
  "portable-cctv-monitoring-room-cabin-interior-v2.webp":
    "Two-seat operator console facing the monitor wall inside the CCTV monitoring cabin, with the equipment rack beside it",
  "portable-cctv-monitoring-room-cabin-front.webp":
    "Front of the CCTV monitoring room cabin with a wide sliding window and a steel door with a viewing port",
  "portable-cctv-monitoring-room-cabin-rear.webp":
    "Window-free back wall of the CCTV monitoring room cabin",
  // Portable Mobile Repair Shop Cabin (id 71, POC-MRS-1010): the owner's four views in the order the owner
  // chose (2026-12-19, "All 4: order 2, 4, 3, 1"). The front corner carries the copy's exterior alt, word
  // for word; the interior carries the copy's repair-bench alt matched to the picture (a plain lamp arm, not
  // a magnifier, below the accessory rail); the front view names the bench and display seen through its
  // window; the back gets a plain alt. The copy's service-area and floor-plan alts are not used, because
  // those views were not supplied. The originals were found with their content credentials, so each file is
  // the owner's picture byte for byte plus the IPTC AI source type (2026-12-21). Nothing is written on or
  // under any single picture (owner rule, 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no
  // CARD_IMAGE_DISCLOSURE entry. What the price leaves out of the views is said once, in the gallery note
  // (productGalleryNotes), not in these alts.
  // The main image is served as the cleaned -v2 copy since 2026-12-22 (see products.ts); the alt is unchanged,
  // word for word.
  "portable-mobile-repair-shop-cabin-front-corner-v2.webp":
    "10 × 10 ft mobile phone repair cabin with a glazed entrance and display window",
  "portable-mobile-repair-shop-cabin-interior.webp":
    "Phone repair bench with an anti-static mat, lamp arm and lockable handset drawers, below an accessory display rail",
  "portable-mobile-repair-shop-cabin-front.webp":
    "Repair bench and accessory display seen through the display window of the 10 × 10 ft phone repair cabin",
  "portable-mobile-repair-shop-cabin-rear.webp":
    "Plain rear wall of the 10 × 10 ft mobile phone repair cabin",
  // Portable Flower Shop, 10 × 10 ft (id 84, POC-PFS-1010): the copy's four views, in its order and under its
  // file names: the perspective (front three-quarter) view first, then the front, the back and the top. Each alt
  // is the copy's own, word for word, and names only what its view shows, never a photograph. No visible label
  // or caption (owner rule, 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE
  // entry. What the standard package leaves out of the views is said once, in the gallery note
  // (productGalleryNotes), not in these alts.
  "portable-flower-shop-10x10.webp":
    "10 × 10 ft portable flower shop with sage-green steel panels, glass frontage, wooden cladding and flower displays",
  "portable-flower-shop-front-view.webp":
    "Front view of a portable flower shop with toughened glass entrance, colourful flower displays and billing counter",
  "portable-flower-shop-back-view.webp":
    "Rear view of a 10 × 10 ft portable flower shop with sage-green corrugated steel panels and charcoal framing",
  "portable-flower-shop-top-view.webp":
    "Overhead view of a portable flower shop with charcoal-grey profiled metal roofing and front canopy",
  // Portable Computer Lab (id 74, POC-PCL-4012): the gallery, in the order the owner chose ("All 4: order 2,
  // 4, 1, 3", 2026-12-19). No original of these views is on record, so the files are served exactly as the
  // owner dropped them, with no source claimed either way. No visible label or caption (owner rule,
  // 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. The first
  // two alts are the copy's exterior and workstation-area alts, matched to the pictures (owner, 2026-12-19:
  // "Match the pictures"): four sliding windows with grilles, not high-level windows. The copy's teacher and
  // equipment view and floor plan were not supplied; the last two alts name only what is visible, and never
  // a photograph. What the price leaves out of the views is said once, in the gallery note
  // (productGalleryNotes).
  // The main image is served as the cleaned -v2 copy since 2026-12-23 (see products.ts): the outdoor AC units
  // are no longer in it, so the alt no longer names them.
  "portable-computer-lab-front-corner-v2.webp":
    "40 × 12 ft portable computer lab with four sliding windows with grilles and a steel entrance door with steps",
  // The interior is the owner's view mirrored (-v2, 2026-12-22) so the door and windows match the outside
  // views; the alt is unchanged.
  "portable-computer-lab-interior-v2.webp":
    "Two rows of workstation desks along the walls of the computer lab with a central aisle and a teacher’s desk at the far end",
  "portable-computer-lab-front.webp":
    "Front of the portable computer lab with four sliding windows with grilles and a steel entrance door with steps",
  "portable-computer-lab-rear.webp":
    "Plain back wall of the 40 × 12 ft portable computer lab",
  // Portable Maintenance Workshop (id 69, POC-PMW-4012): the gallery, in the order the owner chose ("All 4:
  // order 2, 4, 3, 1", 2026-12-19). No original of these views is on record, so the files are served
  // exactly as the owner dropped them, with no source claimed either way. No visible label or caption
  // (owner rule, 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE
  // entry. The first two alts are the copy's exterior and interior alts, matched to the pictures (owner,
  // 2026-12-19: "Match pictures: double doors", "Match the pictures"): double steel doors and a ramp, not a
  // roller shutter, and workbenches with vices beside open parts shelving. The copy's parts-store view and
  // floor plan were not supplied; the last two alts name only what is visible, and never a photograph.
  // What the price leaves out of the views is said once, in the gallery note (productGalleryNotes).
  "portable-maintenance-workshop-three-quarter.webp":
    "40 × 12 ft portable maintenance workshop with double steel doors open onto a chequer-plate ramp in an industrial yard",
  "portable-maintenance-workshop-interior.webp":
    "Portable maintenance workshop interior with workbenches and vices, a wall tool board, open parts shelving and chequer-plate flooring",
  "portable-maintenance-workshop-front.webp":
    "Front of the portable maintenance workshop with open double doors and a ramp, two sliding windows with grilles and a personnel door",
  "portable-maintenance-workshop-rear.webp":
    "Plain back wall of the 40 × 12 ft portable maintenance workshop in an industrial yard",
  // Portable Ticket Counter Cabin (id 70, POC-TCC-1008): the gallery, in the order the owner chose ("All 4:
  // order 2, 4, 3, 1", 2026-12-19). No original of these views is on record, so the files are served
  // exactly as the owner dropped them, with no source claimed either way. No visible label or caption
  // (owner rule, 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE
  // entry. The copy's exterior and counter alts are matched to the pictures (owner, 2026-12-19: "Match the
  // pictures"): one wide sliding service window, not two, and a counter with a drawer-and-cupboard
  // pedestal. The copy's "shutters closed" and floor-plan views were not supplied; the front and back alts
  // name only what is visible, and never a photograph. What the price leaves out of the views is said
  // once, in the gallery note (productGalleryNotes), not in these alts.
  // The main image is served as the cleaned -v2 copy since 2026-12-23 (see products.ts); the alt is unchanged,
  // word for word.
  "portable-ticket-counter-cabin-front-corner-v2.webp":
    "10 × 8 ft portable ticket counter cabin with a wide sliding service window under a canopy and a steel door in the end wall",
  "portable-ticket-counter-cabin-interior.webp":
    "Fitted billing counter under the sliding service window, with a drawer-and-cupboard pedestal and a staff chair, beside the steel door and louvred window",
  "portable-ticket-counter-cabin-front.webp":
    "Front of the ticket counter cabin straight on, with the sliding service window, the canopy above it and the stainless-steel ledge below",
  "portable-ticket-counter-cabin-back.webp":
    "Plain back wall of the ticket counter cabin in a green steel frame, standing on steel feet",
  // Portable First Aid Room Cabin (id 67, POC-FAR-2010): the owner's four views in the order the owner
  // chose (2026-12-19, "All 4: order 2, 3, 4, 1"). The front corner carries the copy's exterior alt, word
  // for word; the interior carries the copy's treatment-area and hand-wash alts as one, with the dressing
  // trolley the picture shows (owner, "Match the pictures"); the front and the back get plain alts naming
  // what is visible. The copy's floor-plan alt is not used, because no floor plan was supplied. No original
  // of these views is on record, so the files are served exactly as the owner dropped them, with no source
  // claimed either way. Nothing is written on or under any single picture (owner rule, 2026-12-15), so they
  // are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. What the price leaves out of the
  // views is said once, in the gallery note (productGalleryNotes), not in these alts.
  // The main image is served as the cleaned -v2 copy since 2026-12-23 (see products.ts); the alt is unchanged,
  // word for word.
  "portable-first-aid-room-cabin-front-corner-v2.webp":
    "20 × 10 ft portable first aid room cabin with a wide entrance door",
  // The interior is the owner's view mirrored (-v2, 2026-12-22) so the door and windows match the outside
  // views; the alt is unchanged.
  "portable-first-aid-room-cabin-interior-v2.webp":
    "Examination bed, dressing trolley, hand-wash basin, medicine cabinet and attendant’s desk inside the first aid cabin",
  "portable-first-aid-room-cabin-front.webp":
    "Front of the 20 × 10 ft portable first aid room cabin with two sliding windows and the entrance door",
  "portable-first-aid-room-cabin-rear.webp":
    "Plain rear wall of the 20 × 10 ft portable first aid room cabin",
  // Portable Salon Cabin (id 66, POC-SLN-2010): the owner's four views in the order the owner chose
  // (2026-12-19, "All 4: order 2, 3, 4, 1"). The front corner carries the copy's exterior alt, word for
  // word; the front view carries the copy's styling-area alt, since the two stations show through its
  // display window; the back and the roof get plain alts naming what is visible. The copy's shampoo-area
  // and floor-plan alts are not used, because those views were not supplied. No original of these views
  // is on record, so the files are served exactly as the owner dropped them, with no source claimed either
  // way. Nothing is written on or under any single picture (owner rule, 2026-12-15), so they are not in
  // CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. What the price leaves out of the views is
  // said once, in the gallery note (productGalleryNotes), not in these alts.
  // The main image is served as the cleaned -v2 copy since 2026-12-22 (see products.ts); the alt is unchanged,
  // word for word.
  "portable-salon-cabin-front-corner-v2.webp":
    "20 × 10 ft portable salon cabin with a glazed entrance and display window",
  "portable-salon-cabin-front.webp":
    "Two styling stations with mirrors and station lighting inside the salon cabin, seen through its display window",
  "portable-salon-cabin-rear.webp":
    "Plain rear wall of the 20 × 10 ft portable salon cabin",
  "portable-salon-cabin-roof.webp":
    "Roof of the 20 × 10 ft portable salon cabin seen from above",
  // Portable Retail Showroom (id 65, POC-PRS-3012): the gallery, in the order the owner chose ("All 4:
  // order 1, 4, 3, 2", 2026-12-19). The copy's exterior alt is used for the front corner, word for word;
  // its display-area, counter-and-stock-room and floor-plan alts are not used, because those views were
  // not supplied, so the other three alts name only what each picture shows (owner, 2026-12-19). No
  // original of these views is on record, so the files are served exactly as the owner dropped them, with
  // no source claimed either way. No visible label or caption (owner rule, 2026-12-15), so they are not in
  // CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry, and never a photograph. What the price
  // leaves out of the views is said once, in the gallery note (productGalleryNotes), not in these alts.
  "portable-retail-showroom-three-quarter.webp":
    "30 × 12 ft portable retail showroom with a full glass front and signage fascia",
  "portable-retail-showroom-front.webp":
    "Front of a portable retail showroom straight on, with two glass display panes either side of a central glazed double door, and garment rails, open shelving, display plinths, track lighting and a billing counter facing the entrance inside",
  "portable-retail-showroom-rear.webp":
    "Plain rear wall of a portable retail showroom with cream insulated panels in a dark steel frame and no openings, standing on concrete blocks",
  "portable-retail-showroom-roof.webp":
    "Portable retail showroom seen from above, with cream roof panels in a dark steel frame and the entrance ramp at the middle of the long side",
  // Resort Reception Cabin, 20 × 10 ft (id 61, POC-RRC-2010): the gallery, in the order the owner chose
  // ("All 4: order 2, 3, 1, 4", 2026-12-18). No original of these views is on record, so the files are
  // served exactly as the owner dropped them, with no source claimed either way. No visible label or
  // caption (owner rule, 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no
  // CARD_IMAGE_DISCLOSURE entry. The owner's copy gives the exterior and interior alts; each is matched to
  // the view it is used on (two front windows, as the pictures show), and the two extra views get alts
  // that name only what is visible, never a photograph. What the price includes is said once, in the
  // gallery note (productGalleryNotes), not in these alts.
  // The main image is served as the cleaned -v2 copy since 2026-12-23 (see products.ts); the alt is unchanged,
  // word for word.
  "resort-reception-cabin-three-quarter-v2.webp":
    "20 × 10 ft resort reception cabin with a glazed entrance and wide front windows, seen from a front corner",
  "resort-reception-cabin-interior.webp":
    "Check-in counter and guest waiting seats inside the reception cabin",
  "resort-reception-cabin-front.webp":
    "Front of the reception cabin straight on, with a glazed entrance door between two wide windows, timber-look cladding at each end, wooden steps and two potted plants",
  "resort-reception-cabin-back.webp":
    "Plain back wall of the reception cabin with cream panels and no openings, standing on concrete blocks on gravel",
  // Electrical Control Room Cabin (id 64, POC-ECR-2010): the owner's five views (2026-12-19), in the order
  // the owner chose (2, 3, 4, 5, 1). The copy asks for "alt text that matches each image": the exterior
  // keeps the copy's own alt, word for word; the panel-wall alt is the copy's without the trench covers and
  // aisle mat, which the picture does not show (the owner chose to match the pictures); the front, back and
  // roof views, which the copy does not list, name only what each shows. The copy's operator's-area and
  // floor-plan views were not supplied. Nothing is written on or under any single picture (owner rule,
  // 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry.
  // The main image is served as the cleaned -v2 copy since 2026-12-22 (see products.ts); the alt is unchanged,
  // word for word.
  "electrical-control-room-cabin-three-quarter-v2.webp":
    "20 × 10 ft electrical control room cabin with double equipment-entry doors",
  // The interior is the owner's view mirrored (-v2, 2026-12-22) so the doors, window and end wall match the
  // outside views; the alt is unchanged.
  "electrical-control-room-cabin-interior-v2.webp":
    "Interior panel wall with a row of electrical panels opposite the double equipment-entry doors",
  "electrical-control-room-cabin-front.webp":
    "Front of the electrical control room cabin with double equipment-entry doors and a sliding window",
  "electrical-control-room-cabin-rear.webp":
    "Window-free back wall of the electrical control room cabin",
  "electrical-control-room-cabin-roof.webp":
    "Roof of the 20 × 10 ft electrical control room cabin seen from above",
  // Portable Glass Office Cabin (id 76, POC-PGO-4010): the gallery, in the order the owner chose ("2, 1, 4,
  // 3", 2026-12-23). No visible label or caption (owner rule, 2026-12-15), so they are not in
  // CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. The main view keeps the copy's first alt
  // and the back view the copy's fourth, word for word. The copy's meeting-room and open-workspace
  // interiors were not supplied, so the front and top views name only what each shows, never a
  // photograph. What the price leaves out of the views is said once, in the gallery note
  // (productGalleryNotes), not in these alts.
  "portable-glass-office-cabin-front-corner.webp":
    "40 × 10 ft portable glass office cabin with full-width front glazing and a glazed entrance",
  "portable-glass-office-cabin-front.webp":
    "Front of the portable glass office cabin, with the meeting room on one side of the glazed double door and the private office on the other",
  "portable-glass-office-cabin-aerial.webp":
    "Portable glass office cabin seen from above, with its profile-sheet roof and glazed front",
  "portable-glass-office-cabin-back.webp":
    "Rear of a portable glass office cabin with a solid insulated wall and two sliding windows",
  // Portable Restaurant Cabin (id 78, POC-PRC-4012): the gallery, in the order the owner chose ("2, 1, 3,
  // 4", 2026-12-24). No visible label or caption (owner rule, 2026-12-15), so they are not in
  // CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. The copy lists no alt texts, so each alt
  // names only what its view shows, never a photograph. The dining view shows more tables than the
  // standard six, two wall-mounted split AC units and no kitchen, and the outside views show sign lettering:
  // what the standard package includes is said once, in the gallery note (productGalleryNotes), not in
  // these alts (owner, 2026-12-24: "Copy + one note").
  "portable-restaurant-cabin-front-corner.webp":
    "40 × 12 ft portable restaurant cabin with panoramic glass windows and double glass entrance doors in a wood-finish surround under an entrance canopy",
  "portable-restaurant-cabin-front.webp":
    "Front of the portable restaurant cabin straight on, with three panoramic window bays and the double glass entrance doors",
  "portable-restaurant-cabin-interior.webp":
    "Dining area inside the portable restaurant cabin, with wooden tables and chairs, wood-finish flooring, recessed ceiling lights and panoramic windows along one wall",
  "portable-restaurant-cabin-rear.webp":
    "Rear wall of the portable restaurant cabin in corrugated steel cladding, with three sliding windows",
  // Portable Cloud Kitchen, 20 × 10 ft (id 79, POC-PCK-2010): the gallery, the front three-quarter view
  // first, then the front, the roof from above and the back. No visible label or caption (owner rule,
  // 2026-12-15), so they are not in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. Each alt
  // names only what its view shows, never a photograph. What the standard package leaves out of the views is
  // said once, in the gallery note (productGalleryNotes), not in these alts.
  "portable-cloud-kitchen-front-corner.webp":
    "20 × 10 ft portable cloud kitchen with a light-grey corrugated exterior, a yellow fascia band, a lift-up rider dispatch hatch with an external shelf and a roof exhaust duct",
  "portable-cloud-kitchen-front.webp":
    "Front of the portable cloud kitchen: the insulated steel door with its vision panel and closer, the dispatch hatch with its stainless steel shelf and the sliding window",
  "portable-cloud-kitchen-aerial.webp":
    "Portable cloud kitchen seen from above, with its corrugated metal roof, the exhaust duct and cowl at one end and the dispatch hatch canopy at the front",
  "portable-cloud-kitchen-back.webp":
    "Rear of the portable cloud kitchen: a plain light-grey corrugated steel wall, with the exhaust duct rising above the roof",
  // Container Coffee Shop, 20 × 10 ft (id 77, POC-CCS-2010): the gallery, the front three-quarter view
  // first, then the front and the back. No visible label or caption (owner rule, 2026-12-15), so they are not
  // in CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. Each alt names only what its view shows,
  // never a photograph. What the standard package leaves out of the views is said once, in the gallery note
  // (productGalleryNotes), not in these alts.
  "container-coffee-shop-front-corner.webp":
    "20 × 10 ft container coffee shop with an olive-green corrugated exterior, wood-finish front cladding and a takeaway serving hatch under a lift-up canopy",
  "container-coffee-shop-front.webp":
    "Front of the container coffee shop, with the serving hatch and its external shelf between a glass window and the full-height glass entrance door",
  "container-coffee-shop-back.webp":
    "Rear of the container coffee shop: a plain olive-green corrugated steel wall",
  // Portable Franchise Outlet, 20 × 10 ft (id 83, POC-PFO-2010): the gallery, the front three-quarter view
  // first, then the front and the back. No label on the pictures (owner rule, 2026-12-15), so they are not in
  // CONCEPT_VIEW_IMAGES and have no CARD_IMAGE_DISCLOSURE entry. Owner, 2026-12-24 (page-specific, like the
  // Courtyard House alts and the Laundry Room note): "Identify generated images as illustrative product
  // concepts, not photographs of an actual manufactured cabin." So each alt opens "Product concept of" and the
  // gallery note says so (productImageCaptions.test bans the older "Illustrative" wording, and
  // visibleImageCaption drops any sentence saying "not a photograph", hence the wording). Each alt names only
  // what its view shows, including the wood-finish cladding (in the package) and, on the front, the non-food
  // configuration the views show.
  "portable-franchise-outlet-front-corner.webp":
    "Product concept of the 20 × 10 ft portable franchise outlet: a charcoal fascia and canopy, wood-finish slatted cladding beside a full-width glass frontage and glass double doors, and a teal corrugated side wall",
  "portable-franchise-outlet-front.webp":
    "Product concept of the portable franchise outlet's front in its non-food configuration: display shelving behind the glass frontage, the service counter behind the glass double doors and wood-finish cladding at each end",
  "portable-franchise-outlet-back.webp":
    "Product concept of the portable franchise outlet's rear: a plain teal corrugated steel wall on support pads",
  // 20ft Storage Container – Corten Steel (id 12, issue #100)
  "20ft-storage-container-corten-steel-three-quarter.webp":
    "20ft Corten Steel Storage Container – Portable Office Cabin",
  "20ft-storage-container-corten-steel-front.webp":
    "20ft Corten Steel Storage Container front view with cargo doors – Portable Office Cabin",
  "20ft-storage-container-corten-steel-side-elevation.webp":
    "20ft Corten Steel Storage Container side view – Portable Office Cabin",
  // Container Cafe & Restaurant (id 47). None is a photograph of a delivered cafe. The front exterior
  // is a confirmed AI-generated image (CONCEPT_VIEW_IMAGES, productImageDisclosure.ts), so its alt
  // says "Concept view"; the other four have no recorded source file and say "Reference image".
  "container-cafe-restaurant-kitchen.webp":
    "Reference image of a container kitchen with stainless steel counters, exhaust hood and a garden-facing window",
  "container-cafe-restaurant-front-exterior.webp":
    "Concept view of a two-storey container cafe from the front: a blue upper container with a long glazed dining room on steel columns, a yellow ground-floor container cafe, an outside staircase and a lawn with benches",
  "container-cafe-restaurant-staircase-deck.webp":
    "Reference image of a steel staircase to an upper deck beside a yellow ground-floor container cafe",
  "container-cafe-restaurant-aerial.webp":
    "Reference image of a stacked container cafe concept seen from above, with a lawn and outdoor seating",
  "container-cafe-restaurant-dining-interior.webp":
    "Reference image of the upper-floor dining room in a container restaurant concept, with full-height glazing",
  // Porta Cabin (id 9), held cabin page 2026-12-04 (#415): the -v2 renders from #396. No original with
  // a C2PA or IPTC record is on file for them, so under the badge rule (owner, 2026-12-08) each alt
  // says "Reference image" (was "Illustrative render") and names only what is visible (no size claim).
  "porta-cabin-front-v2.webp":
    "Reference image of a dark grey porta cabin with a full-height glass front, a single door and a wall light, on a timber deck in a gravel yard",
  "porta-cabin-side.webp":
    "Reference image of the long side of a dark grey porta cabin with a light strip under the roof edge, on gravel",
  "porta-cabin-rear-v2.webp":
    "Reference image of the rear end of a dark grey porta cabin with a small service panel, beside a timber deck",
  "porta-cabin-interior-office-v2.webp":
    "Reference image of a porta cabin interior set up as an office, with a desk, a chair, a wood-look floor and full-height windows",
  "porta-cabin-interior-kitchen-v2.webp":
    "Reference image of a porta cabin interior with a kitchenette counter, full-height windows and a bed in the foreground",
  // MS Container Office Cabin (id 20). Owner-supplied pictures (owner, 2026-12-03), shown as REFERENCE
  // IMAGES: no camera original or stock record verifies them or ties them to the 15 ft x 10 ft unit
  // sold, so each alt says "Reference image" and names only what is visible (no size, material or
  // included-fitting claims), and one gallery note says the cabin shown may differ. No on-image label.
  // The five full-frame images in the gallery:
  "container-office-cabin-exterior-door-side-example.webp":
    "Reference image of a white and blue container office cabin with a door and three windows fitted with grilles",
  "container-office-cabin-interior-wide-example.webp":
    "Reference image of a container office interior with wood-grain wall panels, two ceiling fans, a tube light and sliding windows",
  "container-office-cabin-exterior-end-view-example.webp":
    "Reference image of a white and blue container office cabin seen from one end, with an outdoor wall light and three windows fitted with grilles",
  "container-office-cabin-exterior-long-side-example.webp":
    "Reference image of the long side of a white and blue container office cabin, with three windows fitted with grilles",
  "container-office-cabin-roof-aerial-example.webp":
    "Reference image of a container office cabin seen from above, showing its blue profiled roof sheets",
  // Location shipping containers (ids 30–34), 2026-12-04 (#414): the one gallery image of each page is
  // a studio render, not a photograph of the unit sold, with no source file on record, so under the
  // badge rule (owner, 2026-12-08) the alt says "Reference image" (was "Illustrative example") and
  // names only what is visible (no size, place or grade claim). src/assets/products holds DIFFERENT
  // pictures under the same file names for the pages' content sections; those carry their own alt
  // props in the ShippingContainer*Content.tsx components and never read this table.
  "shipping-container-krishnagiri-storage.webp":
    "Reference image of a maroon steel shipping container with its cargo doors closed",
  "shipping-container-sipcot-yard.webp":
    "Reference image of a dark green steel shipping container with its cargo doors closed, standing on a concrete plinth",
  "shipping-container-chennai-port.webp":
    "Reference image of a beige steel shipping container with its cargo doors closed",
  "shipping-container-narsapura-yard.webp":
    "Reference image of a charcoal-grey steel shipping container with its cargo doors closed, on a concrete slab",
  "shipping-container-peenya-industrial.webp":
    "Reference image of a grey steel shipping container with its cargo doors closed, on a low concrete plinth",
  // Container Office (id 10, 25 ft x 14 ft), 2026-12-01. Owner-supplied steel container-office
  // images showing a standard container body, not the 25 × 14 ft unit, with no recorded source file,
  // so each alt says "Reference image" and names only what is visible: no size claim.
  "container-office-3.webp":
    "Reference image of a white and blue steel container office, three-quarter view, with a steel door and two aluminium sliding windows",
  "container-office-5.webp":
    "Reference image of a white and blue steel container office seen side-on, with a steel door between two aluminium sliding windows",
  "container-office-2.webp":
    "Reference image of a white and blue steel container office, showing its windowed side and corrugated end wall",
  "container-office-1.webp":
    "Reference image of a white and blue steel container office seen from above, showing its corrugated steel roof and corner lifting lugs",
  "container-office-4.webp":
    "Reference image of a finished container office interior with wood-grain wall and ceiling panels, wood-look flooring, ceiling fans and roller blinds",
  // Container Office 20 ft x 10 ft (POC-CO-20X10): the owner confirmed on 2026-12-13 that these four
  // images are AI-generated images of our own 20 ft x 10 ft build (CONCEPT_VIEW_IMAGES,
  // productImageDisclosure.ts). Each file is that size's copy of container-office-3, -5, -2 or -1
  // (same picture data; the three-quarter view since has safety grills drawn on its two visible
  // windows) and carries the IPTC digital source type "trainedAlgorithmicMedia" in its XMP. Each alt
  // says "Concept view" and names only what is visible plus the owner-confirmed size; the window
  // material is left to the spec table.
  "container-office-20x10-concept-three-quarter.webp":
    "Concept view of our 20 ft × 10 ft white and blue steel container office, three-quarter view, with a steel door and two sliding windows with safety grills",
  "container-office-20x10-concept-front.webp":
    "Concept view of our 20 ft × 10 ft white and blue steel container office seen side-on, with a steel door between two sliding windows",
  "container-office-20x10-concept-rear.webp":
    "Concept view of our 20 ft × 10 ft white and blue steel container office from the rear corner, with one sliding window on its long side and a corrugated end wall",
  "container-office-20x10-concept-roof.webp":
    "Concept view of our 20 ft × 10 ft white and blue steel container office seen from above, showing its corrugated steel roof and corner lifting lugs",
  // The first version's 4:3 crops of two of them. No longer in the gallery; the files are kept so
  // URLs already crawled (og:image, JSON-LD) resolve.
  "container-office-cabin-exterior-example.webp":
    "Reference image of a white and blue container office cabin with a door and three windows fitted with grilles",
  "container-office-cabin-interior-example.webp":
    "Reference image of a container office interior with wood-grain wall panels, two ceiling fans, a tube light and sliding windows",
  // Security Cabin (id 26): front, rear and roof views supplied by the owner on 2026-12-08. Their
  // source files carry OpenAI (ChatGPT) content credentials (confirmed AI-generated), so each alt says
  // "Concept view" and names only what is visible: no size, material or included-fitting claims.
  "security-cabin-front-elevation.webp":
    "Concept view of a security cabin from the front, with a half-glazed door between a narrow window and a sliding window, cream upper walls, dark grey lower panels and an overhanging flat roof",
  // The rear view was published as security-cabin-side-elevation.webp until 2026-12-08; its source file
  // is titled "rear view", so the website copy was renamed (the old file is kept, unused).
  "security-cabin-rear-elevation.webp":
    "Concept view of the security cabin from the rear, with a wide two-panel sliding window above a dark grey lower panel, under the overhanging flat roof",
  "security-cabin-roof-top-view.webp":
    "Concept view of the security cabin seen from directly above, showing its flat dark grey roof in three panels",
  // Used 20 ft Shipping Container, As-Is Grade (id 29, POC-SC-KRMG): the door end, rear and interior
  // views (owner, 2026-12-08). Generated with ChatGPT (gpt-image); each supplied original carries
  // signed OpenAI C2PA content credentials, and each file carries the IPTC digital source type
  // "trainedAlgorithmicMedia" in its XMP. Each alt says "Concept view" and names only what is visible:
  // no size, grade or condition claim about the unit sold. The three-quarter view, the first image,
  // is in productImageDisclosure.ts because it is also the card image.
  "used-20ft-shipping-container-as-is-concept-door-end.webp":
    "Concept view of the closed cargo doors of a weathered navy-blue shipping container, seen straight on, with four vertical locking bars and handles and rust along the bottom rail",
  "used-20ft-shipping-container-as-is-concept-rear-wall.webp":
    "Concept view of the corrugated rear end wall of a weathered navy-blue shipping container, with rust on the corner posts and along the top and bottom rails",
  "used-20ft-shipping-container-as-is-concept-interior-doors-open.webp":
    "Concept view of a weathered navy-blue shipping container with both cargo doors open, showing an empty interior with grey corrugated walls, a ribbed ceiling and a worn wooden floor",
  // VIP Container Office (id 41): the owner's own renders (owner, 2026-12-08), lettering removed. They
  // carry no source metadata and no original with a C2PA or IPTC record is on file, so under the
  // badge rule (owner, 2026-12-08) they are "Reference image", not "Concept view". Each alt names only
  // what is visible: no size claim (the unit sold is 40 x 14 ft; the gallery note says the one shown
  // may differ). The front view's alt is in productImageDisclosure.ts, as it is also the card image.
  "vip-container-office-render-angled.webp":
    "Reference image of the grey container office at an angle, showing its corrugated side wall, a glazed end, the steel door and timber entrance steps",
  "vip-container-office-render-entrance.webp":
    "Reference image of the container office's glazed corner room with a table and chairs inside, beside the steel entrance door with a wall light and timber steps",
  "vip-container-office-render-side.webp":
    "Reference image of the container office's plain corrugated side wall, with a glazed corner at one end and a planted border along its base",
  "vip-container-office-render-interior.webp":
    "Reference image of the container office interior with pale and wood-finish wall panels, recessed and pendant lights, a desk with two office chairs, a low cabinet and full-height windows",
  // Container Site Office, 40 ft × 10 ft (POC-CSO-4010): the rest of its gallery. Same source as its
  // main image (PR #389, no camera original or job record), so "Reference image" (owner, 2026-12-08);
  // each alt names only what is visible. The main image's alt is in productImageDisclosure.ts.
  "container-site-office-side.webp":
    "Reference image of a long white container site office seen at an angle from its left end, with two doors and four windows along its front, a navy-blue base band and a planted gravel border",
  "container-site-office-side-angle.webp":
    "Reference image of a white container site office seen at an angle from one end, with three windows and a small high window along its long side, a navy-blue base band and a planted gravel border",
  "container-site-office-rear.webp":
    "Reference image of a white container site office from a rear corner, its long back wall without doors or windows above a navy-blue base band, with a smaller cabin behind it",
  "container-site-office-interior.webp":
    "Reference image of a container site office interior: two rows of wood-finish workstations with black mesh chairs, overhead cabinets, a half-height partition at the far end, ceiling fans and sliding windows",
  // Site-office-container, portable-toilet and security-cabin card images (2026-11-27) — see
  // productImageDisclosure.ts; the same alt text is used on the category cards.
  ...Object.fromEntries(Object.entries(CARD_IMAGE_DISCLOSURE).map(([file, d]) => [file, d.alt])),
};

/**
 * A short visible label printed on a gallery image while it is the one shown, keyed by file
 * basename. For images that are not confirmed photographs of the unit sold on the page, so the
 * disclosure sits on the image itself and not only in its alt text or the gallery note.
 */
export const productImageLabels: Record<string, string> = {
  "container-office-1.webp": REFERENCE_IMAGE_LABEL,
  "container-office-2.webp": REFERENCE_IMAGE_LABEL,
  "container-office-3.webp": REFERENCE_IMAGE_LABEL,
  "container-office-4.webp": REFERENCE_IMAGE_LABEL,
  "container-office-5.webp": REFERENCE_IMAGE_LABEL,
  // Container Office 20 ft x 10 ft: AI-generated, owner-confirmed 2026-12-13 (see their alt text above
  // and CONCEPT_VIEW_IMAGES in productImageDisclosure.ts).
  "container-office-20x10-concept-three-quarter.webp": CONCEPT_VIEW_LABEL,
  "container-office-20x10-concept-front.webp": CONCEPT_VIEW_LABEL,
  "container-office-20x10-concept-rear.webp": CONCEPT_VIEW_LABEL,
  "container-office-20x10-concept-roof.webp": CONCEPT_VIEW_LABEL,
  // Security Cabin (id 26) front, rear and roof views: confirmed AI-generated images (see their alt
  // text above and CONCEPT_VIEW_IMAGES in productImageDisclosure.ts).
  "security-cabin-front-elevation.webp": CONCEPT_VIEW_LABEL,
  "security-cabin-rear-elevation.webp": CONCEPT_VIEW_LABEL,
  "security-cabin-roof-top-view.webp": CONCEPT_VIEW_LABEL,
  // Used 20 ft Shipping Container, As-Is Grade (id 29) door end, rear and interior views: confirmed
  // AI-generated images (CONCEPT_VIEW_IMAGES). The three-quarter view's label comes from
  // productImageDisclosure.ts.
  "used-20ft-shipping-container-as-is-concept-door-end.webp": CONCEPT_VIEW_LABEL,
  "used-20ft-shipping-container-as-is-concept-rear-wall.webp": CONCEPT_VIEW_LABEL,
  "used-20ft-shipping-container-as-is-concept-interior-doors-open.webp": CONCEPT_VIEW_LABEL,
  // (60 × 24 ft G+1 Workmen Accommodation, id 39: no label on its images, owner 2026-12-13.)
  // VIP Container Office (id 41): the owner's own renders, source not on record (see their alt text
  // above). The front view gets its label from productImageDisclosure.ts.
  "vip-container-office-render-angled.webp": REFERENCE_IMAGE_LABEL,
  "vip-container-office-render-entrance.webp": REFERENCE_IMAGE_LABEL,
  "vip-container-office-render-side.webp": REFERENCE_IMAGE_LABEL,
  "vip-container-office-render-interior.webp": REFERENCE_IMAGE_LABEL,
  // Container Site Office (POC-CSO-4010) gallery: source unverified (see the alt text above). Its main
  // image's label comes from productImageDisclosure.ts below.
  "container-site-office-side.webp": REFERENCE_IMAGE_LABEL,
  "container-site-office-side-angle.webp": REFERENCE_IMAGE_LABEL,
  "container-site-office-rear.webp": REFERENCE_IMAGE_LABEL,
  "container-site-office-interior.webp": REFERENCE_IMAGE_LABEL,
  // Badged images among the category card images (productImageDisclosure.ts).
  ...Object.fromEntries(
    Object.entries(CARD_IMAGE_DISCLOSURE).flatMap(([file, d]) => (d.label ? [[file, d.label]] : [])),
  ),
};

/**
 * A visible line printed under a product's gallery, keyed by the product's canonical slug (the
 * slug survives an admin DB edit of the row; a field on the record might not). Used where the
 * gallery needs a disclosure the alt text alone cannot carry — e.g. that every image is a render.
 */
export const productGalleryNotes: Record<string, string> = {
  // Prefab Porta Cabin (id 23): deliberately NO gallery note. Owner, 2026-12-15: no text below the
  // cabin image (no caption, no "Concept view" or "Reference image"). Its alt text stays descriptive.
  "portable-shop-cabin":
    "All images on this page are reference images of the shop cabin, not photographs of a delivered unit. Shelves and stock shown inside are not included in the price.",
  // Workmen Accommodation: the gallery is the three AI-generated images supplied with the owner's 60 × 24 ft
  // page copy (2026-12-13). The owner asked for no "concept" or "illustrative" wording on them and chose
  // to show the front view, which reads shorter than 60 ft, with this note. The second sentence is the
  // owner's own wording (2026-12-15) and is the only part shown while image labels are off; the first is
  // provenance and stays hidden (visibleImageCaption).
  "workmen-accommodation":
    "The images show the block’s design, not a delivered unit. Your written quotation confirms the room layout, staircase position and any furniture included in your order.",
  "container-cafe-restaurant":
    "The images on this page are concept views and reference images of container cafe designs, not photographs of a completed project.",
  "ms-container-office-cabin":
    "Reference photos. The cabin shown may differ in size and layout from the cabin we quote for you; its outside dimensions and fittings are confirmed in your written quotation.",
  "container-office":
    "Images marked “Reference image” show our steel container office construction, not the 25 ft × 14 ft unit sold on this page, and may differ from it in size, layout and finish. What the unit includes is set out in its specifications.",
  // Location shipping containers (ids 30–34), 2026-12-04 (#414): every image on these pages is a
  // render with no source on record, so they are called reference images (badge rule, 2026-12-08).
  "refurbished-20ft-shipping-container-premium":
    "All images on this page are reference images of shipping containers, not photographs of the unit you receive.",
  "refurbished-20ft-shipping-container-industrial":
    "All images on this page are reference images of shipping containers, not photographs of the unit you receive.",
  "used-20ft-shipping-container-wind-water-tight":
    "All images on this page are reference images of shipping containers, not photographs of the unit you receive.",
  "refurbished-20ft-shipping-container":
    "All images on this page are reference images of shipping containers, not photographs of the unit you receive.",
  "used-20ft-shipping-container-cargo-worthy":
    "All images on this page are reference images of shipping containers, not photographs of the unit you receive.",
  // Product SEO pass 2026-11-25 (brief: identify generated product illustrations accurately).
  // products.ts records both galleries as renders ("Owner-supplied render set", id 8; "six renders
  // supplied 2026-09-04", id 46), and every frame was checked by eye. No source file with AI or camera
  // metadata is on record, so since 2026-12-08 they are called reference images (badge rule).
  "luxury-prefab-villa-g-1-floors":
    "All images on this page are reference images of the villa design, not photographs of a completed home. The landscaping, pool and furniture shown are not part of the listed specification.",
  // Tool Store Container with Issue Counter (id 54): the owner's discreet gallery-level disclosure, shown as a
  // line under the thumbnails, outside the images; nothing is overlaid on them (owner, 2026-12-18). The
  // views show a steel counter and one cage; the specification (laminated counter, two lockable cages, two
  // high-level ventilators) is what is built, so the note says the images may differ from it.
  "tool-crib-issue-counter-container":
    "Images are design visualisations and may differ in detail from the specifications on this page.",
  // Security Cabin (id 26): each gallery image carries its own label (productImageDisclosure.ts), and
  // the listing is enquiry-only (#430), so the buyer's cabin is defined by the written quotation.
  "security-cabin":
    "Your cabin’s size, windows, fittings and finish are confirmed in your written quotation.",
  // The images show a wood-finish door, grilled windows and office furniture; the priced build has
  // an MS flush door and aluminium sliding windows (see its specifications) and no furniture.
  "steel-portable-cabin":
    "All images on this page are reference images of steel portable cabins, not photographs of a delivered unit. Doors, windows, colours and finish may differ from the priced 20 × 10 ft build, and furniture shown inside is not included.",
  // Owner, 2026-12-02: window grills are fitted as standard on the Porta Cabin, but no image in its
  // gallery shows them. The spec row (products.ts) states the grill; this note is the one visible
  // place that says the images do not show it.
  "porta-cabin":
    "Window grills are fitted as standard on this cabin but are not shown in the images on this page.",
  // VIP Container Office (id 41): every image is a render (owner, 2026-12-08), and the unit shown is
  // not confirmed as the 40 × 14 ft unit sold. Furniture is a paid add-on (products.ts).
  "vip-container-office":
    "All images on this page are reference images, not photographs of a delivered unit. Size, layout, glazing and finish may differ from the 40 × 14 ft unit sold on this page, and furniture shown is a paid add-on.",
  // Portable Courtyard House (id 60): the views show loose furniture, curtains, appliances, upper and base
  // kitchen cabinets and a paved sit-out with steps. The included fit-out is the kitchen counter with base
  // cabinets and sink, bathroom sanitaryware and a wardrobe in each bedroom (owner, 2026-12-18), and paving
  // or decking is quoted separately. One sentence, a what-is-included fact, not an image label (the owner
  // chose this note for each of the other new prefab homes, 2026-12-17).
  "portable-courtyard-house":
    "Loose furniture, curtains, appliances, upper kitchen cabinets and the sit-out paving and steps shown are not part of the base price.",
  // Portable Studio House, 30 × 12 ft (id 57): the interior view shows furniture, appliances and upper
  // kitchen cabinets, which the copy lists as optional upgrades. Owner, 2026-12-17 ("Add one
  // included-items note"): this one sentence, a what-is-included fact, not an image label.
  "portable-studio-home-30x12":
    "Furniture, appliances and upper kitchen cabinets shown are not part of the standard price.",
  // Portable 1BHK House (id 58): the views show furniture, appliances, kitchen cabinets and a front deck,
  // which the copy lists as optional upgrades or leaves out of the standard fit-out. Owner, 2026-12-17
  // ("One note covering all"): this one sentence, a what-is-included fact, not an image label.
  "portable-1bhk-home":
    "Furniture, appliances, kitchen cabinets and the front deck shown are not part of the standard price.",
  // Prefab Laundry Room Cabin (id 62): the views show two washing machines, a stainless-steel table and
  // folded linen. The standard price has machine connections only and a laminate folding counter (a
  // stainless-steel counter is an optional extra). The what-is-included sentence is the note matched to
  // the pictures, which the owner chose on 2026-12-18. In the final corrections the same day the owner
  // asked for the generated views to be identified as design visualisations in a separate gallery note,
  // with nothing on the images, and chose this visible note over alt text: a page-specific exception to
  // the no-label rule of 2026-12-15, like the hidden alts on the Courtyard House. All three views match
  // AI-generated originals (content credentials kept in the owner's private files).
  "prefab-laundry-room-cabin":
    "These images are design visualisations of the cabin. The washing machines, stainless-steel table and linen shown are not part of the standard cabin price.",
  // Prefab Farm Stay Cottage (id 59): the views show the covered sit-out and the furniture, which the copy
  // lists as optional upgrades, and furnishings. Owner, 2026-12-17 ("Add one included-items note"): this
  // one sentence, a what-is-included fact, not an image label.
  "portable-farm-stay-room":
    "The covered sit-out, furniture and furnishings shown are optional upgrades, not part of the standard price.",
  // Weighbridge Operator Cabin (id 63): the views show a computer, a weighing indicator and an office chair.
  // The copy says the weighbridge vendor supplies the indicator, PC, printer and UPS, and lists no chair.
  // Owner, 2026-12-19 ("Add one note"): this one sentence, a what-is-included fact, not an image label.
  "weighbridge-operator-cabin":
    "The computer, weighing indicator and office chair shown are not part of the standard cabin price.",
  // Prefabricated Classroom (id 73): the views show desks, benches and a teacher's desk and chair, which the
  // copy says are supplied by the customer or quoted as options, and the plinth and entrance steps, which
  // the customer prepares. Owner, 2026-12-19 ("Match the pictures"): this one sentence, a what-is-included
  // fact, not an image label.
  "prefabricated-classroom":
    "The desks, benches and teacher’s furniture shown are not part of the standard price, and the plinth and entrance steps are built by the customer to the agreed drawing.",
  // Portable Bakery Outlet Cabin (id 72): the views show a curved-glass chilled display unit, a computer, a
  // receipt printer and baked goods. The copy lists the chilled display unit as an option and includes none
  // of the others. Owner, 2026-12-19 ("Match the pictures + note"): this one sentence, a what-is-included
  // fact, not an image label.
  // The views show two display cases side by side (checked 2026-12-21): the one beside the billing counter, with
  // the cakes, is the chilled unit the price leaves out; the far one is the included dry display. The note
  // says which is which, a what-is-included fact.
  "portable-bakery-outlet-cabin":
    "The chilled display unit beside the billing counter, the computer, receipt printer and baked goods shown are not part of the standard price; the glass dry display at the far end of the counter is included.",
  // Portable School Library (id 75): the views show books on the shelves and tables, which the copy says are
  // customer-supplied or quoted as options, and no view shows the entrance end, where the children's corner
  // and issue counter sit. Owner, 2026-12-19 ("Match pictures + note"): one note of what-is-included facts,
  // not an image label. The approved wording also named a computer and decor; the views show neither, so
  // the note names the books only.
  "portable-school-library":
    "The books shown are not part of the standard price. The children’s corner and issue counter at the entrance end are not in view.",
  // Portable CCTV Monitoring Room Cabin (id 68): the views show monitors, computers, an equipment rack, an
  // installed split air conditioner (indoor and outdoor units), a dome camera above the door, operator
  // chairs and steel entrance steps. The copy says the integrator supplies the screens, recorders, rack,
  // UPS and AC (the rack and AC can be quoted as options), so the owner chose this one included-items note
  // (2026-12-19): a what-is-included fact, not an image label. Owner, 2026-12-21: the note also says the
  // interior view shows the layout, the written specification lists the included fittings (some sit
  // outside the frame) and the split AC shown is optional. "Shows", not "illustrates": no label wording.
  "portable-cctv-monitoring-room-cabin":
    "The interior view shows the layout; the written specification lists the included fittings. The split AC shown is optional, and the monitors, computers, equipment rack, dome camera, operator chairs and entrance steps shown are not part of the standard cabin price.",
  // Portable Mobile Repair Shop Cabin (id 71): the views show screwdrivers, a bench power supply, a board
  // holder and phone cases. The copy leaves tools and stock to the customer. Owner, 2026-12-19 ("Match the
  // pictures"): this one sentence, a what-is-included fact, not an image label.
  "portable-mobile-repair-shop-cabin":
    "The tools, test equipment and phone cases shown are not part of the standard price.",
  // Portable Flower Shop (id 84): the views show flowers and plants, flower buckets, signage lettering and a
  // computer at the billing counter, which the copy lists under "Not Included in the Price". The note names the
  // items shown that the package leaves out, in the owner's words of 2026-12-24, and says the rear louvre
  // ventilators the package does include are not shown: one note of what-is-included facts, not an image label
  // (the views are identified as generated only in their file metadata, owner 2026-12-24).
  "portable-flower-shop":
    "The flowers, plants, buckets, computers, refrigeration equipment, signage lettering and decorative accessories shown in the images are not included in the standard package. The two rear louvre ventilators are not shown.",
  // Portable Computer Lab (id 74): the views show computers, chairs, a cupboard and AC units, which the copy
  // leaves out of the base price. Owner, 2026-12-19 ("Match the pictures", with one note): this one
  // sentence, a what-is-included fact, not an image label.
  "portable-computer-lab":
    "The computers, chairs, cupboard and AC units shown are not part of the standard price.",
  // Portable Maintenance Workshop (id 69): the views show hand tools, tool boxes, a tool trolley and spare
  // parts, which the copy does not include in the base configuration. Owner, 2026-12-19 ("Add one note"):
  // this one sentence, a what-is-included fact, not an image label.
  "portable-maintenance-workshop":
    "The hand tools, tool boxes, tool trolley and spare parts shown are not part of the standard workshop price.",
  // Portable Ticket Counter Cabin (id 70): the views show a computer, a receipt printer and a cash box. The
  // copy says POS equipment is customer-supplied or quoted as an option. Owner, 2026-12-19 ("Match the
  // pictures"): this one sentence, a what-is-included fact, not an image label.
  "portable-ticket-counter-cabin":
    "The computer, receipt printer and cash box shown are not part of the standard cabin price.",
  // Portable First Aid Room Cabin (id 67): the views show a split AC unit (indoor and outdoor), entrance
  // steps, and medicines and supplies in the cabinet and on the trolley. The copy lists the split AC as
  // optional, does not mention steps, and leaves medicines and consumables to the customer. Owner,
  // 2026-12-19 ("Note incl. steps"): this one sentence, a what-is-included fact, not an image label.
  "portable-first-aid-room-cabin":
    "The split AC unit, entrance steps and medical supplies shown are not part of the standard price.",
  // Portable Salon Cabin (id 66): the views show two salon chairs, a wall-mounted split AC unit, plants and
  // hair products. The copy lists the chairs and AC units as options and does not include plants or
  // products. Owner, 2026-12-19 ("Match the pictures + note"): this one sentence, a what-is-included fact,
  // not an image label.
  "portable-salon-cabin":
    "The salon chairs, split AC unit, plants and hair products shown are not part of the standard price.",
  // Portable Retail Showroom (id 65): the views show stock on display, a computer and scanner on the
  // counter, plants and an entrance ramp (an option in the copy). Owner, 2026-12-19 ("Match the pictures'
  // fittings"): one note covering those, a what-is-included fact, not an image label.
  "portable-retail-showroom":
    "The stock, computer equipment, plants and entrance ramp shown are not part of the standard price.",
  // Resort Reception Cabin, 20 × 10 ft (id 61): the views show timber-look cladding (an option in the
  // copy), wooden entrance steps, potted plants and a computer, none of which the standard fit-out
  // includes. Owner, 2026-12-18 ("Add one note"): this one sentence, a what-is-included fact, not an
  // image label.
  "resort-reception-cabin":
    "The timber-look cladding, entrance steps, plants and computer equipment shown are not part of the standard price.",
  // Electrical Control Room Cabin (id 64): the views show a fitted row of electrical panels and an
  // installed split air conditioner (indoor and outdoor units). Neither is in the price: the cabin is sold
  // panel-ready, and the panels, switchgear and split AC can be supplied separately on quotation (owner,
  // 2026-12-24). The owner chose this one included-items note (2026-12-19): a what-is-included fact, not an
  // image label.
  "electrical-control-room-cabin":
    "The electrical panels and split air conditioner shown are not part of the standard cabin price.",
  // Portable Glass Office Cabin (id 76): the views show a meeting table and chairs, a desk and chairs, a
  // wall screen, lamps and plants, and the copy prices furniture separately; no view shows the pantry in
  // the entrance lobby. The copy asks for a gallery note if the images show furniture, and the owner chose
  // to keep the pantry in the price, out of view (2026-12-23): one note of what-is-included facts, not an
  // image label.
  "portable-glass-office-cabin":
    "The furniture, wall screen, lamps and plants shown are not part of the standard price. The pantry in the entrance lobby is not in view.",
  // Portable Restaurant Cabin (id 78): the dining view shows more tables than the standard six, two
  // wall-mounted split AC units and no kitchen, and the outside views show sign lettering; the copy seats
  // 24 at six tables, has a separate 12 × 12 ft kitchen, and leaves AC units and custom signage lettering
  // out of the price. Owner, 2026-12-24 ("Copy + one note"): this note, word for word, a what-is-included
  // fact, not an image label.
  "portable-restaurant-cabin":
    "The standard package seats 24 at six tables and includes a separate 12 × 12 ft kitchen. Split AC units and sign lettering are not included.",
  // Portable Cloud Kitchen (id 79): the views show signage lettering, which the copy lists under "Items Not
  // Included", and steel utensils, equipment and paper food bags, which the standard package does not include
  // (utensils and equipment are listed exclusions too): one note of what-is-included facts, not an image
  // label.
  "portable-cloud-kitchen":
    "The signage lettering, utensils, equipment and food packaging shown are not part of the standard package.",
  // Container Coffee Shop (id 77): the views show an espresso machine and a grinder, which the copy lists under
  // "Items Not Included", and bar stools, planters and the signage lettering, which the standard package does
  // not include (its lettering is a listed exclusion too): one note of what-is-included facts, not an image
  // label.
  "container-coffee-shop":
    "The espresso machine, grinder, bar stools, planters and signage lettering shown are not part of the standard package.",
  // Portable Franchise Outlet (id 83). Owner, 2026-12-24: identify the generated views as product concepts
  // (page-specific, as on the Laundry Room), say which configuration they show and which standard-package
  // items they do not show, and separate what is included from what is illustrated. The views show the
  // non-food configuration open for trading, so the rolling shutter, menu-board rail, delivery hatch and
  // back-of-house preparation area are out of view; the wood-finish cladding they show is in the package; the
  // display shelving (a customization quoted separately), stock, computer screen (POS systems are not
  // included), planters and fascia lettering (brand signage is not included) are not. Every sentence passes
  // visibleImageCaption unchanged (portableFranchiseOutlet.test.ts).
  "portable-franchise-outlet":
    "These images are product concepts shown for illustration and do not show an actual manufactured cabin. They show the non-food configuration; the rolling security shutter, menu-board rail, delivery collection hatch and back-of-house preparation area are not visible. The wood-finish front cladding shown is included in the standard package. The display shelving and stock, computer screen, planters and fascia lettering shown are not part of the standard package.",
};

/** The visible gallery note for a product slug, if it has one. */
export function getProductGalleryNote(slug: string): string | undefined {
  return productGalleryNotes[slug];
}

/**
 * The gallery note on a family's STANDARD-SIZE pages (/products/<family>/<size>), keyed by family
 * slug. Those pages show the family gallery, so the parent page's note — which names the parent's
 * own size — would misstate the size on every other size page. Takes the size shown on the page.
 */
const sizeGalleryNotes: Record<
  string,
  (sizeLabel: string, imagesShowThisBuild: boolean, addition: string) => string
> = {
  "container-office": (sizeLabel, imagesShowThisBuild, addition) =>
    imagesShowThisBuild
      ? // The owner has confirmed this size's images are AI-generated images of its own build
        // (SizeVariant.imagesShowThisBuild; each is captioned "Concept view" and carries the AI marker
        // in its XMP). Confirmed as the build, never presented as photographs.
        `Images captioned “Concept view” are AI-generated images of our ${sizeLabel} steel container office build, not photographs. ${addition}What the unit includes is set out in its specifications.`
      : `Images marked “Reference image” show our steel container office construction, not a ${sizeLabel} unit, and may differ from it in size, layout and finish. ${addition}What the unit includes is set out in its specifications.`,
};

/**
 * The visible gallery note for one standard-size page of a family, if the family has one.
 * `imagesShowThisBuild` is SizeVariant.imagesShowThisBuild: true only where the owner has confirmed
 * that the size's images show that size's own build. `addition` is SizeVariant.galleryNoteAddition:
 * owner-approved sentence(s) placed before the closing "specifications" sentence.
 */
export function getSizeGalleryNote(
  familySlug: string,
  sizeLabel: string,
  imagesShowThisBuild = false,
  addition?: string,
): string | undefined {
  const extra = addition?.trim() ? `${addition.trim()} ` : "";
  return sizeGalleryNotes[familySlug]?.(sizeLabel, imagesShowThisBuild, extra);
}

/**
 * How a product's gallery fits its images into the 4:3 frame, keyed by canonical slug. Unlisted
 * products keep the default "cover" (fills the frame, may trim edges). "contain" shows every image
 * whole, never cropped or stretched — for galleries whose images differ in shape and must be seen
 * in full.
 */
export const productGalleryFit: Record<string, "contain"> = {
  "ms-container-office-cabin": "contain",
  "container-office": "contain",
  // The owner's three views are 2:1; "cover" would trim the cabin's ends in the 4:3 frame.
  "standalone-sleeping-cabin": "contain",
  // The owner's three views are 16:9 and 2:1; "cover" would trim the buildings' ends in the 4:3 frame.
  "compact-workforce-site": "contain",
  // The front and rear elevations are 3:1, the aerial 2:1 and the others 16:9; "cover" would trim the
  // block's ends in the 4:3 frame.
  "labour-colony-120x24-g2": "contain",
  // The owner's views are 16:9, 3:2 and 3:1; "cover" would trim the hall's ends in the 4:3 frame. (The
  // size selector always shows them whole; this covers the plain gallery if the selector is ever off.)
  "prefab-workmen-dining-hall": "contain",
  // The owner's three views are 3:1 and 2:1; "cover" would trim the block's two entrances in the 4:3 frame.
  "prefab-toilet-shower-block-40x10": "contain",
  // The owner's four views are 16:9, 2:1 and 5:2; "cover" would trim the container's ends and the counter in
  // the 4:3 frame.
  "tool-crib-issue-counter-container": "contain",
  // The owner's three views are 16:9, 2:1 and 3:2; "cover" would trim the cabin's ends and the far desk in
  // the 4:3 frame.
  "driver-rest-dispatch-cabin": "contain",
  // The owner's four views are 16:9; "cover" would trim the two modules' outer ends in the 4:3 frame.
  "portable-courtyard-house": "contain",
  // The owner's four views are 2:1; "cover" would trim the studio's ends and the kitchen in the 4:3 frame.
  "portable-studio-home-30x12": "contain",
  // The owner's four views are 3:1 and 2:1; "cover" would trim the home's ends and the deck in the 4:3 frame.
  "portable-1bhk-home": "contain",
  // The owner's three views are 16:9; "cover" would trim the cabin's ends in the 4:3 frame.
  "prefab-laundry-room-cabin": "contain",
  // The owner's four views are about 5:3 and 16:9; "cover" would trim the sit-out and the room's far end in
  // the 4:3 frame.
  "portable-farm-stay-room": "contain",
  // Four of the owner's five views are 4:3 and the roof view is a little taller; "cover" would trim the
  // roof view's corners and lifting lugs in the 4:3 frame.
  "weighbridge-operator-cabin": "contain",
  // Three of the owner's four views are 16:9 and one is 3:2; "cover" would trim the roof and the plinth in
  // the 4:3 frame.
  "prefabricated-classroom": "contain",
  // The owner's views are 2:1; "cover" would trim the cabin's ends in the 4:3 frame.
  "portable-bakery-outlet-cabin": "contain",
  // The owner's four views are about 2.5:1; "cover" would trim the cabin's ends and the shelving in the 4:3
  // frame.
  "portable-school-library": "contain",
  // The owner's four views are 16:9; "cover" would trim the cabin's ends in the 4:3 frame.
  "portable-cctv-monitoring-room-cabin": "contain",
  // The owner's views are 4:3 and nearly square; "cover" would trim the canopy and the steps in the 4:3
  // frame.
  "portable-mobile-repair-shop-cabin": "contain",
  // The copy's four views are 16:9; "cover" would trim the shop's sides and the flower displays in the 4:3 frame.
  "portable-flower-shop": "contain",
  // The owner's four views are all 3:1; "cover" would cut off both ends of the 40 ft walls in the 4:3 frame.
  "portable-computer-lab": "contain",
  // The owner's front and back views are 3:1 and the other two about 2:1; "cover" would cut off both ends
  // of the 40 ft walls in the 4:3 frame.
  "portable-maintenance-workshop": "contain",
  // Two of the owner's four views are 4:3 and the front and back views are nearly square; "cover" would trim
  // the roof edge and the steel feet of those two in the 4:3 frame.
  "portable-ticket-counter-cabin": "contain",
  // The owner's four views are 16:9; "cover" would trim the cabin's ends in the 4:3 frame.
  "portable-first-aid-room-cabin": "contain",
  // The owner's views are 3:2 and the roof 2:1; "cover" would trim the cabin's ends and the roof in the 4:3
  // frame.
  "portable-salon-cabin": "contain",
  // The owner's four views are 3:2 and 2:1; "cover" would trim the showroom's ends and the roof in the 4:3
  // frame.
  "portable-retail-showroom": "contain",
  // The owner's four views are 3:2 and 2:1; "cover" would trim the cabin's ends and the counter in the 4:3
  // frame.
  "resort-reception-cabin": "contain",
  // The owner's five views are 16:9 and 2:1; "cover" would trim the cabin's ends in the 4:3 frame.
  "electrical-control-room-cabin": "contain",
  // The owner's four views are 16:9 and 2:1; "cover" would trim the cabin's ends in the 4:3 frame.
  "portable-glass-office-cabin": "contain",
  // The owner's four views are 16:9 and about 3:1; "cover" would trim the cabin's ends in the 4:3 frame.
  "portable-restaurant-cabin": "contain",
  // The owner's four views are 16:9 and 2:1; "cover" would trim the cabin's ends in the 4:3 frame.
  "portable-cloud-kitchen": "contain",
  // The owner's three views are 3:2; "cover" would trim the cabin's ends in the 4:3 frame.
  "container-coffee-shop": "contain",
  // The owner's three views are about 16:9; "cover" would trim the cabin's ends in the 4:3 frame.
  "portable-franchise-outlet": "contain",
};

/** The gallery fit for a product slug, if it is not the default. */
export function getProductGalleryFit(slug: string): "contain" | undefined {
  return productGalleryFit[slug];
}

/** File basename without query or Next's asset content hash (productImageDisclosure.ts). */
function imageBasename(imageUrl: string): string {
  return imageFileBasename(imageUrl);
}

/** Resolve a caption from an image URL/path by its file basename. */
export function getImageCaption(imageUrl: string): string | undefined {
  if (!imageUrl) return undefined;
  return productImageCaptions[imageBasename(imageUrl)];
}

/** Resolve owner-specified alt text from an image URL/path by its file basename. */
export function getImageAltText(imageUrl: string): string | undefined {
  if (!imageUrl) return undefined;
  return productImageAltText[imageBasename(imageUrl)];
}

/**
 * How the owner identifies a design visualisation shown with no visible label (Portable Courtyard House,
 * 2026-12-18): its hidden alt text opens with these words. The hover tooltip does not (imageTitleFromAlt).
 */
export const DESIGN_VISUALISATION_ALT_PREFIX = "Design visualisation of ";

/**
 * The hover tooltip (title) for an image with owner-specified alt text: the alt itself, less a leading
 * DESIGN_VISUALISATION_ALT_PREFIX, which stays in the alt only. Every other alt is returned unchanged.
 */
export function imageTitleFromAlt(alt: string): string {
  if (!alt.startsWith(DESIGN_VISUALISATION_ALT_PREFIX)) return alt;
  const rest = alt.slice(DESIGN_VISUALISATION_ALT_PREFIX.length);
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

/** Resolve the visible on-image label from an image URL/path by its file basename. */
export function getImageLabel(imageUrl: string): string | undefined {
  if (!imageUrl) return undefined;
  return productImageLabels[imageBasename(imageUrl)];
}

/**
 * The badge for a product image shown OUTSIDE its own gallery (related-product tiles, home featured
 * cards), so it reads the same as on its product page: the gallery label, else the card
 * disclosure's label, else "Concept view" for a confirmed AI-generated image, else "Reference
 * image" when its recorded alt text discloses it as one (galleries that say so in the alt and the
 * page note rather than an on-image label). Undefined when none is recorded; a text-only notice
 * image never carries one.
 */
export function getImageBadge(imageUrl: string): string | undefined {
  if (!imageUrl || isPhotoNoticeImage(imageUrl)) return undefined;
  return (
    getImageLabel(imageUrl) ??
    getCardImageDisclosure(imageUrl)?.label ??
    (isConceptViewImage(imageUrl) ? CONCEPT_VIEW_LABEL : undefined) ??
    (getImageAltText(imageUrl)?.startsWith(`${REFERENCE_IMAGE_LABEL} of `) ? REFERENCE_IMAGE_LABEL : undefined)
  );
}

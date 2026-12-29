/** Descriptive alt text for known KhayrCape photos, based on what each photo shows. */
const PHOTO_ALT: Record<string, string> = {
  '/experiences/bo-kaap.jpg': 'Colourful houses in Bo-Kaap, Cape Town',
  '/experiences/unsplash-signal-hill-cape-town-dawn.jpg': 'Cape Town and the coast seen from Signal Hill at dawn',
  '/experiences/unsplash-va-waterfront-harbour.jpg': 'Boats in the harbour at the V&A Waterfront, Cape Town',
  '/experiences/companies-garden.jpg': 'Garden paths and lawns in the Company’s Garden, Cape Town',
  '/experiences/cape-town-city-hall.jpg': 'Cape Town City Hall',
  '/experiences/chapmans-peak.jpg': 'Chapman’s Peak Drive along the Atlantic coastline',
  '/experiences/cape-point.jpg': 'Cliffs and ocean at Cape Point',
  '/experiences/boulders-penguins.jpg': 'African penguins on the beach at Boulders, Simon’s Town',
  '/experiences/clifton-coast.jpg': 'Clifton beaches and the Atlantic coastline',
  '/experiences/camps-bay-cape-town.jpg': 'Camps Bay beach with the Twelve Apostles behind it',
  '/experiences/unsplash-franschhoek-vineyard-mountains.jpg': 'Vineyards with mountains behind them in Franschhoek',
  '/experiences/stellenbosch-vineyards.jpg': 'Vineyards near Stellenbosch',
  '/experiences/unsplash-stellenbosch-vineyard-field.jpg': 'Rows of vines in a Stellenbosch vineyard',
  '/experiences/halal-meal-pause.jpg': 'A meal stop during a winelands tour',
  '/experiences/hermanus-cliff-path-coast.jpg': 'The Hermanus cliff path along the coast',
  '/experiences/hermanus-cliff-path-2.jpg': 'Coastal views from the Hermanus cliff path',
  '/experiences/hermanus-cliff-path-view.jpg': 'View over the ocean from the Hermanus cliffs',
  '/experiences/hermanus-view-from-cliff.jpg': 'Hermanus coastline seen from the cliffs',
  '/experiences/southern-right-whale.jpg': 'A southern right whale at the surface',
  '/experiences/overberg-landscape.jpg': 'Open Overberg landscape on the road to Hermanus',
  '/chapmans-peak.jpg': 'Chapman’s Peak Drive along the Atlantic coastline',
  '/cape-point.jpg': 'Cliffs and ocean at Cape Point',
  '/bo-kaap.jpg': 'Colourful houses in Bo-Kaap, Cape Town',
  '/campsbay.JPG': 'Camps Bay beach and the Atlantic coastline',
  '/winelands.jpg': 'Cape Winelands vineyards',
  '/cape-town-banner.jpg': 'Aerial view of Cape Town, Table Mountain and the stadium on the Atlantic coast',
}

export function photoAlt(src: string, fallback: string): string {
  return PHOTO_ALT[src] ?? fallback
}

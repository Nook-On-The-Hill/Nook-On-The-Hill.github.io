// The website version, for people thinking about a stay. This file says what it shows. The model itself is in the shared folder.
// Anything here can be read by anyone who opens the page, so nothing private goes in it.
const NOOK = {
  version: 'website',
  // The address of the weather link. Leave it empty and no weather is shown at all.
  weatherLink: 'https://script.google.com/macros/s/AKfycbxkq_K_KiO_PDkJ4ubPGd-LX83tL8wJhl_RXqoTppwnRFdvVIztAOtx8BPIGIO8A7xkbQ/exec',
  // What the share button sends: this page's public address. Leave the address empty and the button is not shown.
  share: {link: 'https://nookonthehill.com.au/explore', title: 'Explore the Nook', words: 'Have a look around Nook On The Hill in 3D'},
  // Where the Book buttons go. While it is empty, the buttons say so.
  book: {link: 'https://nookonthehill.com.au/book'},
  // The guest rating, shown under the Book button and at the end of the tour. Copied from the booking page on 26 December 2026, so change it here when that changes. Leave it out and nothing is shown
  rating: {score: '5.0', reviews: 116},
  // The website this can sit inside. Only these pages are told what was used.
  pages: ['https://nookonthehill.com.au', 'https://www.nookonthehill.com.au'],
  // The button guide: quick cards when the page opens. No "lit" means the dots. "keep" stays bright the whole time.
  guide: {keep: ['bookB'], steps: [
    {w: 'Welcome to Nook On The Hill, a tiny house for two near Halls Gap in the Grampians.'},
    // Only shown if this visitor hasn't turned the sound off before. "old" is for iPhones and iPads too old to play sound while on silent
    {sound: true, lit: [], w: 'This is what slowing down sounds like. Turn your sound up to hear the creek, the breeze and real birds recorded right here at the Nook.',
      old: 'This is what slowing down sounds like. Turn your sound up and take your phone off silent to hear the creek, the breeze and real birds recorded right here at the Nook.'},
    {w: 'Drag to look around, pinch or scroll to zoom and tap any dot to see more.'},
    {lit: [['viewB'], ['dayB', 'tourB']], w: 'Go inside or walk around, watch a whole day go by or take the guided tour.'},
    {lit: [['tools']], w: 'Meet the local birds, see the live weather, change the light or share the Nook.'},
  ]},
  // How the hamper is described to someone who hasn't booked yet
  itemWords: {hamper: {t: 'The welcome hamper', w: 'Every stay comes with a hamper of local food and wine. Drag an item to spin it.'}},
  // Dots to leave out, by name. For example ['Solar roof'].
  leaveOutDots: ['Water tank'],
  // No southern lights in this version's night sky, just the Milky Way. They are too rare to promise
  southernLights: false,
  // The parts to load. Keep them in this order, because later parts build on earlier ones.
  parts: [
    'track',        // Passes a few fixed words to the website around it
    'house',        // The hill, garden beds, creek, house, rooms and furniture
    'photo-previews',  // Tiny blurred previews, shown while a photo loads
    'dots',         // Every photo dot, and the card that opens
    'fence-line',   // Planting along the driveway, matched to the drone footage
    'pond-edge',    // Mulch, sand and new planting by the pond and fire pit
    'garden-edges',  // Edges, stones and shrubs by the entry bridge
    'garden',       // Planting, bush, night sky, light and the overhead camera
    'neighbours',   // Trees on the fence line, and a soft hint of the house next door
    'real-plants',  // Plants matched to the photos, by name
    'lower-lawn',   // The lawn below the pond, its bushes, scrub and tall gums, from the drone video
    'driveway',     // Both sides of the driveway, and the top of the creek, from the owner's videos
    'water-level',  // Sets the ponds and creek down in their banks
    'birds',        // The eight birds and their cards
    'entrance',     // Driveway tracks, the sandstone marker and white loft walls
    'air',          // Wind, cloud and rain
    'weather-link', // Reads the weather link
    'panels',       // The bird, weather and night sky panels
    'treats',       // The hamper and the art
    'sound',        // Wind, creek, bird calls, and the on and off button
    'close-look',   // Flying up to one thing
    'walk',         // Walking and the thumbsticks
    'view',         // Turning around a dot, and drawing each frame
    'soft-look',    // Rounder shapes, haze, pollen and lens flare
    'hamper',       // The hamper, the art and the garden lights
    'room-details', // Smaller pieces matched to the photos
    'mirrors',      // True reflections
    'speed',        // Joins still pieces so phones draw less
    'trophies',     // The three awards on the pergola table, and the close-up where they spin
    'blossom',      // Flowers on the shrubs
    'nook-now',     // Live Weather: the real light and weather
    'ambience',     // The candle, bath steam, fairy lights and campfire
    'watch-a-day',  // The play button: dawn to stars in 40 seconds
    'top-line',     // The list of views, and the day, dusk and night button beside the weather
    'share',        // The share button
    'book',         // The Book buttons
    'tour',         // The eight-stop tour
    'in-view',      // Skips plants and ground that are out of sight, so walking stays smooth
    'far-away',     // Draws distant plants more simply while you walk
    'start',        // Opens the view and starts everything
    'track-taps',   // What gets passed on, and the names used
    'guide',        // The button guide
  ]
};

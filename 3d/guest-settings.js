// The staying guests' version. This file says what it shows. The model itself is in the shared folder.
// Anything here can be read by anyone who opens the page, so nothing private goes in it.
const NOOK = {
  version: 'guest',
  // The address of the weather link. Leave it empty and no weather is shown at all.
  weatherLink: 'https://script.google.com/macros/s/AKfycbxkq_K_KiO_PDkJ4ubPGd-LX83tL8wJhl_RXqoTppwnRFdvVIztAOtx8BPIGIO8A7xkbQ/exec',
  // Dots to leave out, by name. For example ['Solar roof'].
  leaveOutDots: [],
  // The parts to load. Keep them in this order, because later parts build on earlier ones.
  parts: [
    'house',        // The hill, garden beds, creek, house, rooms and furniture
    'dots',         // Every photo dot, and the card that opens
    'garden',       // Planting, bush, night sky, light and the overhead camera
    'real-plants',  // Plants matched to the photos, by name
    'birds',        // The eight birds and their cards
    'entrance',     // Driveway tracks, the sandstone marker and white loft walls
    'air',          // Wind, cloud and rain
    'weather-link', // Reads the weather link
    'panels',       // The bird, weather and night sky panels
    'finder-list',  // Everything a guest can search for
    'sound',        // Wind, creek, bird calls, and the Light and sound panel
    'guest-help',   // Search, safety and the microphone
    'walk',         // Walking and the thumbsticks
    'view',         // Turning around a dot, and drawing each frame
    'soft-look',    // Rounder shapes, haze, pollen and lens flare
    'hamper',       // The hamper, the art and the garden lights
    'room-details', // Smaller pieces matched to the photos
    'mirrors',      // True reflections
    'speed',        // Joins still pieces so phones draw less
    'blossom',      // Flowers on the shrubs
    'nook-now',     // The Nook now button: the real light and weather
    'ambience',     // The candle, bath steam, fairy lights and campfire
    'watch-a-day',  // The Watch a day button: dawn to stars in 40 seconds
    'start',        // Opens the view and starts everything
  ]
};

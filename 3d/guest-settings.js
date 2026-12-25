// The staying guests' version. This file says what it shows. The model itself is in the shared folder.
// Anything here can be read by anyone who opens the page, so nothing private goes in it.
const NOOK = {
  version: 'guest',
  // The address of the weather link. Leave it empty and no weather is shown at all.
  weatherLink: 'https://script.google.com/macros/s/AKfycbxkq_K_KiO_PDkJ4ubPGd-LX83tL8wJhl_RXqoTppwnRFdvVIztAOtx8BPIGIO8A7xkbQ/exec',
  // What the share button sends: this page's public address. Leave the address empty and the button is not shown.
  share: {link: 'https://nook-on-the-hill.github.io/3d/guest.html', title: 'Nook On The Hill in 3D', words: 'Have a look around Nook On The Hill in 3D'},
  // The button guide: quick cards when the page opens. No "lit" means the dots. "keep" stays bright the whole time.
  guide: {keep: ['safe'], steps: [
    // Only shown if this visitor hasn't turned the sound off before. "old" is for iPhones and iPads too old to play sound while on silent
    {sound: true, lit: [], w: 'This is what slowing down sounds like. Turn your sound up to hear the creek, the breeze and real birds recorded right here at the Nook.',
      old: 'This is what slowing down sounds like. Turn your sound up and take your phone off silent to hear the creek, the breeze and real birds recorded right here at the Nook.'},
    {w: 'Drag to look around, pinch or scroll to zoom and tap any dot to see more.'},
    {lit: [['viewB']], w: 'Go outside, upstairs or downstairs, or walk around yourself.'},
    {lit: [['dayB', 'sndB', 'shareB']], w: 'Watch a whole day go by, turn the sound on or off, or send the Nook to someone.'},
    {lit: [['findB', 'micB']], w: 'Can\u2019t find something? Ask here.'},
    {lit: [['birdB', 'skyB']], w: 'Meet the local birds, see the live weather and change day to night.'},
    {lit: [['safe']], w: 'In an emergency, tap the red button for help.'},
  ]},
  // Dots to leave out, by name. For example ['Solar roof'].
  leaveOutDots: [],
  // This version's own words for a dot, by name. Anything not here is the same as the website version
  dotWords: {
    'Southern lights': {t: 'Southern lights', img: 'southern-lights', by: 'Will Hudsen', alt: 'Purple and green southern lights over the Nook at night', at: '50% 60%', d: 'Every so often the southern lights appear here. They\u2019re rare, so we can\u2019t promise them, and a camera picks up far more colour than your eyes will. On a clear, moonless night the Milky Way puts on a show of its own.'},
    'Pond': {d: 'Follow the creek down to the pond at the bottom of the garden. A deck of old timber sleepers sits right at the water\u2019s edge, a good spot for a quiet coffee. Please keep little ones close by the water.'},
    'The old gum': {d: 'When the biggest tree on the block died, we kept it standing. An arborist carved three hollows into it for wildlife, and a pair of cockatoos came to inspect them within a day. The binoculars are under the TV if you\u2019d like a closer look.'},
    'Reading sofa': {d: 'A velvet sofa under the skylight, with books at your elbow and more overhead. Pour a wine, put your feet up and lose an afternoon. Please shut the skylight before you head out.'},
    'Spiral stair': {d: 'Handmade, with oak steps from an old Melbourne warehouse and an ironbark rail all the way up. It\u2019s the only way to the loft and the bathroom is downstairs, so please check you\u2019re comfortable on stairs. Leave the step lights on overnight. The switch is by the side door.'},
    'Lounge': {d: 'Sink into the sofa with the garden right outside the glass. The bricks came from an old bakery in Murtoa and are around 130 years old. There\u2019s Starlink Wi-Fi, Netflix and a Sonos for your own music. Board games are underneath the sofa.'},
    'Kitchen': {d: 'Everything you need for a proper dinner, with a dishwasher for afterwards. The timber walls and drawers were once a school basketball court.'},
    'Table': {t: 'Table', d: 'Pull up a stool for breakfast with the ranges in front of you. It\u2019s just as good at sunset.'},
    'Stairs up': {d: 'Follow the ironbark rail up to your bed and the Book Nook, past a little shelf of Harry Potter books. Leave the step lights on overnight. The switch is by the side door.'},
  },
  // This version's own words for the two artworks
  itemWords: {
    paintingA: {say: 'Stacey Rees is a talented local abstract artist, inspired by the beauty and energy of Gariwerd. Her bold brushstrokes capture the colours, textures and moods of the landscape around you.</p><p>If you\u2019re lucky, you can visit her Stakka Studio, a short stroll from the Nook on Birdswing Road.</p><p><small>This is a sketch of it. The real one is on the wall.</small>'},
    paintingB: {say: 'Stacey Rees is a talented local abstract artist, inspired by the beauty and energy of Gariwerd. Her expressive line work captures the colours, textures and moods of the landscape around you.</p><p>If you\u2019re lucky, you can visit her Stakka Studio, a short stroll from the Nook on Birdswing Road.</p><p><small>This is a sketch of it. The real one is on the wall.</small>'},
  },
  // The parts to load. Keep them in this order, because later parts build on earlier ones.
  parts: [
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
    'finder-list',  // Everything a guest can search for
    'sound',        // Wind, creek, bird calls, and the on and off button
    'close-look',   // Flying up to one thing
    'guest-help',   // Search, safety and the microphone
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
    'in-view',      // Skips plants and ground that are out of sight, so walking stays smooth
    'far-away',     // Draws distant plants more simply while you walk
    'start',        // Opens the view and starts everything
    'guide',        // The button guide
  ]
};

// The staying guests' version. This file says what it shows. The model itself is in the shared folder.
// Anything here can be read by anyone who opens the page, so nothing private goes in it.
const NOOK = {
  version: 'guest',
  // The address of the weather link. Leave it empty and no weather is shown at all.
  weatherLink: 'https://script.google.com/macros/s/AKfycbxkq_K_KiO_PDkJ4ubPGd-LX83tL8wJhl_RXqoTppwnRFdvVIztAOtx8BPIGIO8A7xkbQ/exec',
  // The address of the fire danger link, for this version only. Empty means nothing about fire danger is shown
  fireLink: 'https://script.google.com/macros/s/AKfycbxkq_K_KiO_PDkJ4ubPGd-LX83tL8wJhl_RXqoTppwnRFdvVIztAOtx8BPIGIO8A7xkbQ/exec?feed=fire',
  // The address of the forecast, for a guest who came from their own link. Empty means no forecast is shown
  forecastLink: '',
  // This version greets guests who come from their own link (stay-link.js)
  stay: true,
  // The address NookOS gives us for "2" links. This is the only place it goes. Empty means every "2" link opens the guide with no names, or the last ones kept on the phone
  guestLink: 'https://script.google.com/macros/s/AKfycbxDTQpF3Ya50GIHtJgNpxetKSj3hI4HfmzTfDhZHB7SlTmsPSxSCkHeGemy5ApxMnDJKg/exec',
  // What the share button sends: this page's public address. Leave the address empty and the button is not shown.
  share: {link: 'https://nookonthehill.com.au/explore', title: 'Explore the Nook', words: 'Have a look around Nook On The Hill in 3D'},
  // The button guide: quick cards when the page opens. No "lit" means the dots. "keep" stays bright the whole time.
  guide: {keep: ['safe'], steps: [
    {hello: 'Welcome to the Nook', lit: [], w: 'Take the tour, or have a look around yourself.'},
    // One card. The rest is said in a line, when it is useful (little-lines.js)
    {h: 'Have a look around', w: matchMedia('(pointer: coarse)').matches ? 'Drag to turn, pinch to get closer and tap anything that catches your eye.' : 'Drag to turn, scroll to get closer and click anything that catches your eye.'},
    {stay: true, lit: [['safe']], h: 'In an emergency', w: (matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click') + ' the red button for help.'},
  ]},
  // This version's own words for a tour stop, by its heading. Anything not here is the same as the website version
  tourWords: {
    'Kitchen and hamper': 'Your hamper of local food is waiting on the bench, with one wine on the chopping board and one in the fridge. There is an oven, a cooktop, coffee and tea too. For anything else, tap \u201cWhere is the\u2026?\u201d once the tour is over.',
    'Campfire at sunset': 'Put another log on. The stars are on their way. Firewood is included, for the nights when fires are allowed.',
  },
  // Dots to leave out, by name. For example ['Solar roof'].
  leaveOutDots: [],
  // This version's own words for a dot, by name. Anything not here is the same as the website version
  dotWords: {
    'Outdoor bath': {d: 'A cast-iron clawfoot bath on its own timber deck in the garden. Turn the taps on and mix hot and cold until it feels right, then lie back and watch the sun drop behind the ranges, or wait for the stars. Pull the plug when you\u2019re done.'},
    'Southern lights': {t: 'Southern lights', img: 'southern-lights', alt: 'Purple and green southern lights over the Nook at night', at: '50% 60%', d: 'Every so often the southern lights appear here. They\u2019re rare, so we can\u2019t promise them, and a camera picks up far more colour than your eyes will. On a clear, moonless night the Milky Way puts on a show of its own.'},
    'Pond': {d: 'Follow the creek down to the pond at the bottom of the garden. A deck of old timber sleepers sits right at the water\u2019s edge, a good spot for a quiet coffee. Please keep little ones close by the water.'},
    'The old gum': {d: 'When the biggest tree on the block died, we kept it standing. An arborist carved three hollows into it for wildlife, and a pair of cockatoos came to inspect them within a day. The binoculars are under the TV if you\u2019d like a closer look.'},
    'Reading sofa': {d: 'A velvet sofa under the skylight, with books at your elbow and more overhead. Pour a wine, put your feet up and lose an afternoon. Please shut the skylight before you head out.'},
    'Spiral stair': {d: 'Handmade, with oak steps from an old Melbourne warehouse and an ironbark rail all the way up. It\u2019s the only way to the loft and the bathroom is downstairs, so please check you\u2019re comfortable on stairs. Leave the step lights on overnight. The switch is by the side door.'},
    'Lounge': {d: 'Sink into the sofa with the garden right outside the glass. The bricks came from an old bakery in Murtoa. There\u2019s fast Wi-Fi, a TV for films and a speaker for your own music.'},
    'Kitchen': {d: 'Everything you need for a proper dinner, with a dishwasher for afterwards. The timber walls and drawers were once a school basketball court.'},
    'Table': {t: 'Table', d: 'Pull up a stool for breakfast with the ranges in front of you. It\u2019s just as good at sunset.'},
    'Stairs up': {d: 'Follow the ironbark rail up to your bed and the Book Nook, past a little shelf of Harry Potter books. Leave the step lights on overnight. The switch is by the side door.'},
  },
  // One more line at the end of "Feet in the pond"
  pondNote: 'Please keep little ones close by the water.',
  // One more line at the end of "Picnic on the rug"
  picnicNote: 'The rug hangs by the side door and the picnic basket is on top of the fridge.',
  // One more maker for this version only. The website never loads this file, so it never names them (makers.js)
  moreMakers: [{id: 'artist', n: 'Stacey Rees', art: 'brushes', alt: 'Painting of a jar of brushes and strokes of pink paint', what: 'The paintings and drawings on the walls', words: ['Stacey is a talented local abstract artist, inspired by the beauty and energy of Gariwerd.', 'If you\u2019re lucky, you can visit her Stakka Studio, a short stroll from the Nook on Birdswing Road.'], url: 'https://www.staceyrees.com.au', link: 'See more of her work', map: 'artist'}],
  // One more place on the local map for this version only (map-places.js says what each part means). It marks the road, not a building, and has no Directions
  morePlaces: [{id: 'artist', group: 'Art', name: 'Stacey Rees, Stakka Studio', label: ['Birdswing Road'], side: 'right down', at: [-37.1573, 142.5700], mark: 'brush', drive: ['A short stroll'], art: 'makers/brushes.webp', alt: 'Painting of a jar of brushes and strokes of pink paint', words: ['If you\u2019re lucky, visit her Stakka Studio, just a short stroll from the Nook on Birdswing Road.', 'Stacey is a talented local abstract artist, inspired by the beauty and energy of Gariwerd.'], site: 'https://www.staceyrees.com.au', link: 'See more of her work', walk: '`bwaFmiceZxCYs@yEfA[KkFbNdAbD?xF_AfDP@}['}],
  // This version's own words for the two artworks
  itemWords: {
    paintingA: {say: 'Stacey Rees is a talented local abstract artist, inspired by the beauty and energy of Gariwerd. Her bold brushstrokes capture the colours, textures and moods of the landscape around you.</p><p>If you\u2019re lucky, you can visit her Stakka Studio, a short stroll from the Nook on Birdswing Road.</p><p><small>This is a sketch of it. The real one is on the wall.</small>'},
    paintingB: {say: 'Stacey Rees is a talented local abstract artist, inspired by the beauty and energy of Gariwerd. Her expressive line work captures the colours, textures and moods of the landscape around you.</p><p>If you\u2019re lucky, you can visit her Stakka Studio, a short stroll from the Nook on Birdswing Road.</p><p><small>This is a sketch of it. The real one is on the wall.</small>'},
  },
  // The parts to load. Keep them in this order, because later parts build on earlier ones.
  parts: [
    'stay-link',    // Reads the guest's own link, keeps it on their phone and clears it from the address bar
    'soft-test',    // TEST ONLY: switches for the softer look (?soft)
    'house',        // The hill, garden beds, creek, house, rooms and furniture
    'shaders-first', // Gets the shaders ready early, all together, while the rest is built. Must follow the house
    'photo-previews',  // Tiny blurred previews, shown while a photo loads
    'dots',         // Every photo dot, and the card that opens
    'fence-line',   // Planting along the driveway, matched to the drone footage
    'pond-edge',    // Mulch, sand and new planting by the pond and fire pit
    'garden-edges',  // Edges, stones and shrubs by the entry bridge
    'garden',       // Planting, bush, night sky, light and the overhead camera
    'ranges',       // The skyline, traced from the owner's photos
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
    'step-inside',  // Tap to walk, through the doors and around the house
    'view',         // Turning around a dot, and drawing each frame
    'soft-look',    // Rounder shapes, haze, pollen and lens flare
    'hamper',       // The hamper, the art and the garden lights
    'room-details', // Smaller pieces matched to the photos
    'mirrors',      // True reflections
    'speed',        // Joins still pieces so phones draw less
    'trophies',     // The three awards on the pergola table, and the close-up where they spin
    'blossom',      // Flowers on the shrubs
    'nook-now',     // Live Weather: the real light and weather
    'dusk-sky',     // Dusk, gold most visits and pink now and then
    'real-sky',     // The real stars for the date and time
    'ambience',     // The candle, bath steam, fairy lights and campfire
    'watch-a-day',  // Watch a day: dawn to stars in 40 seconds
    'top-line',     // The list of views, and the day, dusk and night button beside the weather
    'tour',         // The nine-stop tour, with this version's own words below
    'share',        // The share button
    'full-screen', 'view-icons',  // Full screen, at the end of the list of views
    'in-view',      // Skips plants and ground that are out of sight, so walking stays smooth
    'far-away',     // Draws distant plants more simply while you walk
    'guest-moments', // the tour's ending for guests, and the safety button during the tour and the little moments
    'nest-data',    // The Nest in felt and wool, its shape and light
    'down-data',    // the same for downstairs
    'nest-pick',    // finds the old pieces
    'nest-show',    // swaps the soft ones in
    'jar-candles',  // four candles in glass jars inside
    'west-paddock', // kangaroos and an emu, far off on the bush side of the track
    'garden-felt',  // the garden in felt
    'garden-fuzz',  // real fuzz on the plants right beside you
    'garden-moods', // first light, after rain and golden hour
    'run-bath',     // run the bath, the taps and the second candle
    'paper-plants', // the plants and animals, in pen and watercolour
    'bird-plates',  // The eight birds in pen and watercolour, drawn when first seen
    'paper-cards',  // torn paper cards with a native plant or animal
    'film-look',    // the handmade film set look
    'true-details', // colours and small things matched to the 2025 videos
    'front-blinds', // The rolled-up blinds on the front windows and the doors
    'thryptomene',  // Grampians thryptomene in the kitchen vase, the jugs and the bud vase
    'morning-mist', // Mist over the pond and paddock at first light
    'pond-glitter', // Low sun on the pond at golden hour
    'rocks',        // Weathered honey sandstone on the big rocks
    'fire-wood',    // An armful of split wood and kindling beside the fire bowl
    'wake-up',      // wake up here, in The Nest
    'light-fire',   // light the fire at the bench across the creek
    'marshmallow',  // toast a marshmallow over that fire
    'binoculars',   // the binoculars on the silver log, three lizards and a notebook of finds
    'spot-sketch',  // an ink sketch of each hiding spot, for the binoculars' notebook
    'star-box',     // The stargazing box on the cushion by the TV
    'stargazing',   // Take a head torch out to the lawn and find what is up tonight
    'little-moments', // What the little moments on the dots' cards share
    'little-garden', // The bridge, the bench and the hollows
    'little-house',  // Open the doors, up the stair and the rain shower
    'crockery',     // The Nook's own green-glazed mugs, plates and dishes, shared by every moment
    'little-table',  // Cheese board, sun lounges, word game, slow breakfast, the first evening and the review stars button
    'little-art',    // The colours of the painting and the lines of the drawings, out on the ranges
    'slide-across', // Two fingers slide the view over the block, said once
    'review-stars', // Every Google review as a star, and six Nook shapes threaded between them
    'loft-seats',   // The blanket and book, and the covers and tea, for the moment below
    'skylight',     // Sunset to stars, from the Book Nook or The Nest
    'tea-hands',    // the two hands that hold the mug
    'tea-walk',     // a cuppa in the garden, from the kettle to the bench
    'light-load',   // simpler rooms from across the garden
    'bare-feet',    // The two bare feet over the water in Feet in the pond
    'feet-in-pond', // feet in the pond, from the end of the deck
    'picnic',       // A picnic on the rug, out on the open grass
    'sunshower',    // Rain with the sun out, over the pond and garden
    'rainy-day',    // A rainy afternoon in, by the upstairs window
    'pizza-night',  // Dinner at the Nook: make a pizza, from the island bench to the oven and out to the pergola
    'range-storm',  // A storm over the range: Storm on the light button, and watching it from the handrail upstairs
    'moments-menu', // The Nook moments button, and the page that lists every moment
    'step-back',    // The phone's own Back button closes what is open before it leaves the page
    'lamp-wake',    // at dusk the lamps come on one at a time
    'sunbeam',      // the sun through the glass, on the floor and bricks
    'book-nook',    // The reading sofa's red velvet, and its ceiling light turned down low after dark
    'butterflies',  // butterflies over the garden flowers, by day and in season
    'hikes-book',   // The hikes and attractions book on the Book Nook seat, and its pages
    'story-book',   // The Nook Story on the Book Nook throw. Opens the online book at /story
    'built-steps', // See it built, every step, its words and where you stand
    'built-rooms', // See it built, the rooms, board by board
    'built-stages', // See it built, the pieces and when each one arrives
    'see-it-built', // See it built, the ink dial that turns them. Take out this line and the three above to switch it off
    'night-life',   // After dark: a sugar glider in the old gum
    'frogmouth',    // After dark: a tawny frogmouth, still as the limb it sits on
    'pond-frogs',   // After dark: frogs calling at the pond, by season
    'boobook',      // A boobook calling from the trees after dark
    'small-visitors', // A dragonfly at the pond by day, a moth or two at the string lights by night, in season
    'light-moths',  // Small moths round the pergola's string lights, at dusk and after dark
    'blue-bees',    // Blue-banded bees on the red grevilleas, on warm sunny days in season
    'leaf-shade',   // Soft leaf shade on the paths, by day when the sun is out
    'soft-shade',   // Computers only: spots that see less sky get less of its light. Take out this line to switch it off
    'real-surfaces', // The higher detail look: real surface detail, sky-coloured light and contact shadows. Does nothing unless shared/detail-rules.js has chosen it
    'real-leaves',  // The higher detail look: airy gum crowns, streaked bark and finer garden leaves
    'nature-list',  // The nature guide: every animal and plant, one line each. Add more here
    'nature-plates',  // The nature guide's own drawings
    'painted-plates', // The same plants and animals as watercolours, where they have been painted
    'nature-guide',  // The nature guide itself, and tapping a plant in the garden
    'your-stay',    // The staying guest's own welcome, the hamper tag and the Your stay page
    'unseen',       // Leaves out what is hidden behind the walls, just while each picture is drawn
    'fewer-things', // on phones, still pieces are drawn together
    'rests',        // on phones, short rests behind open cards, and a steady pace
    'open-times',   // How long opening took, only when asked: openTimes()
    'soft-air',   // TEST ONLY: shadows, haze, cloud shadows and glow
    'soft-life',   // TEST ONLY: signs of life and slower movement
    'built-tv',   // See it built starts and ends on the lounge TV
    'soft-season',   // TEST ONLY: door sounds
    'soft-links',   // TEST ONLY: joins tilt-shift and felt edges to the test panel
    'poster',       // The picture shown while opening fades into the live view
    'start',        // Opens the view and starts everything
    'top-menu',     // One menu on the top row: moments, tour, sound, sharing and the way out
    'guide',        // The button guide
    'paper-menus',  // every menu on torn paper, edge to edge on phones
    'paper-buttons', // torn scraps for floating buttons, ink for the ones on a page
    'paper-dots',   // The dots in the scene as torn scraps of paper
    'paper-ink',    // the handwriting, and the balance of each card
    'moment-page',  // A torn notebook page slides over while a Nook moment gets ready
    'moment-quotes', // One line from a real review, partway through each Nook moment
    'bird-cards',   // Each bird's card as a page from a field guide
    'torn-all-round', // Loose paper torn on all four sides, clear of the buttons
    'paper-heads',  // Headings: a fatter nib over a sweep of wattle-yellow paint
    'paper-moves',  // Pages slide, lists slip down like a pinned note, and both make a small paper sound
    'flipbook',     // a small hand-drawn flipbook, a little book of its own in the Book Nook
    'nature-book',   // The nature guide as a book you can pick up in the Book Nook, in the Menu and on the bird cards
    'bath-year',    // The bath through the year: four seasons, and the candle, tap, wine and books once you are in
    'map-places',   // Every place on the local map, one entry each. Add places here
    'local-map',    // The local map: folded on the island bench, in the Menu, and a page for each place
    'instant-camera', // The instant camera and the green album on top of the fridge: take a photo of the 3D anywhere, write on it and keep it on this phone
    'makers',       // Meet the makers: the page behind each thing in the hamper, and Benj's clip about them
    'marker-art', 'markers', 'walk-name', 'focal', 'opening-turn', 'little-lines',      // What each marker opens: a picture for each moment, book, map, camera and maker, and the doors in and out
    'detail-choice', // Higher detail or the lighter view: the line in the Menu, and the watch kept on how smoothly it runs
    'graphics-reset', // If the phone takes its graphics back, the page opens afresh once
    'picture-menu', // The Menu as a page of little watercolours, with the settings in a small row below
    'photo-thanks', // Who took the bird photos, in one small list at the end of the Menu. Their free licences ask for it
    'more-photos',  // Three photos on eight of the markers, to swipe through
    'short-cards',  // On a phone a room card opens short, with the rest behind Read more
    'long-evening', // Watch a day: the warm late afternoon, and goodnight at the end
    'quiet-slips',  // A moment's words sit on a small torn slip near the bottom
    'near-dots',    // On a phone, only the nearest handful of markers inside, and none under the buttons
    'tour-dusk',    // Firelight at the tour's last stop, and a bird at three of the others
    'quieter',      // Fewer app words and prompts, paper joysticks, the tea ring on the Menu, and kangaroos that look up
    'fire-danger',  // Today's fire danger rating in the weather card, and a line on a Total Fire Ban day
    'good-to-know', // More on the Arriving and Outdoor bath cards
    'easy-keys',    // For a keyboard: the welcome card first, your place kept when a card closes, and arrows that turn the Nook. The model also holds still while you read or point
    'safety-first', // The fire pit rules on the pretend fire, a quicker Safety card, and a word on the red button
  ]
};

// The website version, for people thinking about a stay. This file says what it shows. The model itself is in the shared folder.
// Anything here can be read by anyone who opens the page, so nothing private goes in it.
const NOOK = {
  version: 'website',
  // the film-set look smooths the picture itself, so the page doesn't do it twice
  filmSet: true,
  // The address of the weather link. Leave it empty and no weather is shown at all.
  weatherLink: 'https://script.google.com/macros/s/AKfycbxkq_K_KiO_PDkJ4ubPGd-LX83tL8wJhl_RXqoTppwnRFdvVIztAOtx8BPIGIO8A7xkbQ/exec',
  // The address of the fire danger link. Here it is only used to say why the fire can't be lit, on a Total Fire Ban day and on Live Weather. Empty means nothing is ever said
  fireLink: 'https://script.google.com/macros/s/AKfycbxkq_K_KiO_PDkJ4ubPGd-LX83tL8wJhl_RXqoTppwnRFdvVIztAOtx8BPIGIO8A7xkbQ/exec?feed=fire', fireSite: true,
  // What the share button sends: this page's public address. Leave the address empty and the button is not shown.
  share: {link: 'https://nookonthehill.com.au/explore', title: 'Explore the Nook', words: 'Have a look around Nook On The Hill in 3D'},
  // The address a plan is sent with. Empty means this page's own address, which is right for testing. Live, it is /explore, once that page passes plans on
  twoDays: {link: 'https://nookonthehill.com.au/explore'},
  // Where a friend's notes go. The tab shows only when the address has ?friends in it
  tellLink: 'https://script.google.com/macros/s/AKfycbzSyip9-NUsm97LQh0iIxU7Dl4xdPFFlnncCn653134kfRCZ3jRQtJ67gN21ikqt0C_Mw/exec',
  // Where the Book buttons go. While it is empty, the buttons say so.
  book: {link: 'https://nookonthehill.com.au/book'},
  // Pick your dates, a paper calendar inside the 3D (dates.js). link is the NookOS address that says which nights are free. While it is empty, Book goes to the booking page as before.
  // pay is the Lodgify checkout, which takes the dates and shows the price. No price is ever shown here
  nights: {link: '', pay: 'https://checkout.lodgify.com/nookonthehill/en/?currency=AUD&arrival={from}&departure={to}&adults=2#/449094'},
  // The guest rating, shown under the Book button and at the end of the tour. Copied from the booking page on 26 December 2026, so change it here when that changes. Leave it out and nothing is shown
  rating: {score: '5.0', reviews: 117},
  // The website this can sit inside. Only these pages are told what was used.
  pages: ['https://nookonthehill.com.au', 'https://www.nookonthehill.com.au'],
  // The button guide: quick cards when the page opens. No "lit" means the dots. "keep" stays bright the whole time.
  guide: {keep: ['bookB'], steps: [
    {hello: 'Nook On The Hill', w: 'A tiny house for two in the Grampians.'},
    // One card. The rest is said in a line, when it is useful (little-lines.js)
    {h: 'Have a look around', w: matchMedia('(pointer: coarse)').matches ? 'Drag to turn, pinch to get closer and tap anything that catches your eye.' : 'Drag to turn, scroll to get closer and click anything that catches your eye.'},
  ]},
  // How the hamper is described to someone who hasn't booked yet
  itemWords: {hamper: {t: 'The welcome hamper', w: 'Every stay comes with a hamper of local food and wine. ' + (matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click') + ' something on the board to meet who made it, then drag it to spin.'}},
  // Dots to leave out, by name. For example ['Solar roof'].
  leaveOutDots: ['Water tank'],
  // No southern lights in this version's night sky, just the Milky Way. They are too rare to promise
  southernLights: false,
  // The parts to load. Keep them in this order, because later parts build on earlier ones.
  parts: [
    'plan-link',    // Reads a plan someone was sent, before anything else
    'track',        // Passes a few fixed words to the website around it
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
    'sound',        // Wind, creek, bird calls, and the on and off button
    'close-look',   // Flying up to one thing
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
    'share',        // The share button
    'full-screen', 'view-icons',  // Full screen, at the end of the list of views
    'book',         // The Book buttons
    'tour',         // The nine-stop tour
    'in-view',      // Skips plants and ground that are out of sight, so walking stays smooth
    'far-away',     // Draws distant plants more simply while you walk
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
    'built-steps', // See it built, every step, its words and where you stand
    'built-rooms', // See it built, the rooms, board by board
    'built-stages', // See it built, the pieces and when each one arrives
    'see-it-built', // See it built, the ink dial that turns them. Take out this line and the three above to switch it off
    'lamp-wake',    // at dusk the lamps come on one at a time
    'sunbeam',      // the sun through the glass, on the floor and bricks
    'book-nook',    // The reading sofa's red velvet, and its ceiling light turned down low after dark
    'butterflies',  // butterflies over the garden flowers, by day and in season
    'hikes-book',   // The hikes and attractions book on the Book Nook seat, and its pages
    'story-book',   // The Nook Story on the Book Nook throw. Opens the online book at /story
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
    'back-again',   // Back from the booking page: puts you where you were
    'track-taps',   // What gets passed on, and the names used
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
    'dates',        // Pick your dates: a paper calendar, then straight to the checkout
    'two-days',     // Hearts on the moments, the plan for a stay, and the envelope it arrives in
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
    'book-stays',   // Back on the left and Book in its corner, in every moment
    'picture-menu', // The Menu as a page of little watercolours, with the settings in a small row below
    'photo-thanks', // Who took the bird photos, in one small list at the end of the Menu. Their free licences ask for it
    'more-photos',  // Three photos on eight of the markers, to swipe through
    'short-cards',  // On a phone a room card opens short, with the rest behind Read more
    'long-evening', // Watch a day: the warm late afternoon, and goodnight at the end
    'quiet-slips',  // A moment's words sit on a small torn slip near the bottom
    'near-dots',    // On a phone, only the nearest handful of markers inside, and none under the buttons
    'tour-dusk',    // Firelight at the tour's last stop, and a bird at three of the others
    'quieter',      // Fewer app words and prompts, paper joysticks, the tea ring on the Menu, and kangaroos that look up
    'good-to-know', // The plain facts on one card, at the end of the Menu
    'easy-keys',    // For a keyboard: the welcome card first, your place kept when a card closes, and arrows that turn the Nook. The model also holds still while you read or point
    'fire-danger',  // On Live Weather, says why the fire can't be lit on a Total Fire Ban day
    'tell-benj',    // Friends only: the Tell Benj tab, its card and three questions
  ]
};

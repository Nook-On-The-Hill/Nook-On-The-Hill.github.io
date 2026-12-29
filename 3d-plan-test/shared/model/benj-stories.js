// ===== Benj's stories: the list =====
// One entry for each recording. How to add or swap one is in notes/adding-a-recording.md. Everything that shows and plays them is in meet-benj.js.
//   id      a short name for the code
//   title   the heading people see
//   sound   the file in shared/benj/. Leave it out, or '', and there is no Listen button, just the words
//   words   [[seconds, 'what he says from then'], ...]. One word or a whole sentence each time, both work. Start one with \n for a new paragraph. Neighbours run on as one paragraph on screen
//   at      'page' is the Meet Benj page, 'makers' the first page of Meet the makers. Otherwise a small pencil mark inside the Nook: {view, p: where it is, az, el, d: how the view comes up to it, art: 'house' or 'loaf'}. flat lies it on a bench, ry turns it, size is how wide it is in metres
//   dot     leave it out, or name a dot (its id in dots.js) whose card should offer the story too
//   draft   true while it is only a trial. make_live.py leaves the whole entry and its sound file out of the live version
// An entry with no words yet is not shown to anybody. Only ever Benj's own words.
// Each entry starts on its own line with {id: and ends with ]}, on a line of its own, so make_live.py can find it.
const benjStories = [
  // on the timber wall by the side door, over the round mirror: a story about the build. Not recorded yet, so nobody sees it
  {id: 'build', title: 'A pencil mark', sound: '', at: {view: 'down', p: [1.545, 2.25, -1.249], az: 8, el: 3, d: 1.15, art: 'house'}, words: [
  ]},
];

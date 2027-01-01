// ===========================================================================
// Tours: a few views of one thing, for the owner to look at.
//
// When something has been built or changed, the owner is sent a link, and
// the link opens the page at a view of it with two arrows to step through
// the others. It is how they look at work on a phone without having to swim
// to it, and how the two of you come back to the same view after each
// change. CLAUDE.md, "Showing the owner", says when to make one and what
// goes in it. This file is the site template's src/70-tour.js, made over
// for a place that is swum: a stop has a height, and says which way to
// look up or down as well as round.
//
//   ?tour=city                 the first stop of the tour called city
//   ?tour=city.temple          that tour, at its stop called temple
//
// A tour is swum alone: the page makes no connection for presence, chat or
// voice, so nobody is met and no one need sign in (it still fetches its
// pictures). Swimming and looking work as ever, and the arrows bring the view
// back. A tour is not a place: it is not in the Places menu, not in
// place.json, and no other site can ask for it. Whatever else the address
// holds is kept as the stops change (?tour=city.temple&paint=off, say,
// for a switch you have made to compare two ways of doing something). The
// same stops serve the pictures the tests take: a shot may name one
// ({ "tour": "city.temple" } in a spec for the shot tool).
//
// To add a tour, add a list. To add a stop, add a row:
//   [name, what the bar says, x, y, z, heading, how far up they look, more]
// The numbers are as for PLACES in 60-swim.js, with the look up or down
// added, in degrees. Keep the words short: about twenty
// letters fit a phone, and longer ones are cut off with dots. `more` may be
// left out. It can hold:
//   tall: [x, y, z, heading, up, zoom]   where to be on a screen taller than it is wide, when the first framing loses the point there.
//                                Its zoom is its own: left out it is 1, whatever the stop's `zoom` is
//   zoom: times                  how much nearer the view is brought, for a thing no one can swim close enough to; less than 1 takes it
//                                further off, which can fit a wide thing on an upright screen. An ordinary stop is 1. The zoom stays while
//                                the visitor swims and looks about from the stop, and goes at the next stop
//   t: seconds                   the page's clock is put to this on arriving, and again when the bar's words are pressed: for something
//                                that moves, a second or two before the moment worth seeing, so that it need not be waited for
//
// For your own pictures of a stop (`npm run shot`), a shot names it: {"out":"shots/try.jpg","tour":"city.temple"}. With
// "address":"?tour=city" beside "shots" in the spec the page is opened at that address, as a link opens it, so the tour
// is open and the bar is in the picture. There is no test setting that opens a tour, and there should be none: one that stood
// in for the address would pass when the address itself was broken. Any shot may give "t", a time for the page's clock, and
// "zoom". A shot of a stop that has a time may give "after", seconds later than it: the start, the middle and the end of
// something are then three shots of one stop. The clock jumps there, and the frames between are not played: right for a thing
// worked out from the clock, while a thing that builds up as it goes (a trail, a line being drawn) must be able to make what
// it would have built by then.
//
// test/tour.json and test/tour-phone.json check this file's own tour (npm run test:tour). Change them when you change the
// tours.
// ===========================================================================
const TOURS = {
  city: [
    ['round', 'On arriving', 0, 6, 30, 0, 0],
    ['temple', 'The temple', 0, 6, -22, 0, 0],                // square on, so that the door at its far end is in the view
    ['interstice', 'The Interstice door', 0, 4.8, -52, 0, 0],
    ['theatre', 'The theatre', -33, 9, 8, 82, -16],
    ['light', 'The Light', 36, 5, -18, -20, 22],
    ['palace', 'The palace door', 44, 15.6, -37, 0, 4],       // inside the Light, at the waterline
    ['well', 'The Well', -30, 6, 54, 20, -28],
    ['moor', 'The moor door', -34, 5, 45.5, 0, -75],          // over the Well, looking down it
  ],
};

// Which tour was asked for, by the page's address: the tour's name, then a stop's if one is named. A stop's name need only be
// its own within its tour, since the address always says both. What the address says is only ever looked up in the lists
// above: a name that is not there opens the page as usual.
const tour = (() => {
  const asked = String(new URLSearchParams(location.search).get('tour') || '');
  const [name, stop] = asked.split('.'), stops = Object.hasOwn(TOURS, name) ? TOURS[name] : null;
  return stops ? { name, stops, at: Math.max(0, stops.findIndex((row) => row[0] === stop)) } : null;
})();

// A stop as a view: where to be, which way to look, how near the view is brought, and the clock's time if it sets one.
// The shot tool's shots are the same shape, which is how one row serves a picture and a tour.
function tourView(row) {
  const more = row[7] || {}, tall = more.tall && camera.aspect < 1, v = tall ? more.tall : row.slice(2, 7);
  return { at: [v[0], v[1], v[2]], yaw: v[3], pitch: v[4] || 0, t: more.t, zoom: (tall ? more.tall[5] : more.zoom) || 1 };
}
// The view of a stop named as an address names it ('city.temple'), or null. For the test hooks in 90-main.js. If that
// tour is the one open, the tour goes to the stop as it does for a visitor, so that the bar in the picture, and the address,
// are the stop's own.
function tourShot(asked) {
  const [name, stop] = String(asked).split('.'), stops = Object.hasOwn(TOURS, name) ? TOURS[name] : [], row = stops.find((r) => r[0] === stop) || (stop === undefined ? stops[0] : null);
  if (row && tour && tour.name === name) tourGo(stops.indexOf(row) - tour.at);
  return row ? tourView(row) : null;
}
// Go to the stop `step` on from this one (0 is this one again, from its start), and say so in the bar and in the address, so
// that a link copied now, or a page loaded again, opens here.
function tourGo(step) {
  const n = tour.stops.length; tour.at = (tour.at + step + n) % n;
  const row = tour.stops[tour.at], v = tourView(row);
  placeAt(v.at[0], v.at[1], v.at[2], v.yaw, v.pitch);
  if (v.t !== undefined) clock = v.t;
  camera.zoom = v.zoom; camera.updateProjectionMatrix();
  $('tourName').textContent = row[1]; $('tourCount').textContent = (tour.at + 1) + ' of ' + n;       // the words are this file's own, and are put in as text
  const address = new URL(location.href); address.searchParams.set('tour', tour.name + '.' + row[0]);       // only the tour's part of the address changes
  history.replaceState(null, '', address);
  address.searchParams.delete('tour'); $('tourExit').href = address.pathname + address.search + address.hash;       // the way out: the page as it is now, with no tour
}
// Called once the place is made, if a tour was asked for: show the bar and go to the first stop asked for.
function tourBegin() {
  document.body.classList.add('tour');
  $('tourPrev').onclick = () => tourGo(-1); $('tourNext').onclick = () => tourGo(1); $('tourHere').onclick = () => tourGo(0);
  tourGo(0);
}

// ===========================================================================
// Other people. FOR NOW this only connects to the site's server as a watcher
// and counts who is here: nobody is drawn, there is no chat and no way to join
// in. Those come next, adapted from the walking sites' shared code. With no
// server the page carries on alone.
// ===========================================================================

const net = { client: null, state: 'off', people: new Map() };
function bindNet() {
  const meta = document.querySelector('meta[name="wwwad-server"]');
  if (!meta || !/^https?:$/.test(location.protocol)) return;             // no server named, or the page was opened as a file
  const url = new URL(meta.content, location.href); url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  const here = $('here');
  const show = () => {
    document.body.dataset.net = net.state === 'open' ? 'watch' : net.state === 'present' ? 'on' : 'off';
    const n = net.people.size;
    here.textContent = net.state === 'open' || net.state === 'present' ? (n === 0 ? 'Nobody else is here.' : n === 1 ? 'One other is here.' : n + ' others are here.') : '';
  };
  net.client = wwwadConnect({ url: url.href });
  net.client.on('status', ({ state }) => { net.state = state; if (state === 'closed') net.people.clear(); show(); });
  net.client.on('join', (person) => { net.people.set(person.id, person); show(); });
  net.client.on('leave', (person) => { net.people.delete(person.id); show(); });
}

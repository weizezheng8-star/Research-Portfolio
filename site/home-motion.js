// Preserve bookmarked sections from the former six-screen homepage.
const destinations = new Map([
  ['#work', 'projects/ifusion.html'],
  ...['color-touch', 'softgrow', 'smart-control-e', 'strollmate'].map(id => ['#' + id, 'projects/' + id + '.html'])
]);
function followProjectBookmark() {
  const destination = destinations.get(location.hash);
  if (destination) location.replace(destination);
}
followProjectBookmark();
window.addEventListener('hashchange', followProjectBookmark);

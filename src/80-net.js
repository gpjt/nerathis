// ===========================================================================
// Other people. The shared code from wwwad-core keeps the list of who is here,
// their names over them, the chat box, and signing in and joining in; this
// file tells it about Nerathis. How visitors look is in 70-dolphins.js. With
// no server none of this shows, and the city is swum alone.
// ===========================================================================

const net = wwwadVisitors({
  url: wwwadServerUrl(), camera, view: canvas,
  me: () => [P.x, P.y, P.z, P.yaw, P.pitch],               // the middle of the body, and the way it looks: round, and up or down
  draw: (list) => drawVisitors(list),
  headHeight: DOLPHIN.name,
  labels: $('labels'), who: $('who'), nameBox: $('name'), swatchRow: $('swatches'), chat: $('chat'),
  chatOptions: {
    buttonClass: 'chip',
    onOpen() { input.keys.clear(); if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); },      // typing is not swimming
    onClose(byUser) { if (byUser) canvas.focus({ preventScroll: true }); },
  },
});

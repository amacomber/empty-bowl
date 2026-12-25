// Suppress browser page gestures on the game surface, not OS accessibility zoom.
(() => {
  const stop = e => { if (e.cancelable) e.preventDefault(); };
  const options = { passive: false, capture: true };
  for (const type of ['gesturestart','gesturechange','gestureend','dblclick','contextmenu'])
    document.addEventListener(type, stop, options);
  for (const type of ['touchstart','touchmove'])
    document.addEventListener(type, e => { if (e.touches.length > 1) stop(e); }, options);
  // touch-action:none suppresses native double-tap zoom while retaining
  // ordinary single-pointer joystick events and rapid Action button clicks.
  document.addEventListener('wheel', e => { if(e.ctrlKey || e.metaKey) stop(e); }, options);
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && ['+','=','-','0'].includes(e.key)) stop(e);
  }, options);
})();

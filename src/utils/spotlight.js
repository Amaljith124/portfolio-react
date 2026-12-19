// Pointer handler for a card with the "spotlight" class: stores where the pointer is (in %) as --gx / --gy,
// which the card's CSS uses to place a soft light under the cursor.
export function trackSpotlight(event) {
  const node = event.currentTarget;
  const rect = node.getBoundingClientRect();
  node.style.setProperty('--gx', `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(0)}%`);
  node.style.setProperty('--gy', `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(0)}%`);
}

/**
 * Runs `callback` once the window has loaded (right away if it already has), so
 * large media doesn't compete with the first render. Returns a cancel function.
 */
export function afterPageLoad(callback: () => void): () => void {
  if (document.readyState === 'complete') {
    callback()
    return () => {}
  }

  window.addEventListener('load', callback, { once: true })
  return () => window.removeEventListener('load', callback)
}

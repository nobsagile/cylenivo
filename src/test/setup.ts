import '@testing-library/jest-dom'

/**
 * jsdom shims for Radix UI.
 *
 * Radix primitives measure and position themselves with browser APIs that jsdom
 * does not implement. Without these, rendering a Popover throws
 * "ResizeObserver is not defined" and Select cannot be opened at all — which is
 * why the UI had no interaction tests: the first attempt fails on infrastructure,
 * not on the component.
 *
 * These are stubs, not implementations. They make the components mountable and
 * interactive; they do not make layout or positioning testable. Anything that
 * depends on real geometry needs a browser.
 */

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver

// Radix Select scrolls the highlighted item into view.
Element.prototype.scrollIntoView ??= function scrollIntoView() {}

// Radix Select and Slider use pointer capture for drag handling.
Element.prototype.hasPointerCapture ??= function hasPointerCapture() { return false }
Element.prototype.setPointerCapture ??= function setPointerCapture() {}
Element.prototype.releasePointerCapture ??= function releasePointerCapture() {}

// Radix Tooltip/Popover query this for reduced-motion and container queries.
globalThis.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
})) as unknown as typeof globalThis.matchMedia

/**
 * "What's new" opens a modal on first render when the app version has
 * Highlights or Added entries in CHANGELOG.md (src/hooks/useWhatsNew.ts).
 * A modal hides everything behind it from getByRole, so every test that
 * renders the Sidebar broke the moment the version moved to 1.12.0, and only
 * in the release build. Mark the current version as seen; useWhatsNew's own
 * tests exercise the decision directly.
 */
import { beforeEach } from 'vitest'
import { WHATS_NEW_STORAGE_KEY } from '@/hooks/useWhatsNew'

beforeEach(() => {
  localStorage.setItem(WHATS_NEW_STORAGE_KEY, __APP_VERSION__)
})

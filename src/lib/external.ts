import { open as tauriOpen } from '@tauri-apps/plugin-shell'

export const CHANGELOG_URL = 'https://github.com/nobsagile/cylenivo/blob/master/CHANGELOG.md'

/** Opens a URL in the system browser (Tauri) or a new tab (dev in browser). */
export function openExternal(url: string) {
  if (window.__TAURI_INTERNALS__) tauriOpen(url)
  else window.open(url, '_blank', 'noopener,noreferrer')
}

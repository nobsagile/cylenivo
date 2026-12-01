import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { Update } from '@tauri-apps/plugin-updater'
import { buildDelta, parseChangelog } from '@/lib/changelog'
import { ReleaseNotes } from '@/components/ReleaseNotes'
import { CHANGELOG_URL, openExternal } from '@/lib/external'

interface Props {
  update: Pick<Update, 'version' | 'currentVersion' | 'body' | 'downloadAndInstall'>
  onClose: () => void
}

export function UpdateDialog({ update, onClose }: Props) {
  const { t } = useTranslation()
  const [installing, setInstalling] = useState(false)

  // The body carries the last 10 versions (scripts/release-notes.js), so we can
  // show everything between the installed version and the new one.
  // Releases before v1.12 shipped a plain commit list: show that as is.
  const delta = useMemo(() => {
    const releases = parseChangelog(update.body ?? '')
    return releases.length > 0 ? buildDelta(releases, update.currentVersion, update.version) : null
  }, [update.body, update.currentVersion, update.version])

  async function handleInstall() {
    setInstalling(true)
    try {
      await update.downloadAndInstall()
      const { relaunch } = await import('@tauri-apps/plugin-process')
      await relaunch()
    } catch {
      setInstalling(false)
    }
  }

  return (
    <Dialog open onOpenChange={(o) => { if (!o && !installing) onClose() }}>
      <DialogContent className="max-w-lg bg-white">
        <DialogHeader>
          <DialogTitle>{t('update.available')}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-600 mt-1">
          {t('update.description', { version: update.version })}
        </p>
        {delta ? (
          <>
            <p className="text-xs text-gray-400 mt-1">
              {t('update.since', { version: update.currentVersion })}
            </p>
            <div className="max-h-[60vh] overflow-y-auto mt-2 pr-1">
              <ReleaseNotes delta={delta} />
            </div>
          </>
        ) : update.body ? (
          <pre className="text-xs text-gray-500 mt-2 max-h-32 overflow-y-auto whitespace-pre-wrap font-sans">{update.body}</pre>
        ) : null}
        <button
          className="text-xs text-violet-600 hover:underline text-left mt-1 outline-none"
          onClick={() => openExternal(CHANGELOG_URL)}
        >
          {t('update.viewChangelog')} →
        </button>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={onClose} disabled={installing}>
            {t('update.later')}
          </Button>
          <Button onClick={handleInstall} disabled={installing}>
            {installing ? t('update.downloading') : t('update.install')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

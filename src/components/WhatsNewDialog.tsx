import { useTranslation } from 'react-i18next'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { ReleaseDelta } from '@/lib/changelog'
import { ReleaseNotes } from '@/components/ReleaseNotes'
import { CHANGELOG_URL, openExternal } from '@/lib/external'

interface Props {
  version: string
  delta: ReleaseDelta
  onClose: () => void
}

export function WhatsNewDialog({ version, delta, onClose }: Props) {
  const { t } = useTranslation()
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose() }}>
      <DialogContent className="max-w-lg bg-white">
        <DialogHeader>
          <DialogTitle>{t('whatsNew.title', { version })}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto mt-2 pr-1">
          <ReleaseNotes delta={delta} />
        </div>
        <button
          className="text-xs text-violet-600 hover:underline text-left mt-1 outline-none"
          onClick={() => openExternal(CHANGELOG_URL)}
        >
          {t('update.viewChangelog')} →
        </button>
        <div className="flex justify-end mt-4">
          <Button onClick={onClose}>{t('whatsNew.close')}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

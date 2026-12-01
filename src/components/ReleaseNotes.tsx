import ReactMarkdown from 'react-markdown'
import { useTranslation } from 'react-i18next'
import type { ReleaseDelta } from '@/lib/changelog'
import { openExternal } from '@/lib/external'

// Keep a Changelog section names → i18n keys. Unknown titles show as written.
const SECTION_KEYS: Record<string, string> = {
  Added: 'releaseNotes.sections.added',
  Changed: 'releaseNotes.sections.changed',
  Fixed: 'releaseNotes.sections.fixed',
  Security: 'releaseNotes.sections.security',
  Removed: 'releaseNotes.sections.removed',
  Deprecated: 'releaseNotes.sections.deprecated',
}

/** One changelog line: inline markdown only (bold, code, links). */
function Item({ text }: { text: string }) {
  return (
    <ReactMarkdown
      allowedElements={['p', 'strong', 'em', 'code', 'a']}
      unwrapDisallowed
      components={{
        p: ({ children }) => <>{children}</>,
        strong: ({ children }) => <strong className="font-semibold text-gray-800">{children}</strong>,
        code: ({ children }) => <code className="px-1 rounded bg-gray-100 text-[0.95em]">{children}</code>,
        a: ({ href, children }) => (
          <button
            type="button"
            className="text-violet-600 hover:underline"
            onClick={() => href && openExternal(href)}
          >
            {children}
          </button>
        ),
      }}
    >
      {text}
    </ReactMarkdown>
  )
}

export function ReleaseNotes({ delta }: { delta: ReleaseDelta }) {
  const { t } = useTranslation()
  const releases = delta.releases.filter((r) => r.sections.length > 0)

  return (
    <div className="space-y-4 text-sm text-gray-600">
      {delta.highlights.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-600 mb-2">
            {t('releaseNotes.highlights')}
          </h3>
          <ul className="space-y-2">
            {delta.highlights.map((h) => (
              <li key={`${h.version}-${h.text}`} className="rounded-md bg-violet-50 px-3 py-2">
                <Item text={h.text} />
                <span className="ml-1.5 text-xs text-violet-400">v{h.version}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {releases.map((r) => (
        <section key={r.version}>
          <h3 className="text-xs font-semibold text-gray-500 mb-1">
            {t('releaseNotes.version', { version: r.version })}
            {r.date && <span className="font-normal text-gray-400"> · {r.date}</span>}
          </h3>
          {r.sections.map((s) => (
            <div key={s.title} className="mb-1.5">
              <p className="text-[11px] uppercase tracking-wider text-gray-400">
                {SECTION_KEYS[s.title] ? t(SECTION_KEYS[s.title]) : s.title}
              </p>
              <ul className="list-disc pl-4 space-y-0.5">
                {s.items.map((item) => (
                  <li key={item}><Item text={item} /></li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}

      {delta.truncated && (
        <p className="text-xs text-gray-400">{t('releaseNotes.truncated')}</p>
      )}
    </div>
  )
}

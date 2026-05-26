import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem('pwa-install-dismissed') === '1',
  )

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (dismissed || !deferred) return null

  return (
    <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/30 p-4">
      <p className="font-medium text-stone-100">Install POAS Prep</p>
      <p className="mt-1 text-sm text-stone-400">
        Add to your home screen for offline access during training.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => {
            void deferred.prompt()
            setDeferred(null)
          }}
          className="flex-1 rounded-lg bg-emerald-700 py-2 text-sm font-medium text-white"
        >
          Install
        </button>
        <button
          type="button"
          onClick={() => {
            localStorage.setItem('pwa-install-dismissed', '1')
            setDismissed(true)
          }}
          className="rounded-lg border border-stone-600 px-3 py-2 text-sm text-stone-400"
        >
          Not now
        </button>
      </div>
    </div>
  )
}

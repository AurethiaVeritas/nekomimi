import { useEffect } from 'react'
import { useI18n } from '../lib/i18n'

type Props = {
  zoom: (direction: 1 | -1) => void
  reset: () => void
  fit?: () => void
  value: string
}

export default function ViewerZoomControls({ zoom, reset, fit, value }: Props) {
  const { t } = useI18n()
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === '+') zoom(1)
      else if (event.key === '-') zoom(-1)
      else if (event.key === '0') reset()
      else if (fit && event.key.toLowerCase() === 'f') fit()
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoom, reset, fit])

  return (
    <>
      <button type="button" className="btn btn-sm" onClick={() => zoom(-1)} title={fit ? t('Zoom out (-)') : t('Decrease font size (-)')}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M5 12h14" />
        </svg>
      </button>
      <button type="button" className="btn btn-sm" onClick={() => zoom(1)} title={fit ? t('Zoom in (+)') : t('Increase font size (+)')}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M5 12h14M12 5v14" />
        </svg>
      </button>
      {fit && (
        <button type="button" className="btn btn-sm" onClick={fit} title={t('Fit to screen (F)')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
          </svg>
        </button>
      )}
      <button type="button" className="btn btn-sm" onClick={reset} title={fit ? t('Actual size (0)') : t('Reset font size (0)')}>{value}</button>
    </>
  )
}

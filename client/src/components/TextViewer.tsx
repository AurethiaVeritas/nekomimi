import { useEffect, useState } from 'react'
import './Viewer.css'
import { useI18n } from '../lib/i18n'

const DEFAULT_FONT_SIZE_PX = 14
const MIN_FONT_SIZE_PX = 10
const MAX_FONT_SIZE_PX = 48
const FONT_SIZE_STEP_PX = 1

const changeFontSize = (size: number, direction: number) => Math.min(
  MAX_FONT_SIZE_PX, Math.max(MIN_FONT_SIZE_PX, size + direction * FONT_SIZE_STEP_PX),
)

type TextViewerProps = { content: string };

export default function TextViewer({ content }: TextViewerProps) {
  const { t } = useI18n()
  const [size, setSize] = useState(DEFAULT_FONT_SIZE_PX)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '+') { e.preventDefault(); setSize(s => changeFontSize(s, 1)) }
      if (e.key === '-') { e.preventDefault(); setSize(s => changeFontSize(s, -1)) }
      if (e.key === '0') { e.preventDefault(); setSize(DEFAULT_FONT_SIZE_PX) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="text-viewer">
      <div className="text-viewer__toolbar">
        <button type="button" className="btn btn-sm" onClick={()=>setSize(s=>changeFontSize(s, -1))} title={t('Decrease font size (-)')}>
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
        <button type="button" className="btn btn-sm" onClick={()=>setSize(s=>changeFontSize(s, 1))} title={t('Increase font size (+)')}>
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
        <button type="button" className="btn btn-sm" onClick={()=>setSize(DEFAULT_FONT_SIZE_PX)} title={t('Reset font size (0)')}>{size}px</button>
      </div>
      <pre
        className="text-viewer-pre"
        style={{ fontSize: `${size}px`, lineHeight: 1.5 }}
      >
        {content}
      </pre>
    </div>
  )
}

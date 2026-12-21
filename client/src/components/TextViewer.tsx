import { useState } from 'react'
import ViewerZoomControls from './ViewerZoomControls'

const DEFAULT_FONT_SIZE_PX = 14
const MIN_FONT_SIZE_PX = 10
const MAX_FONT_SIZE_PX = 48
const FONT_SIZE_STEP_PX = 1

const changeFontSize = (size: number, direction: number) => Math.min(
  MAX_FONT_SIZE_PX, Math.max(MIN_FONT_SIZE_PX, size + direction * FONT_SIZE_STEP_PX),
)

type TextViewerProps = { content: string };

export default function TextViewer({ content }: TextViewerProps) {
  const [size, setSize] = useState(DEFAULT_FONT_SIZE_PX)

  return (
    <div className="text-viewer">
      <div className="text-viewer__toolbar">
        <ViewerZoomControls
          zoom={direction => setSize(prev => changeFontSize(prev, direction))}
          reset={() => setSize(DEFAULT_FONT_SIZE_PX)}
          value={`${size}px`}
        />
      </div>
      <pre
        className="text-viewer-pre"
        style={{ fontSize: `${size}px` }}
      >
        {content}
      </pre>
    </div>
  )
}

import type { ViewerState } from '../types'
import ImageViewer from './ImageViewer'
import Modal from './Modal'
import PdfViewer from './PdfViewer'
import TextViewer from './TextViewer'
import VideoViewer from './VideoViewer'
import './Viewer.css'

type MediaViewerProps = { viewer: ViewerState; onClose: () => void }

function ViewerContent({ viewer }: { viewer: ViewerState }) {
  switch (viewer.type) {
    case 'image': return <ImageViewer src={viewer.src || ''} alt={viewer.title || ''} />
    case 'text': return <TextViewer content={viewer.content || ''} />
    case 'pdf': return <PdfViewer src={viewer.src} title={viewer.title} />
    case 'video': return <VideoViewer src={viewer.src} title={viewer.title} />
    default: return null
  }
}

const IMAGE_VIEWER_MAX_WIDTH = 1152
const MEDIA_VIEWER_MAX_WIDTH = 1024
const DEFAULT_VIEWER_MAX_WIDTH = 896

export default function MediaViewer({ viewer, onClose }: MediaViewerProps) {
  const maxWidth = viewer.type === 'image'
    ? IMAGE_VIEWER_MAX_WIDTH
    : viewer.type === 'video' || viewer.type === 'pdf'
      ? MEDIA_VIEWER_MAX_WIDTH
      : DEFAULT_VIEWER_MAX_WIDTH
  return (
    <Modal open={viewer.open} onClose={onClose} title={viewer.title || ''} maxWidth={maxWidth}>
      <div className="media-viewer-content">
        <ViewerContent key={`${viewer.type}:${viewer.src || viewer.title}`} viewer={viewer} />
      </div>
    </Modal>
  )
}

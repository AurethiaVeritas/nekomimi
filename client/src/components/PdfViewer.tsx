import { useState } from 'react'

type PdfViewerProps = {
  src?: string | null;
  title?: string;
};

export default function PdfViewer({ src, title }: PdfViewerProps) {
  // MediaViewer remounts this component for each source.
  const [cacheBuster] = useState(Date.now)

  if (!src) return null

  // Add cache buster to URL to force fresh load
  const srcWithCache = src.includes('?')
    ? `${src}&_t=${cacheBuster}`
    : `${src}?_t=${cacheBuster}`

  return (
    <div className="doc-viewer">
      <object
        data={srcWithCache}
        type="application/pdf"
        className="pdf-frame"
        aria-label={title ? `${title} (PDF)` : 'PDF document'}
      >
        <embed
          src={srcWithCache}
          type="application/pdf"
          className="pdf-frame"
        />
        <p style={{ padding: '1rem', textAlign: 'center' }}>
          Unable to display PDF.
          <a href={src} target="_blank" rel="noopener noreferrer" style={{ marginLeft: '0.5rem', color: 'var(--color-accent)' }}>
            Download instead
          </a>
        </p>
      </object>
    </div>
  )
}

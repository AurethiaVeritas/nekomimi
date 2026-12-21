import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { useI18n } from '../lib/i18n'
import { fitScale, position, resizeImageFrame, zoomImage } from './imageGeometry'
import type { ImageView, Point } from './imageGeometry'
import ViewerZoomControls from './ViewerZoomControls'

const ZOOM_STEP = 1.1
const initialView: ImageView = {
  frame: { w: 0, h: 0 }, image: { w: 0, h: 0 },
  scale: null, offset: { x: 0, y: 0 },
}

function localPoint(element: HTMLElement, x: number, y: number): Point {
  const rect = element.getBoundingClientRect()
  return { x: x - rect.left - element.clientLeft, y: y - rect.top - element.clientTop }
}

export default function ImageViewer({ src, alt }: { src: string; alt?: string }) {
  const { t } = useI18n()
  const wrapRef = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, Point>())
  const [view, setView] = useState(initialView)
  const scale = view.scale ?? fitScale(view)
  const offset = position(view)

  useEffect(() => {
    const frame = wrapRef.current
    if (!frame) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setView(prev => resizeImageFrame(prev, { w: width, h: height }))
    })
    observer.observe(frame)
    const onWheel = (event: WheelEvent) => {
      if (!event.deltaY) return
      event.preventDefault()
      const point = localPoint(frame, event.clientX, event.clientY)
      setView(prev => zoomImage(prev, event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP, point))
    }
    frame.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      observer.disconnect()
      frame.removeEventListener('wheel', onWheel)
    }
  }, [])

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || pointers.current.size >= 2) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const active = pointers.current
    const last = active.get(event.pointerId)
    if (!last) return
    const point = { x: event.clientX, y: event.clientY }
    active.set(event.pointerId, point)
    const other = [...active.values()].find(p => p !== point)
    if (!other) {
      setView(prev => {
        const offset = position(prev)
        return { ...prev, offset: position(prev, {
          x: offset.x + point.x - last.x,
          y: offset.y + point.y - last.y,
        }) }
      })
      return
    }

    const distance = (p: Point) => Math.hypot(p.x - other.x, p.y - other.y)
    const middle = (p: Point) => localPoint(event.currentTarget, (p.x + other.x) / 2, (p.y + other.y) / 2)
    const before = distance(last)
    if (!before) return
    const factor = Math.max(0.5, Math.min(2, distance(point) / before))
    const from = middle(last)
    const to = middle(point)
    setView(prev => zoomImage(prev, factor, from, to))
  }

  const release = (event: PointerEvent<HTMLDivElement>) => pointers.current.delete(event.pointerId)
  const zoom = useCallback((direction: number) => {
    setView(prev => zoomImage(prev, ZOOM_STEP ** direction, { x: prev.frame.w / 2, y: prev.frame.h / 2 }))
  }, [])
  const fit = useCallback(() => setView(prev => ({ ...prev, scale: null })), [])
  const actual = useCallback(() => setView(prev => ({
    ...prev, scale: 1,
    offset: { x: (prev.frame.w - prev.image.w) / 2, y: (prev.frame.h - prev.image.h) / 2 },
  })), [])

  return (
    <div
      ref={wrapRef}
      className="viewer-frame"
      role="application"
      aria-label={alt ? `Interactive image viewer: ${alt}` : 'Interactive image viewer'}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onDoubleClick={view.scale !== null && Math.abs(scale - 1) < 0.01 ? fit : actual}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="no-select"
        onLoad={({ currentTarget }) => {
          const image = { w: currentTarget.naturalWidth, h: currentTarget.naturalHeight }
          setView(prev => ({ ...prev, image, scale: null }))
        }}
        style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
      />
      <div
        className="viewer-toolbar"
        role="toolbar"
        aria-label={t('Image zoom controls')}
        onDoubleClick={event => event.stopPropagation()}
        onPointerDown={event => event.stopPropagation()}
      >
        <ViewerZoomControls zoom={zoom} fit={fit} reset={actual} value={`${Math.round(scale * 100)}%`} />
      </div>
    </div>
  )
}

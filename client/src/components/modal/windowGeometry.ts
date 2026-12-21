const MIN_WINDOW_WIDTH_PX = 320
const MIN_WINDOW_HEIGHT_PX = 240
const MAX_VIEWPORT_WIDTH_RATIO = 0.95
const MAX_VIEWPORT_HEIGHT_RATIO = 0.9
const INITIAL_VIEWPORT_RATIO = 0.8

export type ResizeCorner = 'se' | 'sw' | 'ne' | 'nw'
export type WindowRect = { x: number; y: number; w: number; h: number }
export type Viewport = { w: number; h: number }

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function constrainSize(rect: Viewport, viewport: Viewport, maxWidth: number) {
  const w = clamp(rect.w, MIN_WINDOW_WIDTH_PX, Math.min(maxWidth, viewport.w * MAX_VIEWPORT_WIDTH_RATIO))
  const h = clamp(rect.h, MIN_WINDOW_HEIGHT_PX, viewport.h * MAX_VIEWPORT_HEIGHT_RATIO)
  return { w, h }
}

export function constrainWindow(rect: WindowRect, viewport: Viewport, maxWidth: number): WindowRect {
  const { w, h } = constrainSize(rect, viewport, maxWidth)
  return { w, h, x: clamp(rect.x, 0, viewport.w - w), y: clamp(rect.y, 0, viewport.h - h) }
}

export function initialWindow(viewport: Viewport, maxWidth: number): WindowRect {
  const rect = constrainWindow({
    x: 0, y: 0,
    w: Math.floor(viewport.w * INITIAL_VIEWPORT_RATIO),
    h: Math.floor(viewport.h * INITIAL_VIEWPORT_RATIO),
  }, viewport, maxWidth)
  return { ...rect, x: Math.floor((viewport.w - rect.w) / 2), y: Math.floor((viewport.h - rect.h) / 2) }
}

export function moveWindow(rect: WindowRect, dx: number, dy: number, viewport: Viewport): WindowRect {
  return { ...rect, x: clamp(rect.x + dx, 0, viewport.w - rect.w), y: clamp(rect.y + dy, 0, viewport.h - rect.h) }
}

export function resizeWindow(rect: WindowRect, corner: ResizeCorner, dx: number, dy: number, viewport: Viewport, maxWidth: number): WindowRect {
  const west = corner.endsWith('w')
  const north = corner.startsWith('n')
  // Keep the opposite corner fixed, including when a viewport or size limit is reached.
  const availableW = west ? rect.x + rect.w : viewport.w - rect.x
  const availableH = north ? rect.y + rect.h : viewport.h - rect.y
  const { w, h } = constrainSize({
    w: rect.w + (west ? -dx : dx),
    h: rect.h + (north ? -dy : dy),
  }, viewport, maxWidth)
  const width = Math.min(w, availableW)
  const height = Math.min(h, availableH)
  return {
    w: width, h: height,
    x: west ? rect.x + rect.w - width : rect.x,
    y: north ? rect.y + rect.h - height : rect.y,
  }
}

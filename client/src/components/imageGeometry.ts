export type Point = { x: number; y: number }
export type Size = { w: number; h: number }
export type ImageView = {
  frame: Size
  image: Size
  // A null scale tracks the frame until the user explicitly zooms.
  scale: number | null
  offset: Point
}

const MAX_ZOOM = 8

export function fitScale({ frame, image }: ImageView) {
  if (!image.w || !image.h || !frame.w || !frame.h) return 1
  return Math.min(frame.w / image.w, frame.h / image.h)
}

function bound(value: number, space: number) {
  return space >= 0 ? space / 2 : Math.max(space, Math.min(0, value))
}

export function position(view: ImageView, offset = view.offset) {
  const { frame, image } = view
  const scale = view.scale ?? fitScale(view)
  return {
    x: bound(offset.x, frame.w - image.w * scale),
    y: bound(offset.y, frame.h - image.h * scale),
  }
}

export function resizeImageFrame(view: ImageView, frame: Size): ImageView {
  const next = { ...view, frame }
  const offset = position(view)
  return { ...next, offset: position(next, {
    x: offset.x + (frame.w - view.frame.w) / 2,
    y: offset.y + (frame.h - view.frame.h) / 2,
  }) }
}

export function zoomImage(view: ImageView, factor: number, from: Point, to = from): ImageView {
  const fit = fitScale(view)
  const current = view.scale ?? fit
  // Keep actual size and fit reachable even for very small images.
  // A resized frame can move the current zoom outside the new limits.
  const min = Math.min(current, 1, fit / 2)
  const max = Math.max(current, MAX_ZOOM, fit)
  const scale = Math.max(min, Math.min(max, current * factor))
  const offset = position(view)
  const next = { ...view, scale }
  return { ...next, offset: position(next, {
    x: to.x - (from.x - offset.x) * scale / current,
    y: to.y - (from.y - offset.y) * scale / current,
  }) }
}

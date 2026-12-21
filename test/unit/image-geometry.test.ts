import { beforeAll, describe, expect, it } from 'vitest'
import type { ImageView } from '../../client/src/components/imageGeometry.js' with { 'resolution-mode': 'import' }

let geometry: typeof import('../../client/src/components/imageGeometry.js', { with: { 'resolution-mode': 'import' } })
beforeAll(async () => {
  geometry = await import('../../client/src/components/imageGeometry.js')
})

const view: ImageView = {
  frame: { w: 600, h: 400 }, image: { w: 1200, h: 800 },
  scale: null, offset: { x: 0, y: 0 },
}

describe('image viewer geometry', () => {
  it('refits and centers as the limiting axis changes', () => {
    const wide = geometry.resizeImageFrame(view, { w: 600, h: 200 })
    expect(geometry.fitScale(wide)).toBe(0.25)
    expect(geometry.position(wide)).toEqual({ x: 150, y: 0 })
    const tall = geometry.resizeImageFrame(wide, { w: 300, h: 600 })
    expect(geometry.position(tall)).toEqual({ x: 0, y: 200 })
  })

  it('preserves manual zoom and the center of the visible region on resize', () => {
    const next = geometry.resizeImageFrame({ ...view, scale: 1, offset: { x: -200, y: -80 } }, { w: 400, h: 300 })
    expect(next.scale).toBe(1)
    expect(next.offset).toEqual({ x: -300, y: -130 })
    expect(geometry.position(next, { x: 100, y: -999 })).toEqual({ x: 0, y: -500 })
  })

  it('tracks the pinch midpoint as it moves during zoom', () => {
    const next = geometry.zoomImage(view, 2, { x: 250, y: 180 }, { x: 260, y: 200 })
    expect(next.scale).toBe(1)
    expect(next.offset).toEqual({ x: -240, y: -160 })
  })

  it('never reverses zoom direction for small images or after resizing', () => {
    const tiny = { ...view, image: { w: 30, h: 20 } }
    expect(geometry.zoomImage(tiny, 1.1, view.offset).scale).toBe(20)
    expect(geometry.zoomImage({ ...tiny, scale: 1 }, 1.1, view.offset).scale).toBe(1.1)
    expect(geometry.zoomImage({ ...view, scale: 0.1 }, 0.9, view.offset).scale).toBe(0.1)
  })
})

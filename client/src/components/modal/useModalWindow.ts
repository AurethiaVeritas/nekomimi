import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import useMediaQuery from '../../lib/useMediaQuery'
import { constrainWindow, initialWindow, moveWindow, resizeWindow } from './windowGeometry'
import type { ResizeCorner, WindowRect } from './windowGeometry'

const KEYBOARD_RESIZE_STEP_PX = 10
const KEYBOARD_RESIZE_LARGE_STEP_PX = 40

type Gesture = { pointerId: number; x: number; y: number; rect: WindowRect; corner: ResizeCorner | null }
const viewport = () => ({ w: window.innerWidth, h: window.innerHeight })

export default function useModalWindow(open: boolean, maxWidth: number, fitContent: boolean) {
  const isMobile = useMediaQuery('(max-width: 640px)')
  const [bounds, setBounds] = useState(viewport)
  // A temporary viewport constraint should not overwrite the user's desktop size.
  const [preferred, setPreferred] = useState<WindowRect | null>(null)
  const rect = preferred ? constrainWindow(preferred, bounds, maxWidth) : initialWindow(bounds, maxWidth)
  const gesture = useRef<Gesture | null>(null)
  const [active, setActive] = useState<'move' | ResizeCorner | null>(null)

  useLayoutEffect(() => {
    if (!open) return
    setBounds(viewport())
    setPreferred(null)
  }, [open, maxWidth])

  useEffect(() => {
    if (!open) return
    const onResize = () => {
      gesture.current = null
      setActive(null)
      setBounds(viewport())
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [open])

  useEffect(() => {
    if (!open || isMobile || fitContent) return
    const stop = () => { gesture.current = null; setActive(null) }
    const onMove = (event: PointerEvent) => {
      const start = gesture.current
      if (!start || event.pointerId !== start.pointerId) return
      event.preventDefault()
      const dx = event.clientX - start.x
      const dy = event.clientY - start.y
      setPreferred(start.corner
        ? resizeWindow(start.rect, start.corner, dx, dy, viewport(), maxWidth)
        : moveWindow(start.rect, dx, dy, viewport()))
    }
    const onEnd = (event: PointerEvent) => {
      if (event.pointerId === gesture.current?.pointerId) stop()
    }
    window.addEventListener('pointermove', onMove, { passive: false })
    window.addEventListener('pointerup', onEnd)
    window.addEventListener('pointercancel', onEnd)
    window.addEventListener('blur', stop)
    return () => {
      stop()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
      window.removeEventListener('blur', stop)
    }
  }, [open, isMobile, fitContent, maxWidth])

  const beginGesture = (event: ReactPointerEvent<HTMLElement>, corner: ResizeCorner | null = null) => {
    if (!open || isMobile || fitContent || event.button !== 0 || gesture.current) return
    if (!corner && (event.target as Element).closest('button, a, input, select, textarea')) return
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, rect, corner }
    setActive(corner ?? 'move')
  }

  const resizeWithKeyboard = (event: ReactKeyboardEvent<HTMLButtonElement>, corner: ResizeCorner) => {
    if (gesture.current || event.altKey || event.metaKey || event.ctrlKey) return
    const step = event.shiftKey ? KEYBOARD_RESIZE_LARGE_STEP_PX : KEYBOARD_RESIZE_STEP_PX
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
    }
    const change = delta[event.key]
    if (!change) return
    event.preventDefault()
    event.stopPropagation()
    setPreferred(resizeWindow(rect, corner, ...change, bounds, maxWidth))
  }

  return { rect, isMobile, active, beginGesture, resizeWithKeyboard }
}

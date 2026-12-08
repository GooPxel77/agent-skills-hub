import { useEffect, type RefObject, type Dispatch, type SetStateAction } from "react";
import { mascotConfig } from "../../mascot.config";
import { MascotEngine, type MascotSignal, type MascotSnapshot } from "./player";

const guardSelector = '[data-mascot-busy="true"], [aria-busy="true"], [role="dialog"][aria-modal="true"], [role="dialog"][data-state="open"], dialog[open]';
const editorSelector = "textarea, select, [contenteditable]:not([contenteditable='false']), input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=hidden])";

export function useMascotSenses(buttonRef: RefObject<HTMLButtonElement | null>, signalsRef: RefObject<MascotSignal[]>, setSnapshot: Dispatch<SetStateAction<MascotSnapshot>>) {
  useEffect(() => {
    let storage: Storage | null = null
    try { storage = window.localStorage } catch { /* Storage is optional. */ }
    const engine = new MascotEngine(storage, Date.now())
    setSnapshot(engine.snapshot())
    engine.consumeChanged()

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    let suspended: boolean | undefined
    let editor: Element | null = null
    let disposed = false
    let lastScrollPosition = window.scrollY
    const scrollPositions = new WeakMap<Element, number>()
    const onScroll = (event: Event) => {
      if (suspended) return
      const target = event.target
      const next = target instanceof Element ? target.scrollTop : window.scrollY
      const previous = target instanceof Element ? (scrollPositions.get(target) ?? 0) : lastScrollPosition
      if (Math.abs(next - previous) >= mascotConfig.scheduler.scrollThresholdPx) {
        signalsRef.current.push({ type: "scroll" })
        if (target instanceof Element) scrollPositions.set(target, next)
        else lastScrollPosition = next
      }
    }
    let lastPointer = { x: 0, y: 0, at: 0 }
    let lastPointerActivityAt = 0
    let lastPointerSampleAt = 0
    const onPointerMove = (event: PointerEvent) => {
      if (suspended) return
      const now = Date.now()
      if (now - lastPointerSampleAt < mascotConfig.scheduler.tickMs) return
      lastPointerSampleAt = now
      const current = { x: event.clientX, y: event.clientY, at: now }
      const bounds = buttonRef.current?.getBoundingClientRect()
      const near = Boolean(bounds && Math.hypot(current.x - (bounds.left + bounds.width / 2), current.y - (bounds.top + bounds.height / 2)) < mascotConfig.scheduler.nearbyRadiusPx)
      if (now - lastPointerActivityAt >= 1_000) {
        signalsRef.current.push({ type: "pointer_activity", near })
        lastPointerActivityAt = now
      }
      const elapsed = now - lastPointer.at
      if (lastPointer.at && elapsed > 0) {
        const speed = Math.hypot(current.x - lastPointer.x, current.y - lastPointer.y) / elapsed * 1_000
        if (speed >= mascotConfig.scheduler.rapidPointerSpeedPxPerSecond && near)
          signalsRef.current.push({ type: "nearby" })
      }
      lastPointer = current
    }
    let interval: number | undefined
    const step = () => {
      engine.tick(Date.now(), signalsRef.current.splice(0), motionQuery.matches)
      if (engine.consumeChanged()) setSnapshot(engine.snapshot())
    }
    const guards = new Set(document.querySelectorAll(guardSelector))
    const syncGuard = () => {
      if (disposed) return
      const hidden = document.hidden
      const fullscreen = Boolean(document.fullscreenElement)
      editor = document.activeElement?.closest(editorSelector) ?? null
      const busy = Boolean(editor) ||
        [...guards].some(el => !el.closest('[hidden], [aria-hidden="true"]') &&
          el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden")
      const pause = hidden || fullscreen || busy
      if (pause === suspended) return
      suspended = pause
      window.clearInterval(interval)
      signalsRef.current.length = 0
      signalsRef.current.push({ type: "document_hidden", value: hidden },
        { type: "fullscreen", value: fullscreen }, { type: "busy", value: busy })
      step()
      if (!pause) {
        lastPointer = { x: 0, y: 0, at: 0 }
        lastScrollPosition = window.scrollY
        interval = window.setInterval(step, mascotConfig.scheduler.tickMs)
      }
    }
    const onFocusIn = syncGuard
    const onFocusOut = () => queueMicrotask(syncGuard)
    const markerAttributes = ["data-mascot-busy", "data-state", "aria-busy", "role", "aria-modal", "open"]
    const observeGuards = (observer: MutationObserver) => {
      // Class/style churn is irrelevant unless a marked element could change visibility.
      const attributeFilter = guards.size
        ? [...markerAttributes, "aria-hidden", "hidden", "class", "style"]
        : markerAttributes
      observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter })
    }
    const busyObserver = new MutationObserver((records, observer) => {
      const hadGuards = guards.size > 0
      let changed = Boolean(editor && !editor.isConnected)
      for (const el of guards) {
        if (!el.isConnected) { guards.delete(el); changed = true }
      }
      for (const record of records) {
        if (record.type === "attributes") {
          const el = record.target as Element
          if (el.matches(guardSelector)) { guards.add(el); changed = true }
          else if (guards.delete(el)) changed = true
          else if ([...guards].some(guard => el.contains(guard))) changed = true
          continue
        }
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue
          if (node.matches(guardSelector)) { guards.add(node); changed = true }
          if (!node.childElementCount) continue
          for (const guard of node.querySelectorAll(guardSelector)) { guards.add(guard); changed = true }
        }
      }
      if (hadGuards !== (guards.size > 0)) observeGuards(observer)
      if (changed) syncGuard()
    })
    observeGuards(busyObserver)
    const onResize = () => { if (guards.size) syncGuard() }
    window.addEventListener("resize", onResize)
    const onMotionChange = () => { if (!suspended) step() }
    motionQuery.addEventListener("change", onMotionChange)
    document.addEventListener("visibilitychange", syncGuard)
    document.addEventListener("fullscreenchange", syncGuard)
    document.addEventListener("focusin", onFocusIn)
    document.addEventListener("focusout", onFocusOut)
    document.addEventListener("scroll", onScroll, { capture: true, passive: true })
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    syncGuard()

    return () => {
      disposed = true
      window.clearInterval(interval)
      motionQuery.removeEventListener("change", onMotionChange)
      window.removeEventListener("resize", onResize)
      busyObserver.disconnect()
      document.removeEventListener("visibilitychange", syncGuard)
      document.removeEventListener("fullscreenchange", syncGuard)
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("focusout", onFocusOut)
      document.removeEventListener("scroll", onScroll, true)
      window.removeEventListener("pointermove", onPointerMove)
      signalsRef.current = []
    }
  }, [buttonRef, signalsRef, setSnapshot])

}

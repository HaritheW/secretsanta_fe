
export const CEREMONY_PERF_EVENT = 'ss:ceremony-perf'

export function setCeremonyPerfMode(active: boolean) {
  window.dispatchEvent(
    new CustomEvent(CEREMONY_PERF_EVENT, { detail: { active } }),
  )
}

export function onCeremonyPerfMode(handler: (active: boolean) => void) {
  const listener = (event: Event) => {
    const detail = (event as CustomEvent<{ active: boolean }>).detail
    handler(Boolean(detail?.active))
  }
  window.addEventListener(CEREMONY_PERF_EVENT, listener)
  return () => window.removeEventListener(CEREMONY_PERF_EVENT, listener)
}

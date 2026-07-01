import { useEffect, useLayoutEffect, useRef } from 'react'

// An auto-growing textarea used for note bodies and checklist items, so text wraps
// and the note grows to fit. Uncontrolled (defaultValue) so re-renders / polling never
// clobber what you're typing; commits on blur only when the value actually changed.
export default function GrowText({
  value,
  placeholder,
  className,
  autoFocus,
  submitOnEnter,
  onCommit,
}) {
  const ref = useRef(null)

  const resize = () => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 'px'
  }

  useLayoutEffect(resize, [])

  useEffect(() => {
    if (autoFocus && ref.current) ref.current.focus()
    // Handwriting fonts load after first paint and change line height — re-measure once ready.
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(resize).catch(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFocus])

  return (
    <textarea
      ref={ref}
      className={className}
      defaultValue={value}
      placeholder={placeholder}
      rows={1}
      onInput={resize}
      onBlur={(e) => {
        if (e.target.value !== value) onCommit(e.target.value)
      }}
      onKeyDown={(e) => {
        if (submitOnEnter && e.key === 'Enter') {
          e.preventDefault()
          e.target.blur()
        }
      }}
    />
  )
}

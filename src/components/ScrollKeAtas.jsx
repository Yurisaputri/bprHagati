import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

function ScrollKeAtas() {
  const { pathname, hash } = useLocation()

  useLayoutEffect(() => {
    // Link menuju bagian tertentu tetap memakai tujuan hash-nya.
    if (hash) return

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  }, [pathname, hash])

  return null
}

export default ScrollKeAtas
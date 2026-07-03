'use client'

import { useEffect, useState } from 'react'

export default function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null
    if (savedTheme) {
      setTheme(savedTheme)
      document.documentElement.classList.toggle('light-theme', savedTheme === 'light')
    } else {
      localStorage.setItem('theme', 'dark')
    }
  }, [])

  return <>{children}</>
}

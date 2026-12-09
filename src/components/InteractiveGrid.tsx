'use client'

import React, { useEffect, useRef } from 'react'

export const InteractiveGrid = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctn = containerRef.current
    if (!canvas || !ctn) return

    const isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      window.innerWidth < 1024
    if (isMobile) {
      canvas.style.display = 'none'
      return
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motionQuery.matches) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let animationFrameId: number
    let width = 0
    let height = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    // 快取暗模式狀態，並監聽 themechange 事件
    let isDark = document.documentElement.classList.contains('dark')
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ dark?: boolean }>
      if (typeof customEvent.detail?.dark === 'boolean') {
        isDark = customEvent.detail.dark
      } else {
        isDark = document.documentElement.classList.contains('dark')
      }
    }

    // Shader 參數模擬
    const gridSize = 24 // 適度放寬網格間距以降低每幀運算量
    const pixelSize = 2.5

    const mouse = { x: -1000, y: -1000 }
    const smoothMouse = { x: -1000, y: -1000 }
    let time = 0

    const resize = () => {
      width = ctn.offsetWidth
      height = ctn.offsetHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.scale(dpr, dpr)
    }

    const hash = (x: number, y: number) => {
      const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
      return n - Math.floor(n)
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      const baseDark = 'rgba(80, 120, 255, 0.15)'
      const activeDark = 'rgba(120, 180, 255, 0.8)'
      const baseLight = 'rgba(100, 150, 255, 0.2)'
      const activeLight = 'rgba(50, 100, 255, 0.6)'

      if (smoothMouse.x === -1000) {
        smoothMouse.x = width / 2
        smoothMouse.y = height / 2
      } else {
        smoothMouse.x += (mouse.x - smoothMouse.x) * 0.08
        smoothMouse.y += (mouse.y - smoothMouse.y) * 0.08
      }

      time += 0.02

      for (let x = 0; x < width; x += gridSize) {
        for (let y = 0; y < height; y += gridSize) {
          const waveX = Math.sin(x * 0.01 + time * 2) * Math.cos(y * 0.01 - time)
          const waveY = Math.cos(x * 0.005 - time * 1.5) * Math.sin(y * 0.015 + time * 1.2)
          const waveIntensity = (waveX + waveY) * 0.5

          const dx = x - smoothMouse.x
          const dy = y - smoothMouse.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          const maxDist = 50
          const mouseInfluence = Math.max(0, 1 - dist / maxDist)

          let intensity = 0.3 + waveIntensity * 0.2 + mouseInfluence * 1.5

          const scanlineY = (time * 50) % height
          const scanlineDist = Math.abs(y - scanlineY)
          if (scanlineDist < 20) {
            intensity += (1 - scanlineDist / 20) * 0.5
          }

          const rand = hash(x, y)
          if (waveIntensity < -0.5 && rand > 0.8) {
            intensity *= 0.2
          }

          if (intensity > 0.1) {
            let size = pixelSize
            if (mouseInfluence > 0.1) {
              size += mouseInfluence * 1.5
              ctx.globalAlpha = 1
              ctx.fillStyle = isDark ? activeDark : activeLight
              ctx.shadowBlur = 10 * mouseInfluence
              ctx.shadowColor = isDark ? '#4e75f7' : '#3b82f6'
            } else {
              ctx.fillStyle = isDark ? baseDark : baseLight
              ctx.globalAlpha = Math.max(0.1, intensity)
              ctx.shadowBlur = 0
            }

            ctx.fillRect(x - size / 2, y - size / 2, size, size)
          }
        }
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0

      const scanY = (time * 100) % height
      const gradient = ctx.createLinearGradient(0, scanY - 50, 0, scanY + 50)
      if (isDark) {
        gradient.addColorStop(0, 'rgba(100, 150, 255, 0)')
        gradient.addColorStop(0.5, 'rgba(100, 150, 255, 0.05)')
        gradient.addColorStop(1, 'rgba(100, 150, 255, 0)')
      } else {
        gradient.addColorStop(0, 'rgba(59, 130, 246, 0)')
        gradient.addColorStop(0.5, 'rgba(59, 130, 246, 0.05)')
        gradient.addColorStop(1, 'rgba(59, 130, 246, 0)')
      }
      ctx.fillStyle = gradient
      ctx.fillRect(0, scanY - 50, width, 100)

      animationFrameId = requestAnimationFrame(draw)
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = ctn.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }

    const handleMouseLeave = () => {
      mouse.x = -1000
      mouse.y = -1000
    }

    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('themechange', handleThemeChange)
    document.addEventListener('mouseleave', handleMouseLeave)

    resize()
    draw()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('themechange', handleThemeChange)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  return (
    <div className="interactive-grid pointer-events-none fixed inset-0 z-[-1]">
      <div
        ref={containerRef}
        className="absolute inset-0 z-[-3] bg-white transition-colors duration-500 dark:bg-gray-950"
      />
      <div className="absolute inset-0 z-[-2] bg-transparent transition-colors duration-500 dark:bg-gray-950/55" />
      <div className="absolute inset-0 z-[-1] bg-[radial-gradient(circle_at_center,transparent_0%,rgba(59,130,246,0.05)_100%)] dark:bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]" />
      <canvas ref={canvasRef} className="absolute inset-0 z-[-2] pointer-events-none" />
    </div>
  )
}
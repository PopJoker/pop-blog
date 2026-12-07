'use client'

import React, { useEffect, useRef } from 'react'

export const InteractiveGrid = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctn = containerRef.current
    if (!canvas || !ctn) return

    // 1. 手機與平板直接不渲染，省電又省效能
    const isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      window.innerWidth < 1024
    if (isMobile) {
      canvas.style.display = 'none'
      return
    }

    // 2. 尊重使用者的「減少動態效果」設定
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motionQuery.matches) {
      return
    }

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let animationFrameId: number
    let width = 0
    let height = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    // 狀態追蹤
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

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      const isDark = document.documentElement.classList.contains('dark')

      // 初始化滑鼠位置到中間
      if (smoothMouse.x === -1000) {
        smoothMouse.x = width / 2
        smoothMouse.y = height / 2
      } else {
        smoothMouse.x += (mouse.x - smoothMouse.x) * 0.08
        smoothMouse.y += (mouse.y - smoothMouse.y) * 0.08
      }

      time += 0.01

      // 繪製滑鼠光暈 (取代原本昂貴的 9 次像素採樣)
      if (mouse.x > 0) {
        const gradient = ctx.createRadialGradient(
          smoothMouse.x, smoothMouse.y, 0,
          smoothMouse.x, smoothMouse.y, 400
        )
        if (isDark) {
          gradient.addColorStop(0, 'rgba(78, 117, 247, 0.15)')
          gradient.addColorStop(1, 'rgba(78, 117, 247, 0)')
        } else {
          gradient.addColorStop(0, 'rgba(102, 153, 255, 0.1)')
          gradient.addColorStop(1, 'rgba(102, 153, 255, 0)')
        }
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, width, height)
      }

      // 繪製科技感掃描線
      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)'
      for (let i = 0; i < height; i += 4) {
        ctx.fillRect(0, (i + time * 20) % height, width, 1)
      }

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
    document.addEventListener('mouseleave', handleMouseLeave)

    resize()
    draw()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  return (
    <div className="interactive-grid pointer-events-none fixed inset-0 z-[-1]">
      {/* 靜態網格背景 (交給 CSS 處理，效能極佳) */}
      <div
        ref={containerRef}
        className="absolute inset-0 z-[-3] bg-white transition-colors duration-500 dark:bg-gray-950"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(128,128,128,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(128,128,128,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* 遮罩層 */}
      <div className="absolute inset-0 z-[-2] bg-transparent transition-colors duration-500 dark:bg-gray-950/40 dark:backdrop-blur-[6px]" />

      {/* 邊緣暗角發光 */}
      <div className="absolute inset-0 z-[-1] bg-[radial-gradient(circle_at_center,transparent_0%,rgba(59,130,246,0.05)_100%)] dark:bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]" />

      {/* 極輕量 Canvas 動畫 */}
      <canvas ref={canvasRef} className="absolute inset-0 z-[-2] pointer-events-none" />
    </div>
  )
}
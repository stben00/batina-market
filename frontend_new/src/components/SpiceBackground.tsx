import { useEffect, useRef } from 'react'

// SVG strings for each floating item
const ITEMS: string[] = [
    // Snickers bar
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 38" width="90" height="38">
      <rect x="0" y="6" width="90" height="26" rx="5" fill="#1a0a00"/>
      <rect x="8" y="6" width="74" height="26" rx="3" fill="#c8860a"/>
      <rect x="8" y="6" width="74" height="13" rx="3" fill="#e8a020"/>
      <text x="45" y="23" font-family="Arial Black,Arial" font-weight="900" font-size="11" fill="white" text-anchor="middle" letter-spacing="2">SNICKERS</text>
      <polygon points="0,6 8,6 8,32 0,32" fill="#3a1a00" rx="3"/>
      <polygon points="90,6 82,6 82,32 90,32" fill="#3a1a00"/>
    </svg>`,

    // Mars bar
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 38" width="90" height="38">
      <rect x="0" y="6" width="90" height="26" rx="5" fill="#1a0000"/>
      <rect x="8" y="6" width="74" height="26" rx="3" fill="#cc2200"/>
      <rect x="8" y="6" width="74" height="13" rx="3" fill="#e83000"/>
      <text x="45" y="23" font-family="Arial Black,Arial" font-weight="900" font-size="13" fill="white" text-anchor="middle" letter-spacing="3">MARS</text>
      <polygon points="0,6 8,6 8,32 0,32" fill="#880000"/>
      <polygon points="90,6 82,6 82,32 90,32" fill="#880000"/>
    </svg>`,

    // Twix bar
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 38" width="90" height="38">
      <rect x="0" y="6" width="90" height="26" rx="5" fill="#2a1800"/>
      <rect x="8" y="6" width="74" height="26" rx="3" fill="#d4780a"/>
      <rect x="8" y="6" width="74" height="13" rx="3" fill="#f0960a"/>
      <text x="45" y="23" font-family="Arial Black,Arial" font-weight="900" font-size="14" fill="white" text-anchor="middle" letter-spacing="3">TWIX</text>
      <polygon points="0,6 8,6 8,32 0,32" fill="#7a3a00"/>
      <polygon points="90,6 82,6 82,32 90,32" fill="#7a3a00"/>
    </svg>`,

    // Kinder egg
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 72" width="60" height="72">
      <ellipse cx="30" cy="36" rx="26" ry="34" fill="#e8e0d0"/>
      <ellipse cx="30" cy="36" rx="26" ry="34" fill="none" stroke="#c8b898" stroke-width="1"/>
      <path d="M4 36 Q30 36 56 36" stroke="#c8b898" stroke-width="1" fill="none"/>
      <rect x="10" y="26" width="40" height="20" rx="4" fill="#cc1100"/>
      <text x="30" y="33" font-family="Arial" font-weight="bold" font-size="7" fill="white" text-anchor="middle">Kinder</text>
      <text x="30" y="43" font-family="Arial" font-size="5.5" fill="white" text-anchor="middle">Surprise</text>
    </svg>`,

    // Omega spice jar
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 72" width="52" height="72">
      <rect x="12" y="10" width="28" height="8" rx="4" fill="#888"/>
      <rect x="8" y="18" width="36" height="48" rx="6" fill="#d4a840"/>
      <rect x="8" y="18" width="36" height="48" rx="6" fill="none" stroke="#b08820" stroke-width="1.5"/>
      <rect x="11" y="26" width="30" height="32" rx="3" fill="white" opacity="0.92"/>
      <text x="26" y="38" font-family="Arial Black,Arial" font-weight="900" font-size="8" fill="#b06000" text-anchor="middle">OMEGA</text>
      <text x="26" y="49" font-family="Arial" font-size="5.5" fill="#555" text-anchor="middle">СПЕЦИИ</text>
      <circle cx="26" cy="57" r="3" fill="#d4a840"/>
      <circle cx="14" cy="18" r="3" fill="#666"/>
      <circle cx="38" cy="18" r="3" fill="#666"/>
    </svg>`,

    // Royal spice packet
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 58 76" width="58" height="76">
      <path d="M8 16 L50 16 L54 60 Q54 70 44 70 L14 70 Q4 70 4 60 Z" fill="#8b1a1a"/>
      <path d="M8 16 L50 16 L54 60 Q54 70 44 70 L14 70 Q4 70 4 60 Z" fill="none" stroke="#6a0e0e" stroke-width="1.5"/>
      <path d="M2 10 Q29 4 56 10 L50 16 L8 16 Z" fill="#c0392b"/>
      <rect x="9" y="24" width="40" height="34" rx="4" fill="white" opacity="0.15"/>
      <text x="29" y="38" font-family="Georgia,serif" font-weight="bold" font-size="9" fill="#ffd700" text-anchor="middle">ROYAL</text>
      <text x="29" y="50" font-family="Arial" font-size="5.5" fill="#ffcc88" text-anchor="middle">СПЕЦИИ</text>
      <path d="M18 55 L40 55" stroke="#ffd700" stroke-width="1" opacity="0.6"/>
      <text x="29" y="63" font-family="Arial" font-size="4.5" fill="#ffcc88" text-anchor="middle">★ ★ ★</text>
    </svg>`,

    // Звёздочка аниса
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" width="56" height="56">
      ${[0,40,80,120,160,200,240,280,320].map(a =>
        `<ellipse cx="28" cy="10" rx="5" ry="12" fill="#8b4513" transform="rotate(${a} 28 28)"/>`
      ).join('')}
      <circle cx="28" cy="28" r="7" fill="#5c2a00"/>
      <circle cx="28" cy="28" r="4" fill="#8b4513"/>
    </svg>`,

    // Перец чили красный
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 80" width="32" height="80">
      <path d="M16 72 C9 55 6 40 7 26 C8 12 13 5 16 5 C19 5 24 12 25 26 C26 40 23 55 16 72Z" fill="#e53e3e"/>
      <path d="M12 18 Q10 22 10 28" stroke="#c53030" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M16 5 C16 5 17 1 20 0" stroke="#2d6a4f" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <path d="M20 0 C22 0 23 2 22 4" stroke="#2d6a4f" stroke-width="1.5" fill="none"/>
    </svg>`,

    // Лавровый лист
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 64" width="42" height="64">
      <path d="M21 60 C21 60 3 42 3 24 C3 12 11 4 21 4 C31 4 39 12 39 24 C39 42 21 60 21 60Z" fill="#52734d"/>
      <path d="M21 6 L21 58" stroke="#3a5c35" stroke-width="1.8"/>
      <path d="M21 20 Q11 17 8 24" stroke="#3a5c35" stroke-width="1.2" fill="none"/>
      <path d="M21 20 Q31 17 34 24" stroke="#3a5c35" stroke-width="1.2" fill="none"/>
      <path d="M21 32 Q10 28 7 36" stroke="#3a5c35" stroke-width="1.2" fill="none"/>
      <path d="M21 32 Q32 28 35 36" stroke="#3a5c35" stroke-width="1.2" fill="none"/>
    </svg>`,

    // Палочка корицы
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 76" width="22" height="76">
      <rect x="4" y="2" width="14" height="72" rx="7" fill="#8b4513"/>
      <rect x="6" y="2" width="5" height="72" rx="3" fill="#a0522d"/>
      <line x1="5" y1="18" x2="17" y2="18" stroke="#5c2a00" stroke-width="1"/>
      <line x1="5" y1="30" x2="17" y2="30" stroke="#5c2a00" stroke-width="1"/>
      <line x1="5" y1="42" x2="17" y2="42" stroke="#5c2a00" stroke-width="1"/>
      <line x1="5" y1="54" x2="17" y2="54" stroke="#5c2a00" stroke-width="1"/>
    </svg>`,

    // Гвоздика
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 68" width="24" height="68">
      <path d="M12 20 C7 20 4 15 5 10 C6 5 12 2 12 2 C12 2 18 5 19 10 C20 15 17 20 12 20Z" fill="#7c2d12"/>
      <path d="M8 20 C5 22 4 25 5 27 C7 30 12 30 12 30 C12 30 17 30 19 27 C20 25 19 22 16 20" fill="#7c2d12"/>
      <rect x="11" y="30" width="2.5" height="34" rx="1.2" fill="#6b4226"/>
    </svg>`,

    // Кориандр
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 42" width="42" height="42">
      <ellipse cx="21" cy="21" rx="17" ry="15" fill="#c8a040"/>
      <ellipse cx="21" cy="21" rx="12" ry="10" fill="#b08020"/>
      <line x1="21" y1="6" x2="21" y2="36" stroke="#906010" stroke-width="1.2"/>
      <line x1="4" y1="21" x2="38" y2="21" stroke="#906010" stroke-width="1.2"/>
      <line x1="9" y1="11" x2="33" y2="31" stroke="#906010" stroke-width="0.9"/>
      <line x1="9" y1="31" x2="33" y2="11" stroke="#906010" stroke-width="0.9"/>
    </svg>`,
]

interface Particle {
    x: number
    y: number
    vx: number
    vy: number
    rotation: number
    rotSpeed: number
    img: HTMLImageElement
    w: number
    h: number
    alpha: number
}

function svgToImage(svg: string): Promise<HTMLImageElement> {
    return new Promise(resolve => {
        const blob = new Blob([svg], { type: 'image/svg+xml' })
        const url = URL.createObjectURL(blob)
        const img = new Image()
        img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
        img.src = url
    })
}

function rand(a: number, b: number) { return a + Math.random() * (b - a) }

export default function SpiceBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        let animId: number
        let images: HTMLImageElement[] = []
        const particles: Particle[] = []

        function resize() {
            if (!canvas) return
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
        }
        resize()
        window.addEventListener('resize', resize)

        function spawnParticle(fromTop = false): Particle {
            const img = images[Math.floor(Math.random() * images.length)]
            const scale = rand(0.65, 1.1)
            const w = img.naturalWidth * scale
            const h = img.naturalHeight * scale
            return {
                x: rand(0, canvas!.width),
                y: fromTop ? rand(-200, canvas!.height) : canvas!.height + h + 20,
                vx: rand(-0.35, 0.35),
                vy: rand(-0.55, -1.1),
                rotation: rand(0, Math.PI * 2),
                rotSpeed: rand(-0.008, 0.008),
                img,
                w,
                h,
                alpha: rand(0.22, 0.42),
            }
        }

        function draw() {
            if (!canvas || !ctx) return
            ctx.clearRect(0, 0, canvas.width, canvas.height)

            for (const p of particles) {
                ctx.save()
                ctx.globalAlpha = p.alpha
                ctx.translate(p.x, p.y)
                ctx.rotate(p.rotation)
                ctx.drawImage(p.img, -p.w / 2, -p.h / 2, p.w, p.h)
                ctx.restore()

                p.x += p.vx
                p.y += p.vy
                p.rotation += p.rotSpeed
                p.vx += rand(-0.004, 0.004)
                p.vx = Math.max(-0.55, Math.min(0.55, p.vx))

                if (p.y < -p.h - 20) {
                    Object.assign(p, spawnParticle(false))
                }
            }

            animId = requestAnimationFrame(draw)
        }

        Promise.all(ITEMS.map(svgToImage)).then(imgs => {
            images = imgs
            for (let i = 0; i < 32; i++) particles.push(spawnParticle(true))
            draw()
        })

        return () => {
            cancelAnimationFrame(animId)
            window.removeEventListener('resize', resize)
        }
    }, [])

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 10,
                pointerEvents: 'none',
            }}
        />
    )
}

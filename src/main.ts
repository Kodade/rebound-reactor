const canvas = document.querySelector('canvas')!
const ctx = canvas.getContext('2d')!
ctx.translate(160, 160)
ctx.lineCap = 'round'
for (let i = 0; i < 36; i++) {
  ctx.rotate(Math.PI / 18)
  ctx.fillStyle = i % 3 ? '#215a61' : '#55f5d4'
  ctx.fillRect(133, -1, 10, 2)
}
function arc(radius: number, start: number, end: number, color: string, width: number) {
  ctx.beginPath()
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.arc(0, 0, radius, start, end)
  ctx.stroke()
}
arc(117, 0, 2 * Math.PI, '#215a61', 2)
ctx.shadowBlur = 18
ctx.shadowColor = '#55f5d4'
arc(117, 0.6, 1.6, '#55f5d4', 12)
arc(117, 3.7, 4.7, '#55f5d4', 12)
ctx.shadowColor = '#ff9448'
arc(45, 0, 2 * Math.PI, '#ff9448', 3)
arc(14, 0, 2 * Math.PI, '#ffb16c', 26)

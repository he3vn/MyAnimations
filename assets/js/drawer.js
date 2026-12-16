// Frame drawer — draw on the pad, add frames, then play them back.

const pad = document.querySelector('#pad')
const ctx = pad.getContext('2d')
const frameText = document.querySelector('[data-frame]')
const playBtn = document.querySelector('[data-draw="play"]')

// One blank white canvas per frame.
const blank = () => {
  const c = document.createElement('canvas')
  c.width = pad.width
  c.height = pad.height
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, c.width, c.height)
  return c
}

const frames = [blank()]
let current = 0
let drawing = false
let timer = null

// Show a frame on the pad, and save the pad into the current frame.
const show = (c) => ctx.drawImage(c, 0, 0)
const keep = () => frames[current].getContext('2d').drawImage(pad, 0, 0)
const label = () => (frameText.textContent = `${current + 1} / ${frames.length}`)

// Set up the brush once.
ctx.lineWidth = 3
ctx.lineCap = 'round'
ctx.lineJoin = 'round'

// Canvas is scaled by CSS, so convert the mouse position to canvas pixels.
const point = (e) => {
  const r = pad.getBoundingClientRect()
  return [((e.clientX - r.left) * pad.width) / r.width, ((e.clientY - r.top) * pad.height) / r.height]
}

pad.addEventListener('pointerdown', (e) => {
  if (timer) return
  drawing = true
  const [x, y] = point(e)
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x, y) // a single click still leaves a dot
  ctx.stroke()
})

window.addEventListener('pointermove', (e) => {
  if (!drawing) return
  ctx.lineTo(...point(e))
  ctx.stroke()
})

window.addEventListener('pointerup', () => {
  if (!drawing) return
  drawing = false
  keep()
})

// Add a blank frame right after the current one.
document.querySelector('[data-draw="add"]').addEventListener('click', () => {
  if (timer) return
  keep()
  frames.splice(current + 1, 0, blank())
  current++
  show(frames[current])
  label()
})

document.querySelector('[data-draw="clear"]').addEventListener('click', () => {
  if (timer) return
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, pad.width, pad.height)
  keep()
})

const go = (step) => {
  if (timer) return
  const next = current + step
  if (next < 0 || next >= frames.length) return
  keep()
  current = next
  show(frames[current])
  label()
}

document.querySelector('[data-draw="prev"]').addEventListener('click', () => go(-1))
document.querySelector('[data-draw="next"]').addEventListener('click', () => go(1))

// Play the frames in a loop, then drop back to the frame you were drawing.
playBtn.addEventListener('click', () => {
  if (timer) {
    clearInterval(timer)
    timer = null
    playBtn.textContent = 'Play'
    show(frames[current])
    label()
    return
  }
  if (frames.length < 2) return
  keep()
  let i = current
  timer = setInterval(() => {
    i = (i + 1) % frames.length
    show(frames[i])
  }, 100) // 10 frames per second
  playBtn.textContent = 'Stop'
  frameText.textContent = 'Playing'
})

show(frames[0])
label()

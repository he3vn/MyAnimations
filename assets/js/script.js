// Player logic for indel.html — wires each clip block to its own video and controls.

// Formats seconds as m:ss.
const clock = (seconds) => {
  const s = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// Every .player block has the same markup, so one loop handles them all.
for (const section of document.querySelectorAll('.player')) {
  const video = section.querySelector('video')
  const playBtn = section.querySelector('[data-act="play"]')
  const timeText = section.querySelector('[data-time]')
  const durationText = section.querySelector('[data-duration]')
  const seek = section.querySelector('[data-seek]')
  let duration = Number(seek.max)

  // Clamp so the video never jumps below 0 or past its end.
  const jumpTo = (time) => {
    video.currentTime = Math.min(duration, Math.max(0, time))
  }

  // Swap the play and pause icons.
  const showPlaying = (playing) => {
    playBtn.querySelector('[data-icon="play"]').toggleAttribute('hidden', playing)
    playBtn.querySelector('[data-icon="pause"]').toggleAttribute('hidden', !playing)
  }

  playBtn.addEventListener('click', () => {
    if (video.paused) video.play().catch(() => showPlaying(false))
    else video.pause()
  })

  section.querySelector('[data-act="back"]').addEventListener('click', () => jumpTo(video.currentTime - 5))
  section.querySelector('[data-act="forward"]').addEventListener('click', () => jumpTo(video.currentTime + 5))
  section.querySelector('[data-act="restart"]').addEventListener('click', () => {
    jumpTo(0)
    video.play()
  })

  // Moving the slider seeks the video.
  seek.addEventListener('input', () => {
    video.currentTime = Number(seek.value)
    timeText.textContent = clock(video.currentTime)
  })

  video.addEventListener('play', () => showPlaying(true))
  video.addEventListener('pause', () => showPlaying(false))
  video.addEventListener('ended', () => showPlaying(false))

  // Read the real duration once the video metadata is ready.
  video.addEventListener('loadedmetadata', () => {
    if (!Number.isFinite(video.duration)) return
    duration = video.duration
    seek.max = Math.round(duration)
    durationText.textContent = clock(duration)
  })

  // Keep the time text and the seek bar in step while the clip plays.
  video.addEventListener('timeupdate', () => {
    seek.value = Math.round(video.currentTime)
    timeText.textContent = clock(video.currentTime)
  })
}

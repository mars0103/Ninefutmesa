const glitchOverlay = document.createElement("div")
glitchOverlay.id = "glitch-overlay"
document.body.appendChild(glitchOverlay)

/* ========================= */
/* ESTILO */
/* ========================= */

Object.assign(glitchOverlay.style, {
  position: "fixed",
  top: "0",
  left: "0",
  width: "100%",
  height: "100%",
  pointerEvents: "none",
  zIndex: "999",
  opacity: "0",
  mixBlendMode: "screen"
})

/* ========================= */
/* GLITCH NOISE */
/* ========================= */

function glitchNoise(){

  glitchOverlay.style.opacity = "1"

  glitchOverlay.style.background = `
    repeating-linear-gradient(
      ${Math.random()*10}deg,
      rgba(255,255,255,${Math.random()*0.06}),
      rgba(255,255,255,${Math.random()*0.06}) 2px,
      transparent 2px,
      transparent 4px
    )
  `
}

/* ========================= */
/* FLICK RÁPIDO */
/* ========================= */

function glitchFlick(){

  glitchOverlay.style.opacity = "0.15"

  glitchOverlay.style.background = `
    linear-gradient(90deg, rgba(255,0,0,0.08), transparent),
    linear-gradient(-90deg, rgba(0,255,255,0.08), transparent)
  `

  setTimeout(() => {
    glitchOverlay.style.opacity = "0"
  }, 50)
}

/* ========================= */
/* LOOP CONTÍNUO */
/* ========================= */

function startGlitch(){

  setInterval(() => {
    glitchNoise()
  }, 120)

  setInterval(() => {
    if(Math.random() > 0.85){
      glitchFlick()
    }
  }, 800)
}

/* ========================= */
/* START */
/* ========================= */

startGlitch()
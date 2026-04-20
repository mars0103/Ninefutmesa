gsap.registerPlugin(ScrollTrigger)

document.addEventListener("DOMContentLoaded", () => {
  const texto = document.querySelector(".texto-mask")
  if (!texto) return

  const words = texto.textContent
    .trim()
    .split(/(\s+)/)
    .map((word) => {
      if (/^\s+$/.test(word)) return word
      return `<span class="word">${word}</span>`
    })
    .join("")

  texto.innerHTML = words

  const wordElements = texto.querySelectorAll(".word")

  gsap.set(wordElements, {
    opacity: 0.1,
    filter: "blur(4px)",
    willChange: "opacity, filter"
  })

  gsap.to(wordElements, {
    ease: "none",
    opacity: 1,
    filter: "blur(0px)",
    stagger: 0.18,
    scrollTrigger: {
      trigger: texto,
      start: "top 85%",
      end: "bottom 35%",
      scrub: 1.4
    }
  })

  const caminho = document.querySelector(".secao2-caminho")

  if (caminho) {
    const revealElements = caminho.querySelectorAll(".marca-caminho, .caminho-item, .caminho-call .left, .caminho-call .right")
    const verticalLine = caminho.querySelector(".path-line-vertical")
    const horizontalLine = caminho.querySelector(".path-line-horizontal")
    const bola = caminho.querySelector(".caminho-bola")

    gsap.set(revealElements, {
      opacity: 0,
      y: 28
    })

    gsap.set(verticalLine, {
      scaleY: 0
    })

    gsap.set(horizontalLine, {
      scaleX: 0
    })

    gsap.set(bola, {
      opacity: 0,
      scale: 0.92,
      transformOrigin: "50% 50%"
    })

    const caminhoTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: caminho,
        start: "top 78%",
        end: "bottom 24%",
        scrub: 1.25,
        invalidateOnRefresh: true
      }
    })

    caminhoTimeline
      .to(revealElements, {
        opacity: 1,
        y: 0,
        duration: 0.18,
        stagger: 0.015,
        ease: "power1.out"
      }, 0)
      .to(bola, {
        opacity: 1,
        scale: 1,
        duration: 0.12,
        ease: "power1.out"
      }, 0.04)
      .to(verticalLine, {
        scaleY: 1,
        duration: 0.34,
        ease: "none"
      }, 0.1)
      .to(bola, {
        y: () => caminho.clientHeight * 0.548,
        rotation: 220,
        duration: 0.34,
        ease: "none"
      }, 0.1)
      .to(horizontalLine, {
        scaleX: 1,
        duration: 0.34,
        ease: "none"
      }, 0.44)
      .to(bola, {
        x: () => caminho.clientWidth * 0.4,
        rotation: 520,
        duration: 0.34,
        ease: "none"
      }, 0.44)
      .to(bola, {
        x: () => caminho.clientWidth * 0.43,
        y: () => caminho.clientHeight * 0.575,
        scale: 2.45,
        opacity: 1,
        duration: 0.18,
        ease: "power1.out"
      }, 0.72)
  }

  const marqueeContainers = gsap.utils.toArray(".famosos-marquee-container")

  if (marqueeContainers.length) {
    function splitChars(word) {
      const chars = Array.from(word.textContent).map((char) => {
        const safeChar = char === " " ? "&nbsp;" : char
        return `<span class="char">${safeChar}</span>`
      })

      word.innerHTML = chars.join("")
      return Array.from(word.querySelectorAll(".char"))
    }

    function animateChars(chars, container, reverse = false) {
      gsap.fromTo(
        chars,
        {
          fontWeight: 100,
          fontVariationSettings: '"wght" 100'
        },
        {
          fontWeight: 900,
          fontVariationSettings: '"wght" 900',
          duration: 1,
          ease: "none",
          stagger: {
            each: 0.35,
            from: reverse ? "start" : "end",
            ease: "linear"
          },
          scrollTrigger: {
            trigger: container,
            start: "50% bottom",
            end: "top top",
            scrub: true
          }
        }
      )
    }

    marqueeContainers.forEach((container, index) => {
      const marquee = container.querySelector(".famosos-marquee")
      const words = marquee.querySelectorAll(".famosos-marquee-item h1")
      const end = index % 2 === 0 ? "10%" : "-15%"

      gsap.fromTo(
        marquee,
        { x: "0%" },
        {
          x: end,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top bottom",
            end: "150% top",
            scrub: true
          }
        }
      )

      words.forEach((word) => {
        const chars = splitChars(word)
        const reverse = index % 2 !== 0

        animateChars(chars, container, reverse)

        word.addEventListener("mouseenter", () => {
          gsap.to(chars, {
            fontWeight: 900,
            fontVariationSettings: '"wght" 900',
            y: -6,
            duration: 0.35,
            ease: "power2.out",
            stagger: {
              each: 0.025,
              from: "center"
            }
          })
        })

        word.addEventListener("mouseleave", () => {
          gsap.to(chars, {
            fontWeight: 100,
            fontVariationSettings: '"wght" 100',
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            stagger: {
              each: 0.02,
              from: "center"
            }
          })
        })
      })
    })
  }

  const famosos = document.querySelector(".secao-famosos")

  if (famosos && getComputedStyle(famosos).display !== "none") {
    const stage = famosos.querySelector(".famosos-stage")
    const tiles = gsap.utils.toArray(".famosos-tile")
    const copy = gsap.utils.toArray(".famosos-copy")

    gsap.set(tiles, {
      opacity: 0,
      scale: 0.94,
      y: 70,
      transformOrigin: "50% 50%"
    })

    gsap.set(copy, {
      opacity: 0,
      y: 42
    })

    gsap.set(".famosos-tile img", {
      scale: 1.16
    })

    const famososTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: famosos,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.1,
        invalidateOnRefresh: true
      }
    })

    famososTimeline
      .to(tiles, {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.26,
        stagger: {
          each: 0.025,
          from: "random"
        },
        ease: "power2.out"
      }, 0)
      .to(copy, {
        opacity: 1,
        y: 0,
        duration: 0.2,
        stagger: 0.035,
        ease: "power2.out"
      }, 0.08)
      .to(".famosos-tile-1, .famosos-tile-4, .famosos-tile-8", {
        x: () => -stage.clientWidth * 0.08,
        duration: 0.72,
        ease: "none"
      }, 0.18)
      .to(".famosos-tile-3, .famosos-tile-7, .famosos-tile-10", {
        x: () => stage.clientWidth * 0.08,
        duration: 0.72,
        ease: "none"
      }, 0.18)
      .to(".famosos-tile-2, .famosos-tile-6, .famosos-tile-9", {
        y: () => -stage.clientHeight * 0.045,
        duration: 0.72,
        ease: "none"
      }, 0.18)
      .to(".famosos-tile-5", {
        x: () => -stage.clientWidth * 0.035,
        y: () => stage.clientHeight * 0.035,
        duration: 0.72,
        ease: "none"
      }, 0.18)
      .to(".famosos-tile img", {
        scale: 1.04,
        duration: 0.82,
        ease: "none"
      }, 0.18)
      .to(copy, {
        y: -26,
        duration: 0.72,
        ease: "none"
      }, 0.24)
  }

  const cardsExperience = document.querySelector(".cards-experience")

  if (cardsExperience) {
    const nineVetor = cardsExperience.querySelector(".cards-ninevetor")
    const cards = gsap.utils.toArray(".cards-experience .float-card")
    const faces = gsap.utils.toArray(".cards-experience .card-face")
    const spread = [
      { x: "-34vw", y: "5vh", rotate: -12, z: 10 },
      { x: "-23vw", y: "-1vh", rotate: -7, z: 20 },
      { x: "-12vw", y: "-4vh", rotate: -3, z: 30 },
      { x: "0vw", y: "-5vh", rotate: 0, z: 40 },
      { x: "12vw", y: "-4vh", rotate: 3, z: 30 },
      { x: "23vw", y: "-1vh", rotate: 7, z: 20 },
      { x: "34vw", y: "5vh", rotate: 12, z: 10 }
    ]

    gsap.set(cards, {
      x: 0,
      y: 24,
      z: 0,
      rotation: (index) => (index - 3) * 1.5,
      scale: 0.84,
      opacity: 0,
      transformOrigin: "50% 50%"
    })

    gsap.set(faces, {
      transformPerspective: 900,
      transformOrigin: "50% 50%",
      filter: "brightness(0.9) saturate(0.9)"
    })

    const cardsTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: cardsExperience,
        start: "top 78%",
        end: "center 48%",
        scrub: 1.2,
        invalidateOnRefresh: true
      }
    })

    cardsTimeline
      .to(nineVetor, {
        opacity: 1,
        clipPath: "inset(0 0% 0 0)",
        duration: 0.32,
        ease: "steps(8)"
      }, 0)
      .to(nineVetor, {
        filter: "drop-shadow(0 0 12px rgba(255, 30, 38, 0.75)) drop-shadow(0 18px 24px rgba(0,0,0,0.3))",
        duration: 0.14,
        repeat: 3,
        yoyo: true,
        ease: "none"
      }, 0.04)
      .to(cards, {
        opacity: 1,
        scale: 1,
        duration: 0.16,
        stagger: 0.015,
        ease: "power1.out"
      }, 0.08)
      .to(cards, {
        x: (index) => spread[index].x,
        y: (index) => spread[index].y,
        z: (index) => spread[index].z,
        rotation: (index) => spread[index].rotate,
        duration: 0.7,
        stagger: {
          each: 0.025,
          from: "center"
        },
        ease: "power2.out"
      }, 0.18)
      .to(faces, {
        filter: "brightness(1) saturate(1)",
        duration: 0.3,
        ease: "power1.out"
      }, 0.36)

    faces.forEach((face, index) => {
      gsap.to(face, {
        y: index % 2 === 0 ? -8 : 8,
        rotationZ: index % 2 === 0 ? 0.8 : -0.8,
        duration: 2.6 + index * 0.18,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: index * 0.12
      })

      const moveX = gsap.quickTo(face, "x", { duration: 0.35, ease: "power3.out" })
      const moveY = gsap.quickTo(face, "y", { duration: 0.35, ease: "power3.out" })
      const rotateX = gsap.quickTo(face, "rotationX", { duration: 0.35, ease: "power3.out" })
      const rotateY = gsap.quickTo(face, "rotationY", { duration: 0.35, ease: "power3.out" })

      face.addEventListener("mousemove", (event) => {
        const bounds = face.getBoundingClientRect()
        const px = (event.clientX - bounds.left) / bounds.width - 0.5
        const py = (event.clientY - bounds.top) / bounds.height - 0.5

        moveX(px * 16)
        moveY(py * 12)
        rotateX(py * -12)
        rotateY(px * 16)
      })

      face.addEventListener("mouseleave", () => {
        moveX(0)
        moveY(0)
        rotateX(0)
        rotateY(0)
      })
    })
  }

  ScrollTrigger.refresh()
})

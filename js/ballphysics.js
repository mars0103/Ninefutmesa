(function(){
const uiContainer = document.querySelector(".secao3-bola .game-ui")
if(!uiContainer) return
const container = document.getElementById("bola3d-container")
if(!container) return

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000)
camera.position.set(0, 4.5, 7)
camera.lookAt(0, 1, -1)

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setClearColor(0x000000, 0)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
container.appendChild(renderer.domElement)

const light = new THREE.DirectionalLight(0xffffff, 1.5)
light.position.set(3, 10, 4)
light.castShadow = true
scene.add(light)

scene.add(new THREE.AmbientLight(0xffffff, 0.5))

const loader = new THREE.GLTFLoader()
const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2()

const textureLoader = new THREE.TextureLoader()

let cameraTarget = new THREE.Vector3(0, 1, -1)
let mesa = null
let ball = null
let waitingFirstReturn = true
const gravity = -0.0028
const chaoAltura = 0
const mesaAltura = 2.2
const mesaCentroZ = -1.0
const paredeZ = -5.8

let isDragging = false
let dragStart = { x: 0, y: 0 }
let dragEnd = { x: 0, y: 0 }
let velocityX = 0
let velocityY = 0
let velocityZ = 0
let wallCooldown = false

let alreadyBounced = false
let gameStarted = false
let canHit = false
let returningFromWall = false

let idleTime = 0
let mouseInfluence = { x: 0, y: 0 }

let score = 0
let record = Number(localStorage.getItem("record")) || 0

let currentLevel = "neymar"
const noiseTexture = textureLoader.load("img/noise.webp")

noiseTexture.wrapS = THREE.RepeatWrapping
noiseTexture.wrapT = THREE.RepeatWrapping // controla repetição (ajusta depois)
// UI
const ui = document.createElement("div")

Object.assign(ui.style, {
  position: "absolute",
  top: "24px",
  left: "24px",
  color: "#fff",
  fontFamily: "'Jersey 10', sans-serif",
  fontSize: "28px",
  lineHeight: "1",
  letterSpacing: "1px",
  background: "rgba(0,0,0,0.55)",
  border: "2px solid rgba(255,60,60,0.45)",
  boxShadow: "0 0 20px rgba(255,0,0,0.18)",
  padding: "14px 18px",
  borderRadius: "10px",
  zIndex: "9999",
  textTransform: "uppercase"
})

uiContainer.appendChild(ui)

function updateUI(){
  ui.innerHTML = `
    RECORDE: ${record}<br>
    PONTOS: ${score}
  `
}
updateUI()

const gameOverPopup = document.createElement("div")

Object.assign(gameOverPopup.style, {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%) scale(0.8)",

  background: "rgba(0,0,0,0.85)",
  border: "2px solid rgba(255,0,0,0.6)",
  borderRadius: "16px",

  padding: "40px 60px",
  textAlign: "center",

  fontFamily: "'Jersey 10', sans-serif",
  color: "#fff",

  zIndex: "99999",
  display: "none",

  boxShadow: `
    0 0 20px #ff0000,
    0 0 40px #ff0000,
    inset 0 0 20px rgba(255,0,0,0.4)
  `,

  backdropFilter: "blur(10px)"
})

uiContainer.appendChild(gameOverPopup)

function showGameOver(points){

  gameOverPopup.innerHTML = `
    <div style="
      font-size: 80px;
      color: #ff0000;
      text-shadow:
        0 0 10px #ff0000,
        0 0 30px #ff0000,
        0 0 60px #ff0000;
    ">
      GAME OVER
    </div>

    <div style="
      margin-top: 10px;
      font-size: 28px;
      opacity: 0.8;
    ">
      PONTOS: ${points}
    </div>

    <button id="restartBtn" style="
      margin-top: 30px;
      padding: 14px 40px;
      font-size: 20px;
      font-family: 'Jersey 10', sans-serif;
      background: rgba(255,0,0,0.15);
      border: 2px solid rgba(255,0,0,0.6);
      color: #fff;
      border-radius: 10px;
      cursor: pointer;
      box-shadow:
        0 0 10px #ff0000,
        0 0 20px #ff0000;
    ">
      JOGAR NOVAMENTE
    </button>
  `

  gameOverPopup.style.display = "block"

  setTimeout(()=>{
    gameOverPopup.style.transition = "all 0.3s ease"
    gameOverPopup.style.opacity = "1"
    gameOverPopup.style.transform = "translate(-50%, -50%) scale(1)"
  }, 10)

  // botão restart
  setTimeout(()=>{

  const btn = document.getElementById("restartBtn")

  if(btn){
    btn.onclick = () => {
  gameOverPopup.style.display = "none"

  score = 0
  updateUI()

  resetBall()
}
  }

}, 0)
}
function changeLevel(level){

  if(level === "ancelotti"){
    const tex = textureLoader.load("img/ancelotti.png")
    botTarget.material.map = tex
    botTarget.material.needsUpdate = true

    showLevelText("NÍVEL HARD\nANCELOTTI")
    currentLevel = "ancelotti"
  }

}

// BOTÃO START
const startBtn = document.createElement("button")
startBtn.innerText = "INICIAR O JOGO"

Object.assign(startBtn.style, {
  position: "absolute",
  bottom: "40px",
  left: "50%",
  transform: "translateX(-50%)",

  padding: "18px 50px",
  fontSize: "20px",
  fontFamily: "'Jersey 10', sans-serif",
  letterSpacing: "2px",
  textTransform: "uppercase",

  color: "#ffffff",
  background: "rgba(255,0,0,0.15)",

  border: "2px solid rgba(255,0,0,0.6)",
  borderRadius: "12px",

  cursor: "pointer",
  zIndex: "9999",

  backdropFilter: "blur(20px)",

  boxShadow: `
    0 0 10px #ff0000,
    0 0 20px #ff0000,
    inset 0 0 10px rgba(255,0,0,0.5)
  `,

  transition: "all 0.2s ease"
})

startBtn.onmouseenter = () => {
  startBtn.style.transform = "translateX(-50%) scale(1.08)"
  startBtn.style.boxShadow = `
    0 0 20px #ff0000,
    0 0 40px #ff0000,
    inset 0 0 15px rgba(255,0,0,0.7)
  `
}

startBtn.onmouseleave = () => {
  startBtn.style.transform = "translateX(-50%) scale(1)"
  startBtn.style.boxShadow = `
    0 0 10px #ff0000,
    0 0 20px #ff0000,
    inset 0 0 10px rgba(255,0,0,0.5)
  `
}

uiContainer.appendChild(startBtn)

const countdown = document.createElement("div")

Object.assign(countdown.style, {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  fontSize: "220px",
  fontFamily: "'Jersey 10', sans-serif",
  fontWeight: "bold",
  color: "#fff",
  zIndex: "9999",
  display: "none",

  // 🔥 NEON PESADO
  textShadow: `
    0 0 10px #ff0000,
    0 0 20px #ff0000,
    0 0 40px #ff0000,
    0 0 80px #ff0000,
    0 0 120px #ff0000
  `
})

uiContainer.appendChild(countdown)




function startCountdown(callback){

  let count = 3
  countdown.style.display = "block"
  countdown.innerText = count

  const interval = setInterval(()=>{

    count--

    if(count > 0){
      countdown.innerText = count

// 🔥 animação leve sem travar
countdown.style.transform = "translate(-50%, -50%) scale(1.2)"

requestAnimationFrame(()=>{
  countdown.style.transition = "transform 0.2s ease-out"
  countdown.style.transform = "translate(-50%, -50%) scale(1)"
})
    } else {
      countdown.innerText = "GO!"
  countdown.style.color = "#ffffff"

      setTimeout(()=>{
        countdown.style.display = "none"
        callback()
      }, 400)

      clearInterval(interval)
    }

  }, 700)
}
// MESA
loader.load("models/mesafutnine.glb", (gltf)=>{
  mesa = gltf.scene
  mesa.scale.set(1.2, 1.2, 1.2)
  mesa.position.set(0, -1.2, -1)
  scene.add(mesa)
})

// CHÃO
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(50, 50),
  new THREE.MeshStandardMaterial({
    map: noiseTexture,           // 👈 textura aplicada
    color: 0x222222        // base escura
               // brilho controlado
  })
)
ground.rotation.x = -Math.PI / 2
ground.position.y = 0
scene.add(ground)

const ringGeometry = new THREE.RingGeometry(2.2, 2.6, 64)

const ringMaterial = new THREE.MeshStandardMaterial({
  color: 0xff0000,
  emissive: 0xff0000,
  emissiveIntensity: 7,
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 1
})

const neonRing = new THREE.Mesh(ringGeometry, ringMaterial)

neonRing.rotation.x = -Math.PI / 2
neonRing.position.set(0, 0.01, -1) // mesma posição da mesa

scene.add(neonRing)
const glowGeometry = new THREE.RingGeometry(2.0, 3.2, 64)

const glowMaterial = new THREE.MeshBasicMaterial({
  color: 0xff0000,
  transparent: true,
  opacity: 0.18,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending
})

const glowRing = new THREE.Mesh(glowGeometry, glowMaterial)

glowRing.rotation.x = -Math.PI / 2
glowRing.position.set(0, 0.015, -1)

scene.add(glowRing)

const fundoTexture = textureLoader.load("img/fundo.webp")

fundoTexture.wrapS = THREE.RepeatWrapping
fundoTexture.repeat.x = -1 // 🔥 ISSO INVERTE
// PAREDE
const radius = 20
const height = 25
const segments = 64

const wallGeometry = new THREE.CylinderGeometry(
  radius,
  radius,
  height,
  segments,
  1,
  true,
  Math.PI / 2,   // começa
  Math.PI        // metade do círculo
)

const wallMaterial = new THREE.MeshStandardMaterial({
  map: fundoTexture,
  side: THREE.BackSide, // MUITO IMPORTANTE
  emissive: 0xff0000,
  emissiveIntensity: 0.1
})

const wall = new THREE.Mesh(wallGeometry, wallMaterial)

// posiciona atrás
wall.position.z = -2

scene.add(wall)

// IA TARGET
const botTexture = textureLoader.load("img/neymar.png")

const botMaterial = new THREE.MeshBasicMaterial({
  map: botTexture,
  transparent: true
})

const botTarget = new THREE.Mesh(
  new THREE.PlaneGeometry(2.8, 1.5),
  botMaterial
)
botTarget.position.set(0, 3.5, paredeZ + 0.01)
scene.add(botTarget)

// 🔥 PARTÍCULAS SUBINDO DO CHÃO
const particlesCount = 400

const particlesGeometry = new THREE.BufferGeometry()
const positions = []

for(let i = 0; i < particlesCount; i++){
  positions.push(
    (Math.random() - 0.5) * 50, // espalha no chão (largura)
    Math.random() * 0.8,        // começa bem perto do chão
    -1 + (Math.random() - 0.5) * 20 // profundidade
  )
}

particlesGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(positions, 3)
)

const particlesMaterial = new THREE.PointsMaterial({
  color: 0xff0000,
  size: 0.04,
  transparent: true,
  opacity: 0.6
})

const particles = new THREE.Points(particlesGeometry, particlesMaterial)
scene.add(particles)

// BOLA
loader.load("models/bolafutvolei.glb", (gltf)=>{
  ball = gltf.scene
  ball.scale.set(3.8, 3.8, 3.8)

  ball.traverse((child)=>{
    if(child.isMesh){
      child.castShadow = true
    }
  })

  scene.add(ball)
  resetBall()
})

function resetBall(){
  ball.position.set(0, 3.5, 2.0)

  velocityX = 0
  velocityY = 0
  velocityZ = 0

  gameStarted = false
  canHit = false
  returningFromWall = false
  alreadyBounced = false

  // 🔥 RESET CRÍTICO
  waitingFirstReturn = true
  wallCooldown = false

  startBtn.style.display = "block"
}

function gameOver(){

  if(score > record){
    record = score
    localStorage.setItem("record", String(record))
  }

  // 🚨 TRAVA TUDO
  gameStarted = false
  canHit = false
  isDragging = false
  waitingFirstReturn = true

  showGameOver(score)
}

const levelText = document.createElement("div")

Object.assign(levelText.style, {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",

  fontFamily: "'Jersey 10', sans-serif",
  fontSize: "120px",
  textAlign: "center",
  lineHeight: "1",

  color: "#ff0000",

  textShadow: `
    0 0 10px #ff0000,
    0 0 30px #ff0000,
    0 0 60px #ff0000
  `,

  zIndex: "9999",
  display: "none",
  whiteSpace: "pre-line"
})

uiContainer.appendChild(levelText)

function showLevelText(text){

  levelText.innerText = text
  levelText.style.display = "block"

  levelText.style.opacity = "0"
  levelText.style.transform = "translate(-50%, -50%) scale(0.8)"

  setTimeout(()=>{
    levelText.style.transition = "all 0.3s ease"
    levelText.style.opacity = "1"
    levelText.style.transform = "translate(-50%, -50%) scale(1)"
  }, 10)

  setTimeout(()=>{
    levelText.style.opacity = "0"
    levelText.style.transform = "translate(-50%, -50%) scale(1.2)"
  }, 1500)

  setTimeout(()=>{
    levelText.style.display = "none"
  }, 2000)
}

// START
startBtn.onclick = () => {

  startBtn.style.display = "none"

  startCountdown(()=>{
    showLevelText("NÍVEL\nNEYMAR JR")
    gameStarted = true

    waitingFirstReturn = true
    canHit = false
    returningFromWall = false

    velocityY = 0.18
    velocityZ = -0.11

  })

  
}

// UPDATE
function updateBall(){
  if(!ball || !gameStarted) return

  velocityY += gravity

  ball.position.x += velocityX
  ball.position.y += velocityY
  ball.position.z += velocityZ

  velocityX *= 0.98
  velocityY *= 0.992
  velocityZ *= 0.998

  // MESA
  const mesaLimiteZ = 2
  const mesaLimiteZTras = -2.6
  const mesaLimiteX = 2.0

  if(
    ball.position.y <= mesaAltura &&
    ball.position.z < mesaLimiteZ &&
    ball.position.z > mesaLimiteZTras &&
    Math.abs(ball.position.x) < mesaLimiteX
  ){
    if(velocityY < -0.01){

      ball.position.y = mesaAltura

    // 🔥 REBOTE REAL (SEMPRE)
    velocityY = Math.max(velocityY * -0.6, 0.12)

    velocityZ *= 1.05

    // impacto na mesa
ball.rotation.x += 0.5
ball.rotation.z += 0.3
    }
  }

  // CHÃO
  if(ball.position.y <= chaoAltura){
    ball.position.y = chaoAltura
    gameOver()
  }

  // PAREDE + IA
 if(ball.position.z <= paredeZ && !wallCooldown){

  wallCooldown = true

  ball.position.z = paredeZ

// 🎯 IA NIVELADA

let targetX = 0
const limite = mesaLimiteX * 0.85 // margem de segurança

if(currentLevel === "neymar"){

  targetX = (Math.random() - 0.5) * limite

  velocityZ = 0.065
  velocityY = 0.11
}

if(currentLevel === "ancelotti"){

  targetX = (Math.random() > 0.5 ? 1 : -1) * (limite * (0.6 + Math.random() * 0.4))

  velocityZ = 0.075
  velocityY = 0.13
}

// 🎯 IA COM TRAJETÓRIA CONTROLADA

const tempoAteMesa = 1.2 // tempo estimado até chegar na mesa

const diffX = targetX - ball.position.x

// calcula velocidade lateral baseada no tempo
velocityX = diffX / (tempoAteMesa * 60)

// 🔥 limita pra não explodir
velocityX = Math.max(-0.12, Math.min(0.12, velocityX))

// leve aleatoriedade controlada
velocityX += (Math.random() - 0.5) * 0.08

  returningFromWall = true

  // libera depois de um tempo (evita bug)
  setTimeout(()=>{
    wallCooldown = false
  }, 200)
}

  // ZONA DE HIT
  if(
    returningFromWall &&
    !canHit &&
    ball.position.z >= mesaCentroZ - 0.25
  ){
    canHit = true
    returningFromWall = false
    waitingFirstReturn = false
  }

  if(ball.position.z >= 7){
    gameOver()
  }
}
window.addEventListener("mousemove", (e)=>{

  const x = (e.clientX / window.innerWidth) - 0.5
  const y = (e.clientY / window.innerHeight) - 0.5

  mouseInfluence.x = x
  mouseInfluence.y = y
})
// CLICK
window.addEventListener("mousedown", (e)=>{
  if(!ball || !gameStarted || waitingFirstReturn) return

  // converter posição do mouse
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1

  raycaster.setFromCamera(mouse, camera)

  // verifica se clicou na bola
  const intersects = raycaster.intersectObject(ball, true)

  if(intersects.length === 0) return // ❌ não clicou na bola

  isDragging = true
  dragStart.x = e.clientX
  dragStart.y = e.clientY
})

window.addEventListener("mouseup", (e)=>{
  if(!isDragging) return
  isDragging = false

  dragEnd.x = e.clientX
  dragEnd.y = e.clientY

  handleHit()
})

function handleHit(){

  if(!canHit){
    gameOver()
    return
  }

  if(ball.position.z < mesaCentroZ){
    gameOver()
    return
  }

  score++
  updateUI()


  if(score === 6 && currentLevel !== "ancelotti"){
  changeLevel("ancelotti")
}
  const dx = dragEnd.x - dragStart.x
  const dy = dragEnd.y - dragStart.y

  // direção lateral mais forte
  velocityX = dx * 0.001
  velocityX = Math.max(-0.12, Math.min(0.12, velocityX))

  // força vertical controlada
  velocityY = 0.11 + Math.min(Math.abs(dy) * 0.0012, 0.12)

  // avanço para frente mais estável
  velocityZ = -0.075 - Math.min(Math.abs(dy) * 0.00025, 0.03)

  ball.rotation.x += dy * 0.01
  ball.rotation.y += dx * 0.01
  ball.rotation.z += 0.8

  canHit = false
  alreadyBounced = false
}

// CAMERA
function animate(){
  requestAnimationFrame(animate)
  if(ball && !gameStarted){

  idleTime += 0.03

  // 🎯 flutuação
  ball.position.y = 3.5 + Math.sin(idleTime) * 0.25

  // 🎯 leve rotação contínua
  ball.rotation.y += 0.01
  ball.rotation.x += 0.005

}
  updateBall()

  if(ball){
    const mouseOffsetX = mouseInfluence.x * 1.5
const mouseOffsetY = mouseInfluence.y * 0.8

const desiredPosition = new THREE.Vector3(
  ball.position.x + mouseOffsetX,
  ball.position.y + 2.5 + mouseOffsetY,
  ball.position.z + 6
)

    camera.position.lerp(desiredPosition, 0.08)

    cameraTarget.lerp(
      new THREE.Vector3(
        ball.position.x,
        ball.position.y,
        ball.position.z - 1
      ),
      0.1
    )

    // 🤖 IA acompanha a bola
botTarget.position.x += (ball.position.x - botTarget.position.x) * 0.07
botTarget.position.y += (ball.position.y - botTarget.position.y) * 0.1

    camera.lookAt(cameraTarget)
  }

  // 🎯 rotação baseada na velocidade
ball.rotation.x += velocityY * 0.4
ball.rotation.z += velocityZ * 0.2
ball.rotation.y += velocityX * 0.3

// 🔥 PARTÍCULAS SUBINDO
const pos = particles.geometry.attributes.position

for(let i = 0; i < pos.count; i++){

  // sobe
  pos.array[i*3 + 1] += 0.01

  // reset quando sobe demais
  if(pos.array[i*3 + 1] > 2){
    pos.array[i*3 + 1] = 0
  }
}

pos.needsUpdate = true
particlesMaterial.opacity = 0.6 + Math.sin(Date.now()*0.002) * 0.2
glowRing.material.opacity = 0.2 + Math.sin(Date.now()*0.003) * 0.1

  renderer.render(scene, camera)
}

animate()

window.addEventListener("resize", ()=>{
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

})();
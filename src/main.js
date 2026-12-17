
import './style.css'
import * as THREE from 'three'

import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x0b1225)
scene.fog = new THREE.Fog(0x0b1225, 55, 220)

const camera = new THREE.PerspectiveCamera(
  70, window.innerWidth / window.innerHeight, 0.1, 300
)
camera.position.set(0, 5, 12)


const renderer = new THREE.WebGLRenderer({ antialias: true })

renderer.setSize(window.innerWidth, window.innerHeight)

const mobileGraphics = window.matchMedia(
  '(pointer: coarse)'
).matches

const maxRenderDpr = Math.min(
  window.devicePixelRatio || 1,
  mobileGraphics ? 1.5 : 1.75
)

const minRenderDpr = Math.min(
  maxRenderDpr, 0.75
)

let renderDpr = Math.min(
  maxRenderDpr,
  mobileGraphics ? 1.0 : 1.25
)

renderer.setPixelRatio(renderDpr)


renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.90

document.body.appendChild(renderer.domElement)

const composer = new EffectComposer(renderer)

composer.addPass(new RenderPass(scene, camera))

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.55, // Glow strength
  0.18,  // Glow radius
  0.45  // Brightness threshold
)

composer.addPass(bloomPass)
composer.addPass(new OutputPass())
// CYBER CITY - Custom audio files
const bgMusic = new Audio('/cyber-city/bg-music.mp3')
bgMusic.loop = true
bgMusic.volume = 0.35

const ringAudio = new Audio('/cyber-city/ring.mp3')
const crashAudio = new Audio('/cyber-city/crash.mp3')
crashAudio.volume = 0.25
const gameOverAudio = new Audio('/cyber-city/gameover.mp3')

function playAudio(audio) {
  audio.currentTime = 0
  audio.play().catch(error => {
    console.log('Audio playback blocked:', error)
  })
}

function startBackgroundMusic() {
  if (bgMusic.paused) {
    bgMusic.play().catch(error => {
      console.log('Background music needs user interaction.')
    })
  }
}

function stopBackgroundMusic() {
  bgMusic.pause()
  bgMusic.currentTime = 0
}
function playRingSound() {
  playAudio(ringAudio)
}

function playCrashSound() {
stopBackgroundMusic()
  playAudio(crashAudio)
}

function playGameOverSound() {
stopBackgroundMusic()
  playAudio(gameOverAudio)
}
const gameOverScreen = document.createElement('div')
gameOverScreen.id = 'game-over'
gameOverScreen.innerHTML = `
  <h1>🌆 RUN FINISHED </h1>
  <img src="./utkarsh.jpg" alt="Utkarsh" class="winner-photo">
  <p id="end-reason">ATLEAST YOU TRIED</p>
  <h2 id="final-score">SCORE: 0</h2>
  <p id="final-rings">RINGS COLLECTED: 0</p>
  <p id="best-score">PERSONAL BEST: 0</p>
  <button id="restart-btn">PLAY AGAIN</button>
`
document.body.appendChild(gameOverScreen)

document.getElementById('restart-btn').addEventListener('click', () => {
  location.reload()
})



scene.add(new THREE.HemisphereLight(0x8ab4ff, 0x17102e, 2))


const glow = new THREE.PointLight(0x00eaff, 45, 55)
glow.position.set(0, 8, 0)
scene.add(glow)

// Magenta city lighting
const pinkGlow = new THREE.PointLight(0xff28d7, 25, 40)
pinkGlow.position.set(0, 5, -20)
scene.add(pinkGlow)

// Cool blue ambient fill
const blueGlow = new THREE.PointLight(0x365bff, 18, 50)
blueGlow.position.set(0, 7, -45)
scene.add(blueGlow)


const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 2200),
  new THREE.MeshStandardMaterial({ color: 0x101326, roughness: 0.85 })
)
ground.rotation.x = -Math.PI / 2
ground.position.y = -0.1
scene.add(ground)

// Neon road
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 2200),
  new THREE.MeshStandardMaterial({ color: 0x111a30,
    emissive: 0x101a35,
    emissiveIntensity: 0.25,
    roughness: 0.7 })
)
road.rotation.x = -Math.PI / 2
road.position.set(0, 0, -1090)
scene.add(road)

// ASPHALT TEXTURE

const asphaltCanvas = document.createElement('canvas')
asphaltCanvas.width = 256
asphaltCanvas.height = 256

const asphaltCtx = asphaltCanvas.getContext('2d')

const asphaltPixels =
  asphaltCtx.createImageData(256, 256)

for (let i = 0; i < asphaltPixels.data.length; i += 4) {
  const grain = 195 + Math.random() * 60

  asphaltPixels.data[i] = grain
  asphaltPixels.data[i + 1] = grain
  asphaltPixels.data[i + 2] = grain
  asphaltPixels.data[i + 3] = 255
}

asphaltCtx.putImageData(asphaltPixels, 0, 0)

const asphaltTexture =
  new THREE.CanvasTexture(asphaltCanvas)

asphaltTexture.wrapS = THREE.RepeatWrapping
asphaltTexture.wrapT = THREE.RepeatWrapping

asphaltTexture.repeat.set(2, 300)

asphaltTexture.anisotropy = Math.min(
  4,
  renderer.capabilities.getMaxAnisotropy()
)

asphaltTexture.colorSpace = THREE.SRGBColorSpace

road.material.map = asphaltTexture

road.material.roughness = 0.65
road.material.metalness = 0.10
road.material.needsUpdate = true



 // Neon road lighting strips
const neonRoadMaterial = new THREE.MeshBasicMaterial({
  color: 0x00eaff
})

const pinkRoadMaterial = new THREE.MeshBasicMaterial({
  color: 0xff28d7
})

// Bright strips along the road
for (const x of [-5.5, 5.5]) {
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.035, 2200),
    neonRoadMaterial
  )
  strip.position.set(x, 0.025, -1090)
  scene.add(strip)
}

// Pink accent strips
for (const x of [-3.8, 3.8]) {
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.025, 2200),
    pinkRoadMaterial
  )
  strip.position.set(x, 0.02, -1090)
  scene.add(strip)
}

// Glowing cyan lane markers
for (let z = -2190; z < 20; z += 8) {
  const marker = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.025, 3),
    neonRoadMaterial
  )
  marker.position.set(0, 0.025, z)
  scene.add(marker)
}

const lineMaterial = new THREE.MeshBasicMaterial({ color: 0x00eaff })
for (const x of [-5.8, 5.8]) {
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 2200), lineMaterial)
  line.position.set(x, 0.03, -1090)
  scene.add(line)
}


// Detailed endless cyberpunk buildings
const cyberColors = [0x00eaff, 0xff25d9, 0x8b5cff]

const boxGeo = new THREE.BoxGeometry(1, 1, 1)

const cityMaterial = new THREE.MeshStandardMaterial({
  color: 0x243653,
  emissive: 0x182b48,
  emissiveIntensity: 0.65,
  metalness: 0.45,
  roughness: 0.5
})

const neonMaterials = cyberColors.map(color =>
  new THREE.MeshBasicMaterial({ color })
)

const frameMaterial = new THREE.MeshStandardMaterial({
  color: 0x34445c,
  emissive: 0x182438,
  emissiveIntensity: 0.4
})

function cityBox(w, h, d, x, y, z, material) {
  const mesh = new THREE.Mesh(boxGeo, material)
  mesh.scale.set(w, h, d)
  mesh.position.set(x, y, z)
  scene.add(mesh)
  return mesh
}

for (let z = 10; z > -2190; z -= 20) {
  for (const side of [-1, 1]) {

    const w = 5 + Math.random() * 3
    const h = 15 + Math.random() * 22
    const d = 7
    const x = side * (11 + Math.random() * 3)

    const neon = neonMaterials[
      Math.floor(Math.random() * neonMaterials.length)
    ]

    // Main building
    cityBox(w, h, d, x, h/2, z, cityMaterial)

    // Rooftop structure
    cityBox(w*0.65, 2, d*0.65,
      x, h+1, z, frameMaterial)

    // Rooftop neon
    cityBox(w, 0.1, d,
      x, h+0.05, z, neon)

    // Vertical neon edges
    for (const edge of [-1, 1]) {
      cityBox(0.07, h, 0.08,
        x+edge*w/2, h/2, z+d/2+0.05, neon)
    }

    // Floor details and illuminated windows
    for (let y = 3; y < h-2; y += 3) {
      cityBox(w, 0.12, d+0.1,
        x, y, z, frameMaterial)

      cityBox(w*0.7, 0.45, 0.06,
        x, y+0.7, z+d/2+0.08, neon)

      // Windows facing the road
      cityBox(0.06, 0.45, d*0.7,
        x-side*(w/2+0.05), y+0.7, z, neon)
    }

    // Rooftop antenna
    cityBox(0.12, 3, 0.12,
      x, h+3.5, z, frameMaterial)

    cityBox(0.25, 0.25, 0.25,
      x, h+5, z, neon)
  }
}


// CYBER SIDEWALKS

const pavementMaterial = new THREE.MeshStandardMaterial({
  color: 0x263449,
  emissive: 0x18243a,
  emissiveIntensity: 0.45,
  metalness: 0.55,
  roughness: 0.6
})

const tileMaterial = new THREE.MeshStandardMaterial({
  color: 0x35465c,
  emissive: 0x182438,
  emissiveIntensity: 0.3
})

const sidewalkGlow = new THREE.MeshBasicMaterial({
  color: 0x386caa
})

const lampGlow = new THREE.MeshBasicMaterial({
  color: 0x8bdfff
})

for (const side of [-1, 1]) {

  // Continuous metallic pavement
  cityBox(4, 0.15, 2200,
    side * 8, 0.02, -1090,
    pavementMaterial)

  // Outer illuminated border
  cityBox(0.08, 0.08, 2200,
    side * 9.8, 0.13, -1090,
    sidewalkGlow)

  // Repeating pavement tiles
  for (let z = 10; z > -2190; z -= 5) {

    cityBox(3.6, 0.025, 4.8,
      side * 8, 0.11, z,
      tileMaterial)

    cityBox(3.4, 0.03, 0.06,
      side * 8, 0.14, z,
      sidewalkGlow)
  }

  // Futuristic streetlights
  for (let z = 10; z > -2190; z -= 25) {

    cityBox(0.18, 4.5, 0.18,
      side * 7, 2.35, z,
      frameMaterial)

    cityBox(0.65, 0.14, 0.35,
      side * 6.8, 4.6, z,
      lampGlow)

    cityBox(0.28, 0.8, 0.28,
      side * 7, 0.5, z,
      sidewalkGlow)
  }
}


// STREET LEVEL DETAILS

const plazaMaterial = new THREE.MeshStandardMaterial({
  color: 0x233249,
  emissive: 0x14223a,
  emissiveIntensity: 0.45,
  roughness: 0.65,
  metalness: 0.25
})

const shopMaterial = new THREE.MeshStandardMaterial({
  color: 0x293950,
  emissive: 0x16243b,
  emissiveIntensity: 0.35,
  roughness: 0.5
})

const shopGlass = new THREE.MeshBasicMaterial({
  color: 0x285b80
})

const shopAccent = new THREE.MeshBasicMaterial({
  color: 0x477fbd
})

for (const side of [-1, 1]) {

  // Continuous platform underneath buildings
  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(9, 0.18, 2200),
    plazaMaterial
  )

  plaza.position.set(side * 14.5, -0.01, -1090)
  scene.add(plaza)

  // Fill gaps between skyscrapers
  for (let z = 0; z > -2190; z -= 20) {

    // Futuristic ground-level storefront
    cityBox(5.6, 2.2, 11,
      side * 13, 1.1, z,
      shopMaterial)

    // Glass facade panels
    for (const offset of [-3.5, 0, 3.5]) {

      cityBox(0.08, 1.45, 2.8,
        side * 10.17, 1.1, z + offset,
        shopGlass)
    }

    // Subtle illuminated canopy
    cityBox(0.16, 0.09, 10.5,
      side * 10.1, 2.2, z,
      shopAccent)

    // Metallic roof
    cityBox(5.9, 0.18, 11.2,
      side * 13, 2.29, z,
      plazaMaterial)
  }
}


// VOIDCELLO BILLBOARDS

function createBillboard(text, color) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128

  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#080f20'
  ctx.fillRect(0, 0, 512, 128)

  // Digital scanlines
  ctx.fillStyle = 'rgba(100,180,255,0.06)'
  for (let y = 0; y < 128; y += 4) {
    ctx.fillRect(0, y, 512, 1)
  }

  // Neon frame
  ctx.strokeStyle = color
  ctx.lineWidth = 3
  ctx.strokeRect(5, 5, 502, 118)

  // Brand typography
  ctx.font = 'bold 55px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 8

  ctx.fillText(text, 256, 64, 475)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace

  return new THREE.MeshBasicMaterial({
    map: texture,
    color: 0xc5d5e5
  })
}

const billboardMaterials = [
  createBillboard('VOIDCELLO', '#65eaff'),
  createBillboard('CYBER CITY', '#ff55cc'),
  createBillboard('VOIDCELLO LAB', '#aa88ff')
]

for (let z = 0; z > -2190; z -= 60) {
  for (const side of [-1, 1]) {

    const index = Math.floor(Math.abs(z) / 60)

    const material = billboardMaterials[
      (index + (side === 1 ? 1 : 0)) %
      billboardMaterials.length
    ]

    // Street-facing digital advertisement
    cityBox(
      0.12, 1.4, 5.4,
      side * 10.1,
      3.05,
      z,
      material
    )
  }
}


// CYBER SKYBRIDGES

const bridgeMaterial = new THREE.MeshStandardMaterial({
  color: 0x29374b,
  emissive: 0x14243a,
  emissiveIntensity: 0.35,
  metalness: 0.6,
  roughness: 0.4
})

const bridgeGlass = new THREE.MeshBasicMaterial({
  color: 0x234c68
})

const bridgeNeon = new THREE.MeshBasicMaterial({
  color: 0x44bbff
})

for (let z = -50; z > -2190; z -= 100) {

  // Main bridge deck
  cityBox(25, 0.32, 3.2,
    0, 12.5, z, bridgeMaterial)

  // Roof
  cityBox(25, 0.22, 3.2,
    0, 14.8, z, bridgeMaterial)

  for (const side of [-1, 1]) {

    // Illuminated glass facade
    cityBox(24, 1.9, 0.08,
      0, 13.65, z + side * 1.55,
      bridgeGlass)

    // Neon horizontal borders
    cityBox(25, 0.08, 0.08,
      0, 12.8, z + side * 1.65,
      bridgeNeon)

    cityBox(25, 0.08, 0.08,
      0, 14.6, z + side * 1.65,
      bridgeNeon)

    // Metallic support frames
    for (let x = -11; x <= 11; x += 2) {
      cityBox(0.12, 2.1, 0.14,
        x, 13.7, z + side * 1.65,
        bridgeMaterial)
    }
  }
}

const scenery = new THREE.Group()

for (const obj of [...scene.children]) {
  if (!obj.isMesh) continue

  obj.geometry.computeBoundingBox()

  const size = new THREE.Vector3()
  obj.geometry.boundingBox.getSize(size)

  // Keep long road and ground meshes stationary
  if (obj === ground || obj === road ||
      size.z * obj.scale.z > 1000) continue

  scenery.add(obj)
}

scene.add(scenery)
// OPTIMIZED CITY CHUNKS
function optimizeCity() {
  const chunks = new Map()
  const originalObjects = [...scenery.children]
  let instanceCount = 0
  let batchCount = 0

  for (const obj of originalObjects) {
    const chunkZ = Math.floor(obj.position.z / 100) * 100

    if (!chunks.has(chunkZ)) {
      const group = new THREE.Group()
      group.position.z = chunkZ
      chunks.set(chunkZ, {
        group,
        batches: new Map()
      })
    }

    const chunk = chunks.get(chunkZ)

    if (
      !obj.isMesh ||
      obj.geometry.type !== 'BoxGeometry' ||
      Array.isArray(obj.material) ||
      obj.material.transparent
    ) {
      obj.position.z -= chunkZ
      chunk.group.add(obj)
      continue
    }

    const key =
      JSON.stringify(obj.geometry.parameters) +
      ':' + obj.material.uuid

    if (!chunk.batches.has(key)) {
      chunk.batches.set(key, [])
    }

    chunk.batches.get(key).push(obj)
    scenery.remove(obj)
  }

  const dummy = new THREE.Object3D()

  for (const [chunkZ, chunk] of chunks) {
    for (const objects of chunk.batches.values()) {
      const first = objects[0]

      const mesh = new THREE.InstancedMesh(
        first.geometry,
        first.material,
        objects.length
      )

      objects.forEach((obj, i) => {
        dummy.position.copy(obj.position)
        dummy.position.z -= chunkZ
        dummy.quaternion.copy(obj.quaternion)
        dummy.scale.copy(obj.scale)

        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      })

      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()

      chunk.group.add(mesh)

      instanceCount += objects.length
      batchCount++
    }

    scenery.add(chunk.group)
  }

  console.log('CYBER CITY optimized:', {
    originalObjects: originalObjects.length,
    instances: instanceCount,
    batches: batchCount,
    chunks: chunks.size
  })
}

optimizeCity()


ground.position.z = -1090

let sceneryOffset = 0


// CYBER RUNNER X-01
const player = new THREE.Group()
const robot = new THREE.Group()
player.add(robot)

const robotGeo = new THREE.BoxGeometry(1, 1, 1)

const armor = new THREE.MeshStandardMaterial({
  color: 0x405570,
  metalness: 0.65,
  roughness: 0.35,
  emissive: 0x20354a,
  emissiveIntensity: 0.65
})

const energy = new THREE.MeshBasicMaterial({
  color: 0x00eaff
})

const accent = new THREE.MeshBasicMaterial({
  color: 0xff28d7
})

function robotPart(parent, w, h, d, x, y, z, mat) {
  const mesh = new THREE.Mesh(robotGeo, mat)
  mesh.scale.set(w, h, d)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

// Armored torso
robotPart(robot, 0.76, 0.72, 0.48,
  0, 1.35, 0, armor)

// Waist
robotPart(robot, 0.48, 0.24, 0.35,
  0, 0.9, 0, armor)

// Helmet
robotPart(robot, 0.52, 0.48, 0.48,
  0, 2, 0, armor)

// Helmet lights
robotPart(robot, 0.43, 0.12, 0.04,
  0, 2.03, -0.25, energy)

robotPart(robot, 0.36, 0.10, 0.04,
  0, 2.03, 0.25, accent)

// Glowing backpack
robotPart(robot, 0.40, 0.50, 0.18,
  0, 1.38, 0.30, armor)

robotPart(robot, 0.25, 0.38, 0.06,
  0, 1.38, 0.42, energy)

const robotArms = []
const robotLegs = []

for (const side of [-1, 1]) {
  const arm = new THREE.Group()
  arm.position.set(side * 0.48, 1.58, 0)
  robot.add(arm)

  robotPart(arm, 0.30, 0.28, 0.35,
    0, 0, 0, armor)

  robotPart(arm, 0.20, 0.55, 0.24,
    0, -0.36, 0, armor)

  robotPart(arm, 0.08, 0.32, 0.04,
    0, -0.32, 0.14, energy)

  robotArms.push(arm)

  const leg = new THREE.Group()
  leg.position.set(side * 0.22, 0.83, 0)
  robot.add(leg)

  robotPart(leg, 0.27, 0.65, 0.30,
    0, -0.32, 0, armor)

  robotPart(leg, 0.25, 0.16, 0.42,
    0, -0.75, -0.06, armor)

  robotPart(leg, 0.08, 0.36, 0.04,
    0, -0.35, 0.17, accent)

  robotLegs.push(leg)
}

player.position.set(0, 0, 5)
scene.add(player)

const obstacles =[]
for (let i = 0; i < 5; i++) {
  const obstacle = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.5, 1),
    new THREE.MeshStandardMaterial({
      color: 0xff3300,
      emissive: 0x660000
    })
  )

  obstacle.position.set(
    (Math.random() - 0.5) * 7,
    0.75,
    -15 - i * 18
  )

  scene.add(obstacle)
  obstacles.push(obstacle)
}
// Unlimited collectible ring system
const rings = []

for (let i = 0; i < 8; i++) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.12, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xff28d7 })
  )

  ring.position.set(
    (Math.random() - 0.5) * 5,
    1.8,
    -8 - i * 13
  )

  scene.add(ring)
  rings.push(ring)
}

// Game stats
let score = 0
let ringsCollected = 0
let gameover = false
let survivalTime = 0
let runSpeed = 12
let distance = 0

let bestScore = Number(
  localStorage.getItem('cyberCityBestScore') || 0
)

function finishRun(reason) {
  if (gameover) return

  gameover = true

  if (score > bestScore) {
    bestScore = score
    localStorage.setItem('cyberCityBestScore', bestScore)
  }

  document.getElementById('end-reason').textContent = reason
  document.getElementById('final-score').textContent = `SCORE: ${score}`
  document.getElementById('final-rings').textContent =
    `RINGS COLLECTED: ${ringsCollected}`
  document.getElementById('best-score').textContent =
    `PERSONAL BEST: ${bestScore}`

  hunterZone.visible = false
  hunterHud.style.display = 'none'

  gameOverScreen.style.display = 'flex'
}
const keys = {}
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) {
    e.preventDefault()
  }
})
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false)
// Mobile circular joystick
const joystick = document.createElement('div')
joystick.id = 'joystick'
joystick.innerHTML = '<div id="joystick-knob"></div>'
document.body.appendChild(joystick)

const knob = document.getElementById('joystick-knob')
const directions = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']
let joystickPointer = null

function moveJoystick(e) {
  const rect = joystick.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  let dx = e.clientX - cx
  let dy = e.clientY - cy

  const max = 38
  const distance = Math.hypot(dx, dy)
  if (distance > max) {
    dx = dx / distance * max
    dy = dy / distance * max
  }

  knob.style.transform = `translate(${dx}px, ${dy}px)`

  directions.forEach(key => keys[key] = false)

  if (Math.abs(dx) > 9)
    keys[dx < 0 ? 'arrowleft' : 'arrowright'] = true
  if (Math.abs(dy) > 9)
    keys[dy < 0 ? 'arrowup' : 'arrowdown'] = true
}

function resetJoystick() {
  joystickPointer = null
  directions.forEach(key => keys[key] = false)
  knob.style.transform = 'translate(0px, 0px)'
}

joystick.addEventListener('pointerdown', e => {
  e.preventDefault()
  joystickPointer = e.pointerId
  joystick.setPointerCapture(e.pointerId)
  moveJoystick(e)
})

joystick.addEventListener('pointermove', e => {
  if (e.pointerId === joystickPointer) moveJoystick(e)
})

joystick.addEventListener('pointerup', resetJoystick)
joystick.addEventListener('pointercancel', resetJoystick)
const hud = document.createElement('div')
hud.id = 'hud'
hud.innerHTML = '<b>CYBER CITY</b><span>NEON RUNNER</span><p>A / D / JOYSTICK — DODGE</p><h2 id="timer">TIME: 0s</h2><p id="score">SCORE: 0 | RINGS: 0</p>'
document.body.appendChild(hud)

const clock = new THREE.Clock()


const playerBox = new THREE.Box3()
const obstacleBox = new THREE.Box3()
const cameraTarget = new THREE.Vector3()

const timerDisplay = document.getElementById('timer')
const scoreDisplay = document.getElementById('score')


// SKILL SYSTEM

let combo = 0
let multiplier = 1
let nearMisses = 0
let feedback = ''
let feedbackUntil = 0

const comboHud = document.createElement('p')
comboHud.style.color = '#ffcc00'
comboHud.style.fontWeight = 'bold'
hud.appendChild(comboHud)

const skillHud = document.createElement('p')
skillHud.style.color = '#00eaff'
skillHud.style.fontWeight = 'bold'
hud.appendChild(skillHud)

function announceSkill(message) {
  feedback = message
  feedbackUntil = survivalTime + 1.5
}

function configureObstacle(obstacle) {
  const chance = Math.random()

  obstacle.userData.mode = 'normal'

  if (survivalTime >= 60 && chance < 0.25) {
    obstacle.userData.mode = 'barrier'
  } else if (survivalTime >= 30 && chance < 0.60) {
    obstacle.userData.mode = 'moving'
  }

  obstacle.userData.baseX = THREE.MathUtils.clamp(
    obstacle.position.x, -3, 3
  )

  obstacle.userData.phase = Math.random() * Math.PI * 2

  obstacle.scale.x =
    obstacle.userData.mode === 'barrier' ? 1.8 : 1

  const color =
    obstacle.userData.mode === 'moving' ? 0xffaa00 :
    obstacle.userData.mode === 'barrier' ? 0xff0055 :
    0xff3300

  obstacle.material.color.setHex(color)
  obstacle.material.emissive.setHex(color)
  obstacle.material.emissiveIntensity = 0.45
}

obstacles.forEach(configureObstacle)

function simulate(dt) {
  const travel = runSpeed * dt

  // Smooth lateral movement
  let direction = 0

  if (keys['a'] || keys['arrowleft']) direction--
  if (keys['d'] || keys['arrowright']) direction++

  player.position.x += direction * 12 * dt
  player.position.x = THREE.MathUtils.clamp(
    player.position.x, -4.5, 4.5
  )

  distance += travel

  // Move and recycle city scenery
  sceneryOffset += travel
  scenery.position.z = sceneryOffset

  if (sceneryOffset >= 100) {
    for (const obj of scenery.children) {
      obj.position.z += sceneryOffset

      if (obj.position.z > 100) {
        obj.position.z -= 2200
      }
    }

    sceneryOffset = 0
    scenery.position.z = 0
  }

  playerBox.min.set(
    player.position.x - 0.42, 0.1, player.position.z - 0.3
  )
  playerBox.max.set(
    player.position.x + 0.42, 2.2, player.position.z + 0.3
  )

  for (const obstacle of obstacles) {
    const previousZ = obstacle.position.z

    obstacle.position.z += travel

    if (obstacle.userData.mode === 'moving') {
      obstacle.position.x = THREE.MathUtils.clamp(
        obstacle.userData.baseX +
        Math.sin(
          survivalTime * 2.5 +
          obstacle.userData.phase
        ) * 1.3,
        -4, 4
      )
    }

    obstacleBox.setFromObject(obstacle)

    if (playerBox.intersectsBox(obstacleBox)) {
      playCrashSound()
      finishRun('COLLISION DETECTED!')
      return
    }

    // Near-miss reward
    const gap = Math.abs(
      player.position.x - obstacle.position.x
    )

    const passZ = player.position.z + 1.5
    const safeGap = 0.45 + 0.75 * obstacle.scale.x

    if (
      previousZ <= passZ &&
      obstacle.position.z > passZ &&
      gap > safeGap &&
      gap < safeGap + 1.3
    ) {
      nearMisses++
      score += 50
      announceSkill('NEAR MISS! +50')
    }

    if (obstacle.position.z > 18) {
      obstacle.position.z =
        Math.min(...obstacles.map(o => o.position.z)) - 24

      obstacle.position.x =
        (Math.random() - 0.5) * 8

      configureObstacle(obstacle)
    }
  }

  for (const ring of rings) {
    ring.position.z += travel
    ring.rotation.y += dt * 2

    const dx = player.position.x - ring.position.x
    const dz = player.position.z - ring.position.z

    const collected = Math.hypot(dx, dz) < 1.4

    if (collected) {
      playRingSound()
      combo++

      if (combo === 10) {
        activateHyperdrive()
      }

      multiplier =
        combo >= 10 ? 5 :
        combo >= 6 ? 3 :
        combo >= 3 ? 2 : 1

      const ringPoints =
        100 * multiplier +
        (hyperActive() ? 100 : 0)

      score += ringPoints

      if (multiplier > 1) {
        announceSkill(
          'COMBO x' + multiplier +
          ' | +' + ringPoints
        )
      }
      ringsCollected++
    }

    const missed =
      !collected &&
      ring.position.z > player.position.z + 2

    if (missed) {
      combo = 0
      multiplier = 1
    }

    if (collected || missed) {
      ring.position.z =
        Math.min(...rings.map(r => r.position.z)) - 13

      ring.position.x = (Math.random() - 0.5) * 8
    }
  }
}


// HYPERDRIVE ENGINE

let hyperUntil = 0
let currentDistrict = -1
let cameraBank = 0

const reducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
)

const districts = [
  {
    name: 'NEON DISTRICT',
    colors: [0x00eaff, 0xff28d7, 0x8b5cff]
  },
  {
    name: 'INFERNO DISTRICT',
    colors: [0xff9900, 0xff3344, 0xffcc55]
  },
  {
    name: 'FROST DISTRICT',
    colors: [0x55ddff, 0x4466ff, 0xabddff]
  },
  {
    name: 'VOID DISTRICT',
    colors: [0xaa55ff, 0xff2266, 0x6633ff]
  }
]

const districtHud = document.createElement('p')
districtHud.style.fontWeight = 'bold'
hud.appendChild(districtHud)

const speedFx = document.createElement('div')

Object.assign(speedFx.style, {
  position: 'fixed',
  inset: '0',
  pointerEvents: 'none',
  zIndex: '4',
  opacity: '0',
  background: `
    repeating-conic-gradient(
      from 0deg at 50% 48%,
      transparent 0deg 13deg,
      rgba(115,220,255,0.4) 13deg 13.25deg,
      transparent 13.25deg 27deg
    )
  `,
  maskImage:
    'radial-gradient(ellipse, transparent 55%, black 95%)'
})

document.body.appendChild(speedFx)

const targetColors = [
  new THREE.Color(),
  new THREE.Color(),
  new THREE.Color()
]

function hyperActive() {
  return survivalTime < hyperUntil
}

function activateHyperdrive() {
  hyperUntil = survivalTime + 6
  announceSkill('HYPERDRIVE ACTIVATED!')
}

function updateCinematic(dt) {

  const districtIndex =
    Math.floor(distance / 500) % districts.length

  const district = districts[districtIndex]

  if (districtIndex !== currentDistrict) {
    currentDistrict = districtIndex

    district.colors.forEach((color, i) => {
      targetColors[i].setHex(color)
    })
  }

  const blend = 1 - Math.exp(-2 * dt)

  glow.color.lerp(targetColors[0], blend)
  pinkGlow.color.lerp(targetColors[1], blend)
  blueGlow.color.lerp(targetColors[2], blend)

  neonRoadMaterial.color.lerp(
    targetColors[0], blend
  )

  pinkRoadMaterial.color.lerp(
    targetColors[1], blend
  )

  if (typeof neonMaterials !== 'undefined') {
    neonMaterials.forEach((material, i) => {
      material.color.lerp(
        targetColors[i % 3], blend
      )
    })
  }

  const hyper = hyperActive()

  const intensity = THREE.MathUtils.clamp(
    (runSpeed - 12) / 48, 0, 1
  )

  const effectsEnabled =
    !reducedMotion.matches && !gameover

  const targetFov = effectsEnabled
    ? 70 + intensity * 12 + (hyper ? 5 : 0)
    : 70

  camera.fov = THREE.MathUtils.lerp(
    camera.fov,
    targetFov,
    1 - Math.exp(-5 * dt)
  )

  camera.updateProjectionMatrix()

  speedFx.style.opacity = effectsEnabled
    ? String(Math.min(
        0.55,
        intensity * 0.35 + (hyper ? 0.30 : 0)
      ))
    : '0'

  let steering = 0

  if (keys['a'] || keys['arrowleft']) steering++
  if (keys['d'] || keys['arrowright']) steering--

  cameraBank = THREE.MathUtils.lerp(
    cameraBank,
    effectsEnabled ? steering * 0.025 : 0,
    1 - Math.exp(-7 * dt)
  )

  camera.rotateZ(cameraBank)

  districtHud.textContent = hyper
    ? 'HYPERDRIVE | ' +
      Math.ceil(hyperUntil - survivalTime) + 's'
    : district.name

  districtHud.style.color = hyper
    ? '#ffcc55'
    : '#' + targetColors[0].getHexString()
}



// ADAPTIVE GRAPHICS

const fpsHud = document.createElement('p')
fpsHud.style.color = '#66ff99'
fpsHud.style.fontSize = '11px'
hud.appendChild(fpsHud)

let fpsFrames = 0
let fpsElapsed = 0
let slowSamples = 0
let fastSamples = 0

function updateQuality(rawDt) {
  if (
    !Number.isFinite(rawDt) ||
    rawDt <= 0 ||
    rawDt > 0.25
  ) return

  fpsFrames++
  fpsElapsed += rawDt

  if (fpsElapsed < 1) return

  const fps = Math.round(fpsFrames / fpsElapsed)

  fpsFrames = 0
  fpsElapsed = 0

  if (fps < 48) {
    slowSamples++
    fastSamples = 0
  } else if (fps >= 58) {
    fastSamples++
    slowSamples = 0
  } else {
    slowSamples = 0
    fastSamples = 0
  }

  let nextDpr = renderDpr

  if (slowSamples >= 2) {
    nextDpr = Math.max(
      minRenderDpr, renderDpr - 0.15
    )
    slowSamples = 0
  }

  if (fastSamples >= 4) {
    nextDpr = Math.min(
      maxRenderDpr, renderDpr + 0.10
    )
    fastSamples = 0
  }

  if (Math.abs(nextDpr - renderDpr) > 0.01) {
    renderDpr = nextDpr

    renderer.setPixelRatio(renderDpr)
    composer.setPixelRatio(renderDpr)
  }

  fpsHud.textContent =
    'FPS: ' + fps +
    ' | QUALITY: ' +
    Math.round(renderDpr / maxRenderDpr * 100) + '%'
}

camera.far = 220
camera.updateProjectionMatrix()



// ANIMATED AIR TRAFFIC

const flyingCars = []
const flyingCarGeo = new THREE.BoxGeometry(1, 1, 1)

const carArmor = new THREE.MeshStandardMaterial({
  color: 0x354960,
  emissive: 0x18283a,
  emissiveIntensity: 0.5,
  metalness: 0.7,
  roughness: 0.3
})

const carGlass = new THREE.MeshBasicMaterial({
  color: 0x21536c
})

const carHeadlight = new THREE.MeshBasicMaterial({
  color: 0x66eaff
})

const carEngine = new THREE.MeshBasicMaterial({
  color: 0xff7733
})

function flyingCarPart(parent, w, h, d, x, y, z, mat) {
  const part = new THREE.Mesh(flyingCarGeo, mat)
  part.scale.set(w, h, d)
  part.position.set(x, y, z)
  parent.add(part)
  return part
}

for (let i = 0; i < 8; i++) {
  const car = new THREE.Group()

  // Main armored body
  flyingCarPart(car, 1.6, 0.48, 2.8,
    0, 0, 0, carArmor)

  // Cockpit
  flyingCarPart(car, 0.95, 0.48, 1.2,
    0, 0.38, 0.1, carGlass)

  // Front neon headlights
  flyingCarPart(car, 1.25, 0.10, 0.06,
    0, 0.05, 1.42, carHeadlight)

  // Rear thrusters
  for (const side of [-1, 1]) {
    flyingCarPart(car, 0.38, 0.32, 0.75,
      side * 0.86, -0.12, -0.7,
      carArmor)

    flyingCarPart(car, 0.32, 0.22, 0.08,
      side * 0.86, -0.12, -1.12,
      carEngine)
  }

  car.userData.lane = i % 2 === 0 ? -4 : 4
  car.userData.height = 7.8 + Math.random() * 1.2
  car.userData.speed = 14 + Math.random() * 10
  car.userData.phase = Math.random() * 6.28

  car.position.set(
    car.userData.lane,
    car.userData.height,
    -35 - i * 26
  )

  scene.add(car)
  flyingCars.push(car)
}

function updateAirTraffic(dt) {
  for (const car of flyingCars) {

    car.position.z +=
      (runSpeed + car.userData.speed) * dt

    car.position.y =
      car.userData.height +
      Math.sin(
        survivalTime * 1.5 +
        car.userData.phase
      ) * 0.18

    car.position.x =
      car.userData.lane +
      Math.sin(
        survivalTime * 0.7 +
        car.userData.phase
      ) * 0.4

    if (car.position.z > 30) {
      car.position.z =
        Math.min(...flyingCars.map(c => c.position.z)) - 28
    }
  }
}



// HUNTER PROTOCOL

let hunterState = 'waiting'
let nextHunterAttack = 18
let hunterWarningUntil = 0
let hunterRecoveryUntil = 0
let hunterTargetX = 0
let hunterEscapes = 0

const hunter = new THREE.Group()

const hunterArmor = new THREE.MeshStandardMaterial({
  color: 0x293447,
  metalness: 0.7,
  roughness: 0.3,
  emissive: 0x182133,
  emissiveIntensity: 0.5
})

const hunterEnergy = new THREE.MeshBasicMaterial({
  color: 0xff2255
})

const hunterBody = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.65),
  hunterArmor
)

hunterBody.scale.set(1.5, 0.55, 1)
hunter.add(hunterBody)

for (const side of [-1, 1]) {

  const wing = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.12, 0.55),
    hunterArmor
  )

  wing.position.x = side * 0.85
  hunter.add(wing)

  const engine = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 8, 8),
    hunterEnergy
  )

  engine.position.set(side * 0.85, -0.1, 0.15)
  hunter.add(engine)
}

const hunterEye = new THREE.Mesh(
  new THREE.SphereGeometry(0.16, 12, 12),
  hunterEnergy
)

hunterEye.position.set(0, 0, 0.45)
hunter.add(hunterEye)

hunter.position.set(0, 3.6, 8)
hunter.visible = false
scene.add(hunter)

// Projected attack warning
const hunterZoneMaterial = new THREE.MeshBasicMaterial({
  color: 0xff2244,
  transparent: true,
  opacity: 0.35,
  depthWrite: false
})

const hunterZone = new THREE.Mesh(
  new THREE.PlaneGeometry(2.5, 15),
  hunterZoneMaterial
)

hunterZone.rotation.x = -Math.PI / 2
hunterZone.position.y = 0.045
hunterZone.visible = false
scene.add(hunterZone)

// Hunter status indicator
const hunterHud = document.createElement('div')

Object.assign(hunterHud.style, {
  position: 'fixed',
  top: '16%',
  left: '50%',
  transform: 'translateX(-50%)',
  padding: '8px 16px',
  background: 'rgba(12,8,20,0.85)',
  border: '1px solid #ff3355',
  borderRadius: '7px',
  color: '#ff6688',
  fontWeight: 'bold',
  fontSize: '12px',
  textAlign: 'center',
  pointerEvents: 'none',
  zIndex: '30',
  display: 'none'
})

document.body.appendChild(hunterHud)

function updateHunter(dt) {

  if (gameover) {
    hunterZone.visible = false
    hunterHud.style.display = 'none'
    return
  }

  if (survivalTime < 18) return

  hunter.visible = true
  hunterHud.style.display = 'block'

  const desiredX = player.position.x * 0.55

  hunter.position.x = THREE.MathUtils.lerp(
    hunter.position.x,
    desiredX,
    1 - Math.exp(-2 * dt)
  )

  hunter.position.y =
    3.6 + Math.sin(survivalTime * 2) * 0.15

  hunter.rotation.y =
    Math.sin(survivalTime) * 0.15

  if (
    hunterState === 'waiting' &&
    survivalTime >= nextHunterAttack
  ) {

    hunterTargetX = player.position.x

    hunterZone.position.x = hunterTargetX
    hunterZone.position.z = player.position.z - 3
    hunterZone.visible = true

    hunterWarningUntil = survivalTime + 1.5
    hunterState = 'warning'
  }

  if (hunterState === 'waiting') {
    hunterHud.textContent =
      'SECURITY DRONE TRACKING'
    hunterHud.style.color = '#ff6688'
  }

  if (hunterState === 'warning') {

    const left = Math.max(
      0,
      hunterWarningUntil - survivalTime
    )

    hunterHud.textContent =
      'TARGET LOCKED — DODGE! ' +
      left.toFixed(1) + 's'

    hunterZoneMaterial.opacity =
      0.30 + (1 - left / 1.5) * 0.20

    if (survivalTime >= hunterWarningUntil) {

      hunterZone.visible = false

      if (
        Math.abs(player.position.x - hunterTargetX) < 1.67
      ) {
        hunterHud.style.display = 'none'

        playCrashSound()
        finishRun('CAPTURED BY SECURITY DRONE')

        return
      }

      hunterEscapes++
      score += 150

      hunterHud.textContent = 'HUNTER EVADED! +150'
      hunterHud.style.color = '#66ff99'

      hunterState = 'recovery'
      hunterRecoveryUntil = survivalTime + 2
    }
  }

  if (
    hunterState === 'recovery' &&
    survivalTime >= hunterRecoveryUntil
  ) {

    hunterState = 'waiting'

    nextHunterAttack =
      survivalTime +
      Math.max(7, 14 - survivalTime * 0.025)
  }
}


function animate() {
  requestAnimationFrame(animate)

  const rawDt = clock.getDelta()
  const dt = Math.min(rawDt, 0.05)

  if (!gameover) updateQuality(rawDt)

  if (gameover) return

  survivalTime += dt

  runSpeed = Math.min(60, 12 + survivalTime * 0.2)

  // Small physics steps reduce missed collisions
  const steps = Math.max(1, Math.ceil(dt / 0.008))

  for (let i = 0; i < steps; i++) {
    simulate(dt / steps)
    if (gameover) break
  }

  comboHud.textContent =
    'COMBO: ' + combo + ' | x' + multiplier

  skillHud.textContent =
    survivalTime < feedbackUntil
      ? feedback
      : 'NEAR MISSES: ' + nearMisses

  timerDisplay.textContent =
    `TIME: ${Math.floor(survivalTime)}s | SPEED: ${runSpeed.toFixed(1)}`

  scoreDisplay.textContent =
    `SCORE: ${score} | RINGS: ${ringsCollected} | DIST: ${Math.floor(distance)}m`


  // Robot running animation
  const phase = distance * 0.65
  const swing = Math.sin(phase) * 0.65

  robotArms[0].rotation.x = swing
  robotArms[1].rotation.x = -swing
  robotLegs[0].rotation.x = -swing
  robotLegs[1].rotation.x = swing

  robot.position.y = Math.abs(Math.sin(phase)) * 0.07

  let lean = 0
  if (keys['a'] || keys['arrowleft']) lean += 0.20
  if (keys['d'] || keys['arrowright']) lean -= 0.20

  robot.rotation.z = THREE.MathUtils.lerp(
    robot.rotation.z, lean, 1 - Math.exp(-10 * dt)
  )

  cameraTarget.set(player.position.x * 0.4, 5, 14)

  camera.position.lerp(
    cameraTarget,
    1 - Math.exp(-8 * dt)
  )

  updateAirTraffic(dt)

  updateHunter(dt)

  camera.lookAt(player.position.x, 1, 0)

  updateCinematic(dt)

  composer.render()
}

animate()

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
  composer.setSize(window.innerWidth, window.innerHeight)
}) 


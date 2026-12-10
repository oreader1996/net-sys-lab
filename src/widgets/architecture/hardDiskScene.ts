import {
  BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight,
  MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, MOUSE, OrthographicCamera,
  Path, PMREMGenerator, RingGeometry, Scene, Shape, ShapeGeometry,
  SRGBColorSpace, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const platterRadius = 1.88
const trackRadius = 1.36
const pivotX = 2.26
const pivotZ = 1.30

type DiskMaterial = MeshBasicMaterial | MeshStandardMaterial

function roundedOutline(path: Path, left: number, back: number, right: number, front: number, radius: number) {
  path.moveTo(left + radius, -front)
  path.lineTo(right - radius, -front)
  path.quadraticCurveTo(right, -front, right, -front + radius)
  path.lineTo(right, -back - radius)
  path.quadraticCurveTo(right, -back, right - radius, -back)
  path.lineTo(left + radius, -back)
  path.quadraticCurveTo(left, -back, left, -back - radius)
  path.lineTo(left, -front + radius)
  path.quadraticCurveTo(left, -front, left + radius, -front)
  path.closePath()
}

function machinedSurface() {
  const image = document.createElement('canvas')
  image.width = image.height = 512
  const brush = image.getContext('2d')!
  const center = image.width / 2
  const sheen = brush.createConicGradient(-0.58, center, center)
  sheen.addColorStop(0, '#e6edf1')
  sheen.addColorStop(0.11, '#a3afb9')
  sheen.addColorStop(0.27, '#626e7c')
  sheen.addColorStop(0.50, '#c5cdd5')
  sheen.addColorStop(0.65, '#edeeee')
  sheen.addColorStop(0.77, '#85919e')
  sheen.addColorStop(1, '#e6edf1')
  brush.fillStyle = sheen
  brush.fillRect(0, 0, image.width, image.height)
  brush.lineWidth = 1
  for (let radius = 31; radius < center; radius += 2) {
    brush.strokeStyle = radius % 5 === 0 ? '#ffffff20' : '#1118270e'
    brush.beginPath()
    brush.arc(center, center, radius, 0, Math.PI * 2)
    brush.stroke()
  }
  const texture = new CanvasTexture(image)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function createHardDiskScene(canvas: HTMLCanvasElement, sectorHalfAngle: number) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!context) return

  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 30)
  camera.position.set(4, 7.8, 6.7)
  const controls = new OrbitControls(camera, canvas)
  controls.target.set(0.61, -0.07, 0)
  controls.cursor.copy(controls.target)
  controls.cursorStyle = 'grab'
  controls.mouseButtons.MIDDLE = MOUSE.PAN
  controls.minPolarAngle = 0.04
  controls.maxPolarAngle = Math.PI * 0.49
  controls.minZoom = 0.65
  controls.maxZoom = 3.5
  controls.maxTargetRadius = 2.6
  controls.update()
  controls.saveState()
  const light = new DirectionalLight(0xfff4e5, 2.5)
  light.position.set(-3, 6, 2)
  scene.add(new HemisphereLight(0xf0f5ff, 0x57606a, 1.25), light)
  const room = new RoomEnvironment()
  const reflections = new PMREMGenerator(renderer)
  const environment = reflections.fromScene(room, 0.04, 0.1, 100, { size: 64 })
  scene.environment = environment.texture
  room.dispose()
  reflections.dispose()

  const casting = new MeshStandardMaterial({ color: 0x34373b, metalness: 0.45, roughness: 0.69 })
  const rim = new MeshStandardMaterial({ color: 0x92989b, metalness: 0.7, roughness: 0.47 })
  const steel = new MeshStandardMaterial({ color: 0xc6ccd1, metalness: 0.88, roughness: 0.29 })
  const plated = new MeshStandardMaterial({ color: 0x948c7b, metalness: 0.78, roughness: 0.35 })
  const copper = new MeshStandardMaterial({ color: 0xbb642b, metalness: 0.58, roughness: 0.35 })
  const gold = new MeshStandardMaterial({ color: 0xe7b658, metalness: 0.63, roughness: 0.33 })
  const polymer = new MeshStandardMaterial({ color: 0x14181f, roughness: 0.64 })
  const filter = new MeshStandardMaterial({ color: 0xdad7c8, roughness: 0.88 })
  const platterMap = machinedSurface()
  const platterFace = new MeshStandardMaterial({ color: 0xb9c0c7, map: platterMap, metalness: 0.34, roughness: 0.29 })
  const markings = new MeshBasicMaterial({ color: 0x626d78, transparent: true, opacity: 0.54 })
  const recess = new MeshBasicMaterial({ color: 0x20242a })
  const sector = new MeshBasicMaterial()
  const track = new MeshBasicMaterial()
  const head = new MeshBasicMaterial()
  const headOutline = new MeshBasicMaterial()

  function box(parent: Group | Scene, material: DiskMaterial,
    width: number, height: number, depth: number, x: number, y: number, z: number) {
    const mesh = new Mesh(new BoxGeometry(width, height, depth), material)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }

  function cylinder(parent: Group | Scene, material: DiskMaterial,
    radius: number, height: number, x: number, y: number, z: number) {
    const mesh = new Mesh(new CylinderGeometry(radius, radius, height, radius > 0.24 ? 96 : 24), material)
    mesh.position.set(x, y, z)
    parent.add(mesh)
  }

  function castingPart(parent: Group | Scene, shape: Shape, material: DiskMaterial, y: number, depth: number, bevel: number) {
    const geometry = new ExtrudeGeometry(shape, {
      depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 12,
    })
    const mesh = new Mesh(geometry, material)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = y
    parent.add(mesh)
  }

  function screw(parent: Group | Scene, x: number, y: number, z: number, radius: number) {
    cylinder(parent, steel, radius, 0.024, x, y, z)
    const socket = new Shape()
    for (let index = 0; index < 24; index++) {
      const angle = index * Math.PI / 12
      const distance = radius * (index % 4 === 0 ? 0.66 : index % 2 === 0 ? 0.40 : 0.55)
      const px = Math.cos(angle) * distance
      const py = Math.sin(angle) * distance
      if (index === 0) socket.moveTo(px, py)
      else socket.lineTo(px, py)
    }
    const mesh = new Mesh(new ShapeGeometry(socket), recess)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(x, y + 0.013, z)
    parent.add(mesh)
  }

  function ring(parent: Group | Scene, material: MeshBasicMaterial, radius: number,
    width: number, start = 0, sweep = Math.PI * 2, segments = 96) {
    const mesh = new Mesh(new RingGeometry(radius - width / 2, radius + width / 2, segments, 1, start, sweep), material)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = 0.009
    parent.add(mesh)
    return mesh
  }

  const base = new Shape()
  roundedOutline(base, -2.22, -2.20, 3.40, 2.21, 0.24)
  castingPart(scene, base, casting, -0.46, 0.13, 0.045)
  const wall = base.clone()
  const opening = new Path()
  roundedOutline(opening, -2.00, -1.99, 3.18, 2.00, 0.27)
  wall.holes.push(opening)
  castingPart(scene, wall, casting, -0.33, 0.37, 0.035)
  castingPart(scene, wall, rim, 0.037, 0.041, 0.012)
  for (const [x, z] of [[-1.92, -1.9], [-1.92, 1.91], [0.54, -2.04], [0.54, 2.05], [3.10, -1.9], [3.10, 1.91]] as const) {
    cylinder(scene, rim, 0.14, 0.17, x, 0, z)
    screw(scene, x, 0.092, z, 0.084)
  }

  const rotor = new Group()
  scene.add(rotor)
  cylinder(scene, polymer, 1.91, 0.10, 0, -0.18, 0)
  cylinder(rotor, steel, platterRadius, 0.075, 0, -0.0375, 0)
  // The reflected sheen stays in place as the platter turns beneath it.
  const face = new Mesh(new RingGeometry(0, platterRadius - 0.011, 128), platterFace)
  face.rotation.x = -Math.PI / 2
  face.position.y = 0.002
  scene.add(face)
  cylinder(rotor, rim, 0.43, 0.075, 0, 0.045, 0)
  cylinder(rotor, steel, 0.29, 0.063, 0, 0.101, 0)
  for (let index = 0; index < 6; index++) {
    const angle = index * Math.PI / 3
    screw(rotor, 0.355 * Math.cos(angle), 0.088, 0.355 * Math.sin(angle), 0.047)
  }
  box(rotor, recess, 0.029, 0.005, 0.12, 0, 0.134, -0.17)
  for (const radius of [0.64, 1, 1.72]) ring(scene, markings, radius, 0.009)
  for (let index = 0; index < 24; index++) {
    const angle = index * Math.PI / 12
    ring(scene, track, trackRadius, 0.027, angle, 0.13, 4)
    ring(rotor, markings, 1.81, 0.024, angle, 0.075, 3)
  }
  const halfAngle = MathUtils.degToRad(sectorHalfAngle)
  // Lift the sector above the dashed track to avoid overlapping surfaces.
  ring(rotor, sector, trackRadius, 0.19, -halfAngle, 2 * halfAngle, 12).position.y = 0.017

  cylinder(scene, casting, 0.37, 0.46, pivotX, 0.01, pivotZ)
  const arm = new Group()
  arm.position.set(pivotX, 0, pivotZ)
  scene.add(arm)
  cylinder(arm, steel, 0.28, 0.17, 0, 0.265, 0)
  screw(scene, pivotX, 0.36, pivotZ, 0.10)

  const headX = trackRadius - pivotX
  const headZ = -pivotZ
  const armLength = Math.hypot(headX, headZ)
  const suspension = new Group()
  suspension.rotation.y = Math.atan2(-headZ, headX)
  arm.add(suspension)
  const beam = new Shape()
  beam.moveTo(-0.02, -0.27)
  beam.lineTo(0.39, -0.23)
  beam.lineTo(armLength * 0.76, -0.095)
  beam.lineTo(armLength * 0.76, 0.095)
  beam.lineTo(0.39, 0.23)
  beam.lineTo(-0.02, 0.27)
  beam.closePath()
  const cutout = new Path()
  cutout.moveTo(0.38, -0.114)
  cutout.lineTo(armLength * 0.61, 0)
  cutout.lineTo(0.38, 0.114)
  cutout.closePath()
  beam.holes.push(cutout)
  castingPart(suspension, beam, steel, 0.221, 0.067, 0.022)
  box(suspension, gold, armLength * 0.44, 0.012, 0.022, armLength * 0.48, 0.31, 0.138).rotation.y = -0.14
  const spring = new Shape()
  spring.moveTo(armLength * 0.70, -0.082)
  spring.lineTo(armLength, -0.043)
  spring.lineTo(armLength, 0.043)
  spring.lineTo(armLength * 0.70, 0.082)
  spring.closePath()
  castingPart(suspension, spring, steel, 0.171, 0.033, 0.009)
  box(suspension, plated, 0.07, 0.084, 0.06, armLength, 0.135, 0)
  box(suspension, headOutline, 0.147, 0.046, 0.113, armLength, 0.077, 0)
  box(suspension, head, 0.102, 0.012, 0.072, armLength, 0.106, 0)

  // The coil swings with the arm beneath the stationary magnet bracket.
  box(arm, polymer, 0.83, 0.112, 0.17, 0.33, 0.17, 0.29).rotation.y = -0.72
  const coil = new Shape()
  roundedOutline(coil, 0.23, 0.17, 0.82, 0.64, 0.17)
  const coilOpening = new Path()
  roundedOutline(coilOpening, 0.35, 0.27, 0.70, 0.55, 0.10)
  coil.holes.push(coilOpening)
  castingPart(arm, coil, copper, 0.16, 0.075, 0.012)
  const bracket = new Shape()
  bracket.moveTo(2.70, -1.23)
  bracket.quadraticCurveTo(3.05, -1.07, 3.19, -0.76)
  bracket.lineTo(3.22, -1.76)
  bracket.quadraticCurveTo(3.21, -1.91, 3.07, -1.92)
  bracket.lineTo(2.76, -1.92)
  bracket.quadraticCurveTo(2.98, -1.64, 2.70, -1.23)
  bracket.closePath()
  castingPart(scene, bracket, plated, 0.27, 0.076, 0.022)
  cylinder(scene, casting, 0.092, 0.52, 3.09, 0.01, 1.76)
  screw(scene, 3.09, 0.358, 1.76, 0.067)

  const ribbon = new Shape()
  ribbon.moveTo(3.03, -0.68)
  ribbon.bezierCurveTo(2.83, -0.41, 2.44, -0.62, 2.24, -1.06)
  ribbon.lineTo(2.40, -1.14)
  ribbon.bezierCurveTo(2.54, -0.83, 2.81, -0.59, 3.03, -0.87)
  ribbon.closePath()
  castingPart(scene, ribbon, copper, 0.133, 0.024, 0.006)
  box(scene, polymer, 0.36, 0.21, 0.77, 2.96, 0.017, 0.37)
  box(scene, copper, 0.31, 0.015, 0.58, 2.96, 0.13, 0.43)
  for (let index = 0; index < 7; index++) {
    box(scene, gold, 0.108, 0.01, 0.021, 3.00, 0.143, 0.21 + index * 0.073)
  }
  box(scene, polymer, 0.11, 0.044, 0.24, 2.87, 0.161, 0.45)
  box(scene, casting, 0.43, 0.17, 0.63, 2.87, -0.23, -1.56)
  box(scene, filter, 0.37, 0.052, 0.53, 2.87, -0.132, -1.56)

  function render() {
    renderer.render(scene, camera)
  }
  controls.addEventListener('change', render)

  return {
    resize(width: number, height: number) {
      const aspect = width / height
      const halfHeight = Math.max(2.52, 3.70 / aspect)
      camera.left = -halfHeight * aspect
      camera.right = halfHeight * aspect
      camera.top = halfHeight
      camera.bottom = -halfHeight
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(width, height, false)
    },
    updateColors() {
      const styles = getComputedStyle(canvas)
      sector.color.setStyle(styles.getPropertyValue('--accent').trim())
      track.color.copy(sector.color)
      head.color.setStyle(styles.getPropertyValue('--surface').trim())
      headOutline.color.setStyle(styles.getPropertyValue('--ink').trim())
    },
    draw(armAngle: number, diskAngle: number) {
      // SVG angles turn clockwise in the X/Z plane viewed from above.
      arm.rotation.y = -MathUtils.degToRad(armAngle)
      rotor.rotation.y = -MathUtils.degToRad(diskAngle)
      render()
    },
    resetView() {
      controls.reset()
    },
    handleViewKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return

      const turn = Math.PI / 18
      switch (event.key) {
        case 'ArrowLeft':
          if (event.shiftKey) controls.pan(20, 0)
          else controls.rotateLeft(turn)
          break
        case 'ArrowRight':
          if (event.shiftKey) controls.pan(-20, 0)
          else controls.rotateLeft(-turn)
          break
        case 'ArrowUp':
          if (event.shiftKey) controls.pan(0, 20)
          else controls.rotateUp(turn)
          break
        case 'ArrowDown':
          if (event.shiftKey) controls.pan(0, -20)
          else controls.rotateUp(-turn)
          break
        case '+':
        case '=':
          controls.dollyIn(0.85)
          break
        case '-':
          controls.dollyOut(0.85)
          break
        default:
          return
      }
      event.preventDefault()
    },
    dispose() {
      controls.removeEventListener('change', render)
      controls.dispose()
      const materials = new Set<DiskMaterial>()
      scene.traverse(object => {
        if (!(object instanceof Mesh)) return
        object.geometry.dispose()
        materials.add(object.material)
      })
      for (const material of materials) material.dispose()
      platterMap.dispose()
      environment.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

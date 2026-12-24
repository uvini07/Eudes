// Cena 3D do ar-condicionado que se abre. Carregada sob demanda (three.js é pesado).
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const suave = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b)
const mix = THREE.MathUtils.lerp
const FOV = 28

// Onde a peça fica com o aparelho fechado, a partir de onde ela está no explodido
const fechada = (c) => {
  const x = c.x + 0.04 // o corpo do explodido é 0,04 fora do centro
  return new THREE.Vector3(Math.abs(x) > 0.13 ? Math.sign(x) * 0.19 : x, c.y * 0.15, c.z * 0.04)
}

export async function criarCena(canvas) {
  const carregador = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const [normal, pecas] = await Promise.all(
    ['/modelos/ar-normal.glb', '/modelos/ar-pecas.glb'].map((url) => carregador.loadAsync(url)),
  )

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping

  const cena = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  cena.environmentIntensity = 0.75
  const sol = new THREE.DirectionalLight(0xffffff, 1.1)
  sol.position.set(1, 2, 1.5)
  cena.add(sol)

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 50)

  // peças do explodido, cada uma num grupo próprio para poder deslizar
  const partes = [...pecas.scene.children].map((no) => {
    const grupo = new THREE.Group()
    // no arquivo, a frente das peças aponta para -z
    const virada = new THREE.Group()
    virada.rotation.y = Math.PI
    virada.add(no)
    grupo.add(virada)
    cena.add(grupo)
    const caixa = new THREE.Box3().setFromObject(grupo)
    const centro = caixa.getCenter(new THREE.Vector3())
    return { grupo, caixa, desvio: fechada(centro).sub(centro) }
  })

  // aparelho fechado, por fora: mesma largura e frente virada para +z
  const casca = new THREE.Group()
  casca.add(normal.scene)
  normal.scene.rotation.y = -Math.PI / 2
  const tam = new THREE.Box3().setFromObject(casca).getSize(new THREE.Vector3())
  casca.scale.setScalar(0.53 / tam.x)
  cena.add(casca)
  const caixaCasca = new THREE.Box3().setFromObject(casca)
  const materiais = []
  casca.traverse((o) => o.isMesh && materiais.push(o.material))

  const uniao = new THREE.Box3()
  const temp = new THREE.Box3()
  const meio = new THREE.Vector3()
  const canto = new THREE.Vector3()
  const inverso = new THREE.Quaternion()
  let progresso = 0

  function desenhar() {
    const p = progresso
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    const retrato = w / h < 0.9

    // a casca some enquanto as peças começam a se afastar
    const opacidade = 1 - suave(0.17, 0.26, p)
    casca.visible = opacidade > 0.001
    for (const m of materiais) {
      const transparente = opacidade < 1
      if (m.transparent !== transparente) { m.transparent = transparente; m.needsUpdate = true }
      m.opacity = opacidade
    }

    const caixas = []
    if (casca.visible) caixas.push(caixaCasca)
    partes.forEach((parte) => {
      const t = suave(0.22, 0.8, p)
      parte.grupo.position.copy(parte.desvio).multiplyScalar(1 - t)
      parte.grupo.visible = p > 0.14
      if (parte.grupo.visible) caixas.push(temp.copy(parte.caixa).translate(parte.grupo.position).clone())
    })

    // câmera: de frente no começo, em diagonal quando aberto
    const giro = -THREE.MathUtils.degToRad(mix(14, 58, suave(0.1, 0.75, p)) + 8 * suave(0.8, 1, p))
    const altura = THREE.MathUtils.degToRad(mix(6, 20, suave(0.1, 0.75, p)))
    camera.aspect = w / h
    camera.rotation.set(-altura, giro, 0, 'YXZ')
    // em tela em pé, inclina a câmera para o aparelho abrir na diagonal
    if (retrato) camera.rotateZ(THREE.MathUtils.degToRad(-48 * suave(0.2, 0.7, p)))

    uniao.makeEmpty()
    caixas.forEach((c) => uniao.union(c))
    uniao.getCenter(meio)

    // distância exata para todas as peças caberem na tela
    const tanV = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * 0.62 // sobra espaço para os textos
    const tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * camera.aspect * (retrato ? 0.94 : 0.8)
    inverso.copy(camera.quaternion).invert()
    let dist = 0
    for (const c of caixas) {
      for (let i = 0; i < 8; i++) {
        canto.set(i & 1 ? c.max.x : c.min.x, i & 2 ? c.max.y : c.min.y, i & 4 ? c.max.z : c.min.z)
        canto.sub(meio).applyQuaternion(inverso)
        dist = Math.max(dist, canto.z + Math.abs(canto.x) / tanH, canto.z + Math.abs(canto.y) / tanV)
      }
    }
    camera.position.set(0, 0, dist).applyQuaternion(camera.quaternion).add(meio)
    camera.updateProjectionMatrix()
    renderer.render(cena, camera)
  }

  const observador = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    desenhar()
  })
  observador.observe(canvas)

  return {
    ir(p) { progresso = p; desenhar() },
    destruir() {
      observador.disconnect()
      cena.traverse((o) => {
        if (!o.isMesh) return
        o.geometry.dispose()
        Object.values(o.material).forEach((v) => v?.isTexture && v.dispose())
        o.material.dispose()
      })
      pmrem.dispose()
      renderer.dispose()
    },
  }
}

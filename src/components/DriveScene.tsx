import { useEffect, useRef } from 'react'
import {
  Box3, BoxGeometry, Color, CylinderGeometry, DirectionalLight, Group, HemisphereLight,
  Mesh, MeshStandardMaterial, OrthographicCamera, PCFSoftShadowMap, Scene, Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// Render only while the model is in view and the camera is moving. The Unity
// player and the diorama never need to hold GPU resources at the same time.
export default function DriveScene() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const surface = canvas.current!
    const context = surface.getContext('webgl2', { alpha: true, antialias: true })
    if (!context) return
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas: surface, context, alpha: true, antialias: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFSoftShadowMap
    const scene = new Scene()
    const camera = new OrthographicCamera(-5.6, 5.6, 4.2, -4.2, .1, 60)
    const platform = new Group()
    const light = new DirectionalLight(0xffecda, 2.2)
    light.position.set(-3, 8, 5)
    light.castShadow = true
    light.shadow.mapSize.set(1024, 1024)
    light.shadow.normalBias = .015
    scene.add(platform, light, new HemisphereLight(0xfff6ff, 0xffb5aa, 1.45))
    const material = (color: string) => new MeshStandardMaterial({ color, flatShading: true })
    const cylinder = (top: number, bottom: number, height: number, y: number, color: string) => {
      const layer = new Mesh(new CylinderGeometry(top, bottom, height, 10), material(color))
      layer.position.y = y
      layer.receiveShadow = true
      platform.add(layer)
    }
    cylinder(4.32, 3.9, .65, -.78, '#9b3549')
    cylinder(4.32, 4.32, .45, -.23, '#f1765a')
    cylinder(4.12, 4.12, .04, 0, '#ffb967')
    cylinder(3.98, 3.98, .06, 0, '#333650')
    for (let i = 0; i < 10; i++) {
      const stripe = new Mesh(new BoxGeometry(1.04, .01, .085), material('#fff4df'))
      const angle = (i + .5) * Math.PI / 5
      stripe.position.set(Math.sin(angle) * 3.42, .036, Math.cos(angle) * 3.42)
      stripe.rotation.y = angle
      platform.add(stripe)
    }

    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let ready = false
    let disposed = false
    let frame = 0
    function draw() {
      frame = 0
      if (!ready || disposed) return
      const bounds = surface.getBoundingClientRect()
      if (bounds.bottom < 0 || bounds.top > innerHeight || !bounds.width) return
      const progress = reduced.matches ? .5 : (innerHeight - bounds.top) / (innerHeight + bounds.height)
      const angle = .07 + progress * 1.45
      camera.position.set(Math.sin(angle) * 13, 6.6, Math.cos(angle) * 13)
      camera.lookAt(0, 1.05, 0)
      renderer.render(scene, camera)
      surface.classList.add('ready')
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const size = new ResizeObserver(() => {
      renderer.setSize(surface.clientWidth, surface.clientHeight, false)
      queue()
    })
    size.observe(surface)
    window.addEventListener('scroll', queue, { passive: true })
    reduced.addEventListener('change', queue)

    const loader = new GLTFLoader().setPath('/models/drive/')
    const models = ['sedan-sports', 'cone', 'tree_pineTallB_detailed', 'rock_largeB']
    const release = (group: Group) => group.traverse(object => {
      if (!(object instanceof Mesh)) return
      object.geometry.dispose()
      for (const mat of [object.material].flat()) {
        mat.map?.dispose()
        mat.dispose()
      }
    })
    void Promise.all(models.map(async name => {
      const { scene: model } = await loader.loadAsync(name + '.glb')
      if (disposed) release(model)
      return model
    })).then(([car, cone, tree, rock]) => {
      if (disposed) return
      function place(model: Group, width: number, x: number, z: number, turn: number, tint?: string) {
        const object = model.clone()
        const box = new Box3().setFromObject(object)
        const extent = box.getSize(new Vector3())
        object.scale.multiplyScalar(width / Math.max(extent.x, extent.z))
        object.rotation.y += turn
        const bounds = new Box3().setFromObject(object)
        const center = bounds.getCenter(new Vector3())
        object.position.add(new Vector3(x - center.x, .045 - bounds.min.y, z - center.z))
        object.traverse(child => {
          if (!(child instanceof Mesh)) return
          child.castShadow = true
          child.receiveShadow = true
          if (tint) {
            const mat = child.material as MeshStandardMaterial
            mat.metalness = 0
            mat.color = new Color(mat.name.includes('wood') ? '#682039' : tint)
          }
        })
        platform.add(object)
      }
      place(car, 4.25, .1, .62, -.42)
      place(cone, .52, -2.5, .1, .13)
      place(cone, .46, -2.2, 1.65, .53)
      place(tree, .629, .05, -2.6, .35, '#512b4c')
      place(tree, .7, 1.46, -2.28, -.34, '#512b4c')
      place(tree, .8, -1.21, -2.46, .7, '#512b4c')
      place(rock, 1.08, -1.82, -1.82, .73, '#9b475b')
      place(rock, .72, 2.38, -1.54, -.7, '#9b475b')
      ready = true
      queue()
    }).catch(() => { /* The gameplay screenshot remains visible if WebGL assets fail. */ })

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      size.disconnect()
      window.removeEventListener('scroll', queue)
      reduced.removeEventListener('change', queue)
      release(platform)
      light.shadow.dispose()
      renderer.dispose()
    }
  }, [])

  return <canvas aria-hidden="true" ref={canvas} />
}

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

export function createHeroScene(canvas) {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
    render.setPixelRatio(Math.min(devicePixelRatio, 2));
    render.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(0, 0, 8)

    scene.add(new THREE.AmbientLight(0xb8d7d0, 0.75))
    const keyLight = new THREE.PointLight(0x6bf5c2, 35, 18)
    keyLight.position.set(4, 3, 5)
    scene.add(keyLight)

    const rimLight = new THREE.PointLight(0xffb86b, 25, 15)
    rimLight.position.set(-4, -2, 3)
    scene.add(rimLight)

    const texture = new THREE.TextureLoader().load('/assets/textures/technical-grid.png')
    texture.colorSpace = THREESRGBColorSpace
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(2, 2)

    const group = new THREE.Group()
    group.position.x = 2.2
    scene.add(group)

    const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.25, 1),
        new THREE.MeshStandardMaterial({
            color: 0x89ffe0, metalness: 0.78, roughness: 0.2, map: texture
        })
    )
    core.userData.interactive = true
    group.add(core)

    const ring = new THREE.mesh(
        new THREE.TorusGeometry(2.05, 0.045, 12, 120),
        new THREE.MeshStandardMaterial({color: 0xffb86b, metalness: 0.7, roughness: 0.3})
    )
    ring.rotation.set(1.05, 0.25, 0)
    group.add(ring)

    const cubePivot = new THREE.Group()
    group.add(cubePivot)
    const cube = new THREE.Mesh(
        new THREE.BoxGeometry( 0.55, 0.55, 0.55, 3, 3, 3 ),
        new THREE.MeshPhysicalMaterial({
            color: 0x9db8ff,
            transmission: 0.25,
            transparent: true,
            opacity: 0.9,
            metalness: 0.35,
            roughness: 0.12
        })
    )
    cube.position.x = 2.65
    cubePivot.add(cube)
}
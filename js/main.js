import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';


const heroCanvas = document.getElementById("hero-canvas")

if (heroCanvas) {
    createHeroScene(heroCanvas)
}


export function createHeroScene(canvas) {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace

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
    texture.colorSpace = THREE.SRGBColorSpace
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

    const ring = new THREE.Mesh(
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

    const particleCount = innerWidth < 700 ? 300 : 800
    const positions = new Float32Array(particleCount * 3)
    for (let i = 0; i < positions.length; i+=3) {
        positions[i] = (Math.random() - 0.5) * 14
        positions[i + 1] = (Math.random() - 0.5) * 9
        positions[i + 2] = (Math.random() - 0.5) * 8
    }
    const particleGeometry = new THREE.BufferGeometry()
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const particles = new THREE.Points(
        particleGeometry,
        new THREE.PointsMaterial({ color: 0x6bf5c2, size: 0.018, transparent: true, opacity: 0.55 })
    )
    scene.add(particles)

    const pointer = new THREE.Vector2(0, 0)
    const raycaster = new THREE.Raycaster()
    let hovered = false
    let scrollProgress = 0

    function onPointerMove(event) {
        pointer.x = (event.clientX / window.innerWidth) * 2 - 1
        pointer.y = (event.clientY / window.innerWidth) * 2 + 1
    }

    function onScroll() {
        scrollProgress = Math.min((window.scrollY / window.innerHeight, 2))
    }
    function onClick() {
        if (hovered) {
            document.dispatchEvent(new CustomEvent('core-selected'))
        }
    
    }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('scroll', onScroll, { passive: true })
    canvas.addEventListener('click', onClick)

    function resize() {
        const {clientHeight, clientWidth} = canvas
        renderer.setSize(clientWidth, clientHeight, false)
        camera.aspect = clientWidth / clientHeight
        camera.updateProjectionMatrix()
    }

    const clock = new THREE.Clock()
    let frameId

    function render() {
        resize()
        const time = clock.getElapsedTime()
        const speed = reducedMotion ? 0 : 1

        core.rotation.y = time * 0.18 * speed
        core.rotation.x = time * 0.09 * speed
        ring.rotation.z = time * 0.11 * speed
        cubePivot.rotation.y = time * 0.35 * speed
        cube.rotation.x = cube.rotation.y = time * 0.45 * speed
        particles.rotation.y = time * 0.015 * speed

        const targetX = pointer.x * 0.22
        const targetY = (pointer.y * 0.13) - (scrollProgress * 0.3)
        camera.position.x += (targetX - camera.position.x) * 0.025
        camera.position.y +=  (targetY - camera.position.y) * 0.025

        group.rotation.y +=  ((pointer.x * 0.12) - group.rotation.y) * 0.035
        group.rotation.y +=  ((-scrollProgress * 0.65) - group.position.y) * 0.035
        camera.lookAt(0, 0, 0)

        raycaster.setFromCamera(pointer, camera)
        hovered = raycaster.intersectObject(core).length > 0
        core.material.emissive.setHex(hovered ? 0x164f3e : 0x000000)
        canvas.style.cursor = hovered ? 'pointer' : 'default'

        renderer.render(scene, camera)
        frameId = requestAnimationFrame(render)
    }
    render()

    return function destroy() {
        cancelAnimationFrame(frameId)
        removeEventListener('pointermove', onPointerMove)
        removeEventListener('scroll', onScroll)
        canvas.removeEventListener('click', onClick)

        scene.traverse((object) => {
            object.geometry?.dispose()

            if (object.material) {
                const materials = Array.isArray(object.material) ? object.material : [object.material]
                materials.forEach((material) => material.dispose())
            }
        })

        texture.dispose()
        renderer.dispose()
    }
}

function initializeRevealOnScroll() {
    const reveals = document.querySelectorAll('.reveal')

    if (!(reveals.length)) {
        return
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible')
                obs.unobserve(entry.target)
            }
        })
    }, {
        threshold: 0.18
    })

    reveals.forEach(el => observer.observe(el))
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeRevealOnScroll)
} else {
    initializeRevealOnScroll()
}
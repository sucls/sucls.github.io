/**
 * ============================================================
 *  3D 粒子星云背景 —— Three.js 实现
 *  深空科幻风的视觉核心：缓慢旋转的粒子云 + 鼠标视差
 *  可在 config.js 中通过 ANIMATION.particles3d 关闭
 * ============================================================
 */
(function initBackground() {
  const cfg = window.CONFIG;
  if (!cfg || !cfg.ANIMATION.particles3d || typeof THREE === 'undefined') return;

  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  let scene, camera, renderer, particles, material, mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;

  function init() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 75;

    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // 粒子几何体
    const particleCount = 900;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color(cfg.THEME.accent);
    const color2 = new THREE.Color(cfg.THEME.accent2);
    const color3 = new THREE.Color(cfg.THEME.accent3);

    for (let i = 0; i < particleCount; i++) {
      // 在球状空间中分布粒子
      const radius = 22 + Math.random() * 33;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      // 随机分配三种主题色
      const rand = Math.random();
      const color = rand < 0.5 ? color1 : (rand < 0.8 ? color2 : color3);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    material = new THREE.PointsMaterial({
      size: 0.38,
      vertexColors: true,
      transparent: true,
      opacity: 0.45,
      blending: THREE.NormalBlending,
      depthWrite: false,
      sizeAttenuation: true
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // 按当前主题设置粒子颜色与强度
    if (window.updateThemeColors) {
      window.updateThemeColors(document.body.classList.contains('light-mode'));
    }

    // 事件监听
    window.addEventListener('resize', onResize);
    document.addEventListener('mousemove', onMouseMove);

    animate();
  }

  // 主题切换时同步粒子颜色：明色主题降低亮度并使用普通混合，避免白底泛白
  window.updateThemeColors = function updateThemeColors(isLight) {
    if (!particles || !material) return;
    const styles = getComputedStyle(document.body);
    const readVar = (name, fallback) => (styles.getPropertyValue(name) || '').trim() || fallback;
    const palette = [
      new THREE.Color(readVar('--accent', cfg.THEME.accent)),
      new THREE.Color(readVar('--accent2', cfg.THEME.accent2)),
      new THREE.Color(readVar('--accent3', cfg.THEME.accent3))
    ];

    const attribute = particles.geometry.getAttribute('color');
    for (let i = 0; i < attribute.count; i++) {
      const color = palette[i % palette.length];
      attribute.setXYZ(i, color.r, color.g, color.b);
    }
    attribute.needsUpdate = true;

    material.opacity = isLight ? 0.22 : 0.45;
    material.size = isLight ? 0.3 : 0.38;
    material.blending = THREE.NormalBlending;
    material.needsUpdate = true;
  };

  function onMouseMove(e) {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function animate() {
    requestAnimationFrame(animate);

    // 粒子云缓慢自转
    particles.rotation.y += 0.0006;
    particles.rotation.x += 0.0002;

    // 鼠标视差
    targetX = mouseX * 3;
    targetY = mouseY * 3;
    camera.position.x += (targetX - camera.position.x) * 0.03;
    camera.position.y += (targetY - camera.position.y) * 0.03;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  // 页面隐藏时暂停渲染，节省资源
  document.addEventListener('visibilitychange', () => {
    // requestAnimationFrame 会自动在后台降频，此处无需额外处理
  });

  init();
})();

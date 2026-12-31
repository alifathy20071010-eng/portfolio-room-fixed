(async () => {
  if (!window.THREE) { location.replace('classic.html'); return; }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { location.replace('classic.html'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x000000, 10, 26);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  const narrow = innerWidth < innerHeight;
  const ambient = new THREE.AmbientLight(0xffffff, 0.12);
  const torch = new THREE.SpotLight(0xf3f1ec, 1.8, 30, 0.42, 0.55, 1);
  scene.add(ambient, torch, torch.target);
  const loader = new THREE.TextureLoader();
  const clickable = [];

  function panel(map, w, h, x, y, z, extra = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshPhongMaterial({ map, emissiveMap: map, emissive: 0x222222, ...extra }));
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  }
  function text(lines, w, h) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = Math.round(1024 * h / w);
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => {
      let size = c.height / lines.length * 0.9;
      g.font = `${size}px Anton, Impact, sans-serif`;
      size *= Math.min(1, 980 / g.measureText(l).width);
      g.font = `${size}px Anton, Impact, sans-serif`;
      g.fillText(l, 512, c.height / lines.length * (i + 0.5));
    });
    return new THREE.CanvasTexture(c);
  }

  await document.fonts.load('100px Anton').catch(() => {});
  const doc = new DOMParser().parseFromString(await (await fetch('classic.html')).text(), 'text/html');
  const projects = Array.from(doc.querySelectorAll('.rail .pcard')).map(a => ({
    url: a.getAttribute('href'), name: a.querySelector('h3').textContent.trim(), img: a.querySelector('img').getAttribute('src')
  }));

  /* entrance: photo and name behind a door */
  panel(text(['ALI', 'FATHY'], 3, 3), 3, 3, narrow ? 0 : -1.6, narrow ? 1.3 : 0, -2.5, { transparent: true });
  panel(loader.load('assets/img/ali-cut.png'), 2.2, 3.6, narrow ? 0 : 1.7, narrow ? -1.2 : -0.2, -2, { transparent: true });
  const doors = [-1, 1].map(s => {
    const hinge = new THREE.Group();
    hinge.position.set(s * 4, 0, 3);
    const door = new THREE.Mesh(new THREE.BoxGeometry(4, 9, 0.15), new THREE.MeshPhongMaterial({ color: 0x3a2a22 }));
    door.position.x = -s * 2;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.12), new THREE.MeshPhongMaterial({ color: 0xd9b45b, shininess: 90 }));
    knob.position.set(-s * 3.6, 0, 0.18);
    hinge.add(door, knob);
    scene.add(hinge);
    return { hinge, s };
  });

  /* floating project screens, left and right */
  const screens = projects.map((p, i) => {
    const side = i % 2 ? 1 : -1;
    const k = narrow ? 0.65 : 1;
    const m = panel(loader.load(p.img), 3.6 * k, 2.25 * k, side * (narrow ? 0.6 : 2.5), 0, -9 - i * 5.5);
    m.rotation.y = -side * 0.35;
    m.userData.url = p.url;
    const label = new THREE.Mesh(new THREE.PlaneGeometry(3 * k, 0.5 * k),
      new THREE.MeshBasicMaterial({ map: text([p.name.toUpperCase()], 3, 0.5), transparent: true }));
    label.position.y = -1.5 * k;
    m.add(label);
    clickable.push(m);
    return m;
  });

  /* Madarek at the end of the corridor */
  const endZ = -9 - projects.length * 5.5 - 4;
  const w = narrow ? 3.4 : 7;
  const mad = panel(loader.load('assets/img/madarek.jpg'), w, w * 0.6, 0, -0.2, endZ);
  mad.userData.url = doc.querySelector('.card-hero').getAttribute('href');
  clickable.push(mad);
  panel(text(['MADAREK'], 4, 1), narrow ? 3 : 4, narrow ? 0.75 : 1, 0, w * 0.3 + 0.6, endZ, { transparent: true });

  /* floor and ceiling */
  [-3.2, 4.2].forEach(y => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(14, 110, 60, 200), new THREE.MeshPhongMaterial({ color: 0x1b1b20 }));
    f.rotation.x = y < 0 ? -Math.PI / 2 : Math.PI / 2;
    f.position.set(0, y, -45);
    scene.add(f);
  });

  /* colour buttons */
  const bar = document.getElementById('bar');
  ['#ff2430', '#2f7bff', '#f3f1ec'].forEach((c, i) => {
    const b = document.createElement('button');
    b.style.setProperty('--b', c);
    b.setAttribute('aria-label', ['Red', 'Blue', 'White'][i]);
    b.onclick = () => { torch.color.set(c); document.documentElement.style.setProperty('--c', c); };
    bar.appendChild(b);
  });
  let lit = false;
  document.getElementById('lights').onclick = e => { lit = !lit; e.target.textContent = lit ? 'Lights off' : 'Lights on'; };

  const pointer = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  const aim = e => pointer.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
  const hit = () => { ray.setFromCamera(pointer, camera); return ray.intersectObjects(clickable)[0]; };
  addEventListener('pointermove', aim);
  renderer.domElement.addEventListener('click', e => { aim(e); const h = hit(); if (h) location.href = h.object.userData.url; });
  const resize = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize);
  resize();

  let z = 9;
  renderer.setAnimationLoop(t => {
    const p = Math.min(1, scrollY / Math.max(1, document.body.scrollHeight - innerHeight));
    z += (9 + (endZ + (narrow ? 7 : 6) - 9) * p - z) * 0.08;
    camera.position.z = z;
    const open = Math.min(1, p / 0.1);
    doors.forEach(d => { d.hinge.rotation.y = d.s * open * 1.7; });
    torch.position.set(0, 0.4, z);
    torch.target.position.set(pointer.x * 4 * Math.max(0.5, camera.aspect / 1.6), pointer.y * 3, z - 6);
    const h = hit();
    renderer.domElement.style.cursor = h ? 'pointer' : 'default';
    screens.forEach((m, i) => {
      m.position.y = Math.sin(t / 900 + i) * 0.18;
      m.material.emissive.setScalar(h && h.object === m ? 0.6 : 0.13);
    });
    ambient.intensity += ((lit ? 0.9 : 0.12) - ambient.intensity) * 0.06;
    document.getElementById('end').style.display = p > 0.93 ? 'flex' : 'none';
    document.getElementById('hint').style.opacity = p > 0.03 ? 0 : 0.7;
    renderer.render(scene, camera);
  });
})().catch(() => location.replace('classic.html'));

const canvas = document.getElementById("globe");
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
camera.position.set(0, 0, 3.4);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true
});

renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

const group = new THREE.Group();
scene.add(group);

scene.add(new THREE.AmbientLight(0x6688bb, 1.5));

const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(5, 3, 5);
scene.add(sun);

const texture = new THREE.TextureLoader().load(
  "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg"
);

const earth = new THREE.Mesh(
  new THREE.SphereGeometry(1, 64, 64),
  new THREE.MeshPhongMaterial({ map: texture })
);

group.add(earth);

const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.035, 64, 64),
  new THREE.MeshBasicMaterial({
    color: 0x258bff,
    transparent: true,
    opacity: 0.12,
    side: THREE.BackSide
  })
);

group.add(atmosphere);

const satellites = [];
const satelliteGroup = new THREE.Group();
group.add(satelliteGroup);

function createSatellite() {
  const sat = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.035, 0.045),
    new THREE.MeshStandardMaterial({
      color: 0xc2d4df,
      metalness: 0.8,
      roughness: 0.25
    })
  );

  sat.add(body);

  for (const side of [-1, 1]) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.105, 0.008, 0.045),
      new THREE.MeshStandardMaterial({
        color: 0x2875a4,
        metalness: 0.6
      })
    );

    panel.position.x = side * 0.068;
    sat.add(panel);
  }

  const antenna = new THREE.Mesh(
    new THREE.ConeGeometry(0.012, 0.04, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );

  antenna.position.y = 0.035;
  sat.add(antenna);

  return sat;
}

for (let i = 0; i < 180; i++) {
  const sat = createSatellite();

  sat.userData = {
    orbit: 1.15 + (i % 6) * 0.105,
    angle: Math.random() * Math.PI * 2,
    speed: 0.0004 + Math.random() * 0.0015,
    tilt: (Math.random() - 0.5) * 1.3
  };

  satelliteGroup.add(sat);
  satellites.push(sat);
}

const orbitMaterial = new THREE.MeshBasicMaterial({
  color: 0x267ba7,
  transparent: true,
  opacity: 0.2
});

for (let i = 0; i < 6; i++) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.15 + i * 0.105, 0.0015, 4, 180),
    orbitMaterial
  );

  ring.rotation.x = Math.random() * 1.2;
  ring.rotation.y = Math.random() * 1.2;
  group.add(ring);
}

function resize() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

window.addEventListener("resize", resize);
resize();

let mode = "normal";

function animate() {
  requestAnimationFrame(animate);

  earth.rotation.y += 0.0006;

  satellites.forEach(sat => {
    const d = sat.userData;
    d.angle += d.speed;

    sat.position.set(
      Math.cos(d.angle) * d.orbit,
      Math.sin(d.angle) * d.orbit * Math.sin(d.tilt),
      Math.sin(d.angle) * d.orbit * Math.cos(d.tilt)
    );

    sat.lookAt(0, 0, 0);
    sat.scale.setScalar(mode === "full" ? 0.65 : 1);
  });

  renderer.render(scene, camera);
}

animate();

let deviceCount = 0;

function log(message) {
  const box = document.getElementById("log");
  box.innerHTML += new Date().toLocaleTimeString() +
    " • " + message + "<br>";
  box.scrollTop = box.scrollHeight;
}

function addDevice() {
  const field = document.getElementById("device");
  const value = field.value.trim();

  if (!value) {
    alert("Enter a  identifier first.");
    return;
  }

  deviceCount++;

  document.getElementById("devices").textContent =
    String(deviceCount).padStart(2, "0");

  log("Demo device added: " + value);
  field.value = "";

  alert(" device successfully added.");
}

function setMode(value) {
  mode = value;

  const names = {
    normal: "NORMAL ORBIT",
    half: "HALFWAY CANCELLATION",
    full: "FULL CANCELLATION"
  };

  document.getElementById("mode").textContent = names[value];

  document.getElementById("state").textContent =
    value === "normal" ? "ACTIVE" : "VISUAL EFFECT";

  document.getElementById("signal").textContent =
    value === "normal" ? "98%" : value === "half" ? "50%" : "00%";

  document.getElementById("alert").textContent =
    value === "normal"
      ? " visuals restored."
      : " DEVICE STATUS: NAVIGATION VISUAL EFFECT";

  log(names[value] + " visual effect activated.");
}

let remaining = 1800;
let interval = null;

function showTime() {
  document.getElementById("timer").textContent =
    String(Math.floor(remaining / 60)).padStart(2, "0") +
    ":" +
    String(remaining % 60).padStart(2, "0");
}

function startTimer() {
  if (interval) return;

  interval = setInterval(() => {
    if (remaining > 0) {
      remaining--;
      showTime();
    } else {
      pauseTimer();
    }
  }, 1000);

  log("Simulation timer started.");
}

function pauseTimer() {
  clearInterval(interval);
  interval = null;
  log("Timer paused.");
}

function resetTimer() {
  pauseTimer();
  remaining = 1800;
  showTime();
  log("Timer reset.");
}

showTime();

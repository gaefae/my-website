/*
 * three-customiser.js
 *
 * This script powers the 3D customiser for the Pok inhaler prototype.
 * It creates a simple 3D representation of an inhaler consisting of a main
 * body, a cap and a label. Users can change colours for each part and
 * select a finish (metallic, matte or wood) which adjusts material
 * properties. This implementation uses Three.js and OrbitControls loaded
 * from a CDN on the page.
 */

// Immediately execute once DOM and scripts are ready
(() => {
  // If Three.js is not available (e.g. offline or scripts failed to load), exit early.
  if (typeof THREE === 'undefined' || typeof THREE.OrbitControls === 'undefined') {
    console.warn('Three.js or OrbitControls is not loaded. 3D customiser will not initialise.');
    return;
  }
  // Grab references to UI elements. These IDs correspond to the select and
  // colour input elements defined in customize-3d.html. If you modify the
  // HTML element IDs, be sure to update them here accordingly.
  const finishSelect = document.getElementById('material-select');
  const bodyColorPicker = document.getElementById('body-color');
  const capColorPicker = document.getElementById('cap-color');
  const labelColorPicker = document.getElementById('label-color');
  const container = document.getElementById('three-container');

  // Set up the Three.js scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf8f5fa);
  // Add camera
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 1.5, 4);

  // Renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  // Orbit controls for user interaction
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minPolarAngle = Math.PI / 4; // limit camera angles
  controls.maxPolarAngle = Math.PI - Math.PI / 4;

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambientLight);
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.7);
  directionalLight.position.set(5, 10, 7);
  scene.add(directionalLight);

  // Materials for each part. We'll reuse the same base material and tweak its
  // properties per finish selection to avoid recreating meshes.
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x8e75a6 });
  const capMaterial = new THREE.MeshStandardMaterial({ color: 0x8e75a6 });
  const labelMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });

  // Geometry definitions
  const bodyGeometry = new THREE.CylinderGeometry(0.5, 0.5, 2.0, 64);
  const capGeometry = new THREE.CylinderGeometry(0.55, 0.55, 0.4, 64);
  // Plane geometry for label: width matches circumference portion, height small
  const labelGeometry = new THREE.PlaneGeometry(1.0, 0.6);

  // Create mesh objects
  const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
  const capMesh = new THREE.Mesh(capGeometry, capMaterial);
  const labelMesh = new THREE.Mesh(labelGeometry, labelMaterial);

  // Position parts relative to each other
  bodyMesh.position.y = 0; // centre at origin
  capMesh.position.y = 1.2; // sits on top of body
  labelMesh.position.set(0, 0, 0.51); // slightly above body surface
  labelMesh.rotation.y = 0; // face front

  scene.add(bodyMesh);
  scene.add(capMesh);
  scene.add(labelMesh);

  // Function to update material properties based on finish
  function updateFinish(finish) {
    let metalness, roughness;
    if (finish === 'metallic') {
      metalness = 1.0;
      roughness = 0.2;
    } else if (finish === 'wood') {
      // For wood, use moderate roughness and low metalness
      metalness = 0.0;
      roughness = 0.7;
    } else {
      // matte default
      metalness = 0.0;
      roughness = 0.8;
    }
    [bodyMaterial, capMaterial, labelMaterial].forEach(mat => {
      mat.metalness = metalness;
      mat.roughness = roughness;
    });
  }

  // Initial finish update
  updateFinish(finishSelect.value);

  // Update the color of a material when colour picker changes
  function handleColourChange(event, material) {
    const colour = event.target.value;
    material.color.set(colour);
  }

  // Event listeners for colour pickers
  bodyColorPicker.addEventListener('input', e => handleColourChange(e, bodyMaterial));
  capColorPicker.addEventListener('input', e => handleColourChange(e, capMaterial));
  labelColorPicker.addEventListener('input', e => handleColourChange(e, labelMaterial));

  // Event listener for finish selection
  finishSelect.addEventListener('change', e => updateFinish(e.target.value));

  // Handle window resize to keep aspect ratio
  window.addEventListener('resize', () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });

  // Render loop
  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
})();
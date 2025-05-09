// DOM elements
const canvas = document.getElementById('simulationCanvas');
const ctx = canvas.getContext('2d');

// Input elements
const mass1Input = document.getElementById('mass1');
const mass2Input = document.getElementById('mass2');
const velocity1Input = document.getElementById('velocity1');
const velocity2Input = document.getElementById('velocity2');
const velocity1Slider = document.getElementById('velocity1Slider');
const velocity2Slider = document.getElementById('velocity2Slider');

// Button elements
const startButton = document.getElementById('startButton');
const pauseButton = document.getElementById('pauseButton');
const resetButton = document.getElementById('resetButton');
const toggleSoundButton = document.getElementById('toggleSound');

// Stats elements
const timeValue = document.getElementById('timeValue');
const collisionValue = document.getElementById('collisionValue');
const mass1Value = document.getElementById('mass1Value');
const mass2Value = document.getElementById('mass2Value');
const velocity1Value = document.getElementById('velocity1Value');
const velocity2Value = document.getElementById('velocity2Value');
const energy1Value = document.getElementById('energy1Value');
const energy2Value = document.getElementById('energy2Value');
const totalEnergyValue = document.getElementById('totalEnergyValue');
const totalMomentumValue = document.getElementById('totalMomentumValue');
const conservationBar = document.getElementById('conservationBar');
const collisionsList = document.getElementById('collisionsList');

// Audio elements
let hitSound = new Audio();
hitSound.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAzMzMzMzMzM///' // Simplified sound
let isMuted = false;

// Simulation state
let blocks = [
    { 
        id: 1, 
        mass: 1, 
        velocity: 0, 
        position: 1, 
        width: 0.4, 
        height: 0.4,
        color: "#4169E1", // Blue
        velocityHistory: []
    },
    { 
        id: 2, 
        mass: 1, 
        velocity: 0, 
        position: 4, 
        width: 0.8, 
        height: 0.8,
        color: "#DC143C", // Red
        velocityHistory: []
    }
];

let isRunning = false;
let isPaused = false;
let time = 0;
let collisionCount = 0;
let collisionHistory = [];
let kineticEnergy = 0;
let momentum = 0;
let energyHistory = [];
let momentumHistory = [];
let lastTime = 0;
let animationId = null;

// Initialize the simulation
function init() {
    // Set canvas size
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Set up input event listeners
    mass1Input.addEventListener('change', updateMass1);
    mass2Input.addEventListener('change', updateMass2);
    velocity1Input.addEventListener('input', updateVelocity1);
    velocity2Input.addEventListener('input', updateVelocity2);
    velocity1Slider.addEventListener('input', updateVelocity1Slider);
    velocity2Slider.addEventListener('input', updateVelocity2Slider);
    
    // Set up button event listeners
    startButton.addEventListener('click', startSimulation);
    pauseButton.addEventListener('click', togglePause);
    resetButton.addEventListener('click', resetSimulation);
    toggleSoundButton.addEventListener('click', toggleSound);
    
    // Set up keyboard controls
    window.addEventListener('keydown', handleKeyDown);
    
    // Initial render
    render();
    updateStats();
}

// Resize canvas to fit parent container
function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    render();
}

// Update mass of block 1
function updateMass1() {
    let mass = parseFloat(mass1Input.value);
    if (isNaN(mass) || mass <= 0) {
        mass = 1;
        mass1Input.value = "1";
    }
    blocks[0].mass = mass;
    updateStats();
}

// Update mass of block 2
function updateMass2() {
    let mass = parseFloat(mass2Input.value);
    if (isNaN(mass) || mass <= 0) {
        mass = 1;
        mass2Input.value = "1";
    }
    blocks[1].mass = mass;
    updateStats();
}

// Update velocity of block 1 from input field
function updateVelocity1() {
    let velocity = parseFloat(velocity1Input.value);
    if (isNaN(velocity)) {
        velocity = 0;
        velocity1Input.value = "0";
    }
    blocks[0].velocity = velocity;
    velocity1Slider.value = velocity;
    updateStats();
}

// Update velocity of block 2 from input field
function updateVelocity2() {
    let velocity = parseFloat(velocity2Input.value);
    if (isNaN(velocity)) {
        velocity = 0;
        velocity2Input.value = "0";
    }
    blocks[1].velocity = velocity;
    velocity2Slider.value = velocity;
    updateStats();
}

// Update velocity of block 1 from slider
function updateVelocity1Slider() {
    let velocity = parseFloat(velocity1Slider.value);
    blocks[0].velocity = velocity;
    velocity1Input.value = velocity;
    updateStats();
}

// Update velocity of block 2 from slider
function updateVelocity2Slider() {
    let velocity = parseFloat(velocity2Slider.value);
    blocks[1].velocity = velocity;
    velocity2Input.value = velocity;
    updateStats();
}

// Start the simulation
function startSimulation() {
    if (isRunning) return;
    
    // Update UI
    startButton.disabled = true;
    pauseButton.disabled = false;
    resetButton.disabled = false;
    mass1Input.disabled = true;
    mass2Input.disabled = true;
    velocity1Input.disabled = true;
    velocity2Input.disabled = true;
    velocity1Slider.disabled = true;
    velocity2Slider.disabled = true;
    
    // Reset simulation state
    isRunning = true;
    isPaused = false;
    time = 0;
    collisionCount = 0;
    collisionHistory = [];
    
    // Reset block positions
    blocks[0].position = 1;
    blocks[1].position = 4;
    blocks[0].velocityHistory = [];
    blocks[1].velocityHistory = [];
    
    // Calculate initial energy and momentum
    kineticEnergy = calculateTotalKineticEnergy(blocks);
    momentum = calculateTotalMomentum(blocks);
    energyHistory = [{ time: 0, energy: kineticEnergy }];
    momentumHistory = [{ time: 0, momentum }];
    
    // Start animation loop
    lastTime = performance.now();
    animationId = requestAnimationFrame(update);
    
    updateStats();
}

// Toggle pause state
function togglePause() {
    isPaused = !isPaused;
    pauseButton.textContent = isPaused ? "Resume" : "Pause";
    
    if (!isPaused) {
        lastTime = performance.now();
        animationId = requestAnimationFrame(update);
    }
}

// Reset the simulation
function resetSimulation() {
    // Cancel animation
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    // Reset UI
    startButton.disabled = false;
    pauseButton.disabled = true;
    resetButton.disabled = true;
    pauseButton.textContent = "Pause";
    mass1Input.disabled = false;
    mass2Input.disabled = false;
    velocity1Input.disabled = false;
    velocity2Input.disabled = false;
    velocity1Slider.disabled = false;
    velocity2Slider.disabled = false;
    
    // Reset simulation state
    isRunning = false;
    isPaused = false;
    time = 0;
    collisionCount = 0;
    collisionHistory = [];
    
    // Reset blocks
    blocks[0].position = 1;
    blocks[1].position = 4;
    blocks[0].velocityHistory = [];
    blocks[1].velocityHistory = [];
    
    // Reset energy and momentum
    kineticEnergy = calculateTotalKineticEnergy(blocks);
    momentum = calculateTotalMomentum(blocks);
    energyHistory = [];
    momentumHistory = [];
    
    // Update display
    render();
    updateStats();
    updateCollisionHistory();
}

// Toggle sound
function toggleSound() {
    isMuted = !isMuted;
    toggleSoundButton.textContent = isMuted ? "🔈" : "🔊";
}

// Handle key presses
function handleKeyDown(e) {
    if (e.key === 'm' || e.key === 'M') {
        toggleSound();
    } else if (e.key === 'r' || e.key === 'R') {
        resetSimulation();
    }
}

// Play hit sound
function playHitSound() {
    if (isMuted) {
        console.log("Hit sound skipped (muted)");
        return;
    }
    
    // Clone and play sound to allow overlapping sounds
    const sound = hitSound.cloneNode();
    sound.volume = 0.3;
    sound.play().catch(err => console.log("Audio play error:", err));
}

// Main update loop
function update(timestamp) {
    if (!isRunning || isPaused) return;
    
    // Calculate time delta
    const deltaTime = Math.min(0.1, (timestamp - lastTime) / 1000); // Convert to seconds, cap at 0.1s
    lastTime = timestamp;
    
    // Update time
    time += deltaTime;
    
    // Previous collision count to detect new collisions
    const prevCollisionCount = collisionCount;
    
    // Get blocks
    let [block1, block2] = blocks;
    
    // Update positions
    block1 = updateBlockPosition(block1, deltaTime);
    block2 = updateBlockPosition(block2, deltaTime);
    
    // Check left wall collision for block1
    if (checkLeftWallCollision(block1)) {
        block1.velocity *= -1;
        block1.position = 0; // Ensure block is at wall
        collisionCount++;
        collisionHistory.push({
            count: collisionCount,
            block1Velocity: block1.velocity,
            block2Velocity: block2.velocity,
            time: time
        });
        console.log(`Collision #${collisionCount} - Wall Left`);
        console.log(`Block 1 velocity: ${block1.velocity.toFixed(6)}`);
        console.log(`Block 2 velocity: ${block2.velocity.toFixed(6)}`);
    }
    
    // Check right wall collision for block2
    if (checkRightWallCollision(block2)) {
        block2.velocity *= -1;
        block2.position = SIMULATION_WIDTH - block2.width; // Ensure block is at wall
        collisionCount++;
        collisionHistory.push({
            count: collisionCount,
            block1Velocity: block1.velocity,
            block2Velocity: block2.velocity,
            time: time
        });
        console.log(`Collision #${collisionCount} - Wall Right`);
        console.log(`Block 1 velocity: ${block1.velocity.toFixed(6)}`);
        console.log(`Block 2 velocity: ${block2.velocity.toFixed(6)}`);
    }
    
    // Check block-to-block collision
    if (checkBlockCollision(block1, block2)) {
        // Calculate new velocities
        const [v1, v2] = calculateElasticCollision(block1, block2);
        block1.velocity = v1;
        block2.velocity = v2;
        
        // Fix position overlap
        const [pos1, pos2] = fixOverlap(block1, block2);
        block1.position = pos1;
        block2.position = pos2;
        
        collisionCount++;
        collisionHistory.push({
            count: collisionCount,
            block1Velocity: block1.velocity,
            block2Velocity: block2.velocity,
            time: time
        });
        
        console.log(`Collision #${collisionCount} - Block-Block`);
        console.log(`Block 1 velocity: ${block1.velocity.toFixed(6)}`);
        console.log(`Block 2 velocity: ${block2.velocity.toFixed(6)}`);
    }
    
    // Update velocity history if there was a collision
    if (collisionCount > prevCollisionCount) {
        playHitSound();
        
        // Add current velocity to history
        if (!block1.velocityHistory) block1.velocityHistory = [];
        if (!block2.velocityHistory) block2.velocityHistory = [];
        
        block1.velocityHistory.push(block1.velocity);
        block2.velocityHistory.push(block2.velocity);
        
        // Keep only the last 5 velocities
        if (block1.velocityHistory.length > 5) {
            block1.velocityHistory = block1.velocityHistory.slice(-5);
        }
        if (block2.velocityHistory.length > 5) {
            block2.velocityHistory = block2.velocityHistory.slice(-5);
        }
    }
    
    // Update blocks
    blocks = [block1, block2];
    
    // Calculate energy and momentum
    kineticEnergy = calculateTotalKineticEnergy(blocks);
    momentum = calculateTotalMomentum(blocks);
    
    // Update history (only store a sample of points to avoid too much data)
    if (Math.floor(time * 10) > Math.floor((time - deltaTime) * 10) || collisionCount > prevCollisionCount) {
        energyHistory.push({ time, energy: kineticEnergy });
        momentumHistory.push({ time, momentum });
        
        // Limit history to 100 points
        if (energyHistory.length > 100) energyHistory.shift();
        if (momentumHistory.length > 100) momentumHistory.shift();
    }
    
    // Update display
    render();
    updateStats();
    
    // If collision count changed, update collision history
    if (collisionCount > prevCollisionCount) {
        updateCollisionHistory();
    }
    
    // Continue animation loop
    animationId = requestAnimationFrame(update);
}

// Render the simulation
function render() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Calculate scale and offset to center the simulation
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const pixelsPerUnit = Math.min(canvasWidth / (SIMULATION_WIDTH + 1), canvasHeight / 3);
    const offsetX = (canvasWidth - SIMULATION_WIDTH * pixelsPerUnit) / 2;
    const floorY = canvasHeight * 0.7;
    
    // Draw floor
    ctx.fillStyle = "#cccccc";
    ctx.fillRect(offsetX - pixelsPerUnit/2, floorY, (SIMULATION_WIDTH + 1) * pixelsPerUnit, 20);
    
    // Draw distance markers
    for (let i = 0; i <= SIMULATION_WIDTH; i++) {
        const x = offsetX + i * pixelsPerUnit;
        
        // Draw marker
        ctx.fillStyle = "#000000";
        ctx.fillRect(x - 1, floorY - 5, 2, 10);
        
        // Draw number
        ctx.font = "12px Arial";
        ctx.fillStyle = "#000000";
        ctx.textAlign = "center";
        ctx.fillText(i.toString(), x, floorY + 30);
    }
    
    // Draw left wall
    ctx.fillStyle = "#999999";
    ctx.fillRect(
        offsetX - WALL_THICKNESS * pixelsPerUnit / 2,
        floorY - 100,
        WALL_THICKNESS * pixelsPerUnit,
        100
    );
    
    // Draw right wall
    ctx.fillStyle = "#999999";
    ctx.fillRect(
        offsetX + SIMULATION_WIDTH * pixelsPerUnit - WALL_THICKNESS * pixelsPerUnit / 2,
        floorY - 100,
        WALL_THICKNESS * pixelsPerUnit,
        100
    );
    
    // Draw blocks
    blocks.forEach(block => {
        // Block position and dimensions
        const x = offsetX + block.position * pixelsPerUnit;
        const y = floorY - block.height * pixelsPerUnit;
        const width = block.width * pixelsPerUnit;
        const height = block.height * pixelsPerUnit;
        
        // Draw block
        ctx.fillStyle = block.color;
        ctx.fillRect(x, y, width, height);
        
        // Draw velocity label
        ctx.font = "bold 14px Arial";
        ctx.fillStyle = "#000000";
        ctx.textAlign = "center";
        ctx.fillText(
            block.velocity.toFixed(2),
            x + width / 2,
            y - 10
        );
        
        // Draw energy label
        ctx.font = "12px Arial";
        ctx.fillStyle = block.color;
        ctx.fillText(
            `E=${calculateKineticEnergy(block).toFixed(2)}`,
            x + width / 2,
            y - 30
        );
        
        // Draw velocity history
        if (block.velocityHistory && block.velocityHistory.length > 0) {
            ctx.font = "10px Arial";
            ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
            
            const historyX = x + width / 2 - (block.velocityHistory.length * 10) / 2;
            
            block.velocityHistory.forEach((velocity, index) => {
                ctx.fillText(
                    velocity.toFixed(1),
                    historyX + index * 20,
                    y - 50
                );
            });
        }
    });
}

// Update stats display
function updateStats() {
    // Update time and collision count
    timeValue.textContent = `${time.toFixed(2)}s`;
    collisionValue.textContent = collisionCount.toString();
    
    // Update block information
    mass1Value.textContent = blocks[0].mass.toFixed(2);
    mass2Value.textContent = blocks[1].mass.toFixed(2);
    velocity1Value.textContent = blocks[0].velocity.toFixed(4);
    velocity2Value.textContent = blocks[1].velocity.toFixed(4);
    
    // Update energy values
    const energy1 = calculateKineticEnergy(blocks[0]);
    const energy2 = calculateKineticEnergy(blocks[1]);
    energy1Value.textContent = energy1.toFixed(4);
    energy2Value.textContent = energy2.toFixed(4);
    
    // Update total energy and momentum
    totalEnergyValue.textContent = kineticEnergy.toFixed(4);
    totalMomentumValue.textContent = momentum.toFixed(4);
    
    // Update conservation bar
    if (energyHistory && energyHistory.length > 0) {
        const initialEnergy = energyHistory[0].energy;
        if (initialEnergy > 0) {
            const conservationPercent = Math.min(100, (100 - Math.abs((kineticEnergy / initialEnergy - 1) * 100)));
            conservationBar.style.width = `${conservationPercent}%`;
        } else {
            conservationBar.style.width = "100%";
        }
    } else {
        conservationBar.style.width = "100%";
    }
}

// Update collision history display
function updateCollisionHistory() {
    // Clear current list
    collisionsList.innerHTML = '';
    
    // If no collisions, show message
    if (collisionHistory.length === 0) {
        collisionsList.innerHTML = '<div class="no-collisions">No collisions yet</div>';
        return;
    }
    
    // Show only the most recent 10 collisions
    const recentCollisions = collisionHistory.slice(-10).reverse();
    
    // Add collision cards
    recentCollisions.forEach(collision => {
        const card = document.createElement('div');
        card.className = 'collision-card';
        
        const title = document.createElement('div');
        title.className = 'collision-card-title';
        title.textContent = `Collision #${collision.count}`;
        
        const details = document.createElement('div');
        details.className = 'collision-detail';
        
        details.innerHTML = `
            <div>Block 1:</div>
            <div>${collision.block1Velocity.toFixed(4)}</div>
            <div>Block 2:</div>
            <div>${collision.block2Velocity.toFixed(4)}</div>
        `;
        
        card.appendChild(title);
        card.appendChild(details);
        collisionsList.appendChild(card);
    });
}

// Initialize the simulation on load
window.addEventListener('load', init);
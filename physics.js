// Physics constants
const SCALE = 100; // pixels per unit
const SIMULATION_WIDTH = 8; // simulation width in units
const WALL_THICKNESS = 0.1;

// Physics functions
function calculateElasticCollision(block1, block2) {
    const m1 = block1.mass;
    const m2 = block2.mass;
    const u1 = block1.velocity;
    const u2 = block2.velocity;

    // Elastic collision formula
    const v1 = ((m1 - m2) / (m1 + m2)) * u1 + ((2 * m2) / (m1 + m2)) * u2;
    const v2 = ((2 * m1) / (m1 + m2)) * u1 + ((m2 - m1) / (m1 + m2)) * u2;

    return [v1, v2];
}

function checkBlockCollision(block1, block2) {
    return block1.position + block1.width >= block2.position;
}

function checkLeftWallCollision(block) {
    return block.position <= 0 && block.velocity < 0;
}

function checkRightWallCollision(block) {
    return block.position + block.width >= SIMULATION_WIDTH && block.velocity > 0;
}

function updateBlockPosition(block, deltaTime) {
    return {
        ...block,
        position: block.position + block.velocity * deltaTime
    };
}

function fixOverlap(block1, block2) {
    const overlap = (block1.position + block1.width) - block2.position;
    
    // Move each block by half of the overlap in opposite directions
    const block1Adjustment = -overlap / 2;
    const block2Adjustment = overlap / 2;
    
    // Ensure blocks don't go past walls
    const newPos1 = Math.max(0, block1.position + block1Adjustment);
    const newPos2 = Math.min(SIMULATION_WIDTH - block2.width, block2.position + block2Adjustment);
    
    return [newPos1, newPos2];
}

function calculateKineticEnergy(block) {
    return 0.5 * block.mass * (block.velocity ** 2);
}

function calculateTotalKineticEnergy(blocks) {
    return blocks.reduce((total, block) => total + calculateKineticEnergy(block), 0);
}

function calculateMomentum(block) {
    return block.mass * block.velocity;
}

function calculateTotalMomentum(blocks) {
    return blocks.reduce((total, block) => total + calculateMomentum(block), 0);
}
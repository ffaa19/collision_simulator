# 1D Elastic Collision Simulator

An interactive, browser-based physics simulation of **1D elastic collisions** between two blocks with adjustable masses and initial velocities, moving along a track bounded by walls. The simulation visualizes collisions in real time and tracks kinetic energy and momentum throughout the system.

## Demo

![1D Elastic Collision Simulator](screenshots/simulator.png)

Open `index.html` in any modern browser to run the simulation. No build tools or external dependencies are required.

<!-- Add a screenshot or GIF of the simulation here -->

## Features

- **Adjustable blocks** — configure the mass and initial velocity of each block.
- **Real-time physics simulation** — uses the exact equations for 1D elastic collisions.
- **Wall collisions** — blocks bounce off the left and right boundaries.
- **Live statistics** — monitor simulation time, collision count, block velocities, kinetic energy, total kinetic energy, and total momentum.
- **Energy conservation indicator** — visualizes deviations in total kinetic energy from its initial value.
- **Collision history** — displays the last 10 collisions along with post-collision velocities.
- **Visual feedback** — velocity and energy labels above each block, with recent velocity history.
- **Collision sound effects** — includes a mute toggle.
- **Keyboard shortcuts** — press `M` to toggle sound and `R` to reset the simulation.
- **Responsive canvas** — adapts to changes in the browser window size.

## Project Structure

| File | Description |
|---|---|
| `index.html` | Defines the page structure, including the canvas, statistics panel, controls, and buttons. |
| `styles.css` | Handles styling, layout, and responsive design. |
| `physics.js` | Contains the physics functions, including collision calculations, energy and momentum, collision detection, and overlap resolution. |
| `script.js` | Manages simulation state, the animation loop, rendering, DOM interactions, statistics, and audio. |

## How to Run

1. Clone or download the repository.
2. Open `index.html` in a modern browser.
3. Adjust the masses and initial velocities using the input fields or sliders.
4. Click **Start Simulation** to begin.
5. Use **Pause**, **Resume**, or **Reset** to control the simulation.

No server or installation is required. The simulation runs entirely in the browser.

## Physics Model

The simulator models one-dimensional elastic collisions between two blocks of masses \(m_1\) and \(m_2\), with initial velocities \(u_1\) and \(u_2\).

### Elastic Collision Equations

The post-collision velocities are calculated using:

\[
v_1 = \frac{m_1-m_2}{m_1+m_2}u_1 + \frac{2m_2}{m_1+m_2}u_2
\]

\[
v_2 = \frac{2m_1}{m_1+m_2}u_1 + \frac{m_2-m_1}{m_1+m_2}u_2
\]

### Physical Quantities

- **Kinetic energy:** \(E = \frac{1}{2}mv^2\)
- **Momentum:** \(p = mv\)

### Collision Handling

- Block-to-block collisions are handled using the elastic collision equations.
- Wall collisions reverse the block's velocity.
- Overlapping blocks are separated by half the overlap distance, with positions clamped to the track boundaries.

In ideal block-to-block elastic collisions, both total kinetic energy and total momentum are conserved. Wall collisions also conserve kinetic energy in the ideal model, but the total momentum of the blocks changes due to the external impulse exerted by the walls.

The energy conservation indicator tracks how closely the simulation maintains its initial total kinetic energy.

## Controls

| Control | Action |
|---|---|
| Mass inputs | Adjust the mass of each block (must be greater than 0). |
| Velocity inputs / sliders | Set initial velocities (range: −5 to 5 simulation units). |
| **Start Simulation** | Starts a new simulation using the current settings. |
| **Pause / Resume** | Pauses or resumes the simulation. |
| **Reset** | Stops the simulation and restores the initial state. |
| Sound button | Toggles collision sound on or off. |
| `M` key | Toggles collision sound. |
| `R` key | Resets the simulation. |

## Simulation Parameters

Defined in `physics.js`:

| Constant | Value | Description |
|---|---:|---|
| `SCALE` | 100 | Pixels per simulation unit. |
| `SIMULATION_WIDTH` | 8 | Track width in simulation units. |
| `WALL_THICKNESS` | 0.1 | Wall thickness in simulation units. |

## Limitations

- The simulation uses time-stepped integration with a maximum time step of `0.1s`. At very high velocities, blocks may pass through walls or each other due to tunneling.
- Overlap correction is used to separate colliding blocks, which may introduce small numerical inaccuracies.
- Energy conservation is approximate due to discrete time steps and collision handling.
- The included collision sound is a minimal embedded WAV data URI intended as a placeholder.

## License

This project currently has no license. If you intend to make it open-source and allow others to use, modify, or distribute it, consider adding a license such as the [MIT License](https://opensource.org/license/mit).

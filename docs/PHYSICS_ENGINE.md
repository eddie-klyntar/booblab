# BoobLab physics engine

## Scope

The browser simulator uses a reduced-order, rig-driven soft-body model. The existing GLB assets and five-bone rig remain the source of rendered geometry. The runtime solver moves two primary spring masses and two secondary lagging tip masses, then applies those states to the existing bones.

This is not a volumetric finite-element solver. It is a real-time approximation designed to remain responsive in a browser and work with the current models without Blender, topology changes, or GLB regeneration.

## Solver model

### Fixed-step integration

- Simulation step: 1/240 second (240 Hz).
- Render frames accumulate elapsed time; the solver consumes only fixed-size simulation steps.
- Catch-up is capped at 24 steps per rendered frame.
- Frame deltas above 100 ms and excess backlog are counted as dropped simulation time rather than producing an unbounded catch-up spiral.
- The renderer and visual effects continue using a capped frame delta independently of the physics clock.

This prevents the spring trajectory from changing simply because a device renders at 30, 60, 120 or 144 frames per second.

### Primary masses

Each side is a damped spring with a per-model frequency, damping ratio, mass scale and contact-radius scale. The spring uses progressive strain stiffening:

- Small displacement remains compliant.
- Larger displacement increases restoring stiffness.
- Velocity damping removes energy over time.
- Pointer impulses are scaled by inverse mass.
- Travel and velocity are bounded to protect the rig from extreme input.

### Secondary tip masses

Each primary mass has a secondary damped oscillator. It responds to the difference between the external drive and the primary mass acceleration, creating delayed follow-through. Its own travel and velocity are constrained independently.

### Contact and constraints

Contact is a unilateral penalty force between the two primary masses:

- Elastic force increases with penetration.
- A damper resists approach and reduces force during separation.
- The force is clamped at zero so a separating pair can never be pulled together by the contact damper.
- Contact force is divided by each side's mass.
- At the maximum allowed compression, positional correction is divided by inverse mass.
- Only inward/closing normal velocity is removed at that hard compression limit. Separating velocity is preserved.
- The rear travel boundary is also unilateral; it prevents motion through the torso without adding a spring that pulls the mass backward.

### Existing integration points

The solver preserves the public API used by the rest of the application:

- `drive` — device-motion / external acceleration input.
- `nudge(spring, vx, vy)` — direct pointer impulse.
- `attach(model, profile)` and `detach()` — bind/unbind the existing rig.
- `setGeometrySettings(settings)` — update runtime shape settings and reset the solver to the new rest pose.
- `onBoink(fn)` — collision event.
- `onJiggle(fn)` — jiggle event consumed by counters, effects and audio.
- `advance(frameDelta)` — fixed-step simulation advance.
- `getPhysicsDiagnostics()` — exposes step rate, step count, accumulated time, dropped time and maximum travel for debugging.

## Browser verification checklist

Run BoobLab locally and compare the same interaction at different browser frame rates where possible.

1. **Rest pose:** leave the model untouched. It should remain still without drift.
2. **Pointer impulse:** drag and release. Movement should recover smoothly without snapping or persistent jitter.
3. **Frame-rate consistency:** test 30, 60 and high-refresh displays. The movement profile should remain broadly consistent.
4. **Contact:** bring the two sides together. They should compress and separate without sticking or attracting one another.
5. **Limits:** use unusually strong movement. The rig should remain bounded and recover without exploding.
6. **Model changes:** switch between all four models and toggle 18+ Details. The same solver should attach to each existing rig.
7. **Audio/event integration:** boink and jiggle counters, sound events and haptics should continue to fire from the same callbacks.

For a quick diagnostic snapshot, open the browser console while the application is running and evaluate:

```js
import("./js/physics.js?v=6").then(module => console.table(module.getPhysicsDiagnostics()));
```

## Known limitations and next research steps

This update improves numerical consistency, contact response and constraint stability, but it does not yet provide a full mesh-based deformable-body solver. Rendered deformation is still driven by the current bone rig and its existing skin weights. The next improvements should be judged against the existing mesh resolution and rig influence before considering a larger solver.

Potential follow-on work includes a better calibrated mass distribution, additional rig-level degrees of freedom, energy-based regression tests, and a browser debug view for forces, velocities and constraints. Those should be developed incrementally and benchmarked against the Alpha 13 baseline.

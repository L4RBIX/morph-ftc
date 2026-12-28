# Mechanical animation validation · Phase III

The seven additional interactive models are MORPH teaching diagrams. None is a reproduction of a team assembly. The Compare scenarios are in `src/content/scenarios.ts`. All share a normalized cycle. The scrubbing position represents a stage in the process, never a measured cycle time.

## Checks performed

The working tree passed TypeScript and 215 Vitest tests in five files at this checkpoint. The following checks are in `tests/advanced.test.ts`.

- For fixed hood, soft rim, differential wheels, spring arm and servo arm, sample both sizes at 201 positions each. Measure the distance from the nominal ball centre to the closest triangle on visible non-instanced meshes, excluding the ball and contact markers. At default settings (86 mm for NECTAR in the twin-wheel case), every maximum intrusion was below 5 mm, including half of the allowed 8 mm ball deformation and 1 mm drawing tolerance. Centre movement was under 20 mm per sample. This does not test all slider settings, hidden components, or collisions between other parts.
- Sweep the servo linkage from 60 to approximately 92 mm in 2 mm increments. Its connecting rod stays 66 mm long to the test tolerance. The floating wheel follows a prescribed lift curve. Spring rates and bearing loads remain unmeasured.
- The illustrative 66 mm fixed gap passes POLLEN and blocks NECTAR with a firm wheel. Allowing 24 mm of rim deformation plus 8 mm of ball deformation admits both in this model. Both allowances are assumptions. The dedicated-lane preset instead uses two separate firm-wheel gaps of 66 and 86.32 mm. Its control selects the active lane, without simulating the upstream sorter.
- Continuous tracking through up to three turns in either direction retains accumulated angle. Finite travel tests cover 200, 360, 370, 520 and 700 degrees, including blind sectors and unwinding. A 360° range still has endpoints. The target is fixed during each run and the chassis yaws in place. A three-degree tolerance and six degrees per sample are animation parameters.
- Each of the six Compare presets round-trips through the localized URL, samples poses forward and backward, and checks every named annotation anchor for finite coordinates. The URL parser clamps slider values and accepts the earlier aiming links. The library suite also checks each existing robot's motion over 20,000 intervals.
- Chrome visual checks at 1366 × 768 and 390 × 844 caught crowded turret labels and compressed Compare canvases. After the fixes, labels occupied distinct rows and the phone showed a dedicated model area above each readout. The shared/dedicated preset showed both fixed lanes from above. See [concept poster sheet](docs/final-phase3/concept-posters.jpg).

## Scope and limitations

One bench unit is 100 mm. The ball radii are 35.56 and 45.72 mm. Flywheel speed changes ideal output values. The displayed motion uses normalized progress, with relative rim speed driving spin in the differential model. There is no friction, energy depletion, or trajectory solver in these diagrams. The catapult shows only the initial tangent at release. The aiming models use a reduced target and a drawn arc. Their feed and dual-turret paths have not undergone the triangle clearance sweep above.

The cable tray illustrates winding. Slack, cable bend limits and strain relief are omitted. The continuous model shows an annular electrical interface, with concentric tracks and a stationary brush, plus the chassis-mounted pinion drive. It omits detailed conductors, contact ratings, wear and electrical selection. This is not a validated wiring design or a ruling on eligibility. Consult the [current FTC manual](https://ftc-resources.firstinspires.org/ftc/game/manual/) before selecting hardware.

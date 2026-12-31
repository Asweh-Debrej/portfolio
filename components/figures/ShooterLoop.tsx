import type { CSSProperties } from "react";

/** Milliseconds. The pause was in the program, the reading was measured on the robot. */
const PAUSE = 25;
const READING = 103;
const ROWS = [
  { name: "With the sensor", most: "Under 8 loops a second", reading: READING },
  { name: "Without it", most: "Up to 40 loops a second", reading: 0 },
];

/** One second of the loop that fires the rings, before and after the find. */
export function ShooterLoop() {
  return (
    <figure className="loop">
      {ROWS.map(({ name, most, reading }) => (
        <div key={name}>
          <p>
            <b>{name}</b> {most}
          </p>
          <div aria-hidden="true">
            {Array.from({ length: Math.ceil(1000 / (PAUSE + reading)) }, (_, i) => (
              <i
                key={i}
                data-long={reading > 0 || undefined}
                style={
                  {
                    "--from": (i * (PAUSE + reading)) / 1000,
                    "--part": (reading || 6) / 1000,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </div>
      ))}
      <figcaption>
        One second of the loop. Red is the wait for the sensor, 103 ms every time, and the space
        between is the pause of 25 ms the loop was meant to have. Its other work is left out.
      </figcaption>
    </figure>
  );
}

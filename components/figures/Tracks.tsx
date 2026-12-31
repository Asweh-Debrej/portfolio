import { lessonsIn, TRACKS } from "@/lib/instruments/course";

/** Every track as a lane with one marking for each lesson, and a gap between chapters. */
export function Tracks() {
  return (
    <ul className="tracks">
      {TRACKS.map(({ name, chapters }) => (
        <li key={name}>
          <b>{name}</b> {lessonsIn(chapters)} lessons
          <div aria-hidden="true">
            {chapters.map((lessons, i) => (
              <span key={i}>
                {Array.from({ length: lessons }, (_, k) => (
                  <i key={k} />
                ))}
              </span>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

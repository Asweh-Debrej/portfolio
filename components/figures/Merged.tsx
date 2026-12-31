/** Names of the same thing on the two sites, from the notebook that merged them. */
const FIELDS: [string, string[], string[]][] = [
  ["Gym", ["Pusat kebugaran"], ["Gym"]],
  ["Security", ["Keamanan 24 jam"], ["Keamanan", "Keamanan 24 jam"]],
  [
    "Furnishing",
    ["Kondisi perabotan"],
    ["Tanpa perabotan", "Sebagian perabotan", "Berperabot lengkap"],
  ],
];

/** Two sites, two sets of names, one table. */
export function Merged() {
  return (
    <figure className="merged">
      <table>
        <thead>
          <tr>
            <th scope="col">99.co</th>
            <th scope="col">Lamudi</th>
            <th scope="col">In the study</th>
          </tr>
        </thead>
        <tbody>
          {FIELDS.map(([name, first, second]) => (
            <tr key={name}>
              {[first, second].map((names, i) => (
                <td key={i} lang="id">
                  {names.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </td>
              ))}
              <th scope="row">
                <b>{name}</b>
              </th>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

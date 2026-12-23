import map from "@/lib/usage/world-map.json";

// Country map drawn from a bundled Natural Earth 1:110m outline (world-atlas,
// precomputed to SVG paths in lib/usage/world-map.json). No tile or map service.
// Values are keyed by ISO alpha-2; the colour scale is logarithmic so one big
// country does not wash out the rest.

type MapData = {
  width: number;
  height: number;
  countries: { a2: string | null; name: string; d: string }[];
};
const M = map as MapData;

export function WorldMap({
  values,
  label,
}: {
  values: Record<string, number>;
  label: string;
}) {
  const max = Math.max(1, ...Object.values(values));
  const scale = (v: number) =>
    v > 0 ? 0.15 + 0.85 * (Math.log1p(v) / Math.log1p(max)) : 0;
  return (
    <figure className="bg-surface border border-border rounded-lg p-4">
      <svg
        viewBox={`0 0 ${M.width} ${M.height}`}
        className="w-full h-auto"
        role="img"
        aria-label={`World map of ${label}`}
      >
        {M.countries.map((c, i) => {
          const v = (c.a2 && values[c.a2]) || 0;
          const s = scale(v);
          return (
            <path
              key={i}
              d={c.d}
              fill={
                v > 0
                  ? `rgba(59,130,246,${s.toFixed(3)})`
                  : "rgba(148,163,184,0.12)"
              }
              stroke="rgba(148,163,184,0.35)"
              strokeWidth={0.4}
            >
              <title>{`${c.name}: ${v.toLocaleString("en-US")} ${label}`}</title>
            </path>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex items-center gap-2 text-xs text-text-secondary">
        <span>0</span>
        <span
          className="h-2 w-32 rounded"
          style={{
            background:
              "linear-gradient(90deg, rgba(59,130,246,0.15), rgba(59,130,246,1))",
          }}
        />
        <span>
          {max.toLocaleString("en-US")} {label} (log scale)
        </span>
      </figcaption>
    </figure>
  );
}

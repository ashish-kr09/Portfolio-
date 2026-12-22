export function Cubes() {
  return (
    <div className="cubes" aria-hidden="true">
      {[0, 1, 2].map((c) => (
        <div key={c} className="cube">
          {[0, 1, 2, 3, 4, 5].map((f) => (
            <span key={f} />
          ))}
        </div>
      ))}
    </div>
  );
}

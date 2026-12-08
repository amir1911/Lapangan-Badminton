export default function AdminLoading() {
  return (
    <div>
      <div className="row g-3 g-md-4 mb-4">
        {[0, 1, 2, 3].map((i) => (
          <div className="col-12 col-sm-6 col-lg-3" key={i}>
            <div className="card card-custom stat-card p-4">
              <div className="placeholder-glow">
                <span className="placeholder col-6 mb-2" />
                <br />
                <span className="placeholder col-8" style={{ height: 26 }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card card-custom p-4">
        <div className="placeholder-glow">
          <span className="placeholder col-4 mb-3" style={{ height: 24 }} />
          <br />
          <span className="placeholder col-12 mb-2" style={{ height: 20 }} />
          <span className="placeholder col-12 mb-2" style={{ height: 20 }} />
          <span className="placeholder col-9" style={{ height: 20 }} />
        </div>
      </div>
    </div>
  );
}

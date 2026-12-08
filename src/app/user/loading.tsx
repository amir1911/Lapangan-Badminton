export default function UserLoading() {
  return (
    <div>
      <div className="card card-custom p-4 mb-4">
        <div className="placeholder-glow">
          <span className="placeholder col-4 rounded-pill mb-2" style={{ height: 22 }} />
          <br />
          <span className="placeholder col-6 rounded-3" style={{ height: 32 }} />
        </div>
      </div>

      <div className="row g-4 mb-4">
        {[0, 1, 2].map((i) => (
          <div className="col-12 col-md-4" key={i}>
            <div className="card card-custom p-4">
              <div className="placeholder-glow">
                <span className="placeholder col-5 mb-2" />
                <br />
                <span className="placeholder col-7" style={{ height: 28 }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card card-custom p-4">
        <div className="placeholder-glow">
          <span className="placeholder col-3 mb-3" style={{ height: 24 }} />
          <br />
          <span className="placeholder col-12 mb-2" style={{ height: 18 }} />
          <span className="placeholder col-10 mb-2" style={{ height: 18 }} />
          <span className="placeholder col-8" style={{ height: 18 }} />
        </div>
      </div>
    </div>
  );
}

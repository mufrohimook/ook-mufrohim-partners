export default function InsightLoading() {
  return <section className="section"><div className="container"><div className="insight-grid">{[0, 1, 2].map((i) => <div className="skeleton" key={i} />)}</div></div></section>;
}

export default function PendingFeatures({ title, features }) {
  return <details className="feature-options">
    <summary>{title}</summary>
    <div className="pending-features">
      <p>Chức năng này chưa kết nối</p>
      {features.map(feature => <button key={feature} type="button" className="button--secondary" disabled>{feature}</button>)}
    </div>
  </details>;
}

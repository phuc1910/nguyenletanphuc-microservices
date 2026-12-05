export default function Spinner({ label = "Đang tải…", inline = false }) {
  return (
    <span className={inline ? "loading loading--inline" : "loading"} role="status">
      <span className="loading__wheel" aria-hidden="true" />
      {label && <span>{label}</span>}
    </span>
  );
}

import { useEffect, useState } from "react";
import Icon from "./Icon";

let nextId = 0;
export function notify(message, type = "success") {
  window.dispatchEvent(
    new CustomEvent("lunashop:toast", { detail: { id: ++nextId, message, type } }),
  );
}
export default function Toast() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const timers = new Map();
    function receive(event) {
      const item = event.detail;
      setItems((current) => [...current, item].slice(-3));
      const timer = window.setTimeout(
        () => {
          setItems((current) => current.filter((row) => row.id !== item.id));
          timers.delete(item.id);
        },
        item.type === "error" ? 6000 : 4000,
      );
      timers.set(item.id, timer);
    }
    window.addEventListener("lunashop:toast", receive);
    return () => {
      window.removeEventListener("lunashop:toast", receive);
      timers.forEach(window.clearTimeout);
    };
  }, []);
  return (
    <div className="toast-stack" aria-label="Thông báo">
      {items.map((item) => (
        <div
          key={item.id}
          className={"toast toast--" + item.type}
          role={item.type === "error" ? "alert" : "status"}
        >
          <Icon name={item.type === "error" ? "warning" : item.type === "info" ? "info" : "check"} />
          <span>{item.message}</span>
          <button
            className="toast__close"
            aria-label="Đóng thông báo"
            onClick={() => setItems((rows) => rows.filter((row) => row.id !== item.id))}
          >
            <Icon name="close" />
          </button>
        </div>
      ))}
    </div>
  );
}

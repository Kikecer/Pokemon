// src/components/PopUps.jsx
import { useEffect } from "react";
import "./PopUps.css";

const PopUps = ({ mensaje, visible, onClose }) => {
  // Cierre automático a los 4 segundos
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  // Cierre con tecla ESC
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && visible) onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div className="popup-side-overlay" onClick={onClose}>
      <div className="popup-side" onClick={(e) => e.stopPropagation()}>
        <button className="popup-side-close" onClick={onClose}>
          &times;
        </button>
        <div className="popup-side-content">
          <p>{mensaje}</p>
        </div>
      </div>
    </div>
  );
};

export default PopUps;
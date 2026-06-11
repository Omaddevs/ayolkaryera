import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { lockScroll, unlockScroll } from '../../utils/scrollLock';
import s from './Modal.module.css';

export default function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = 520,
  noPad = false,
}) {
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    lockScroll();

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKey);

    const overlay = overlayRef.current;
    const blockBackgroundTouch = (e) => {
      if (overlay && e.target === overlay) {
        e.preventDefault();
      }
    };
    overlay?.addEventListener('touchmove', blockBackgroundTouch, { passive: false });

    return () => {
      window.removeEventListener('keydown', onKey);
      overlay?.removeEventListener('touchmove', blockBackgroundTouch);
      unlockScroll();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className={s.overlay}
      ref={overlayRef}
      onClick={onClose}
      role="presentation"
    >
      <div
        className={s.dialog}
        style={{ maxWidth: width }}
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {title && (
          <div className={s.header}>
            <h2 className={s.title}>{title}</h2>
            <button type="button" className={s.close} onClick={onClose} aria-label="Yopish">
              <X size={18} />
            </button>
          </div>
        )}
        <div className={`${noPad ? s.bodyFlush : s.body} ${footer ? s.bodyWithFooter : ''}`}>
          {children}
        </div>
        {footer && <div className={s.footer}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

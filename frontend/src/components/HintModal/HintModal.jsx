import { useEffect } from 'react';
import styles from './HintModal.module.scss';

export default function HintModal({ hint, loading, error, onClose }) {
    // Close on Escape
    useEffect(() => {
        function onKey(e) {
            if (e.key === 'Escape') onClose();
        }
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div
            className={styles.overlay}
            onClick={(e) => e.target === e.currentTarget && onClose()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="hint-title"
        >
            <div className={styles.modal}>
                <div className={styles.modal__header}>
                    <div className={styles.modal__title_group}>
                        <span className={styles.modal__icon}>💡</span>
                        <h2 id="hint-title" className={styles.modal__title}>Hint</h2>
                    </div>
                    <button className={styles.modal__close} onClick={onClose} aria-label="Close hint">
                        ✕
                    </button>
                </div>

                <div className={styles.modal__body}>
                    {loading && (
                        <div className={styles.modal__loading}>
                            <div className={styles.modal__spinner} />
                            <p>Consulting the AI tutor…</p>
                        </div>
                    )}

                    {error && !loading && (
                        <div className={styles.modal__error}>
                            <p>⚠️ {error}</p>
                        </div>
                    )}

                    {hint && !loading && (
                        <div className={styles.modal__hint}>
                            <p>{hint}</p>
                        </div>
                    )}
                </div>

                <div className={styles.modal__footer}>
                    <p className={styles.modal__notice}>
                        🎓 Hints guide you toward the answer — they won't give it away!
                    </p>
                    <button className={styles.modal__dismiss} onClick={onClose}>
                        Got it, thanks!
                    </button>
                </div>
            </div>
        </div>
    );
}

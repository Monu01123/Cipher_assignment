import { useState } from 'react';
import styles from './SampleDataViewer.module.scss';

export default function SampleDataViewer({ tables = [] }) {
    const [activeIdx, setActiveIdx] = useState(0);

    if (!tables.length) {
        return (
            <div className={styles.empty}>
                <span>No sample data provided for this assignment.</span>
            </div>
        );
    }

    const activeTable = tables[activeIdx];

    return (
        <div className={styles.viewer}>
            {/* Tab bar */}
            <div className={styles.viewer__tabs} role="tablist">
                {tables.map((t, i) => (
                    <button
                        key={t.tableName}
                        role="tab"
                        aria-selected={i === activeIdx}
                        className={`${styles.viewer__tab} ${i === activeIdx ? styles['viewer__tab--active'] : ''}`}
                        onClick={() => setActiveIdx(i)}
                    >
                        <span className={styles.viewer__tab_icon}>⬜</span>
                        <span>{t.tableName}</span>
                    </button>
                ))}
            </div>

            {/* Table content */}
            <div className={styles.viewer__content}>
                <p className={styles.viewer__meta}>
                    {activeTable.columns.length} columns · {activeTable.rows.length} rows
                </p>
                <div className={styles.viewer__scroll}>
                    <table className={styles.viewer__table}>
                        <thead>
                            <tr>
                                {activeTable.columns.map((col) => (
                                    <th key={col.name}>
                                        <span className={styles.viewer__col_name}>{col.name}</span>
                                        <span className={styles.viewer__col_type}>{col.type}</span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {activeTable.rows.map((row, rIdx) => (
                                <tr key={rIdx}>
                                    {row.map((cell, cIdx) => (
                                        <td key={cIdx}>{cell === null ? <span className={styles.viewer__null}>NULL</span> : String(cell)}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

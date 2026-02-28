import styles from './ResultsPanel.module.scss';

export default function ResultsPanel({ result, loading }) {
    if (loading) {
        return (
            <div className={styles.panel}>
                <div className={styles.panel__loading}>
                    <div className={styles.panel__spinner} aria-label="Running query…" />
                    <span>Executing query…</span>
                </div>
            </div>
        );
    }

    if (!result) {
        return (
            <div className={styles.panel}>
                <div className={styles.panel__empty}>
                    <div className={styles.panel__empty_icon}>📊</div>
                    <p>Run a query to see results here.</p>
                </div>
            </div>
        );
    }

    if (!result.success) {
        return (
            <div className={styles.panel}>
                <div className={styles.panel__error}>
                    <div className={styles.panel__error_header}>
                        <span className={styles.panel__error_icon}>✗</span>
                        <strong>Query Error</strong>
                        {result.executionTime != null && (
                            <span className={styles.panel__time}>{result.executionTime}ms</span>
                        )}
                    </div>
                    <pre className={styles.panel__error_msg}>{result.error}</pre>
                </div>
            </div>
        );
    }

    const { columns = [], rows = [], rowCount, executionTime } = result.data || {};

    if (rows.length === 0) {
        return (
            <div className={styles.panel}>
                <div className={styles.panel__meta}>
                    <span className={styles.panel__success_icon}>✓</span>
                    <span>Query returned <strong>0 rows</strong></span>
                    {executionTime != null && <span className={styles.panel__time}>{executionTime}ms</span>}
                </div>
                <div className={styles.panel__empty}>
                    <p>No rows matched your query.</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.panel}>
            <div className={styles.panel__meta}>
                <span className={styles.panel__success_icon}>✓</span>
                <span>
                    <strong>{rowCount}</strong> row{rowCount !== 1 ? 's' : ''} returned
                </span>
                {executionTime != null && (
                    <span className={styles.panel__time}>{executionTime}ms</span>
                )}
            </div>
            <div className={styles.panel__scroll}>
                <table className={styles.panel__table}>
                    <thead>
                        <tr>
                            {columns.map((col) => (
                                <th key={col}>{col}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                                {columns.map((col) => (
                                    <td key={col}>
                                        {row[col] === null || row[col] === undefined ? (
                                            <span className={styles.panel__null}>NULL</span>
                                        ) : (
                                            String(row[col])
                                        )}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

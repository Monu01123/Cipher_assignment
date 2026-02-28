import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import SQLEditor from '../../components/Editor/SQLEditor';
import ResultsPanel from '../../components/ResultsPanel/ResultsPanel';
import SampleDataViewer from '../../components/SampleDataViewer/SampleDataViewer';
import HintModal from '../../components/HintModal/HintModal';
import { getAssignment, executeQuery, getHint } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import styles from './AttemptPage.module.scss';

// Stable session ID for unauthenticated users (browser native crypto)
const SESSION_ID = (() => {
    let id = sessionStorage.getItem('css_session');
    if (!id) { id = crypto.randomUUID(); sessionStorage.setItem('css_session', id); }
    return id;
})();

const LEFT_TABS = ['Question', 'Sample Data'];

export default function AttemptPage() {
    const { id } = useParams();
    const { user } = useAuth();

    const [assignment, setAssignment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState(null);

    const [query, setQuery] = useState('-- Write your SQL query here\nSELECT ');
    const [result, setResult] = useState(null);
    const [executing, setExecuting] = useState(false);

    const [leftTab, setLeftTab] = useState(0);

    const [hintOpen, setHintOpen] = useState(false);
    const [hint, setHint] = useState(null);
    const [hintLoading, setHintLoading] = useState(false);
    const [hintError, setHintError] = useState(null);

    // Load assignment
    useEffect(() => {
        getAssignment(id)
            .then((data) => { setAssignment(data); setLoading(false); })
            .catch((err) => {
                setFetchError(err.response?.data?.error || 'Failed to load assignment');
                setLoading(false);
            });
    }, [id]);

    const handleRun = useCallback(async () => {
        if (!query.trim() || executing) return;
        setExecuting(true);
        setResult(null);
        try {
            const res = await executeQuery({
                assignmentId: id,
                query: query.trim(),
                sessionId: user ? undefined : SESSION_ID,
                userId: user?.id,
            });
            setResult(res);
        } catch (err) {
            setResult({ success: false, error: err.response?.data?.error || 'Network error', executionTime: 0 });
        } finally {
            setExecuting(false);
        }
    }, [query, executing, id, user]);

    const handleHint = useCallback(async () => {
        setHintOpen(true);
        setHint(null);
        setHintError(null);
        setHintLoading(true);
        try {
            const res = await getHint({ assignmentId: id, currentQuery: query.trim() });
            setHint(res.hint);
        } catch (err) {
            setHintError(err.response?.data?.error || 'Could not get hint. Check your API key.');
        } finally {
            setHintLoading(false);
        }
    }, [id, query]);

    // Keyboard shortcut: Ctrl+Enter to run
    useEffect(() => {
        function onKey(e) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleRun();
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [handleRun]);

    if (loading) {
        return (
            <main className={styles.loading}>
                <div className={styles.loading__spinner} />
                <p>Loading assignment…</p>
            </main>
        );
    }

    if (fetchError || !assignment) {
        return (
            <main className={styles.error_page}>
                <div className={styles.error_page__icon}>😕</div>
                <h2>Assignment not found</h2>
                <p>{fetchError}</p>
                <Link to="/" className={styles.error_page__back}>← Back to assignments</Link>
            </main>
        );
    }

    const diffCls = assignment.difficulty?.toLowerCase();

    return (
        <main className={styles.page}>
            {/* Page header */}
            <div className={styles.header}>
                <div className={styles.header__inner}>
                    <Link to="/" className={styles.header__back}>
                        ← All Assignments
                    </Link>
                    <div className={styles.header__title_row}>
                        <h1 className={styles.header__title}>{assignment.title}</h1>
                        <span className={`${styles.header__badge} ${styles[`header__badge--${diffCls}`]}`}>
                            {assignment.difficulty}
                        </span>
                    </div>
                </div>
            </div>

            {/* Two-column workspace */}
            <div className={`${styles.workspace} u-container`}>
                {/* ── Left Panel ── */}
                <section className={styles.left} aria-label="Assignment details">
                    <div className={styles.panel}>
                        {/* Tabs */}
                        <div className={styles.panel__tabs}>
                            {LEFT_TABS.map((tab, i) => (
                                <button
                                    key={tab}
                                    className={`${styles.panel__tab} ${leftTab === i ? styles['panel__tab--active'] : ''}`}
                                    onClick={() => setLeftTab(i)}
                                >
                                    {tab === 'Question' ? '📝' : '🗃️'} {tab}
                                </button>
                            ))}
                        </div>

                        {/* Tab content */}
                        <div className={styles.panel__content}>
                            {leftTab === 0 && (
                                <div className={styles.question}>
                                    <p className={styles.question__text}>{assignment.question}</p>
                                    {assignment.tags?.length > 0 && (
                                        <div className={styles.question__tags}>
                                            {assignment.tags.map((t) => (
                                                <span key={t} className={styles.question__tag}>{t}</span>
                                            ))}
                                        </div>
                                    )}
                                    <div className={styles.question__tip}>
                                        💡 Press <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to run your query
                                    </div>
                                </div>
                            )}
                            {leftTab === 1 && (
                                <div className={styles.data_viewer}>
                                    <SampleDataViewer tables={assignment.sampleTables || []} />
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* ── Right Panel ── */}
                <section className={styles.right} aria-label="Query editor and results">
                    {/* Editor */}
                    <div className={styles.editor_container}>
                        <SQLEditor value={query} onChange={setQuery} />
                    </div>

                    {/* Action buttons */}
                    <div className={styles.actions}>
                        <button
                            id="run-query-btn"
                            className={styles.actions__run}
                            onClick={handleRun}
                            disabled={executing || !query.trim()}
                            aria-label="Run query (Ctrl+Enter)"
                        >
                            {executing ? (
                                <>
                                    <span className={styles.actions__spinner} />
                                    Running…
                                </>
                            ) : (
                                <> ▶ Run Query</>
                            )}
                        </button>

                        <button
                            id="get-hint-btn"
                            className={styles.actions__hint}
                            onClick={handleHint}
                            aria-label="Get a hint from the AI tutor"
                        >
                            💡 Get Hint
                        </button>
                    </div>

                    {/* Results */}
                    <div className={styles.results_container}>
                        <ResultsPanel result={result} loading={executing} />
                    </div>
                </section>
            </div>

            {/* Hint Modal */}
            {hintOpen && (
                <HintModal
                    hint={hint}
                    loading={hintLoading}
                    error={hintError}
                    onClose={() => setHintOpen(false)}
                />
            )}
        </main>
    );
}

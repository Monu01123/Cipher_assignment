import { useEffect, useState } from 'react';
import AssignmentCard from '../../components/AssignmentCard/AssignmentCard';
import { getAssignments } from '../../services/api';
import styles from './AssignmentsPage.module.scss';

const DIFFICULTY_FILTERS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function AssignmentsPage() {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');

    useEffect(() => {
        getAssignments()
            .then(setAssignments)
            .catch((err) => setError(err.response?.data?.error || 'Failed to load assignments'))
            .finally(() => setLoading(false));
    }, []);

    const filtered = assignments.filter((a) => {
        const matchesDiff = filter === 'All' || a.difficulty === filter;
        const matchesSearch =
            !search ||
            a.title.toLowerCase().includes(search.toLowerCase()) ||
            a.description.toLowerCase().includes(search.toLowerCase());
        return matchesDiff && matchesSearch;
    });

    return (
        <main className={styles.page}>
            {/* Hero */}
            <section className={styles.hero}>
                <div className={styles.hero__badge}>SQL Learning Platform</div>
                <h1 className={styles.hero__title}>
                    Master SQL with
                    <span className={styles.hero__highlight}> Real Queries</span>
                </h1>
                <p className={styles.hero__subtitle}>
                    Practice against real PostgreSQL databases, get AI-powered hints, and level up your SQL skills.
                </p>
            </section>

            {/* Controls */}
            <div className={`${styles.controls} u-container`}>
                <input
                    type="search"
                    id="assignment-search"
                    placeholder="Search assignments…"
                    className={styles.controls__search}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Search assignments"
                />
                <div className={styles.controls__filters} role="group" aria-label="Filter by difficulty">
                    {DIFFICULTY_FILTERS.map((d) => (
                        <button
                            key={d}
                            className={`${styles.controls__filter} ${filter === d ? styles['controls__filter--active'] : ''}`}
                            onClick={() => setFilter(d)}
                        >
                            {d}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className={`${styles.content} u-container`}>
                {loading && (
                    <div className={styles.skeletons}>
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                            <div key={n} className={styles.skeleton} />
                        ))}
                    </div>
                )}

                {error && (
                    <div className={styles.error}>
                        <strong>⚠️ Error:</strong> {error}
                    </div>
                )}

                {!loading && !error && filtered.length === 0 && (
                    <div className={styles.empty}>
                        <div className={styles.empty__icon}>🔍</div>
                        <h3>No assignments found</h3>
                        <p>Try adjusting your search or filter.</p>
                    </div>
                )}

                {!loading && !error && filtered.length > 0 && (
                    <div className={styles.grid}>
                        {filtered.map((a) => (
                            <AssignmentCard key={a._id} assignment={a} />
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}

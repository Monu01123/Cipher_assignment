import { Link } from 'react-router-dom';
import styles from './AssignmentCard.module.scss';

const DIFFICULTY_MAP = {
    Beginner: { label: 'Beginner', cls: 'beginner' },
    Intermediate: { label: 'Intermediate', cls: 'intermediate' },
    Advanced: { label: 'Advanced', cls: 'advanced' },
};

export default function AssignmentCard({ assignment }) {
    const diff = DIFFICULTY_MAP[assignment.difficulty] || DIFFICULTY_MAP.Beginner;

    return (
        <Link to={`/assignments/${assignment._id}`} className={styles.card}>
            <div className={styles.card__header}>
                <span className={`${styles.card__badge} ${styles[`card__badge--${diff.cls}`]}`}>
                    {diff.label}
                </span>
                {assignment.tags?.slice(0, 2).map((tag) => (
                    <span key={tag} className={styles.card__tag}>
                        {tag}
                    </span>
                ))}
            </div>

            <h3 className={styles.card__title}>{assignment.title}</h3>
            <p className={styles.card__description}>{assignment.description}</p>

            <div className={styles.card__footer}>
                <span className={styles.card__arrow}>Attempt →</span>
            </div>
        </Link>
    );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './AuthPage.module.scss';

export default function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        if (form.password !== form.confirm) {
            return setError('Passwords do not match.');
        }
        if (form.password.length < 6) {
            return setError('Password must be at least 6 characters.');
        }
        setLoading(true);
        try {
            await register(form.name, form.email, form.password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    function update(field) {
        return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
    }

    return (
        <main className={styles.page}>
            <div className={styles.card}>
                <div className={styles.card__header}>
                    <div className={styles.card__icon}>⚡</div>
                    <h1 className={styles.card__title}>Create account</h1>
                    <p className={styles.card__subtitle}>Start your SQL learning journey</p>
                </div>

                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                    {error && <div className={styles.form__error} role="alert">{error}</div>}

                    <div className={styles.form__group}>
                        <label htmlFor="name" className={styles.form__label}>Full Name</label>
                        <input
                            id="name"
                            type="text"
                            className={styles.form__input}
                            placeholder="John Doe"
                            value={form.name}
                            onChange={update('name')}
                            required
                            autoComplete="name"
                        />
                    </div>

                    <div className={styles.form__group}>
                        <label htmlFor="email" className={styles.form__label}>Email</label>
                        <input
                            id="email"
                            type="email"
                            className={styles.form__input}
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={update('email')}
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div className={styles.form__group}>
                        <label htmlFor="password" className={styles.form__label}>Password</label>
                        <input
                            id="password"
                            type="password"
                            className={styles.form__input}
                            placeholder="At least 6 characters"
                            value={form.password}
                            onChange={update('password')}
                            required
                            autoComplete="new-password"
                        />
                    </div>

                    <div className={styles.form__group}>
                        <label htmlFor="confirm" className={styles.form__label}>Confirm Password</label>
                        <input
                            id="confirm"
                            type="password"
                            className={styles.form__input}
                            placeholder="••••••••"
                            value={form.confirm}
                            onChange={update('confirm')}
                            required
                            autoComplete="new-password"
                        />
                    </div>

                    <button
                        id="register-submit-btn"
                        type="submit"
                        className={styles.form__submit}
                        disabled={loading}
                    >
                        {loading ? 'Creating account…' : 'Create Account'}
                    </button>
                </form>

                <p className={styles.card__footer}>
                    Already have an account?{' '}
                    <Link to="/login" className={styles.card__link}>Sign in</Link>
                </p>
            </div>
        </main>
    );
}

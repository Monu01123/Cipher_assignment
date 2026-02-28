import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './AuthPage.module.scss';

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(form.email, form.password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className={styles.page}>
            <div className={styles.card}>
                <div className={styles.card__header}>
                    <div className={styles.card__icon}>⚡</div>
                    <h1 className={styles.card__title}>Welcome back</h1>
                    <p className={styles.card__subtitle}>Sign in to continue learning</p>
                </div>

                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                    {error && <div className={styles.form__error} role="alert">{error}</div>}

                    <div className={styles.form__group}>
                        <label htmlFor="email" className={styles.form__label}>Email</label>
                        <input
                            id="email"
                            type="email"
                            className={styles.form__input}
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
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
                            placeholder="••••••••"
                            value={form.password}
                            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                            required
                            autoComplete="current-password"
                        />
                    </div>

                    <button
                        id="login-submit-btn"
                        type="submit"
                        className={styles.form__submit}
                        disabled={loading}
                    >
                        {loading ? 'Signing in…' : 'Sign In'}
                    </button>
                </form>

                <p className={styles.card__footer}>
                    Don&apos;t have an account?{' '}
                    <Link to="/register" className={styles.card__link}>Create one</Link>
                </p>
            </div>
        </main>
    );
}

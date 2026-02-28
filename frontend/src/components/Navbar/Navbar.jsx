import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Navbar.module.scss';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    function handleLogout() {
        logout();
        navigate('/');
        setMenuOpen(false);
    }

    return (
        <header className={styles.navbar}>
            <div className={styles.navbar__inner}>
                {/* Logo */}
                <Link to="/" className={styles.navbar__logo}>
                    <span className={styles.navbar__logo_icon}>⚡</span>
                    <span>
                        Cipher<strong>SQL</strong>Studio
                    </span>
                </Link>

                {/* Desktop nav */}
                <nav className={styles.navbar__links}>
                    <NavLink
                        to="/"
                        className={({ isActive }) =>
                            `${styles.navbar__link} ${isActive ? styles['navbar__link--active'] : ''}`
                        }
                    >
                        Assignments
                    </NavLink>
                    {user ? (
                        <div className={styles.navbar__user}>
                            <span className={styles.navbar__username}>{user.name}</span>
                            <button className={styles.navbar__logout} onClick={handleLogout}>
                                Logout
                            </button>
                        </div>
                    ) : (
                        <>
                            <NavLink
                                to="/login"
                                className={({ isActive }) =>
                                    `${styles.navbar__link} ${isActive ? styles['navbar__link--active'] : ''}`
                                }
                            >
                                Login
                            </NavLink>
                            <Link to="/register" className={styles.navbar__cta}>
                                Sign Up
                            </Link>
                        </>
                    )}
                </nav>

                {/* Mobile hamburger */}
                <button
                    className={`${styles.navbar__hamburger} ${menuOpen ? styles['navbar__hamburger--open'] : ''}`}
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-label="Toggle menu"
                    aria-expanded={menuOpen}
                >
                    <span />
                    <span />
                    <span />
                </button>
            </div>

            {/* Mobile menu */}
            {menuOpen && (
                <div className={styles.navbar__mobile}>
                    <NavLink to="/" onClick={() => setMenuOpen(false)} className={styles.navbar__mobile_link}>
                        Assignments
                    </NavLink>
                    {user ? (
                        <>
                            <span className={styles.navbar__mobile_user}>{user.name}</span>
                            <button className={styles.navbar__mobile_logout} onClick={handleLogout}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" onClick={() => setMenuOpen(false)} className={styles.navbar__mobile_link}>
                                Login
                            </NavLink>
                            <NavLink to="/register" onClick={() => setMenuOpen(false)} className={styles.navbar__mobile_cta}>
                                Sign Up Free
                            </NavLink>
                        </>
                    )}
                </div>
            )}
        </header>
    );
}

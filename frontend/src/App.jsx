import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar/Navbar';
import AssignmentsPage from './pages/AssignmentsPage/AssignmentsPage';
import AttemptPage from './pages/AttemptPage/AttemptPage';
import LoginPage from './pages/LoginPage/LoginPage';
import RegisterPage from './pages/RegisterPage/RegisterPage';
import './styles/main.scss';

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Navbar />
                <Routes>
                    <Route path="/" element={<AssignmentsPage />} />
                    <Route path="/assignments/:id" element={<AttemptPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    {/* Fallback */}
                    <Route
                        path="*"
                        element={
                            <main style={{ textAlign: 'center', padding: '6rem 1rem', color: '#8b93a7' }}>
                                <h2 style={{ fontSize: '2rem', color: '#e8eaf0', marginBottom: '1rem' }}>404</h2>
                                <p>Page not found.</p>
                            </main>
                        }
                    />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

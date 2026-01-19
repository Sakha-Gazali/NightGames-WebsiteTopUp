import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './RegisterPage.css';

const RegisterPage: React.FC = () => {
    const [formData, setFormData] = useState({
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
        full_name: '',
        phone_number: '',
    });
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { register, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    // Redirect if already logged in
    React.useEffect(() => {
        if (isAuthenticated) {
            navigate('/');
        }
    }, [isAuthenticated, navigate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const validatePassword = (password: string): string | null => {
        if (password.length < 8) {
            return 'Password minimal 8 karakter';
        }
        if (!/[A-Z]/.test(password)) {
            return 'Password harus mengandung huruf besar';
        }
        if (!/[a-z]/.test(password)) {
            return 'Password harus mengandung huruf kecil';
        }
        if (!/[0-9]/.test(password)) {
            return 'Password harus mengandung angka';
        }
        return null;
    };

    const getPasswordStrength = (password: string): { strength: string; color: string } => {
        if (password.length === 0) return { strength: '', color: '' };
        if (password.length < 6) return { strength: 'Weak', color: '#ef4444' };
        if (password.length < 8) return { strength: 'Fair', color: '#f59e0b' };
        if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
            return { strength: 'Good', color: '#3b82f6' };
        }
        return { strength: 'Strong', color: '#10b981' };
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!formData.email || !formData.username || !formData.password || !formData.confirmPassword) {
            setError('Semua field wajib harus diisi');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Password dan konfirmasi password tidak sama');
            return;
        }

        const passwordError = validatePassword(formData.password);
        if (passwordError) {
            setError(passwordError);
            return;
        }

        if (!acceptTerms) {
            setError('Anda harus menerima syarat dan ketentuan');
            return;
        }

        setIsLoading(true);
        const result = await register({
            email: formData.email,
            username: formData.username,
            password: formData.password,
            full_name: formData.full_name || undefined,
            phone_number: formData.phone_number || undefined,
        });

        if (result.success) {
            navigate('/');
        } else {
            setError(result.error || 'Registrasi gagal');
        }
        setIsLoading(false);
    };

    const passwordStrength = getPasswordStrength(formData.password);

    return (
        <div className="register-page">
            <Header />
            <main className="main-content">
                <div className="register-container">
                    <div className="register-card">
                        <div className="register-header">
                            <h1 className="register-title">Create Account</h1>
                            <p className="register-subtitle">Join Night Games today</p>
                        </div>

                        {error && (
                            <div className="error-message">
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                    <path d="M10 0C4.48 0 0 4.48 0 10s4.48 10 10 10 10-4.48 10-10S15.52 0 10 0zm1 15H9v-2h2v2zm0-4H9V5h2v6z" fill="currentColor" />
                                </svg>
                                {error}
                            </div>
                        )}

                        <form className="register-form" onSubmit={handleSubmit}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="email">Email *</label>
                                    <div className="input-wrapper">
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="Email"
                                            disabled={isLoading}
                                            required
                                        />

                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="username">Username *</label>
                                    <div className="input-wrapper">
                                        <input
                                            type="text"
                                            id="username"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            placeholder="Username"
                                            disabled={isLoading}
                                            required
                                        />

                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="full_name">Full Name</label>
                                <div className="input-wrapper">
                                    <input
                                        type="text"
                                        id="full_name"
                                        name="full_name"
                                        value={formData.full_name}
                                        onChange={handleChange}
                                        placeholder="Full Name"
                                        disabled={isLoading}
                                    />

                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="phone_number">Phone Number</label>
                                <div className="input-wrapper">
                                    <input
                                        type="tel"
                                        id="phone_number"
                                        name="phone_number"
                                        value={formData.phone_number}
                                        onChange={handleChange}
                                        placeholder="Phone Number"
                                        disabled={isLoading}
                                    />

                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="password">Password *</label>
                                <div className="input-wrapper password-wrapper">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        id="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Password"
                                        disabled={isLoading}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="toggle-password"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? (
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                                                <line x1="1" y1="1" x2="23" y2="23" />
                                            </svg>
                                        ) : (
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                <circle cx="12" cy="12" r="3" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                {formData.password && (
                                    <div className="password-strength">
                                        <div
                                            className="strength-bar"
                                            style={{
                                                width: formData.password.length < 6 ? '25%' :
                                                    formData.password.length < 8 ? '50%' :
                                                        passwordStrength.strength === 'Good' ? '75%' : '100%',
                                                backgroundColor: passwordStrength.color
                                            }}
                                        ></div>
                                        <span style={{ color: passwordStrength.color }}>
                                            {passwordStrength.strength}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="form-group">
                                <label htmlFor="confirmPassword">Confirm Password *</label>
                                <div className="input-wrapper password-wrapper">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        disabled={isLoading}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="toggle-password"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                    >
                                        {showConfirmPassword ? (
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                                                <line x1="1" y1="1" x2="23" y2="23" />
                                            </svg>
                                        ) : (
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                <circle cx="12" cy="12" r="3" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={acceptTerms}
                                        onChange={(e) => setAcceptTerms(e.target.checked)}
                                        disabled={isLoading}
                                    />
                                    <span>
                                        I accept the <a href="#" className="terms-link">Terms and Conditions</a>
                                    </span>
                                </label>
                            </div>

                            <button
                                type="submit"
                                className={`register-button ${isLoading ? 'loading' : ''}`}
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <span className="spinner"></span>
                                        Creating account...
                                    </>
                                ) : (
                                    'Create Account'
                                )}
                            </button>
                        </form>

                        <div className="register-footer">
                            <p>
                                Already have an account?{' '}
                                <Link to="/login" className="login-link">Sign in</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default RegisterPage;

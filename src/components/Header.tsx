import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Header.css';

const Header = () => {
    const { user, isAuthenticated, logout } = useAuth();

    return (
        <header className="header">
            <div className="container">
                <div className="header-content">
                    <Link to="/" className="logo">
                        <span className="logo-text">
                            <span className="logo-ba">NIGHT</span>
                            <span className="logo-rong"> </span>
                            <span className="logo-say">GAMES</span>
                        </span>
                    </Link>

                    <nav className="nav-menu">
                        <Link to="/" className="nav-item active">
                            <span className="nav-icon">🎮</span>
                            Topup
                        </Link>
                        <Link to="/transactions" className="nav-item">
                            <span className="nav-icon">📋</span>
                            Cek Invoice
                        </Link>
                        <a href="#artikel" className="nav-item">
                            <span className="nav-icon">📰</span>
                            Artikel
                        </a>
                    </nav>

                    <div className="header-actions">
                        <div className="language-selector">
                            <span>ID / IDR</span>
                        </div>

                        {isAuthenticated ? (
                            <>
                                <Link to="/profile" className="btn-profile">
                                    <span className="profile-avatar">
                                        {user?.username?.charAt(0).toUpperCase()}
                                    </span>
                                    {user?.username}
                                </Link>
                                {user?.role_name === 'admin' && (
                                    <Link to="/admin" className="btn-admin">
                                        Admin
                                    </Link>
                                )}
                                <button onClick={logout} className="btn-logout">
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="btn-login">
                                    Login
                                </Link>
                                <Link to="/register" className="btn-register">
                                    Daftar
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;

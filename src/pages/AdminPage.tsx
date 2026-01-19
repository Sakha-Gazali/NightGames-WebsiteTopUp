import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getGames, saveGame, deleteGame } from '../utils/storage';
import type { Game } from '../types/types';
import GameForm from '../components/GameForm.tsx';
import OrderMonitoring from '../components/OrderMonitoring.tsx';
import './AdminPage.css';

interface User {
    id: string;
    email: string;
    username: string;
    full_name: string | null;
    phone_number: string | null;
    is_active: boolean;
    email_verified: boolean;
    created_at: string;
    last_login: string | null;
    role_name: string;
}

const AdminPage = () => {
    const { logout } = useAuth();
    const [games, setGames] = useState<Game[]>([]);
    const [editingGame, setEditingGame] = useState<Game | null>(null);
    const [showForm, setShowForm] = useState(false);

    // User management states
    const [users, setUsers] = useState<User[]>([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [activeTab, setActiveTab] = useState<'orders' | 'games' | 'users'>('orders');

    useEffect(() => {
        loadGames();
        if (activeTab === 'users') {
            loadUsers();
        }
    }, [activeTab]);

    const loadGames = () => {
        const loadedGames = getGames();
        setGames(loadedGames);
    };

    const handleSaveGame = (game: Omit<Game, 'id'>) => {
        const gameToSave: Game = editingGame
            ? { ...game, id: editingGame.id }
            : { ...game, id: Date.now().toString() };

        saveGame(gameToSave);
        loadGames();
        setShowForm(false);
        setEditingGame(null);
    };

    const handleEditGame = (game: Game) => {
        setEditingGame(game);
        setShowForm(true);
    };

    const handleDeleteGame = (id: string) => {
        if (confirm('Apakah Anda yakin ingin menghapus game ini?')) {
            deleteGame(id);
            loadGames();
        }
    };

    const cancelForm = () => {
        setShowForm(false);
        setEditingGame(null);
    };

    // User Management Functions
    const loadUsers = async () => {
        setLoadingUsers(true);
        try {
            const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
            const response = await fetch(`${backendUrl}/api/users`);

            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    setUsers(data.users);
                }
            } else {
                console.error('Failed to fetch users');
                alert('Gagal memuat data pengguna');
            }
        } catch (error) {
            console.error('Error loading users:', error);
            alert('Terjadi kesalahan saat memuat data pengguna');
        } finally {
            setLoadingUsers(false);
        }
    };

    const handleDeleteUser = async (userId: string, email: string) => {
        if (!confirm(`Apakah Anda yakin ingin menghapus pengguna ${email}?`)) {
            return;
        }

        try {
            const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
            const response = await fetch(`${backendUrl}/api/users/${userId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    alert('Pengguna berhasil dihapus');
                    loadUsers(); // Reload users list
                }
            } else {
                const error = await response.json();
                alert(`Gagal menghapus pengguna: ${error.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('Terjadi kesalahan saat menghapus pengguna');
        }
    };

    return (
        <div className="admin-page">
            <div className="admin-header">
                <div className="container">
                    <div className="admin-header-content">
                        <h1>Admin Dashboard</h1>
                        <div className="admin-header-actions">
                            <Link to="/" className="btn-home-admin" title="Kembali ke Home">
                                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                                </svg>
                            </Link>
                            <button onClick={logout} className="btn-logout-admin">
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="admin-content">
                <div className="container">
                    {/* Tab Navigation */}
                    <div className="admin-tabs">
                        <button
                            className={`tab-button ${activeTab === 'orders' ? 'active' : ''}`}
                            onClick={() => setActiveTab('orders')}
                        >
                            📋 Order Monitoring
                        </button>
                        <button
                            className={`tab-button ${activeTab === 'games' ? 'active' : ''}`}
                            onClick={() => setActiveTab('games')}
                        >
                            🎮 Games
                        </button>
                        <button
                            className={`tab-button ${activeTab === 'users' ? 'active' : ''}`}
                            onClick={() => setActiveTab('users')}
                        >
                            👥 Users
                        </button>
                    </div>
                    {/* Orders Tab */}
                    {activeTab === 'orders' && (
                        <OrderMonitoring />
                    )}

                    {/* Games Tab */}
                    {activeTab === 'games' && (
                        <>
                            <div className="admin-actions">
                                <button
                                    className="btn-add-game"
                                    onClick={() => setShowForm(true)}
                                >
                                    + Tambah Game Baru
                                </button>
                            </div>

                            {showForm && (
                                <div className="form-container">
                                    <div className="form-header">
                                        <h2>{editingGame ? 'Edit Game' : 'Tambah Game Baru'}</h2>
                                        <button className="btn-close" onClick={cancelForm}>✕</button>
                                    </div>
                                    <GameForm
                                        game={editingGame}
                                        onSave={handleSaveGame}
                                        onCancel={cancelForm}
                                    />
                                </div>
                            )}

                            <div className="games-table-container">
                                <h2>Daftar Game</h2>
                                {games.length === 0 ? (
                                    <div className="empty-state">
                                        <p>Belum ada game. Tambahkan game pertama Anda!</p>
                                    </div>
                                ) : (
                                    <div className="games-table">
                                        <div className="table-header">
                                            <div className="col-image">Gambar</div>
                                            <div className="col-name">Nama Game</div>
                                            <div className="col-publisher">Publisher</div>
                                            <div className="col-login">Tipe Login</div>
                                            <div className="col-category">Kategori</div>
                                            <div className="col-actions">Aksi</div>
                                        </div>
                                        {games.map((game) => (
                                            <div key={game.id} className="table-row">
                                                <div className="col-image">
                                                    <img
                                                        src={game.image}
                                                        alt={game.name}
                                                        onError={(e) => {
                                                            e.currentTarget.src = 'https://via.placeholder.com/50x50/1a2332/ffffff?text=' + game.name.charAt(0);
                                                        }}
                                                    />
                                                </div>
                                                <div className="col-name">{game.name}</div>
                                                <div className="col-publisher">{game.publisher}</div>
                                                <div className="col-login">
                                                    <span className={`badge badge-${game.loginType.toLowerCase()}`}>
                                                        {game.loginType}
                                                    </span>
                                                </div>
                                                <div className="col-category">{game.category}</div>
                                                <div className="col-actions">
                                                    <button
                                                        className="btn-edit"
                                                        onClick={() => handleEditGame(game)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="btn-delete"
                                                        onClick={() => handleDeleteGame(game.id)}
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    {/* Users Tab */}
                    {activeTab === 'users' && (
                        <div className="users-management-container">
                            <div className="users-header">
                                <h2>👥 User Management</h2>
                                <p className="subtitle">Kelola pengguna terdaftar di sistem</p>
                            </div>

                            {loadingUsers ? (
                                <div className="loading-state">
                                    <div className="loading-spinner"></div>
                                    <p>Memuat data pengguna...</p>
                                </div>
                            ) : users.length === 0 ? (
                                <div className="empty-state">
                                    <p>Belum ada pengguna terdaftar</p>
                                </div>
                            ) : (
                                <div className="users-table-container">
                                    <div className="users-count">
                                        Total Pengguna: <strong>{users.length}</strong>
                                    </div>
                                    <div className="users-table">
                                        <div className="table-header">
                                            <div className="col-email">Email</div>
                                            <div className="col-username">Username</div>
                                            <div className="col-name">Full Name</div>
                                            <div className="col-role">Role</div>
                                            <div className="col-date">Registered</div>
                                            <div className="col-status">Status</div>
                                            <div className="col-actions">Actions</div>
                                        </div>
                                        {users.map((user) => (
                                            <div key={user.id} className="table-row">
                                                <div className="col-email">
                                                    <span className="email-text" title={user.email}>{user.email}</span>
                                                    {user.email_verified && <span className="verified-badge" title="Email Verified">✓</span>}
                                                </div>
                                                <div className="col-username">{user.username}</div>
                                                <div className="col-name">{user.full_name || '-'}</div>
                                                <div className="col-role">
                                                    <span className={`role-badge ${user.role_name}`}>
                                                        {user.role_name === 'admin' ? '👑 Admin' : '👤 User'}
                                                    </span>
                                                </div>
                                                <div className="col-date">{new Date(user.created_at).toLocaleDateString('id-ID')}</div>
                                                <div className="col-status">
                                                    <span className={`status-badge ${user.is_active ? 'active' : 'inactive'}`}>
                                                        {user.is_active ? 'Active' : 'Inactive'}
                                                    </span>
                                                </div>
                                                <div className="col-actions">
                                                    <button
                                                        className="btn-delete"
                                                        onClick={() => handleDeleteUser(user.id, user.email)}
                                                        disabled={user.role_name === 'admin'}
                                                        title={user.role_name === 'admin' ? 'Cannot delete admin' : 'Delete user'}
                                                    >
                                                        🗑️ Hapus
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}


                </div>
            </div>
        </div>
    );
};

export default AdminPage;

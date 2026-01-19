import { useState, useEffect } from 'react';
import type { Game, LoginType, Category, TopUpItem } from '../types/types';
import './GameForm.css';

interface GameFormProps {
    game: Game | null;
    onSave: (game: Omit<Game, 'id'>) => void;
    onCancel: () => void;
}

const GameForm = ({ game, onSave, onCancel }: GameFormProps) => {
    const [formData, setFormData] = useState({
        name: '',
        image: '',
        publisher: '',
        loginType: 'UID' as LoginType,
        category: 'Top Up 1' as Category,
    });

    const [topUpItems, setTopUpItems] = useState<TopUpItem[]>([]);

    const categories: Category[] = [
        'Top Up 1',
        'Via Login',
        'Top Up 2',
        'Pulsa, PLN & E-money',
        'Voucher & Entertainment'
    ];

    useEffect(() => {
        if (game) {
            setFormData({
                name: game.name,
                image: game.image,
                publisher: game.publisher,
                loginType: game.loginType,
                category: game.category,
            });
            setTopUpItems(game.topUpItems || []);
        }
    }, [game]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, topUpItems });
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleLoginTypeChange = (type: LoginType) => {
        setFormData(prev => ({
            ...prev,
            loginType: type,
        }));
    };

    const handleAddTopUpItem = () => {
        const newItem: TopUpItem = {
            id: Date.now().toString(),
            name: '',
            price: 0,
            nominal: '',
        };
        setTopUpItems(prev => [...prev, newItem]);
    };

    const handleRemoveTopUpItem = (id: string) => {
        setTopUpItems(prev => prev.filter(item => item.id !== id));
    };

    const handleTopUpItemChange = (id: string, field: keyof TopUpItem, value: string | number) => {
        setTopUpItems(prev => prev.map(item => {
            if (item.id === id) {
                return { ...item, [field]: value };
            }
            return item;
        }));
    };

    return (
        <form className="game-form" onSubmit={handleSubmit}>
            <div className="form-grid">
                <div className="form-group">
                    <label htmlFor="name">Nama Game *</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Contoh: PUBG Mobile"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="publisher">Publisher *</label>
                    <input
                        type="text"
                        id="publisher"
                        name="publisher"
                        value={formData.publisher}
                        onChange={handleChange}
                        placeholder="Contoh: Tencent Games"
                        required
                    />
                </div>

                <div className="form-group full-width">
                    <label htmlFor="image">URL Gambar *</label>
                    <input
                        type="url"
                        id="image"
                        name="image"
                        value={formData.image}
                        onChange={handleChange}
                        placeholder="https://example.com/image.png"
                        required
                    />
                    {formData.image && (
                        <div className="image-preview">
                            <img
                                src={formData.image}
                                alt="Preview"
                                onError={(e) => {
                                    e.currentTarget.src = 'https://via.placeholder.com/100x100/1a2332/ffffff?text=Error';
                                }}
                            />
                        </div>
                    )}
                </div>

                <div className="form-group">
                    <label>Tipe Login *</label>
                    <div className="radio-group">
                        <label className="radio-label">
                            <input
                                type="radio"
                                name="loginType"
                                value="UID"
                                checked={formData.loginType === 'UID'}
                                onChange={() => handleLoginTypeChange('UID')}
                            />
                            <span className="radio-custom"></span>
                            UID
                        </label>
                        <label className="radio-label">
                            <input
                                type="radio"
                                name="loginType"
                                value="Login"
                                checked={formData.loginType === 'Login'}
                                onChange={() => handleLoginTypeChange('Login')}
                            />
                            <span className="radio-custom"></span>
                            Login
                        </label>
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="category">Kategori *</label>
                    <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                    >
                        {categories.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Top-Up Items Section */}
            <div className="topup-items-section">
                <div className="section-header">
                    <h3>Item Top-Up</h3>
                    <button
                        type="button"
                        className="btn-add-item"
                        onClick={handleAddTopUpItem}
                    >
                        + Tambah Item Top-Up
                    </button>
                </div>

                {topUpItems.length === 0 ? (
                    <div className="empty-items">
                        <p>Belum ada item top-up. Klik tombol "Tambah Item Top-Up" untuk menambahkan.</p>
                    </div>
                ) : (
                    <div className="topup-items-list">
                        {topUpItems.map((item) => (
                            <div key={item.id} className="topup-item-row">
                                <div className="item-input-group">
                                    <label>Nama Item</label>
                                    <input
                                        type="text"
                                        value={item.name}
                                        onChange={(e) => handleTopUpItemChange(item.id, 'name', e.target.value)}
                                        placeholder="Contoh: 100 Diamonds"
                                    />
                                </div>
                                <div className="item-input-group">
                                    <label>Harga (Rp)</label>
                                    <input
                                        type="text"
                                        value={item.price || ''}
                                        onChange={(e) => handleTopUpItemChange(item.id, 'price', parseInt(e.target.value) || 0)}
                                        placeholder="15000"
                                    />
                                </div>
                                <div className="item-input-group">
                                    <label>Nominal</label>
                                    <input
                                        type="text"
                                        value={item.nominal}
                                        onChange={(e) => handleTopUpItemChange(item.id, 'nominal', e.target.value)}
                                        placeholder="100"
                                    />
                                </div>
                                <button
                                    type="button"
                                    className="btn-remove-item"
                                    onClick={() => handleRemoveTopUpItem(item.id)}
                                    title="Hapus Item"
                                >
                                    🗑️
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={onCancel}>
                    Batal
                </button>
                <button type="submit" className="btn-submit">
                    {game ? 'Update Game' : 'Tambah Game'}
                </button>
            </div>
        </form>
    );
};

export default GameForm;

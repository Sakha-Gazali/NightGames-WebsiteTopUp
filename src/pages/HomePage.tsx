import { useState, useEffect } from 'react';
import Header from '../components/Header';
import GameCard from '../components/GameCard';
import Footer from '../components/Footer';
import { getGames } from '../utils/storage';
import type { Game, Category } from '../types/types';
import './HomePage.css';

const HomePage = () => {
    const [games, setGames] = useState<Game[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');

    const categories: (Category | 'All')[] = [
        'All',
        'Top Up 1',
        'Via Login',
        'Top Up 2',
        'Pulsa, PLN & E-money',
        'Voucher & Entertainment'
    ];

    useEffect(() => {
        const loadedGames = getGames();
        setGames(loadedGames);
    }, []);

    const filteredGames = selectedCategory === 'All'
        ? games
        : games.filter(game => game.category === selectedCategory);

    return (
        <div className="home-page">
            <Header />

            <main className="main-content">
                <div className="container">
                    {/* Banner */}
                    <div className="banner">
                        <div className="banner-content">
                            <h1 className="banner-title">
                                <span className="fire-icon">🔥</span>
                                TOP UP GAME MURAH, HARGA MANTAN
                                <span className="fire-icon">🔥</span>
                                <span className="lightning-icon">⚡</span>
                                ANTI LIBUR + OPEN 25 JAM
                                <span className="fire-icon">🔥</span>
                            </h1>
                            <p className="banner-subtitle">
                                <span className="check-icon">✓</span>
                                Silahkan Terukur Game Kamu Di PEMCARAN 👍
                            </p>
                        </div>
                    </div>

                    {/* Category Tabs */}
                    <div className="category-tabs">
                        {categories.map((category) => (
                            <button
                                key={category}
                                className={`category-tab ${selectedCategory === category ? 'active' : ''}`}
                                onClick={() => setSelectedCategory(category)}
                            >
                                {category === 'All' ? 'Semua' : category}
                            </button>
                        ))}
                    </div>

                    {/* Games Grid */}
                    <div className="games-section">
                        {filteredGames.length === 0 ? (
                            <div className="empty-state">
                                <p>Tidak ada game tersedia dalam kategori ini</p>
                            </div>
                        ) : (
                            <div className="games-grid">
                                {filteredGames.map((game) => (
                                    <GameCard key={game.id} game={game} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default HomePage;

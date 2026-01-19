import type { Game } from '../types/types';

const STORAGE_KEY = 'topup_games';

// Initial seed data
const initialGames: Game[] = [
    {
        id: '1',
        name: 'Mobile Legends',
        image: 'https://cdn1.codashop.com/S/content/common/images/denom-logo/mobile_legend.png',
        publisher: 'Moonton',
        loginType: 'UID',
        category: 'Top Up 1',
        hasServer: true,
        serverLabel: 'Zone ID',
    },
    {
        id: '2',
        name: 'ROBLOX VIA LOGIN',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Roblox_Logo.svg/1200px-Roblox_Logo.svg.png',
        publisher: 'Roblox Corporation',
        loginType: 'Login',
        category: 'Via Login',
    },
    {
        id: '3',
        name: 'Genshin Impact',
        image: 'https://cdn1.codashop.com/S/content/common/images/denom-logo/genshin_impact.png',
        publisher: 'HoYoverse',
        loginType: 'UID',
        category: 'Top Up 1',
        hasServer: true,
        serverLabel: 'Server',
    },
    {
        id: '4',
        name: 'Free Fire',
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/90/Free_Fire_game_logo.png/220px-Free_Fire_game_logo.png',
        publisher: 'Garena',
        loginType: 'UID',
        category: 'Top Up 1',
    },
    {
        id: '5',
        name: 'Free Fire MAX',
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/90/Free_Fire_game_logo.png/220px-Free_Fire_game_logo.png',
        publisher: 'Garena',
        loginType: 'UID',
        category: 'Top Up 1',
    },
    {
        id: '6',
        name: 'Valorant',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Valorant_logo.svg/1200px-Valorant_logo.svg.png',
        publisher: 'Riot Games',
        loginType: 'UID',
        category: 'Top Up 1',
    },
    {
        id: '7',
        name: 'Steam Wallet',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Steam_icon_logo.svg/512px-Steam_icon_logo.svg.png',
        publisher: 'Valve',
        loginType: 'Login',
        category: 'Via Login',
    },
    {
        id: '8',
        name: 'Lords Mobile',
        image: 'https://cdn.oneesports.gg/cdn-data/2024/06/LordsMobile_Logo.jpg',
        publisher: 'IGG',
        loginType: 'UID',
        category: 'Top Up 2',
    },
];

export const getGames = (): Game[] => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        // Initialize with seed data if nothing exists
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialGames));
        return initialGames;
    }
    return JSON.parse(stored);
};

export const saveGame = (game: Game): void => {
    const games = getGames();
    const existingIndex = games.findIndex(g => g.id === game.id);

    if (existingIndex >= 0) {
        games[existingIndex] = game;
    } else {
        games.push(game);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
};

export const deleteGame = (id: string): void => {
    const games = getGames();
    const filtered = games.filter(g => g.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

export const getGameById = (id: string): Game | undefined => {
    const games = getGames();
    return games.find(g => g.id === id);
};

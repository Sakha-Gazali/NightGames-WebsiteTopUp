import { useNavigate } from 'react-router-dom';
import type { Game } from '../types/types';
import './GameCard.css';

interface GameCardProps {
    game: Game;
}

const GameCard = ({ game }: GameCardProps) => {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate(`/topup/${game.id}`);
    };

    return (
        <div className="game-card" onClick={handleClick}>
            <div className="game-card-content">
                <div className="game-image">
                    <img src={game.image} alt={game.name} onError={(e) => {
                        e.currentTarget.src = 'https://via.placeholder.com/80x80/1a2332/ffffff?text=' + game.name.charAt(0);
                    }} />
                    {game.loginType === 'Login' && (
                        <span className="login-badge">VIA LOGIN</span>
                    )}
                </div>
                <div className="game-info">
                    <h3 className="game-name">{game.name}</h3>
                    <p className="game-publisher">{game.publisher}</p>
                </div>
            </div>
            <div className="game-card-overlay">
                <button className="btn-topup">Top Up Now</button>
            </div>
        </div>
    );
};

export default GameCard;

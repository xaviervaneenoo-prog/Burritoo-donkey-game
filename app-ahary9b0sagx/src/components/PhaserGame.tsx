import React, { forwardRef, useEffect, useLayoutEffect, useRef } from 'react';
import Phaser from 'phaser';

export interface IRefPhaserGame {
    game: Phaser.Game | null;
    scene: Phaser.Scene | null;
}

interface IProps {
    config: Phaser.Types.Core.GameConfig;
    className?: string;
}

export const PhaserGame = forwardRef<IRefPhaserGame, IProps>(({ config, className }, ref) => {
    const gameContainerRef = useRef<HTMLDivElement>(null);
    const game = useRef<Phaser.Game | null>(null);

    useLayoutEffect(() => {
        if (!gameContainerRef.current) return;
        
        const finalConfig = {
            ...config,
            parent: gameContainerRef.current,
        };
        
        if (!game.current) {
            game.current = new Phaser.Game(finalConfig);
            if (ref) {
                if (typeof ref === 'function') {
                    ref({ game: game.current, scene: null });
                } else {
                    ref.current = { game: game.current, scene: null };
                }
            }
        }

        return () => {
            if (game.current) {
                game.current.destroy(true);
                game.current = null;
            }
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    return <div ref={gameContainerRef} className={className} />;
});

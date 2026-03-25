import Phaser from 'phaser';
import { useGameStore, BURRITO_TIERS } from '../../store/gameStore';
import { audioService } from '../audio';

export default class GameScene extends Phaser.Scene {
    private enemy!: Phaser.GameObjects.Sprite;
    private enemyTween?: Phaser.Tweens.Tween;
    private particleEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
    private activeProjectiles: number = 0;
    private storeUnsubscribe: (() => void) | null = null;
    private currentHpText!: Phaser.GameObjects.Text;
    private burnDotTimer?: Phaser.Time.TimerEvent;
    private poisonDotTimer?: Phaser.Time.TimerEvent;
    private freezeActive: boolean = false;
    
    constructor() {
        super('GameScene');
    }

    create() {
        const { width, height } = this.scale;
        
        // Background
        this.add.rectangle(0, 0, width, height, 0x87CEEB).setOrigin(0); // Sky blue
        
        // Ground
        this.add.rectangle(0, height - 100, width, 100, 0x228B22).setOrigin(0); // Forest green

        // Add Enemy Sprite
        this.enemy = this.add.sprite(width / 2, height / 2, 'enemy_donkey');
        this.enemy.setScale(2);
        
        // Check if we should start movement immediately
        const initialState = useGameStore.getState();
        if (initialState.gameState === 'PLAYING') {
            this.setupEnemyAppearance();
            this.activeProjectiles = 0;
        } else if (initialState.gameState === 'DEFEAT' || initialState.gameState === 'VICTORY') {
             // ensure it's not active if loaded in these states
        }
        
        // Input Listener
        this.input.on('pointerdown', this.handleThrow, this);
        
        // Setup state subscription
        this.storeUnsubscribe = useGameStore.subscribe(
            (state, prevState) => this.handleStateChange(state, prevState)
        );

        this.events.on('destroy', () => {
            if (this.storeUnsubscribe) this.storeUnsubscribe();
        });
    }

    private setupEnemyAppearance() {
        const state = useGameStore.getState();
        const isHeston = state.killCount === 25; // Heston

        if (this.enemyTween) {
            this.enemyTween.stop();
            this.enemyTween = undefined;
        }

        if (isHeston) {
            this.enemy.setTexture('enemy_heston');
            this.enemy.setScale(2);
            // Heston stands on the ground (ground top is height - 100, half height is 180)
            this.enemy.setPosition(this.scale.width / 2, this.scale.height - 280);
        } else {
            this.enemy.setTexture('enemy_donkey');
            this.enemy.setScale(2);
            this.enemy.setPosition(this.scale.width / 2, this.scale.height / 2);
            this.startEnemyMovement();
        }
    }

    private handleStateChange(state: any, prevState: any) {
        // Handle transition from MENU to PLAYING
        if (state.gameState === 'PLAYING' && prevState.gameState === 'MENU') {
            this.activeProjectiles = 0;
            this.setupEnemyAppearance();
        }

        // Handle Cutscene trigger via state update
        if (state.gameState === 'CUTSCENE' && prevState.gameState !== 'CUTSCENE') {
            this.playHestonCutscene();
        }

        // Handle enemy respawn visual changes
        if (state.gameState === 'PLAYING' && (prevState.gameState === 'VICTORY' || prevState.gameState === 'DEFEAT')) {
            this.activeProjectiles = 0;
            this.enemy.setAngle(0); // Reset rotation to fix upside-down bug
            this.enemy.setAlpha(0);
            this.enemy.setPosition(this.scale.width / 2, -100);
            
            if (this.enemyTween) {
                this.enemyTween.stop();
                this.enemyTween = undefined;
            }

            const isHeston = state.killCount === 25;
            this.enemy.setTexture(isHeston ? 'enemy_heston' : 'enemy_donkey');
            this.enemy.setScale(2);

            const targetY = isHeston ? this.scale.height - 280 : this.scale.height / 2;
            
            this.tweens.add({
                targets: this.enemy,
                y: targetY,
                alpha: 1,
                duration: 500,
                ease: 'Bounce.easeOut',
                onComplete: () => {
                    if (!isHeston && state.gameState === 'PLAYING') {
                        this.startEnemyMovement();
                    }
                }
            });
        }

        // Handle enemy defeated
        if (state.gameState === 'VICTORY' && prevState.gameState === 'PLAYING') {
            audioService.playVictory();
            
            // Stop movement
            if (this.enemyTween) {
                this.enemyTween.stop();
            }
            
            this.tweens.add({
                targets: this.enemy,
                y: this.scale.height + 200,
                angle: 180,
                duration: 800,
                ease: 'Power2'
            });
        }
        
        // Handle player defeat (ran out of burritos)
        if (state.gameState === 'DEFEAT' && prevState.gameState === 'PLAYING') {
            audioService.playDefeat();
            
            if (this.enemyTween) {
                this.enemyTween.stop();
            }
            
            // Laugh/shake animation for enemy
            this.tweens.add({
                targets: this.enemy,
                y: this.enemy.y - 50,
                yoyo: true,
                duration: 150,
                repeat: 3
            });
        }
    }

    private moveToRandomPosition() {
        if (!this.enemy || !this.enemy.active) return;
        const state = useGameStore.getState();
        if (state.gameState !== 'PLAYING') return;

        const { width, height } = this.scale;
        
        // Define safe movement bounds (accounting for scaling to keep entirely on screen)
        const paddingX = 200;
        const paddingTop = 200;
        const paddingBottom = 250; 
        
        const minX = paddingX;
        const maxX = width - paddingX;
        const minY = paddingTop;
        const maxY = height - paddingBottom;
        
        const nextX = Phaser.Math.Between(minX, maxX);
        const nextY = Phaser.Math.Between(minY, maxY);

        const distance = Phaser.Math.Distance.Between(this.enemy.x, this.enemy.y, nextX, nextY);
        
        const speedMultiplier = 1 + (state.killCount * 0.15); // Scales speed based on kills
        const baseSpeed = 250 * speedMultiplier; // Pixels per second
        
        const duration = (distance / baseSpeed) * 1000;

        // Skip movement if it's Heston
        if (state.killCount === 25) return;

        this.enemyTween = this.tweens.add({
            targets: this.enemy,
            x: nextX,
            y: nextY,
            duration: Math.max(400, duration), // Min duration to prevent extreme snapping
            ease: 'Sine.easeInOut',
            onComplete: () => {
                this.moveToRandomPosition();
            }
        });
    }

    private startEnemyMovement() {
        if (this.enemyTween) {
            this.enemyTween.stop();
        }
        
        this.moveToRandomPosition();
    }

    private handleThrow(pointer: Phaser.Input.Pointer) {
        const state = useGameStore.getState();
        if (state.gameState !== 'PLAYING') return;

        // Check if player has throws remaining
        if (!state.useThrow()) {
            // Out of throws and no projectiles flying - trigger defeat if enemy still alive
            if (state.enemyHp > 0 && this.activeProjectiles === 0 && state.gameState === 'PLAYING') {
                // Double check they didn't just get a refund
                if (useGameStore.getState().throwsRemaining <= 0) {
                   useGameStore.setState({ gameState: 'DEFEAT' });
                }
            }
            return;
        }

        this.activeProjectiles++;

        // Play throw sound
        audioService.playThrow();

        const tier = BURRITO_TIERS[state.equippedTier];
        const startX = this.scale.width / 2;
        const startY = this.scale.height; // Throw from the bottom
        
        const targetX = pointer.x;
        const targetY = pointer.y;

        // Projectile visual representation based on tier
        let scale = 1.2;
        let speed = 700 + (tier.id * 50); // Speed scales slightly with tier

        const projectile = this.add.sprite(startX, startY, 'base_burrito')
            .setOrigin(0.5)
            .setScale(scale * 1.8)
            .setTint(tier.color); // Apply tier color

        // Particle trail
        const emitter = this.add.particles(0, 0, 'particle', {
            speed: 100,
            scale: { start: 1, end: 0 },
            blendMode: 'ADD',
            tint: tier.color,
            lifespan: 300
        });
        emitter.startFollow(projectile);

        // Calculate travel time based on distance
        const distance = Phaser.Math.Distance.Between(startX, startY, targetX, targetY);
        const duration = (distance / speed) * 1000;

        // Animate throwing "into" the screen
        this.tweens.add({
            targets: projectile,
            x: targetX,
            y: targetY,
            scale: scale * 0.4, // Shrink as it goes further away
            angle: 360 * 3, // Spin effect
            duration: duration,
            ease: 'Sine.easeOut', // Fast start, decelerates towards end
            onComplete: () => {
                this.activeProjectiles--;

                // Check if the projectile landed on the donkey
                const hitDist = Phaser.Math.Distance.Between(projectile.x, projectile.y, this.enemy.x, this.enemy.y);
                
                // Hit radius ~150 pixels (since donkey is now 200x200 scaled by 2)
                if (hitDist < 150 && this.enemy.alpha > 0 && state.gameState === 'PLAYING') {
                    this.hitEnemy(tier);
                } else {
                    // Miss - refund the throw
                    useGameStore.getState().refundThrow();
                    
                    // Miss indicator
                    const missText = this.add.text(targetX, targetY, 'MISS!', {
                        fontSize: '32px',
                        color: '#aaaaaa',
                        fontStyle: 'bold',
                        stroke: '#000000',
                        strokeThickness: 4
                    }).setOrigin(0.5);
                    
                    this.tweens.add({
                        targets: missText,
                        y: missText.y - 50,
                        alpha: 0,
                        duration: 800,
                        onComplete: () => missText.destroy()
                    });
                }

                projectile.destroy();
                // Clean up attached particles
                this.children.list.forEach(c => {
                    if (c instanceof Phaser.GameObjects.Particles.ParticleEmitter && c.particleClass) {
                        c.stop();
                        setTimeout(() => c.destroy(), 300);
                    }
                });

                // Defeat check
                const currentState = useGameStore.getState();
                if (currentState.gameState === 'PLAYING' && currentState.enemyHp > 0 && currentState.throwsRemaining <= 0 && this.activeProjectiles <= 0) {
                    // Small delay to allow refund to process if it was a miss
                    setTimeout(() => {
                        const finalState = useGameStore.getState();
                        if (finalState.gameState === 'PLAYING' && finalState.enemyHp > 0 && finalState.throwsRemaining <= 0 && this.activeProjectiles <= 0) {
                            useGameStore.setState({ gameState: 'DEFEAT' });
                        }
                    }, 50);
                }
            }
        });
    }

    private hitEnemy(tier: any) {
        const state = useGameStore.getState();
        if (state.gameState !== 'PLAYING') return;

        // Play hit sound
        audioService.playHit();

        // Apply base damage
        state.dealDamage(tier.damage);

        // Apply special abilities
        this.applyAbility(tier);

        const newState = useGameStore.getState();

        // Hit flash
        this.enemy.setTint(0xff0000);
        this.time.delayedCall(100, () => {
            if (this.enemy) this.enemy.clearTint();
        });

        // Hit shake
        const originalX = this.enemy.x;
        const originalY = this.enemy.y;
        this.tweens.add({
            targets: this.enemy,
            x: originalX + Phaser.Math.Between(-15, 15),
            y: originalY + Phaser.Math.Between(-15, 15),
            yoyo: true,
            duration: 50,
            repeat: 1,
            onComplete: () => {
                // Return to intended coordinate based on tween or just let the continuous movement overwrite it
            }
        });

        // Floating Damage Number
        this.showDamageText(tier.damage, this.enemy.x, this.enemy.y - 50, '#ff0000');

        // Check victory condition
        if (newState.enemyHp <= 0) {
            this.handleVictory();
        }
    }

    private applyAbility(tier: any) {
        if (tier.ability === 'burn') {
            // Apply 3 damage per second for 3 seconds
            let ticks = 0;
            if (this.burnDotTimer) this.burnDotTimer.remove();
            
            this.burnDotTimer = this.time.addEvent({
                delay: 1000,
                repeat: 2,
                callback: () => {
                    const state = useGameStore.getState();
                    if (state.gameState === 'PLAYING' && state.enemyHp > 0) {
                        state.dealDamage(3);
                        this.showDamageText(3, this.enemy.x, this.enemy.y, '#FFA500'); // Orange for fire
                        
                        // Fire particle effect
                        const fire = this.add.particles(this.enemy.x + Phaser.Math.Between(-30, 30), this.enemy.y + Phaser.Math.Between(-30, 30), 'particle', {
                            speed: 50, scale: { start: 1, end: 0 }, tint: 0xFF4500, lifespan: 500, blendMode: 'ADD'
                        });
                        this.time.delayedCall(500, () => fire.destroy());
                        
                        if (useGameStore.getState().enemyHp <= 0) this.handleVictory();
                    }
                }
            });
        } else if (tier.ability === 'scatter') {
            // 3 extra fragments dealing 8 damage each
            for (let i = 0; i < 3; i++) {
                this.time.delayedCall(50 * (i + 1), () => {
                    const state = useGameStore.getState();
                    if (state.gameState === 'PLAYING' && state.enemyHp > 0) {
                        state.dealDamage(8);
                        this.showDamageText(8, this.enemy.x + Phaser.Math.Between(-40, 40), this.enemy.y + Phaser.Math.Between(-40, 40), '#00FF00');
                        
                        // Small explosion effect
                        const pop = this.add.particles(this.enemy.x, this.enemy.y, 'particle', {
                            speed: 100, scale: { start: 0.5, end: 0 }, tint: 0x00FF00, lifespan: 300
                        });
                        this.time.delayedCall(300, () => pop.destroy());
                        
                        if (useGameStore.getState().enemyHp <= 0) this.handleVictory();
                    }
                });
            }
        } else if (tier.ability === 'explosive') {
             // Just massive single hit (already applied via base damage), but add visual
             const boom = this.add.particles(this.enemy.x, this.enemy.y, 'particle', {
                 speed: 300, scale: { start: 2, end: 0 }, tint: 0xFF6347, lifespan: 600, maxParticles: 20
             });
             this.time.delayedCall(600, () => boom.destroy());
        } else if (tier.ability === 'pierce') { // Galaxy pulse
             // Apply 30 extra damage instantly
             const state = useGameStore.getState();
             state.dealDamage(30);
             this.showDamageText(30, this.enemy.x, this.enemy.y - 80, '#9370DB');
             
             // Shockwave ring
             const ring = this.add.circle(this.enemy.x, this.enemy.y, 10).setStrokeStyle(4, 0x9370DB);
             this.tweens.add({
                 targets: ring,
                 radius: 150,
                 alpha: 0,
                 duration: 500,
                 onComplete: () => ring.destroy()
             });
             if (useGameStore.getState().enemyHp <= 0) this.handleVictory();
        }
        // Others (freeze, lightning, poison) could be added similarly if needed.
    }

    private showDamageText(amount: number, x: number, y: number, color: string) {
        const dmgText = this.add.text(
            x + Phaser.Math.Between(-20, 20),
            y + Phaser.Math.Between(-20, 20),
            `-${amount}`,
            { fontSize: '36px', color: color, fontStyle: 'bold', stroke: '#ffffff', strokeThickness: 4 }
        ).setOrigin(0.5);

        this.tweens.add({
            targets: dmgText,
            y: dmgText.y - 100,
            alpha: 0,
            duration: 800,
            ease: 'Power2',
            onComplete: () => dmgText.destroy()
        });
    }

    private handleVictory() {
        // The store handles the state transition to 'VICTORY' or 'CUTSCENE' automatically when HP hits 0
        // We handle the cutscene trigger in handleStateChange
        const state = useGameStore.getState();
        if (state.gameState === 'CUTSCENE') {
            // Already handled via subscription
        }
    }

    private playHestonCutscene() {
        // Stop movement
        if (this.enemyTween) this.enemyTween.stop();
        
        // Slow motion effect via timescale doesn't work well on standard tweens out of the box unless configured,
        // so we'll just use longer duration tweens.
        
        // Create donkey offscreen left
        const flyingDonkey = this.add.sprite(-100, this.enemy.y - 50, 'enemy_donkey').setScale(1.5);
        
        // Diarrhea particles
        const diarrheaEmitter = this.add.particles(0, 0, 'particle', {
            speed: { min: 100, max: 300 },
            angle: { min: 150, max: 210 },
            scale: { start: 1.5, end: 0 },
            tint: 0x8B4513, // Brown
            lifespan: 800,
            gravityY: 300,
            frequency: 20
        });
        diarrheaEmitter.startFollow(flyingDonkey, -40, 20); // attach to bum

        // Big visual text so the user knows it's a cutscene
        const cutsceneText = this.add.text(this.scale.width / 2, 100, 'EPIC FINALE!', {
            fontSize: '64px',
            color: '#FFD700',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: cutsceneText,
            alpha: 1,
            yoyo: true,
            repeat: -1,
            duration: 500
        });

        // Animate donkey flying in slowly
        this.tweens.add({
            targets: flyingDonkey,
            x: this.enemy.x,
            y: this.enemy.y,
            duration: 2000,
            ease: 'Sine.easeIn',
            onComplete: () => {
                // Crash!
                try { audioService.playHit(); } catch (e) {}
                
                // Big explosion
                const crashParticles = this.add.particles(this.enemy.x, this.enemy.y, 'particle', {
                    speed: 400, scale: { start: 3, end: 0 }, tint: 0xFFFFFF, lifespan: 1000, maxParticles: 50
                });
                
                // Knock Heston off screen
                this.tweens.add({
                    targets: this.enemy,
                    x: this.scale.width + 200,
                    y: -200,
                    angle: 720,
                    duration: 1500,
                    ease: 'Power2',
                    onComplete: () => {
                        this.time.delayedCall(500, () => {
                            if (crashParticles) crashParticles.destroy();
                        });
                        if (diarrheaEmitter) diarrheaEmitter.stop();
                        if (cutsceneText) cutsceneText.destroy();
                        
                        // After Heston flies off, trigger victory and maybe special celebratory UI
                        useGameStore.setState({ gameState: 'VICTORY' });
                    }
                });
                
                // Donkey keeps flying offscreen right
                this.tweens.add({
                    targets: flyingDonkey,
                    x: this.scale.width + 200,
                    y: this.enemy.y + 100,
                    duration: 1500,
                    ease: 'Linear',
                    onComplete: () => {
                        flyingDonkey.destroy();
                        diarrheaEmitter.destroy();
                    }
                });
            }
        });
    }
}

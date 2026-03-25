import Phaser from 'phaser';

export default class Preloader extends Phaser.Scene {
    constructor() {
        super('Preloader');
    }

    preload() {
        // We will generate the textures programmatically
        const g = this.make.graphics({ x: 0, y: 0 });
        
        // --- Jet Surfboard ---
        // Back Wing
        g.fillStyle(0x999999);
        g.fillEllipse(100, 175, 60, 15);
        
        // Jet Flame
        g.fillStyle(0xFF4500);
        g.fillEllipse(0, 185, 30, 12);
        g.fillStyle(0xFFD700);
        g.fillEllipse(10, 185, 15, 6);

        // Thruster
        g.fillStyle(0x444444);
        g.fillRect(15, 175, 20, 20);

        // Tail fin
        g.beginPath();
        g.moveTo(40, 185);
        g.lineTo(25, 150);
        g.lineTo(55, 185);
        g.fillPath();

        // Main board
        g.fillStyle(0xcccccc);
        g.fillEllipse(100, 185, 150, 25); 

        // Front Wing
        g.fillStyle(0xa9a9a9);
        g.fillEllipse(110, 195, 70, 15);
        // ---------------------

        // Darker grey-brown for back legs
        g.fillStyle(0x5a4a3e);
        g.fillRect(50, 130, 15, 45); // Back left leg
        g.fillRect(110, 130, 15, 45); // Front left leg
        
        // Donkey tail
        g.lineStyle(6, 0x3b3024);
        g.beginPath();
        g.moveTo(45, 100);
        g.lineTo(25, 140);
        g.strokePath();

        // Main grey-brown body
        g.fillStyle(0x7c6b5d);
        g.fillRoundedRect(40, 85, 110, 60, 20); // Body

        // Foreground legs
        g.fillRect(65, 130, 15, 45); // Back right leg
        g.fillRect(125, 130, 15, 45); // Front right leg
        
        // Neck
        g.fillRect(120, 50, 25, 45);

        // Human Caricature Head
        g.fillStyle(0xFFA07A); // Light salmon/skin tone
        g.fillCircle(135, 40, 30); // Head
        
        // Ears (Large)
        g.fillEllipse(100, 40, 10, 25);
        g.fillEllipse(170, 40, 10, 25);
        
        // Eyes
        g.fillStyle(0xFFFFFF);
        g.fillCircle(125, 35, 7);
        g.fillCircle(145, 35, 7);
        g.fillStyle(0x000000);
        g.fillCircle(125, 35, 3);
        g.fillCircle(145, 35, 3);
        
        // Smile
        g.lineStyle(3, 0x000000);
        g.beginPath();
        g.arc(135, 50, 15, 0.2 * Math.PI, 0.8 * Math.PI, false);
        g.strokePath();

        g.generateTexture('enemy_donkey', 220, 220);

        // Generate basic particle texture
        const p = this.make.graphics({ x:0, y:0 });
        p.fillStyle(0xFFFFFF);
        p.fillCircle(4, 4, 4);
        p.generateTexture('particle', 8, 8);

        // Generate base burrito texture (grayscale to allow tinting)
        const b = this.make.graphics({ x:0, y:0 });
        // Foil wrapping
        b.fillStyle(0xd0d0d0);
        b.fillRoundedRect(0, 10, 25, 40, 5);
        // Inner foil folds
        b.lineStyle(2, 0xa0a0a0);
        b.beginPath(); b.moveTo(10, 10); b.lineTo(10, 50); b.strokePath();
        // Burrito body (white so it tints perfectly to the tier color)
        b.fillStyle(0xffffff);
        b.fillRoundedRect(20, 10, 50, 40, 15);
        // Fold marks on wrapper
        b.lineStyle(2, 0xe0e0e0);
        b.beginPath(); b.moveTo(40, 15); b.lineTo(40, 45); b.strokePath();
        b.beginPath(); b.moveTo(55, 20); b.lineTo(55, 40); b.strokePath();
        b.generateTexture('base_burrito', 70, 60);

        // Generate Heston texture
        const h = this.make.graphics({ x:0, y:0 });
        // Body (suit)
        h.fillStyle(0x333333);
        h.fillRect(40, 60, 40, 60);
        // Legs
        h.fillStyle(0x222222);
        h.fillRect(45, 120, 10, 50);
        h.fillRect(65, 120, 10, 50);
        // Arms
        h.fillStyle(0x333333);
        h.fillRect(25, 60, 15, 40);
        h.fillRect(80, 60, 15, 40);
        // Head
        h.fillStyle(0xffdbac);
        h.fillCircle(60, 35, 25);
        // Eyes
        h.fillStyle(0xFFFFFF);
        h.fillCircle(52, 30, 5);
        h.fillCircle(68, 30, 5);
        h.fillStyle(0x000000);
        h.fillCircle(52, 30, 2);
        h.fillCircle(68, 30, 2);
        // Mouth
        h.lineStyle(2, 0x000000);
        h.beginPath();
        h.moveTo(50, 45);
        h.lineTo(70, 45);
        h.strokePath();
        h.generateTexture('enemy_heston', 120, 180);
    }

    create() {
        this.scene.start('GameScene');
    }
}

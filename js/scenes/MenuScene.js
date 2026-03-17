class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        // Background
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x2a1a0a);

        // Title
        this.add.text(cx, 120, '🍽️ Restaurant Rush! 🍽️', {
            fontSize: '48px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#ffdd44',
            stroke: '#000000',
            strokeThickness: 6,
        }).setOrigin(0.5);

        // Subtitle
        this.add.text(cx, 185, 'Serve customers, earn money, grow your restaurant!', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#ffffff',
        }).setOrigin(0.5);

        // Play button
        const playBtn = this.add.rectangle(cx, 300, 220, 60, 0x44aa44, 1)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(3, 0x228822);

        this.add.text(cx, 300, '▶  PLAY', {
            fontSize: '32px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5);

        playBtn.on('pointerover', () => playBtn.setFillStyle(0x55cc55));
        playBtn.on('pointerout', () => playBtn.setFillStyle(0x44aa44));
        playBtn.on('pointerdown', () => {
            this.scene.start('GameScene', {
                money: STARTING_MONEY,
                day: 1,
                ownedTables: STARTING_TABLES.length,
                unlockedFood: [],
            });
        });

        // Instructions
        const instructions = [
            '🏃 Arrow keys or WASD to move',
            '🖱️ Click on tables and counter to interact',
            '📋 Take orders → Kitchen → Serve food',
            '💰 Earn money and expand your restaurant!',
        ];

        instructions.forEach((text, i) => {
            this.add.text(cx, 400 + i * 32, text, {
                fontSize: '16px',
                fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
                color: '#cccccc',
            }).setOrigin(0.5);
        });
    }
}

class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        // Start menu music on first click (browser requires user interaction for audio)
        this.input.once('pointerdown', () => {
            musicManager.playMenuMusic();
        });

        // If returning from game, music context already exists
        if (musicManager.ctx) {
            musicManager.playMenuMusic();
        }

        // Background - warm pizza-colored base
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0xd48b2a);

        // Draw pizza background
        this.drawPizzaBackground();

        // Semi-transparent overlay so text is readable
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.45);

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

        // Mute button
        const muteText = this.add.text(GAME_WIDTH - 20, GAME_HEIGHT - 20, '🔊', {
            fontSize: '24px',
        }).setOrigin(1, 1).setInteractive({ useHandCursor: true });

        muteText.on('pointerdown', () => {
            const on = musicManager.toggleMute();
            muteText.setText(on ? '🔊' : '🔇');
        });

        // Click anywhere hint for audio
        this.add.text(cx, 540, '🎵 Click anywhere to start music', {
            fontSize: '13px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#666666',
        }).setOrigin(0.5);
    }

    drawPizzaBackground() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;
        const gfx = this.add.graphics();

        // Big pizza circle (crust)
        gfx.fillStyle(0xc87e1f, 1);
        gfx.fillCircle(cx, cy, 320);

        // Crust ring
        gfx.lineStyle(28, 0xd4993a, 1);
        gfx.strokeCircle(cx, cy, 306);
        gfx.lineStyle(4, 0xb87a1a, 0.5);
        gfx.strokeCircle(cx, cy, 320);

        // Cheese base
        gfx.fillStyle(0xe8c840, 1);
        gfx.fillCircle(cx, cy, 290);

        // Sauce showing through
        gfx.fillStyle(0xcc3322, 0.3);
        gfx.fillCircle(cx - 40, cy + 20, 260);

        // Slice lines
        gfx.lineStyle(2, 0xb87a1a, 0.4);
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            gfx.lineBetween(cx, cy, cx + Math.cos(angle) * 310, cy + Math.sin(angle) * 310);
        }

        // Pepperoni
        const pepperoniPositions = [
            { x: -80, y: -100 }, { x: 60, y: -60 }, { x: -140, y: 20 },
            { x: 120, y: 80 }, { x: -30, y: 130 }, { x: 170, y: -30 },
            { x: -170, y: -70 }, { x: 50, y: -170 }, { x: -60, y: 60 },
            { x: 140, y: -140 }, { x: -120, y: 160 }, { x: 80, y: 170 },
            { x: -200, y: -130 }, { x: 200, y: 130 }, { x: -10, y: -40 },
        ];
        for (const p of pepperoniPositions) {
            gfx.fillStyle(0xaa2211, 1);
            gfx.fillCircle(cx + p.x, cy + p.y, 18);
            gfx.fillStyle(0x991a0a, 1);
            gfx.fillCircle(cx + p.x, cy + p.y, 13);
            // Tiny highlight
            gfx.fillStyle(0xcc4433, 0.4);
            gfx.fillCircle(cx + p.x - 4, cy + p.y - 4, 6);
        }

        // Scattered pizza emojis around the edges for fun
        const emojis = ['🍕', '🍕', '🍕', '🍕', '🍕', '🍕'];
        emojis.forEach((emoji, i) => {
            const angle = (i / emojis.length) * Math.PI * 2 + 0.3;
            const r = 260;
            this.add.text(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, emoji, {
                fontSize: '28px',
            }).setOrigin(0.5).setAlpha(0.6).setAngle(angle * (180 / Math.PI));
        });
    }
}

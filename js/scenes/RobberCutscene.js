class RobberCutscene extends Phaser.Scene {
    constructor() {
        super({ key: 'RobberCutscene' });
    }

    init(data) {
        this.gameData = data;
    }

    create() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        // Dark alley background
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x1a1a2e);

        // Buildings on sides
        const gfx = this.add.graphics();

        // Left building
        gfx.fillStyle(0x2a2a3e, 1);
        gfx.fillRect(0, 50, 200, 550);
        gfx.lineStyle(2, 0x333355, 0.5);
        gfx.strokeRect(0, 50, 200, 550);
        // Windows (some lit)
        for (let wy = 80; wy < 500; wy += 60) {
            for (let wx = 30; wx < 180; wx += 50) {
                const lit = Math.random() > 0.5;
                gfx.fillStyle(lit ? 0xffdd66 : 0x222233, lit ? 0.4 : 0.8);
                gfx.fillRect(wx, wy, 30, 35);
            }
        }

        // Right building
        gfx.fillStyle(0x2a2a3e, 1);
        gfx.fillRect(700, 80, 200, 520);
        gfx.lineStyle(2, 0x333355, 0.5);
        gfx.strokeRect(700, 80, 200, 520);
        for (let wy = 110; wy < 500; wy += 60) {
            for (let wx = 720; wx < 880; wx += 50) {
                const lit = Math.random() > 0.6;
                gfx.fillStyle(lit ? 0xffdd66 : 0x222233, lit ? 0.3 : 0.8);
                gfx.fillRect(wx, wy, 30, 35);
            }
        }

        // Alley ground
        gfx.fillStyle(0x333344, 1);
        gfx.fillRect(200, 450, 500, 150);

        // Street lamp
        gfx.fillStyle(0x555555, 1);
        gfx.fillRect(cx - 3, 200, 6, 260);
        // Lamp head
        gfx.fillStyle(0xffdd66, 0.8);
        gfx.fillCircle(cx, 200, 15);
        // Lamp glow
        gfx.fillStyle(0xffdd66, 0.08);
        gfx.fillCircle(cx, 300, 120);

        // Scene 1: Player walking, notices something
        const player = this.add.image(100, 470, 'player').setDepth(10).setAlpha(0);

        this.add.text(cx, 30, 'After closing up for the night...', {
            fontSize: '20px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#8888aa',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5);

        // Robbers in the shadows (start hidden)
        const robber1 = this.add.image(500, 470, 'robber').setDepth(8).setAlpha(0);
        const robber2 = this.add.image(560, 475, 'robber').setDepth(8).setAlpha(0).setScale(0.9);
        const robber3 = this.add.image(530, 460, 'robber').setDepth(8).setAlpha(0).setScale(0.95);

        // Speech bubbles (hidden initially)
        const bubble1 = this.add.text(530, 400, '', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ff6666',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setDepth(12).setAlpha(0);

        const bubble2 = this.add.text(530, 370, '', {
            fontSize: '13px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ff8888',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setDepth(12).setAlpha(0);

        const narration = this.add.text(cx, cy - 30, '', {
            fontSize: '22px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
            wordWrap: { width: 500 },
            align: 'center',
        }).setOrigin(0.5).setDepth(20).setAlpha(0);

        // Exclamation mark
        const exclaim = this.add.text(130, 430, '', {
            fontSize: '30px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffdd44',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5).setDepth(15).setAlpha(0);

        // === Animation Timeline ===

        // Player walks in from left
        this.tweens.add({
            targets: player,
            alpha: 1,
            x: 280,
            duration: 2000,
            ease: 'Sine.easeInOut',
        });

        // At 2s: robbers fade in from shadows
        this.time.delayedCall(2000, () => {
            this.tweens.add({ targets: robber1, alpha: 0.8, duration: 800 });
            this.tweens.add({ targets: robber2, alpha: 0.7, duration: 800, delay: 200 });
            this.tweens.add({ targets: robber3, alpha: 0.75, duration: 800, delay: 400 });
        });

        // At 3s: robbers talk
        this.time.delayedCall(3000, () => {
            bubble1.setText('"We need more help..."');
            this.tweens.add({ targets: bubble1, alpha: 1, duration: 400 });
        });

        this.time.delayedCall(4500, () => {
            bubble2.setText('"That restaurant has lots of money..."');
            this.tweens.add({ targets: bubble2, alpha: 1, duration: 400 });
        });

        // At 5.5s: player notices
        this.time.delayedCall(5500, () => {
            exclaim.setText('❗');
            this.tweens.add({ targets: exclaim, alpha: 1, y: 420, duration: 300, ease: 'Back.easeOut' });
        });

        // At 6.5s: narration
        this.time.delayedCall(6500, () => {
            narration.setText('The robbers are teaming up!\nWatch out — they\'ll come in groups now!');
            this.tweens.add({ targets: narration, alpha: 1, duration: 500 });
        });

        // At 9s: player runs away
        this.time.delayedCall(9000, () => {
            this.tweens.add({
                targets: player,
                x: -50,
                duration: 800,
                ease: 'Power2',
            });
        });

        // At 10s: fade to black and continue
        this.time.delayedCall(10000, () => {
            this.cameras.main.fadeOut(500, 0, 0, 0);
        });

        this.time.delayedCall(10600, () => {
            this.scene.start('ShopScene', this.gameData);
        });

        // Skip button
        const skipText = this.add.text(GAME_WIDTH - 20, GAME_HEIGHT - 20, 'Skip ▶▶', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#666688',
        }).setOrigin(1, 1).setDepth(25).setInteractive({ useHandCursor: true });
        skipText.on('pointerover', () => skipText.setColor('#aaaacc'));
        skipText.on('pointerout', () => skipText.setColor('#666688'));
        skipText.on('pointerdown', () => {
            this.scene.start('ShopScene', this.gameData);
        });

        // Space/click to skip
        this.input.keyboard.on('keydown-SPACE', () => {
            this.scene.start('ShopScene', this.gameData);
        });
    }
}

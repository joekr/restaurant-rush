class PartyCutscene extends Phaser.Scene {
    constructor() {
        super({ key: 'PartyCutscene' });
    }

    init(data) {
        this.gameData = data;
    }

    create() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        // Dark room initially
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x111122);

        // Room interior (hidden, revealed on "lights on")
        this.roomBg = this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0xfff0dd).setAlpha(0);

        const gfx = this.add.graphics().setAlpha(0);
        this.roomGfx = gfx;

        // Floor
        gfx.fillStyle(0xffccaa, 1);
        gfx.fillRect(0, 400, GAME_WIDTH, 200);

        // Walls
        gfx.fillStyle(0xffddcc, 1);
        gfx.fillRect(0, 50, GAME_WIDTH, 350);

        // Banner
        gfx.fillStyle(0xff6688, 1);
        gfx.fillRoundedRect(cx - 200, 80, 400, 50, 10);
        gfx.lineStyle(3, 0xcc3366, 1);
        gfx.strokeRoundedRect(cx - 200, 80, 400, 50, 10);

        // Balloons
        const balloonColors = [0xff4466, 0x44aaff, 0xffdd44, 0x44dd88, 0xff88cc, 0xaa88ff];
        const balloonPositions = [
            { x: 100, y: 120 }, { x: 200, y: 90 }, { x: 350, y: 110 },
            { x: 550, y: 100 }, { x: 700, y: 85 }, { x: 800, y: 115 },
            { x: 150, y: 70 }, { x: 450, y: 75 }, { x: 650, y: 95 },
        ];
        for (let i = 0; i < balloonPositions.length; i++) {
            const bp = balloonPositions[i];
            const bc = balloonColors[i % balloonColors.length];
            // String
            gfx.lineStyle(1, 0x888888, 0.5);
            gfx.lineBetween(bp.x, bp.y + 15, bp.x + 3, bp.y + 45);
            // Balloon
            gfx.fillStyle(bc, 0.85);
            gfx.fillEllipse(bp.x, bp.y, 22, 28);
            // Shine
            gfx.fillStyle(0xffffff, 0.3);
            gfx.fillCircle(bp.x - 4, bp.y - 6, 4);
        }

        // Streamers
        gfx.lineStyle(3, 0xff88aa, 0.6);
        gfx.lineBetween(0, 70, 200, 140);
        gfx.lineBetween(200, 140, 400, 80);
        gfx.lineBetween(400, 80, 600, 150);
        gfx.lineBetween(600, 150, GAME_WIDTH, 60);
        gfx.lineStyle(3, 0x88ccff, 0.6);
        gfx.lineBetween(0, 90, 250, 160);
        gfx.lineBetween(250, 160, 500, 100);
        gfx.lineBetween(500, 100, 750, 170);
        gfx.lineBetween(750, 170, GAME_WIDTH, 80);

        // Cake on table
        gfx.fillStyle(0x8b6b4a, 1);
        gfx.fillRoundedRect(cx - 50, 370, 100, 30, 4);
        // Cake
        gfx.fillStyle(0xffccdd, 1);
        gfx.fillRoundedRect(cx - 30, 320, 60, 55, 8);
        gfx.fillStyle(0xff88aa, 1);
        gfx.fillRoundedRect(cx - 30, 320, 60, 15, { tl: 8, tr: 8, bl: 0, br: 0 });
        // Candles
        gfx.fillStyle(0xffdd44, 1);
        gfx.fillRect(cx - 10, 305, 4, 18);
        gfx.fillRect(cx + 6, 305, 4, 18);
        // Flames
        gfx.fillStyle(0xff6633, 1);
        gfx.fillEllipse(cx - 8, 302, 5, 7);
        gfx.fillEllipse(cx + 8, 302, 5, 7);

        // Animals standing around (hidden initially)
        this.partyAnimals = [];
        const animalXPositions = [120, 250, 380, 520, 650, 780];
        for (let i = 0; i < 6; i++) {
            const a = this.add.image(animalXPositions[i], 440, `customer${i}`);
            a.setDepth(5).setAlpha(0);
            this.partyAnimals.push(a);
        }

        // Player
        this.playerSprite = this.add.image(cx, 450, 'player').setDepth(6).setAlpha(0);

        // Text elements
        this.surpriseText = this.add.text(cx, cy, 'SURPRISE!', {
            fontSize: '60px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ff4466',
            stroke: '#ffffff',
            strokeThickness: 6,
            fontStyle: 'bold',
        }).setOrigin(0.5).setDepth(20).setAlpha(0).setScale(0);

        this.bannerText = this.add.text(cx, 105, '🎉 CONGRATULATIONS! 🎉', {
            fontSize: '22px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#cc3366',
            strokeThickness: 2,
            fontStyle: 'bold',
        }).setOrigin(0.5).setDepth(3).setAlpha(0);

        this.messageText = this.add.text(cx, 200, '', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#664444',
            stroke: '#ffffff',
            strokeThickness: 2,
            wordWrap: { width: 500 },
            align: 'center',
        }).setOrigin(0.5).setDepth(10).setAlpha(0);

        // === Animation sequence ===

        // Dark room with "..." text
        const dotsText = this.add.text(cx, cy, '...', {
            fontSize: '40px',
            color: '#444466',
        }).setOrigin(0.5);

        // 1.5s: lights come on!
        this.time.delayedCall(1500, () => {
            dotsText.destroy();
            // Room lights up
            this.tweens.add({ targets: this.roomBg, alpha: 1, duration: 300 });
            this.tweens.add({ targets: gfx, alpha: 1, duration: 300 });

            // Animals pop in
            this.partyAnimals.forEach((a, i) => {
                this.tweens.add({
                    targets: a,
                    alpha: 1,
                    y: 440,
                    duration: 300,
                    delay: i * 80,
                    ease: 'Back.easeOut',
                });
            });

            // Player appears
            this.tweens.add({ targets: this.playerSprite, alpha: 1, duration: 400, delay: 200 });
        });

        // 2s: SURPRISE!
        this.time.delayedCall(2000, () => {
            this.tweens.add({
                targets: this.surpriseText,
                alpha: 1,
                scaleX: 1,
                scaleY: 1,
                duration: 500,
                ease: 'Back.easeOut',
            });

            // Confetti burst
            this.spawnConfetti();
        });

        // 3.5s: surprise text fades, banner shows
        this.time.delayedCall(3500, () => {
            this.tweens.add({ targets: this.surpriseText, alpha: 0, duration: 400 });
            this.tweens.add({ targets: this.bannerText, alpha: 1, duration: 400 });
        });

        // 4.5s: congratulations message
        this.time.delayedCall(4500, () => {
            this.messageText.setText(
                "You survived 2 days! Your restaurant is growing!\n" +
                "Your friends threw you a surprise party! 🎂\n\n" +
                "Keep going — bigger things are coming!"
            );
            this.tweens.add({ targets: this.messageText, alpha: 1, duration: 500 });
        });

        // 6s: more confetti
        this.time.delayedCall(6000, () => this.spawnConfetti());

        // 8s: party animals jump for joy
        this.time.delayedCall(8000, () => {
            this.partyAnimals.forEach((a, i) => {
                this.tweens.add({
                    targets: a,
                    y: a.y - 20,
                    duration: 200,
                    delay: i * 100,
                    yoyo: true,
                    repeat: 2,
                    ease: 'Sine.easeOut',
                });
            });
        });

        // 10.5s: fade out and continue
        this.time.delayedCall(10500, () => {
            this.cameras.main.fadeOut(500, 0, 0, 0);
        });

        this.time.delayedCall(11100, () => {
            this.scene.start('ShopScene', this.gameData);
        });

        // Skip
        const skipText = this.add.text(GAME_WIDTH - 20, GAME_HEIGHT - 20, 'Skip ▶▶', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#888888',
        }).setOrigin(1, 1).setDepth(25).setInteractive({ useHandCursor: true });
        skipText.on('pointerdown', () => this.scene.start('ShopScene', this.gameData));

        this.input.keyboard.on('keydown-SPACE', () => this.scene.start('ShopScene', this.gameData));
    }

    spawnConfetti() {
        const colors = [0xff4466, 0x44aaff, 0xffdd44, 0x44dd88, 0xff88cc, 0xaa88ff, 0xff8833];
        for (let i = 0; i < 40; i++) {
            const x = Phaser.Math.Between(50, GAME_WIDTH - 50);
            const confetti = this.add.rectangle(
                x, -10,
                Phaser.Math.Between(4, 8),
                Phaser.Math.Between(4, 10),
                colors[i % colors.length]
            ).setDepth(15).setAngle(Phaser.Math.Between(0, 360));

            this.tweens.add({
                targets: confetti,
                y: GAME_HEIGHT + 20,
                x: x + Phaser.Math.Between(-60, 60),
                angle: Phaser.Math.Between(180, 720),
                duration: Phaser.Math.Between(1500, 3000),
                ease: 'Sine.easeIn',
                onComplete: () => confetti.destroy(),
            });
        }
    }
}

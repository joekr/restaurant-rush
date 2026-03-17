class CutsceneScene extends Phaser.Scene {
    constructor() {
        super({ key: 'CutsceneScene' });
    }

    init(data) {
        this.gameData = data;
        this.currentSlide = 0;
    }

    create() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        // Define the cutscene slides
        this.slides = [
            {
                bg: 0x88ccff,
                text: "You've always dreamed of running your own restaurant...",
                emoji: '💭',
                drawScene: (gfx) => {
                    // Sky background with clouds
                    gfx.fillStyle(0xffffff, 0.6);
                    gfx.fillEllipse(200, 180, 120, 40);
                    gfx.fillEllipse(240, 170, 80, 30);
                    gfx.fillEllipse(650, 200, 100, 35);
                    gfx.fillEllipse(680, 190, 70, 28);
                    // Thought bubble restaurant
                    gfx.fillStyle(0xffffff, 0.8);
                    gfx.fillRoundedRect(cx - 100, 120, 200, 140, 20);
                    gfx.lineStyle(3, 0x333333, 0.3);
                    gfx.strokeRoundedRect(cx - 100, 120, 200, 140, 20);
                    // Little thought bubbles
                    gfx.fillStyle(0xffffff, 0.7);
                    gfx.fillCircle(cx - 60, 280, 12);
                    gfx.fillCircle(cx - 40, 310, 8);
                },
                emojis: [
                    { e: '🏠', x: cx - 30, y: 180, size: '50px' },
                    { e: '🍽️', x: cx + 30, y: 190, size: '30px' },
                ],
                playerPos: { x: cx - 30, y: 360 },
            },
            {
                bg: 0x77bb77,
                text: "Today's the day! You found the perfect spot!",
                emoji: '🎉',
                drawScene: (gfx) => {
                    // Ground
                    gfx.fillStyle(0x66aa55, 1);
                    gfx.fillRect(0, 380, GAME_WIDTH, 220);
                    // Path
                    gfx.fillStyle(0xccbb88, 1);
                    gfx.fillRect(cx - 40, 380, 80, 220);
                    // Building
                    gfx.fillStyle(0xddccaa, 1);
                    gfx.fillRoundedRect(cx - 120, 140, 240, 240, 10);
                    gfx.lineStyle(3, 0x000000, 0.2);
                    gfx.strokeRoundedRect(cx - 120, 140, 240, 240, 10);
                    // Roof
                    gfx.fillStyle(0xcc5533, 1);
                    gfx.fillTriangle(cx - 140, 150, cx, 60, cx + 140, 150);
                    gfx.lineStyle(3, 0x000000, 0.2);
                    gfx.strokeTriangle(cx - 140, 150, cx, 60, cx + 140, 150);
                    // Door
                    gfx.fillStyle(0x8B4513, 1);
                    gfx.fillRoundedRect(cx - 25, 290, 50, 90, { tl: 12, tr: 12, bl: 0, br: 0 });
                    // Windows
                    gfx.fillStyle(0x88ccff, 0.7);
                    gfx.fillRoundedRect(cx - 95, 190, 55, 55, 6);
                    gfx.fillRoundedRect(cx + 40, 190, 55, 55, 6);
                    // Window cross bars
                    gfx.lineStyle(2, 0xffffff, 0.6);
                    gfx.lineBetween(cx - 68, 190, cx - 68, 245);
                    gfx.lineBetween(cx - 95, 218, cx - 40, 218);
                    gfx.lineBetween(cx + 68, 190, cx + 68, 245);
                    gfx.lineBetween(cx + 40, 218, cx + 95, 218);
                    // "FOR RENT" sign crossed out
                    gfx.fillStyle(0xffffff, 1);
                    gfx.fillRoundedRect(cx - 55, 260, 110, 25, 4);
                    gfx.lineStyle(2, 0x000000, 0.3);
                    gfx.strokeRoundedRect(cx - 55, 260, 110, 25, 4);
                },
                emojis: [
                    { e: '✨', x: cx - 100, y: 100, size: '24px' },
                    { e: '✨', x: cx + 100, y: 120, size: '20px' },
                    { e: '✨', x: cx + 60, y: 80, size: '16px' },
                ],
                texts: [
                    { t: 'FOR RENT  SOLD!', x: cx, y: 272, size: '13px', color: '#cc3333' },
                ],
                playerPos: { x: cx, y: 420 },
            },
            {
                bg: 0xffcc88,
                text: "Time to put on your apron and get cooking!",
                emoji: '👨‍🍳',
                drawScene: (gfx) => {
                    // Interior — simple kitchen
                    gfx.fillStyle(0xf5e6ca, 1);
                    gfx.fillRoundedRect(60, 120, GAME_WIDTH - 120, 280, 10);
                    gfx.lineStyle(3, 0x000000, 0.15);
                    gfx.strokeRoundedRect(60, 120, GAME_WIDTH - 120, 280, 10);
                    // Counter
                    gfx.fillStyle(0xd4a574, 1);
                    gfx.fillRoundedRect(80, 240, GAME_WIDTH - 160, 16, 4);
                    // Sparkle clean
                    gfx.fillStyle(0xffffff, 0.3);
                    gfx.fillCircle(200, 200, 20);
                    gfx.fillCircle(500, 180, 15);
                    gfx.fillCircle(350, 300, 18);
                },
                emojis: [
                    { e: '✨', x: 200, y: 200, size: '28px' },
                    { e: '✨', x: 500, y: 180, size: '22px' },
                    { e: '✨', x: 350, y: 300, size: '26px' },
                    { e: '🧹', x: 600, y: 320, size: '30px' },
                    { e: '🧽', x: 180, y: 330, size: '24px' },
                ],
                playerPos: { x: cx, y: 350 },
            },
            {
                bg: 0xffaa66,
                text: "Your first customers are on their way! Good luck!",
                emoji: '🍀',
                drawScene: (gfx) => {
                    // Street view
                    gfx.fillStyle(0x888888, 1);
                    gfx.fillRect(0, 370, GAME_WIDTH, 80);
                    // Sidewalk
                    gfx.fillStyle(0xccccbb, 1);
                    gfx.fillRect(0, 350, GAME_WIDTH, 25);
                    // Restaurant front (zoomed in)
                    gfx.fillStyle(0xddccaa, 1);
                    gfx.fillRoundedRect(cx - 160, 80, 320, 270, 8);
                    gfx.lineStyle(3, 0x000000, 0.15);
                    gfx.strokeRoundedRect(cx - 160, 80, 320, 270, 8);
                    // Awning
                    gfx.fillStyle(0xcc3333, 1);
                    for (let i = 0; i < 8; i++) {
                        const ax = cx - 160 + i * 40;
                        gfx.fillTriangle(ax, 80, ax + 20, 110, ax + 40, 80);
                    }
                    // Big window
                    gfx.fillStyle(0x88ccff, 0.6);
                    gfx.fillRoundedRect(cx - 130, 120, 120, 100, 6);
                    gfx.fillRoundedRect(cx + 10, 120, 120, 100, 6);
                    // Door
                    gfx.fillStyle(0x8B4513, 1);
                    gfx.fillRoundedRect(cx - 25, 240, 50, 110, { tl: 10, tr: 10, bl: 0, br: 0 });
                    gfx.fillStyle(0xffcc00, 1);
                    gfx.fillCircle(cx + 15, 295, 4);
                },
                emojis: [
                    { e: '🚶', x: 180, y: 365, size: '28px' },
                    { e: '🚶‍♀️', x: 700, y: 360, size: '26px' },
                    { e: '🚗', x: 120, y: 400, size: '30px' },
                ],
                texts: [
                    { t: '🍽️ Restaurant Rush! 🍽️', x: cx, y: 70, size: '18px', color: '#ffdd44', stroke: true },
                ],
                playerPos: null, // no player on this slide
            },
        ];

        // Background
        this.bg = this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000);

        // Graphics layer for scene drawing
        this.sceneGfx = this.add.graphics();

        // Container for slide content
        this.slideEmojis = [];
        this.slideTexts = [];

        // Text display
        this.storyText = this.add.text(cx, GAME_HEIGHT - 70, '', {
            fontSize: '22px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 5,
            wordWrap: { width: GAME_WIDTH - 100 },
            align: 'center',
        }).setOrigin(0.5).setDepth(20);

        // Big emoji
        this.bigEmoji = this.add.text(cx, GAME_HEIGHT - 110, '', {
            fontSize: '36px',
        }).setOrigin(0.5).setDepth(20);

        // Player character
        this.playerSprite = this.add.image(cx, 360, 'player').setDepth(15).setVisible(false);

        // Bottom bar
        this.add.rectangle(cx, GAME_HEIGHT - 55, GAME_WIDTH, 90, 0x000000, 0.5).setDepth(19);

        // "Click to continue" prompt
        this.continueText = this.add.text(cx, GAME_HEIGHT - 25, '▶ Click to continue', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#aaaaaa',
        }).setOrigin(0.5).setDepth(21);

        // Pulsing animation on continue text
        this.tweens.add({
            targets: this.continueText,
            alpha: { from: 1, to: 0.4 },
            duration: 800,
            yoyo: true,
            repeat: -1,
        });

        // Skip button
        const skipText = this.add.text(GAME_WIDTH - 20, 20, 'Skip ▶▶', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#888888',
        }).setOrigin(1, 0).setDepth(21).setInteractive({ useHandCursor: true });

        skipText.on('pointerover', () => skipText.setColor('#ffffff'));
        skipText.on('pointerout', () => skipText.setColor('#888888'));
        skipText.on('pointerdown', () => this.startGame());

        // Show first slide
        this.showSlide(0);

        // Click to advance
        this.input.on('pointerdown', (pointer) => {
            // Ignore if clicking skip button area
            if (pointer.x > GAME_WIDTH - 80 && pointer.y < 40) return;
            this.nextSlide();
        });

        // Space/Enter to advance
        this.input.keyboard.on('keydown-SPACE', () => this.nextSlide());
        this.input.keyboard.on('keydown-ENTER', () => this.nextSlide());
    }

    showSlide(index) {
        const slide = this.slides[index];
        if (!slide) return;

        // Clean up previous
        this.sceneGfx.clear();
        this.slideEmojis.forEach(e => e.destroy());
        this.slideEmojis = [];
        this.slideTexts.forEach(t => t.destroy());
        this.slideTexts = [];

        // Background color transition
        this.bg.setFillStyle(slide.bg);

        // Draw scene
        if (slide.drawScene) {
            slide.drawScene(this.sceneGfx);
        }

        // Place emojis
        if (slide.emojis) {
            for (const e of slide.emojis) {
                const emoji = this.add.text(e.x, e.y, e.e, {
                    fontSize: e.size || '24px',
                }).setOrigin(0.5).setDepth(10).setAlpha(0);

                this.tweens.add({
                    targets: emoji,
                    alpha: 1,
                    y: e.y - 5,
                    duration: 500,
                    delay: 200,
                    ease: 'Power2',
                });

                this.slideEmojis.push(emoji);
            }
        }

        // Place extra texts
        if (slide.texts) {
            for (const t of slide.texts) {
                const txt = this.add.text(t.x, t.y, t.t, {
                    fontSize: t.size || '14px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: t.color || '#ffffff',
                    stroke: t.stroke ? '#000000' : undefined,
                    strokeThickness: t.stroke ? 4 : 0,
                }).setOrigin(0.5).setDepth(12);
                this.slideTexts.push(txt);
            }
        }

        // Player
        if (slide.playerPos) {
            this.playerSprite.setVisible(true);
            this.playerSprite.setPosition(slide.playerPos.x, slide.playerPos.y);
            this.playerSprite.setAlpha(0);
            this.tweens.add({
                targets: this.playerSprite,
                alpha: 1,
                duration: 400,
            });
        } else {
            this.playerSprite.setVisible(false);
        }

        // Story text — typewriter effect
        this.storyText.setText('');
        this.bigEmoji.setText(slide.emoji);
        this.bigEmoji.setAlpha(0);

        this.tweens.add({
            targets: this.bigEmoji,
            alpha: 1,
            scaleX: { from: 2, to: 1 },
            scaleY: { from: 2, to: 1 },
            duration: 400,
            ease: 'Back.easeOut',
        });

        // Typewriter text
        const fullText = slide.text;
        let charIndex = 0;
        this.typewriterEvent && this.typewriterEvent.remove();
        this.typewriterEvent = this.time.addEvent({
            delay: 35,
            callback: () => {
                charIndex++;
                this.storyText.setText(fullText.substring(0, charIndex));
                if (charIndex >= fullText.length) {
                    this.typewriterEvent.remove();
                }
            },
            repeat: fullText.length - 1,
        });
    }

    nextSlide() {
        // If text is still typing, complete it instantly
        if (this.typewriterEvent && this.typewriterEvent.getOverallProgress() < 1) {
            this.typewriterEvent.remove();
            this.storyText.setText(this.slides[this.currentSlide].text);
            return;
        }

        this.currentSlide++;
        if (this.currentSlide >= this.slides.length) {
            this.startGame();
        } else {
            this.showSlide(this.currentSlide);
        }
    }

    startGame() {
        this.scene.start('GameScene', this.gameData);
    }
}

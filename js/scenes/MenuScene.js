class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        this.selectedGameTrack = 'rush';

        // Stop any music from previous game
        musicManager.stop();

        // Background — notebook paper
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, COLORS.PAPER);

        // Draw notebook paper background
        this.drawNotebookBackground();

        // Semi-transparent overlay so text is readable
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0xfff8e7, 0.3);

        // Title — handwriting style with slight rotation
        const title = this.add.text(cx, 70, 'Restaurant Rush!', {
            fontSize: '44px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#333333',
            stroke: '#fff8e7',
            strokeThickness: 4,
        }).setOrigin(0.5);
        title.setAngle(-1.5);

        // Doodle underline under title
        const titleGfx = this.add.graphics();
        titleGfx.lineStyle(2.5, 0x333333, 0.6);
        titleGfx.beginPath();
        titleGfx.moveTo(cx - 160, 94);
        for (let x = cx - 160; x <= cx + 160; x += 5) {
            titleGfx.lineTo(x + (Math.random() - 0.5) * 2, 94 + (Math.random() - 0.5) * 2);
        }
        titleGfx.strokePath();
        // Second line for sketchy effect
        titleGfx.lineStyle(1.5, 0x333333, 0.3);
        titleGfx.beginPath();
        titleGfx.moveTo(cx - 155, 96);
        for (let x = cx - 155; x <= cx + 155; x += 5) {
            titleGfx.lineTo(x + (Math.random() - 0.5) * 2, 96 + (Math.random() - 0.5) * 2);
        }
        titleGfx.strokePath();

        // Subtitle
        this.add.text(cx, 120, 'Serve customers, earn money, grow your restaurant!', {
            fontSize: '16px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#555555',
        }).setOrigin(0.5);

        // Play button — doodle box
        const playBtnGfx = this.add.graphics();
        playBtnGfx.fillStyle(0x55aa55, 0.2);
        playBtnGfx.fillRoundedRect(cx - 110, 150, 220, 50, 4);
        playBtnGfx.lineStyle(2.5, 0x333333, 0.7);
        this.drawWobbleRect(playBtnGfx, cx - 110, 150, 220, 50);

        const playBtn = this.add.rectangle(cx, 175, 220, 50, 0xffffff, 0)
            .setInteractive({ useHandCursor: true });

        this.add.text(cx, 175, 'PLAY', {
            fontSize: '28px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#333333',
            stroke: '#fff8e7',
            strokeThickness: 2,
        }).setOrigin(0.5);

        playBtn.on('pointerover', () => {
            playBtnGfx.clear();
            playBtnGfx.fillStyle(0x55aa55, 0.35);
            playBtnGfx.fillRoundedRect(cx - 110, 150, 220, 50, 4);
            playBtnGfx.lineStyle(2.5, 0x333333, 0.8);
            this.drawWobbleRect(playBtnGfx, cx - 110, 150, 220, 50);
        });
        playBtn.on('pointerout', () => {
            playBtnGfx.clear();
            playBtnGfx.fillStyle(0x55aa55, 0.2);
            playBtnGfx.fillRoundedRect(cx - 110, 150, 220, 50, 4);
            playBtnGfx.lineStyle(2.5, 0x333333, 0.7);
            this.drawWobbleRect(playBtnGfx, cx - 110, 150, 220, 50);
        });
        playBtn.on('pointerdown', () => {
            this.scene.start('CutsceneScene', {
                money: STARTING_MONEY,
                day: 1,
                ownedTables: STARTING_TABLES.length,
                unlockedFood: [],
                gameTrack: this.selectedGameTrack,
            });
        });

        // --- Game Music Selection ---
        const musicY = 230;

        this.add.text(cx, musicY, 'Choose Game Music:', {
            fontSize: '16px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#555555',
            stroke: '#fff8e7',
            strokeThickness: 1,
        }).setOrigin(0.5);

        this.gameTrackButtons = [];
        GAME_MUSIC_OPTIONS.forEach((key, i) => {
            const track = MUSIC_TRACKS[key];
            const y = musicY + 28 + i * 30;
            const isActive = key === this.selectedGameTrack;

            const bg = this.add.rectangle(cx, y, 280, 26, isActive ? 0xaaccee : 0xeee8d5, 0.5)
                .setStrokeStyle(isActive ? 2 : 1, isActive ? 0x4488cc : 0x999999)
                .setInteractive({ useHandCursor: true });

            const label = this.add.text(cx, y, `${track.name}${isActive ? ' *' : ''}`, {
                fontSize: '14px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: isActive ? '#335588' : '#666666',
            }).setOrigin(0.5);

            // Preview on click
            bg.on('pointerdown', () => {
                this.selectedGameTrack = key;
                musicManager.init();
                musicManager.resume();
                musicManager.playTrack(key);
                // Stop preview after 4 seconds
                this.previewTimer && clearTimeout(this.previewTimer);
                this.previewTimer = setTimeout(() => {
                    if (this.scene.isActive()) {
                        musicManager.stop();
                    }
                }, 4000);
                this.refreshMusicButtons();
            });

            bg.on('pointerover', () => { if (key !== this.selectedGameTrack) bg.setFillStyle(0xddddcc, 0.6); });
            bg.on('pointerout', () => { if (key !== this.selectedGameTrack) bg.setFillStyle(0xeee8d5, 0.5); });

            this.gameTrackButtons.push({ key, bg, label });
        });

        this.add.text(cx, musicY + 28 + GAME_MUSIC_OPTIONS.length * 30 + 8, '(click to preview)', {
            fontSize: '11px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#999999',
        }).setOrigin(0.5);

        // Instructions
        const instrY = 440;
        const instructions = [
            'Arrow keys or WASD to move',
            'Click on tables and counter to interact',
            'Take orders -> Kitchen -> Serve food',
            'Earn money and expand your restaurant!',
        ];

        instructions.forEach((text, i) => {
            this.add.text(cx, instrY + i * 28, text, {
                fontSize: '14px',
                fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
                color: '#666666',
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
    }

    refreshMusicButtons() {
        for (const btn of this.gameTrackButtons) {
            const isActive = btn.key === this.selectedGameTrack;
            btn.bg.setFillStyle(isActive ? 0xaaccee : 0xeee8d5, 0.5);
            btn.bg.setStrokeStyle(isActive ? 2 : 1, isActive ? 0x4488cc : 0x999999);
            btn.label.setText(`${MUSIC_TRACKS[btn.key].name}${isActive ? ' *' : ''}`);
            btn.label.setColor(isActive ? '#335588' : '#666666');
        }
    }

    // Helper: draw a wobbly rectangle
    drawWobbleRect(gfx, x, y, w, h) {
        const wb = 1.5;
        gfx.beginPath();
        gfx.moveTo(x + (Math.random() - 0.5) * wb, y + (Math.random() - 0.5) * wb);
        // Top edge
        for (let i = 0; i <= 8; i++) {
            gfx.lineTo(x + (w * i / 8) + (Math.random() - 0.5) * wb, y + (Math.random() - 0.5) * wb);
        }
        // Right edge
        for (let i = 0; i <= 6; i++) {
            gfx.lineTo(x + w + (Math.random() - 0.5) * wb, y + (h * i / 6) + (Math.random() - 0.5) * wb);
        }
        // Bottom edge
        for (let i = 8; i >= 0; i--) {
            gfx.lineTo(x + (w * i / 8) + (Math.random() - 0.5) * wb, y + h + (Math.random() - 0.5) * wb);
        }
        // Left edge
        for (let i = 6; i >= 0; i--) {
            gfx.lineTo(x + (Math.random() - 0.5) * wb, y + (h * i / 6) + (Math.random() - 0.5) * wb);
        }
        gfx.closePath();
        gfx.strokePath();
    }

    drawNotebookBackground() {
        const gfx = this.add.graphics();

        // Blue horizontal lines (notebook paper)
        gfx.lineStyle(1, COLORS.PAPER_LINES, 0.2);
        for (let y = 24; y < GAME_HEIGHT; y += 24) {
            gfx.lineBetween(0, y, GAME_WIDTH, y);
        }

        // Red margin line on the left
        gfx.lineStyle(1.5, COLORS.MARGIN_RED, 0.3);
        gfx.lineBetween(70, 0, 70, GAME_HEIGHT);

        // Pen border around edges — sketchy double line
        gfx.lineStyle(2, COLORS.INK, 0.3);
        this.drawWobbleRect(gfx, 8, 8, GAME_WIDTH - 16, GAME_HEIGHT - 16);
        gfx.lineStyle(1, COLORS.INK, 0.15);
        this.drawWobbleRect(gfx, 12, 12, GAME_WIDTH - 24, GAME_HEIGHT - 24);

        // Doodle food items scattered around
        const doodleItems = [
            { x: 120, y: 160, draw: (g) => this.drawDoodleBurger(g) },
            { x: 780, y: 120, draw: (g) => this.drawDoodlePizza(g) },
            { x: 100, y: 380, draw: (g) => this.drawDoodleStar(g) },
            { x: 800, y: 400, draw: (g) => this.drawDoodleHeart(g) },
            { x: 150, y: 520, draw: (g) => this.drawDoodleCoffee(g) },
            { x: 760, y: 520, draw: (g) => this.drawDoodleFork(g) },
        ];

        for (const item of doodleItems) {
            const ig = this.add.graphics();
            ig.setPosition(item.x, item.y);
            item.draw(ig);
        }
    }

    drawDoodleBurger(gfx) {
        gfx.lineStyle(1.5, COLORS.INK, 0.25);
        // Top bun
        gfx.beginPath();
        gfx.arc(0, -5, 15, Math.PI, 0);
        gfx.strokePath();
        // Patty
        gfx.beginPath();
        gfx.moveTo(-15, -2);
        gfx.lineTo(15, -2);
        gfx.strokePath();
        // Bottom bun
        gfx.beginPath();
        gfx.moveTo(-14, 0);
        gfx.lineTo(-14, 5);
        gfx.lineTo(14, 5);
        gfx.lineTo(14, 0);
        gfx.strokePath();
    }

    drawDoodlePizza(gfx) {
        gfx.lineStyle(1.5, COLORS.INK, 0.25);
        // Triangle slice
        gfx.beginPath();
        gfx.moveTo(0, -15);
        gfx.lineTo(-12, 10);
        gfx.lineTo(12, 10);
        gfx.closePath();
        gfx.strokePath();
        // Pepperoni dots
        gfx.fillStyle(COLORS.INK, 0.15);
        gfx.fillCircle(-3, 0, 3);
        gfx.fillCircle(4, 4, 2.5);
    }

    drawDoodleStar(gfx) {
        gfx.lineStyle(1.5, COLORS.INK, 0.2);
        gfx.beginPath();
        for (let i = 0; i < 5; i++) {
            const outerAngle = (i * 2 * Math.PI / 5) - Math.PI / 2;
            const innerAngle = outerAngle + Math.PI / 5;
            const ox = Math.cos(outerAngle) * 14;
            const oy = Math.sin(outerAngle) * 14;
            const ix = Math.cos(innerAngle) * 6;
            const iy = Math.sin(innerAngle) * 6;
            if (i === 0) gfx.moveTo(ox, oy);
            else gfx.lineTo(ox, oy);
            gfx.lineTo(ix, iy);
        }
        gfx.closePath();
        gfx.strokePath();
    }

    drawDoodleHeart(gfx) {
        gfx.lineStyle(1.5, COLORS.INK, 0.2);
        gfx.beginPath();
        gfx.moveTo(0, 4);
        gfx.splineTo([-10, -4, -12, -12, -6, -14, 0, -8]);
        gfx.moveTo(0, 4);
        gfx.splineTo([10, -4, 12, -12, 6, -14, 0, -8]);
        gfx.strokePath();
    }

    drawDoodleCoffee(gfx) {
        gfx.lineStyle(1.5, COLORS.INK, 0.2);
        // Cup
        gfx.beginPath();
        gfx.moveTo(-8, -5);
        gfx.lineTo(-6, 8);
        gfx.lineTo(6, 8);
        gfx.lineTo(8, -5);
        gfx.closePath();
        gfx.strokePath();
        // Handle
        gfx.beginPath();
        gfx.arc(10, 2, 5, -Math.PI / 2, Math.PI / 2);
        gfx.strokePath();
        // Steam
        gfx.beginPath();
        gfx.moveTo(-2, -7);
        gfx.lineTo(-3, -12);
        gfx.lineTo(-1, -15);
        gfx.strokePath();
        gfx.beginPath();
        gfx.moveTo(3, -7);
        gfx.lineTo(2, -13);
        gfx.lineTo(4, -16);
        gfx.strokePath();
    }

    drawDoodleFork(gfx) {
        gfx.lineStyle(1.5, COLORS.INK, 0.2);
        // Handle
        gfx.beginPath();
        gfx.moveTo(0, 12);
        gfx.lineTo(0, -2);
        gfx.strokePath();
        // Tines
        for (let i = -2; i <= 2; i++) {
            gfx.beginPath();
            gfx.moveTo(i * 3, -2);
            gfx.lineTo(i * 3, -12);
            gfx.strokePath();
        }
    }
}

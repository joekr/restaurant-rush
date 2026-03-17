class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        this.selectedGameTrack = 'rush';
        this.selectedCharacter = 'boy';

        // Stop any music from previous game
        musicManager.stop();

        // Background — orange
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0xff8c00);
        // Slightly darker orange gradient at edges
        this.add.rectangle(cx, 0, GAME_WIDTH, 80, 0xe67600, 0.4);
        this.add.rectangle(cx, GAME_HEIGHT, GAME_WIDTH, 80, 0xe67600, 0.4);

        // Pizza everywhere!
        const pizzaPositions = [
            { x: 80, y: 80, s: '32px', r: -15 },
            { x: 200, y: 150, s: '24px', r: 10 },
            { x: 750, y: 70, s: '30px', r: 20 },
            { x: 830, y: 160, s: '22px', r: -5 },
            { x: 60, y: 300, s: '28px', r: 25 },
            { x: 140, y: 450, s: '20px', r: -20 },
            { x: 820, y: 320, s: '26px', r: 15 },
            { x: 760, y: 470, s: '24px', r: -10 },
            { x: 100, y: 550, s: '22px', r: 30 },
            { x: 800, y: 550, s: '20px', r: -25 },
            { x: 300, y: 50, s: '18px', r: 5 },
            { x: 600, y: 40, s: '20px', r: -8 },
            { x: 50, y: 190, s: '18px', r: 12 },
            { x: 850, y: 240, s: '16px', r: -18 },
            { x: 170, y: 350, s: '26px', r: -12 },
            { x: 730, y: 380, s: '22px', r: 22 },
            { x: 90, y: 480, s: '16px', r: 8 },
            { x: 810, y: 500, s: '18px', r: -15 },
            { x: 400, y: 560, s: '20px', r: 14 },
            { x: 500, y: 30, s: '16px', r: -6 },
        ];
        for (const p of pizzaPositions) {
            this.add.text(p.x, p.y, '🍕', { fontSize: p.s }).setOrigin(0.5).setAngle(p.r).setAlpha(0.7);
        }

        // Dark overlay behind content area for readability
        this.add.rectangle(cx, cy, 600, 520, 0x000000, 0.25).setOrigin(0.5);

        // Title — bright and fun
        const title = this.add.text(cx, 70, 'Restaurant Rush!', {
            fontSize: '44px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#7e57c2',
            stroke: '#ffffff',
            strokeThickness: 5,
            fontStyle: 'bold',
        }).setOrigin(0.5);

        // Sparkle decorations next to title
        const titleDecoGfx = this.add.graphics();
        this.drawAnimeSparkle(titleDecoGfx, cx - 180, 65, 8, 0xffd740);
        this.drawAnimeSparkle(titleDecoGfx, cx + 180, 65, 8, 0xffd740);
        this.drawAnimeSparkle(titleDecoGfx, cx - 160, 80, 4, 0xff80ab);
        this.drawAnimeSparkle(titleDecoGfx, cx + 160, 80, 4, 0xff80ab);

        // Clean underline
        const underGfx = this.add.graphics();
        underGfx.fillStyle(0xffd740, 0.6);
        underGfx.fillRoundedRect(cx - 155, 92, 310, 4, 2);

        // Subtitle
        this.add.text(cx, 120, 'Serve customers, earn money, grow your restaurant!', {
            fontSize: '16px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#9575cd',
        }).setOrigin(0.5);

        // Play button — cute rounded pastel shape
        const playBtnGfx = this.add.graphics();
        this.drawCuteButton(playBtnGfx, cx - 110, 150, 220, 50, 0x81c784, 0.8);

        const playBtn = this.add.rectangle(cx, 175, 220, 50, 0xffffff, 0)
            .setInteractive({ useHandCursor: true });

        this.add.text(cx, 175, 'PLAY', {
            fontSize: '28px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#ffffff',
            stroke: '#2e7d32',
            strokeThickness: 3,
            fontStyle: 'bold',
        }).setOrigin(0.5);

        playBtn.on('pointerover', () => {
            playBtnGfx.clear();
            this.drawCuteButton(playBtnGfx, cx - 110, 150, 220, 50, 0x66bb6a, 0.95);
        });
        playBtn.on('pointerout', () => {
            playBtnGfx.clear();
            this.drawCuteButton(playBtnGfx, cx - 110, 150, 220, 50, 0x81c784, 0.8);
        });
        playBtn.on('pointerdown', () => {
            // Set the player texture based on selection
            this.textures.remove('player');
            this.textures.addImage('player', this.textures.get(`player_${this.selectedCharacter}`).getSourceImage());

            this.scene.start('CutsceneScene', {
                money: STARTING_MONEY,
                day: 1,
                ownedTables: STARTING_TABLES.length,
                unlockedFood: [],
                gameTrack: this.selectedGameTrack,
                character: this.selectedCharacter,
            });
        });

        // --- Character Selection ---
        const charY = 215;
        this.add.text(cx, charY, 'Choose Character:', {
            fontSize: '16px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#9575cd',
            fontStyle: 'bold',
        }).setOrigin(0.5);

        // Character options: Boy, Girl, Seal Boy, Seal Girl
        this.charOptions = [
            { key: 'boy', texture: 'player_boy', label: 'Cat Boy', color: 0x4488cc, bgColor: 0xbbddff },
            { key: 'girl', texture: 'player_girl', label: 'Bunny Girl', color: 0xcc44aa, bgColor: 0xf8bbd0 },
            { key: 'seal_boy', texture: 'player_seal_boy', label: 'Seal Boy', color: 0x556688, bgColor: 0xbbccdd },
            { key: 'seal_girl', texture: 'player_seal_girl', label: 'Seal Girl', color: 0x886699, bgColor: 0xddccee },
        ];

        this.charButtons = [];
        const totalW = this.charOptions.length * 75;
        const startX = cx - totalW / 2 + 37;

        this.charOptions.forEach((opt, i) => {
            const ox = startX + i * 75;
            const isActive = opt.key === this.selectedCharacter;

            const bg = this.add.rectangle(ox, charY + 40, 65, 70, opt.bgColor, isActive ? 0.6 : 0.2)
                .setStrokeStyle(isActive ? 2.5 : 1.5, opt.color)
                .setInteractive({ useHandCursor: true })
                .setDepth(0);

            const preview = this.add.image(ox, charY + 38, opt.texture).setScale(1.1).setDepth(1);

            const label = this.add.text(ox, charY + 78, opt.label, {
                fontSize: '10px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: isActive ? `#${opt.color.toString(16)}` : '#999999',
                fontStyle: isActive ? 'bold' : 'normal',
            }).setOrigin(0.5).setDepth(1);

            bg.on('pointerdown', () => {
                this.selectedCharacter = opt.key;
                this.refreshCharacterButtons();
            });

            this.charButtons.push({ key: opt.key, bg, label, opt });
        });

        // --- Game Music Selection ---
        const musicY = 320;

        this.add.text(cx, musicY, 'Choose Game Music:', {
            fontSize: '16px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#9575cd',
            fontStyle: 'bold',
        }).setOrigin(0.5);

        this.gameTrackButtons = [];
        GAME_MUSIC_OPTIONS.forEach((key, i) => {
            const track = MUSIC_TRACKS[key];
            const y = musicY + 28 + i * 30;
            const isActive = key === this.selectedGameTrack;

            const bg = this.add.rectangle(cx, y, 280, 26, isActive ? 0xce93d8 : 0xe1bee7, 0.5)
                .setStrokeStyle(isActive ? 2 : 1, isActive ? 0x7b1fa2 : 0xba68c8)
                .setInteractive({ useHandCursor: true });

            bg.setData('radius', 8);

            const label = this.add.text(cx, y, `${track.name}${isActive ? ' *' : ''}`, {
                fontSize: '14px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: isActive ? '#4a148c' : '#7e57c2',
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

            bg.on('pointerover', () => { if (key !== this.selectedGameTrack) bg.setFillStyle(0xd1c4e9, 0.6); });
            bg.on('pointerout', () => { if (key !== this.selectedGameTrack) bg.setFillStyle(0xe1bee7, 0.5); });

            this.gameTrackButtons.push({ key, bg, label });
        });

        this.add.text(cx, musicY + 28 + GAME_MUSIC_OPTIONS.length * 30 + 8, '(click to preview)', {
            fontSize: '11px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ba68c8',
        }).setOrigin(0.5);

        // Instructions (compact)
        this.add.text(cx, 530, 'WASD/Arrows to move  •  Click tables & counter  •  Take orders → Serve food!', {
            fontSize: '12px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#9575cd',
        }).setOrigin(0.5);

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
            btn.bg.setFillStyle(isActive ? 0xce93d8 : 0xe1bee7, 0.5);
            btn.bg.setStrokeStyle(isActive ? 2 : 1, isActive ? 0x7b1fa2 : 0xba68c8);
            btn.label.setText(`${MUSIC_TRACKS[btn.key].name}${isActive ? ' *' : ''}`);
            btn.label.setColor(isActive ? '#4a148c' : '#7e57c2');
        }
    }

    refreshCharacterButtons() {
        for (const btn of this.charButtons) {
            const isActive = btn.key === this.selectedCharacter;
            btn.bg.setFillStyle(btn.opt.bgColor, isActive ? 0.6 : 0.2);
            btn.bg.setStrokeStyle(isActive ? 2.5 : 1.5, btn.opt.color);
            btn.label.setColor(isActive ? `#${btn.opt.color.toString(16)}` : '#999999');
            btn.label.setFontStyle(isActive ? 'bold' : 'normal');
        }
    }

    // Helper: draw a cute rounded button
    drawCuteButton(gfx, x, y, w, h, color, alpha) {
        gfx.fillStyle(color, alpha);
        gfx.fillRoundedRect(x, y, w, h, 14);
        gfx.lineStyle(2.5, 0x443355, 0.6);
        gfx.strokeRoundedRect(x, y, w, h, 14);
    }

    // Helper: draw sparkle (4-pointed star)
    drawAnimeSparkle(gfx, x, y, size, color) {
        gfx.fillStyle(color, 0.6);
        gfx.beginPath();
        gfx.moveTo(x, y - size);
        gfx.lineTo(x + size * 0.3, y - size * 0.3);
        gfx.lineTo(x + size, y);
        gfx.lineTo(x + size * 0.3, y + size * 0.3);
        gfx.lineTo(x, y + size);
        gfx.lineTo(x - size * 0.3, y + size * 0.3);
        gfx.lineTo(x - size, y);
        gfx.lineTo(x - size * 0.3, y - size * 0.3);
        gfx.closePath();
        gfx.fillPath();
    }

    // Helper: draw a filled heart
    drawAnimeHeart(gfx, x, y, size, color) {
        gfx.fillStyle(color, 0.4);
        gfx.beginPath();
        gfx.moveTo(x, y + size * 0.6);
        gfx.lineTo(x - size, y - size * 0.2);
        gfx.arc(x - size * 0.5, y - size * 0.5, size * 0.55, Math.PI * 0.8, 0, false);
        gfx.arc(x + size * 0.5, y - size * 0.5, size * 0.55, Math.PI, Math.PI * 0.2, false);
        gfx.lineTo(x + size, y - size * 0.2);
        gfx.closePath();
        gfx.fillPath();
    }

    // Helper: draw a filled 5-pointed star
    drawAnimeStar(gfx, x, y, r, color) {
        gfx.fillStyle(color, 0.4);
        gfx.beginPath();
        for (let i = 0; i < 5; i++) {
            const oAngle = (i * 2 * Math.PI / 5) - Math.PI / 2;
            const iAngle = oAngle + Math.PI / 5;
            const ox = x + Math.cos(oAngle) * r;
            const oy = y + Math.sin(oAngle) * r;
            const ix = x + Math.cos(iAngle) * (r * 0.4);
            const iy = y + Math.sin(iAngle) * (r * 0.4);
            if (i === 0) gfx.moveTo(ox, oy);
            else gfx.lineTo(ox, oy);
            gfx.lineTo(ix, iy);
        }
        gfx.closePath();
        gfx.fillPath();
    }
}

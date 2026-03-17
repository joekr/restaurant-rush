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

        // Background — soft pastel gradient layers
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0xf3e5f5);
        this.add.rectangle(cx, cy - 80, GAME_WIDTH, 300, 0xede7f6, 0.6);
        this.add.rectangle(cx, cy + 150, GAME_WIDTH, 200, 0xfce4ec, 0.4);

        // Scattered cute decorations (stars, hearts, sparkles)
        const decoGfx = this.add.graphics();
        this.drawAnimeSparkle(decoGfx, 120, 140, 8, 0xffd740);
        this.drawAnimeSparkle(decoGfx, 780, 100, 6, 0xff80ab);
        this.drawAnimeSparkle(decoGfx, 100, 400, 5, 0xb388ff);
        this.drawAnimeSparkle(decoGfx, 800, 420, 7, 0xffd740);
        this.drawAnimeSparkle(decoGfx, 150, 530, 4, 0x80d8ff);
        this.drawAnimeSparkle(decoGfx, 760, 530, 5, 0xff80ab);
        // Hearts
        this.drawAnimeHeart(decoGfx, 90, 280, 10, 0xff80ab);
        this.drawAnimeHeart(decoGfx, 810, 300, 8, 0xce93d8);
        // Stars
        this.drawAnimeStar(decoGfx, 180, 180, 12, 0xffd740);
        this.drawAnimeStar(decoGfx, 720, 160, 10, 0xffd740);
        this.drawAnimeStar(decoGfx, 130, 480, 8, 0xfff176);
        this.drawAnimeStar(decoGfx, 770, 480, 9, 0xfff176);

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

        // Boy option
        const boyX = cx - 70;
        const boyPreview = this.add.image(boyX, charY + 40, 'player_boy').setScale(1.2);
        this.boyBg = this.add.rectangle(boyX, charY + 40, 60, 70, 0xbbddff, 0.5)
            .setStrokeStyle(2.5, 0x4488cc)
            .setInteractive({ useHandCursor: true });
        this.boyBg.setDepth(0); boyPreview.setDepth(1);
        this.boyLabel = this.add.text(boyX, charY + 80, 'Boy', {
            fontSize: '13px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#4488cc',
            fontStyle: 'bold',
        }).setOrigin(0.5).setDepth(1);

        // Girl option
        const girlX = cx + 70;
        const girlPreview = this.add.image(girlX, charY + 40, 'player_girl').setScale(1.2);
        this.girlBg = this.add.rectangle(girlX, charY + 40, 60, 70, 0xf3e5f5, 0.3)
            .setStrokeStyle(1.5, 0xba68c8)
            .setInteractive({ useHandCursor: true });
        this.girlBg.setDepth(0); girlPreview.setDepth(1);
        this.girlLabel = this.add.text(girlX, charY + 80, 'Girl', {
            fontSize: '13px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ba68c8',
        }).setOrigin(0.5).setDepth(1);

        this.boyBg.on('pointerdown', () => {
            this.selectedCharacter = 'boy';
            this.refreshCharacterButtons();
        });
        this.girlBg.on('pointerdown', () => {
            this.selectedCharacter = 'girl';
            this.refreshCharacterButtons();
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
        const isBoy = this.selectedCharacter === 'boy';
        this.boyBg.setFillStyle(0xbbddff, isBoy ? 0.5 : 0.15);
        this.boyBg.setStrokeStyle(isBoy ? 2.5 : 1, isBoy ? 0x4488cc : 0xaaaacc);
        this.boyLabel.setColor(isBoy ? '#4488cc' : '#aaaacc');
        this.boyLabel.setFontStyle(isBoy ? 'bold' : 'normal');

        this.girlBg.setFillStyle(0xf8bbd0, !isBoy ? 0.5 : 0.15);
        this.girlBg.setStrokeStyle(!isBoy ? 2.5 : 1, !isBoy ? 0xdd5599 : 0xccaacc);
        this.girlLabel.setColor(!isBoy ? '#dd5599' : '#ccaacc');
        this.girlLabel.setFontStyle(!isBoy ? 'bold' : 'normal');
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

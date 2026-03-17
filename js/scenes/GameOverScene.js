class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    init(data) {
        this.day = data.day || 1;
        this.finalMoney = data.finalMoney || 0;
    }

    create() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        // Background
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x1a0a0a);

        // Game Over text
        this.add.text(cx, 150, '😔 Restaurant Closed!', {
            fontSize: '42px',
            fontFamily: "'Comic Sans MS', 'Chalkboard SE', sans-serif",
            color: '#ff6644',
            stroke: '#000000',
            strokeThickness: 6,
        }).setOrigin(0.5);

        this.add.text(cx, 220, 'You ran out of money!', {
            fontSize: '20px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#cccccc',
        }).setOrigin(0.5);

        this.add.text(cx, 270, `You survived ${this.day} day${this.day > 1 ? 's' : ''}!`, {
            fontSize: '24px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffdd44',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5);

        // Try again button
        const retryBtn = this.add.rectangle(cx, 370, 240, 60, 0x44aa44)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(3, 0x228822);

        this.add.text(cx, 370, '🔄 Try Again!', {
            fontSize: '28px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5);

        retryBtn.on('pointerover', () => retryBtn.setFillStyle(0x55cc55));
        retryBtn.on('pointerout', () => retryBtn.setFillStyle(0x44aa44));
        retryBtn.on('pointerdown', () => {
            this.scene.start('GameScene', {
                money: STARTING_MONEY,
                day: 1,
                ownedTables: STARTING_TABLES.length,
                unlockedFood: [],
            });
        });

        // Menu button
        const menuBtn = this.add.rectangle(cx, 450, 200, 45, 0x4466aa)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(2, 0x224488);

        this.add.text(cx, 450, '🏠 Main Menu', {
            fontSize: '20px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
        }).setOrigin(0.5);

        menuBtn.on('pointerover', () => menuBtn.setFillStyle(0x5588cc));
        menuBtn.on('pointerout', () => menuBtn.setFillStyle(0x4466aa));
        menuBtn.on('pointerdown', () => {
            this.scene.start('MenuScene');
        });
    }
}

class FurnitureScene extends Phaser.Scene {
    constructor() {
        super({ key: 'FurnitureScene' });
    }

    init(data) {
        this.gameState = data;
        this.money = data.money || 0;
        this.ownedFurniture = data.ownedFurniture || [];
        this.showDriving = data._skipDrive ? false : true;
        if (data._cart) {
            this.cart = data._cart.map(name => FURNITURE_ITEMS.find(f => f.name === name)).filter(Boolean);
        } else {
            this.cart = [];
        }
    }

    create() {
        if (this.showDriving) {
            this.playDrivingScene();
        } else {
            this.showStore();
        }
    }

    playDrivingScene() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        // Road background
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x87ceeb);
        // Ground
        this.add.rectangle(cx, GAME_HEIGHT - 80, GAME_WIDTH, 160, 0x66aa55);
        // Road
        const roadGfx = this.add.graphics();
        roadGfx.fillStyle(0x555555, 1);
        roadGfx.fillRect(0, GAME_HEIGHT - 140, GAME_WIDTH, 80);
        // Road lines
        roadGfx.fillStyle(0xffdd44, 1);
        for (let rx = 0; rx < GAME_WIDTH; rx += 60) {
            roadGfx.fillRect(rx, GAME_HEIGHT - 102, 30, 4);
        }

        // Buildings in background
        const buildingColors = [0xddbbaa, 0xbbccdd, 0xccddbb, 0xddccbb, 0xaabbcc];
        for (let bx = 50; bx < GAME_WIDTH; bx += 140) {
            const bh = 80 + Math.random() * 80;
            const bc = buildingColors[Math.floor(Math.random() * buildingColors.length)];
            this.add.rectangle(bx, GAME_HEIGHT - 160 - bh / 2, 100, bh, bc)
                .setStrokeStyle(2, 0x000000, 0.15);
            // Windows
            for (let wy = GAME_HEIGHT - 160 - bh + 15; wy < GAME_HEIGHT - 170; wy += 25) {
                for (let wx = bx - 30; wx <= bx + 30; wx += 25) {
                    this.add.rectangle(wx, wy, 14, 14, 0x88ccff, 0.6);
                }
            }
        }

        // Sun
        this.add.circle(100, 60, 35, 0xffdd44);

        // Car driving across
        const car = this.add.graphics();
        car.fillStyle(0xcc3333, 1);
        car.fillRoundedRect(-30, -15, 60, 25, 6);
        car.fillStyle(0xee4444, 1);
        car.fillRoundedRect(-20, -30, 40, 18, 5);
        // Windows
        car.fillStyle(0x88ccff, 0.8);
        car.fillRoundedRect(-15, -28, 14, 12, 3);
        car.fillRoundedRect(3, -28, 14, 12, 3);
        // Wheels
        car.fillStyle(0x333333, 1);
        car.fillCircle(-18, 12, 8);
        car.fillCircle(18, 12, 8);
        car.fillStyle(0x888888, 1);
        car.fillCircle(-18, 12, 4);
        car.fillCircle(18, 12, 4);

        car.setPosition(-80, GAME_HEIGHT - 120);

        // "Driving to Furniture Store..." text
        const driveText = this.add.text(cx, 40, '🚗 Driving to Furniture Store...', {
            fontSize: '24px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
            fontStyle: 'bold',
        }).setOrigin(0.5);

        // Animate car driving across
        this.tweens.add({
            targets: car,
            x: GAME_WIDTH + 80,
            duration: 2500,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                // Fade out and show store
                this.cameras.main.fadeOut(300, 0, 0, 0);
                this.time.delayedCall(400, () => {
                    this.scene.restart({
                        ...this.gameState,
                        money: this.money,
                        ownedFurniture: [...this.ownedFurniture],
                        _skipDrive: true,
                        _cart: [],
                    });
                });
            },
        });

        // Skip button
        const skipText = this.add.text(GAME_WIDTH - 20, GAME_HEIGHT - 20, 'Skip ▶▶', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#aaaaaa',
        }).setOrigin(1, 1).setInteractive({ useHandCursor: true });
        skipText.on('pointerdown', () => {
            this.scene.restart({
                ...this.gameState,
                money: this.money,
                ownedFurniture: [...this.ownedFurniture],
                _skipDrive: true,
                _cart: [],
            });
        });
    }

    showStore() {
        const cx = GAME_WIDTH / 2;
        const cols = 4;
        const colW = 200;
        const rowH = 90;
        const padX = (GAME_WIDTH - cols * colW) / 2 + colW / 2;

        // Background
        this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xfff3e0);

        // Shelf pattern
        const gfx = this.add.graphics();
        for (let sy = 140; sy < GAME_HEIGHT - 80; sy += 100) {
            gfx.fillStyle(0xffe0b2, 1);
            gfx.fillRoundedRect(20, sy, GAME_WIDTH - 40, 90, 6);
            gfx.lineStyle(1.5, 0xffb74d, 1);
            gfx.strokeRoundedRect(20, sy, GAME_WIDTH - 40, 90, 6);
        }

        // --- Fixed header ---
        this.add.rectangle(cx, 45, GAME_WIDTH, 90, 0xff8c00).setScrollFactor(0).setDepth(20);

        this.add.text(cx, 20, '🪑 Furniture Store', {
            fontSize: '28px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#e65100',
            strokeThickness: 3,
            fontStyle: 'bold',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21);

        this.moneyText = this.add.text(30, 50, '', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#c5e1a5',
            stroke: '#000000',
            strokeThickness: 2,
        }).setScrollFactor(0).setDepth(21);

        this.cartText = this.add.text(GAME_WIDTH - 30, 50, '', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#fff9c4',
            stroke: '#000000',
            strokeThickness: 2,
        }).setOrigin(1, 0).setScrollFactor(0).setDepth(21);

        // --- Fixed footer ---
        this.add.rectangle(cx, GAME_HEIGHT - 30, GAME_WIDTH, 60, 0xff8c00).setScrollFactor(0).setDepth(20);

        // Back button (drive back)
        const backBtn = this.add.rectangle(120, GAME_HEIGHT - 30, 180, 40, 0xef5350)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(2, 0xc62828)
            .setScrollFactor(0).setDepth(21);
        this.add.text(120, GAME_HEIGHT - 30, '🚗 Drive Back', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21);

        backBtn.on('pointerover', () => backBtn.setFillStyle(0xf44336));
        backBtn.on('pointerout', () => backBtn.setFillStyle(0xef5350));
        backBtn.on('pointerdown', () => this.goBack());

        // Checkout button
        const checkoutBtn = this.add.rectangle(GAME_WIDTH - 120, GAME_HEIGHT - 30, 180, 40, 0x66bb6a)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(2, 0x388e3c)
            .setScrollFactor(0).setDepth(21);
        this.checkoutLabel = this.add.text(GAME_WIDTH - 120, GAME_HEIGHT - 30, '✓ Checkout', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21);

        checkoutBtn.on('pointerover', () => checkoutBtn.setFillStyle(0x81c784));
        checkoutBtn.on('pointerout', () => checkoutBtn.setFillStyle(0x66bb6a));
        checkoutBtn.on('pointerdown', () => this.checkout());

        // --- Furniture items grid ---
        const categories = {};
        for (const item of FURNITURE_ITEMS) {
            if (!categories[item.category]) categories[item.category] = [];
            categories[item.category].push(item);
        }

        let yPos = 100;
        for (const [catName, items] of Object.entries(categories)) {
            this.add.text(padX - colW / 2 + 10, yPos, catName, {
                fontSize: '16px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#e65100',
                fontStyle: 'bold',
            });
            yPos += 28;

            items.forEach((item, i) => {
                const col = i % cols;
                const row = Math.floor(i / cols);
                const x = padX + col * colW;
                const y = yPos + row * rowH;

                const owned = this.ownedFurniture.includes(item.name);
                const inCart = this.cart.some(c => c.name === item.name);

                let cardColor, cardAlpha, borderColor;
                if (owned) {
                    cardColor = 0xc8e6c9; cardAlpha = 0.8; borderColor = 0x66bb6a;
                } else if (inCart) {
                    cardColor = 0xfff9c4; cardAlpha = 0.8; borderColor = 0xfdd835;
                } else {
                    cardColor = 0xffffff; cardAlpha = 0.9; borderColor = 0xffb74d;
                }

                this.add.rectangle(x, y, colW - 10, rowH - 10, cardColor, cardAlpha)
                    .setStrokeStyle(2, borderColor);

                this.add.text(x, y - 22, item.emoji, { fontSize: '28px' }).setOrigin(0.5);

                this.add.text(x, y + 6, item.name, {
                    fontSize: '12px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#5d4037',
                    fontStyle: 'bold',
                }).setOrigin(0.5);

                this.add.text(x, y + 20, item.desc, {
                    fontSize: '9px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#888888',
                }).setOrigin(0.5);

                if (owned) {
                    this.add.text(x, y + 34, '✓ Owned', {
                        fontSize: '11px',
                        fontFamily: "'Comic Sans MS', sans-serif",
                        color: '#388e3c',
                        fontStyle: 'bold',
                    }).setOrigin(0.5);
                } else if (inCart) {
                    this.add.text(x, y + 34, 'In Cart ✓', {
                        fontSize: '11px',
                        fontFamily: "'Comic Sans MS', sans-serif",
                        color: '#f9a825',
                        fontStyle: 'bold',
                    }).setOrigin(0.5);
                } else {
                    const canAfford = this.money - this.getCartTotal() >= item.cost;
                    const buyBtn = this.add.rectangle(x, y + 34, 70, 20, canAfford ? 0xff8c00 : 0xcccccc)
                        .setInteractive({ useHandCursor: canAfford })
                        .setStrokeStyle(1, canAfford ? 0xe65100 : 0xaaaaaa);

                    this.add.text(x, y + 34, `$${item.cost}`, {
                        fontSize: '11px',
                        fontFamily: "'Comic Sans MS', sans-serif",
                        color: canAfford ? '#ffffff' : '#888888',
                        fontStyle: 'bold',
                    }).setOrigin(0.5);

                    if (canAfford) {
                        buyBtn.on('pointerover', () => buyBtn.setFillStyle(0xffa726));
                        buyBtn.on('pointerout', () => buyBtn.setFillStyle(0xff8c00));
                        buyBtn.on('pointerdown', () => {
                            this.cart.push(item);
                            this.refreshStore();
                        });
                    }
                }
            });

            const rows = Math.ceil(items.length / cols);
            yPos += rows * rowH + 15;
        }

        // Scrolling
        const contentHeight = yPos + 40;
        const maxScroll = Math.max(0, contentHeight - GAME_HEIGHT + 80);
        this.cameras.main.setBounds(0, 0, GAME_WIDTH, Math.max(GAME_HEIGHT, contentHeight));

        this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
            const cam = this.cameras.main;
            cam.scrollY = Phaser.Math.Clamp(cam.scrollY + deltaY * 0.5, 0, maxScroll);
        });

        this.updateUI();
    }

    getCartTotal() {
        return this.cart.reduce((sum, item) => sum + item.cost, 0);
    }

    updateUI() {
        const cartTotal = this.getCartTotal();
        this.moneyText.setText(`💰 $${this.money}  ${cartTotal > 0 ? `(-$${cartTotal})` : ''}`);
        const cartCount = this.cart.length;
        this.cartText.setText(cartCount > 0 ? `🛒 ${cartCount} item${cartCount > 1 ? 's' : ''} — $${cartTotal}` : '🛒 Cart empty');
        this.checkoutLabel.setText(cartCount > 0 ? `✓ Buy ${cartCount} item${cartCount > 1 ? 's' : ''} ($${cartTotal})` : '✓ Checkout');
    }

    refreshStore() {
        this.updateUI();
        this.scene.restart({
            ...this.gameState,
            money: this.money,
            ownedFurniture: [...this.ownedFurniture],
            _skipDrive: true,
            _cart: this.cart.map(c => c.name),
        });
    }

    checkout() {
        if (this.cart.length === 0) {
            this.goBack();
            return;
        }
        const total = this.getCartTotal();
        if (total > this.money) return;

        this.money -= total;
        for (const item of this.cart) {
            if (!this.ownedFurniture.includes(item.name)) {
                this.ownedFurniture.push(item.name);
            }
        }
        this.cart = [];
        this.goBack();
    }

    goBack() {
        this.scene.start('GameScene', {
            ...this.gameState,
            money: this.money,
            ownedFurniture: [...this.ownedFurniture],
        });
    }
}

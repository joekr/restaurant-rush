class GroceryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GroceryScene' });
    }

    init(data) {
        this.gameState = data;
        this.money = data.money || 0;
        this.unlockedFood = data.unlockedFood || [];
        this.cart = [];
    }

    create() {
        const cx = GAME_WIDTH / 2;

        // Background — store interior
        this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xf5f0ff);

        // Shelf pattern
        const gfx = this.add.graphics();
        for (let sy = 140; sy < GAME_HEIGHT - 80; sy += 100) {
            gfx.fillStyle(0xe8dff0, 1);
            gfx.fillRoundedRect(20, sy, GAME_WIDTH - 40, 90, 6);
            gfx.lineStyle(1.5, 0xccbbdd, 1);
            gfx.strokeRoundedRect(20, sy, GAME_WIDTH - 40, 90, 6);
        }

        // --- Fixed header ---
        this.add.rectangle(cx, 45, GAME_WIDTH, 90, 0x7e57c2).setScrollFactor(0).setDepth(20);

        this.add.text(cx, 20, '🛒 Grocery Store', {
            fontSize: '28px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#4a148c',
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
        this.add.rectangle(cx, GAME_HEIGHT - 30, GAME_WIDTH, 60, 0x7e57c2).setScrollFactor(0).setDepth(20);

        // Back button
        const backBtn = this.add.rectangle(120, GAME_HEIGHT - 30, 180, 40, 0xef5350)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(2, 0xc62828)
            .setScrollFactor(0).setDepth(21);
        this.add.text(120, GAME_HEIGHT - 30, '← Back to Game', {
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

        // --- Food items grid ---
        const ownedNames = this.unlockedFood.map(f => f.name);
        const startY = 100;
        const colW = 140;
        const rowH = 85;
        const cols = 6;
        const padX = (GAME_WIDTH - cols * colW) / 2 + colW / 2;

        // Group by category
        const categories = {};
        for (const item of GROCERY_ITEMS) {
            if (!categories[item.category]) categories[item.category] = [];
            categories[item.category].push(item);
        }

        let yPos = startY;
        for (const [catName, items] of Object.entries(categories)) {
            // Category header
            this.add.text(padX - colW / 2 + 10, yPos, catName, {
                fontSize: '16px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#7e57c2',
                fontStyle: 'bold',
            });
            yPos += 28;

            items.forEach((item, i) => {
                const col = i % cols;
                const row = Math.floor(i / cols);
                const x = padX + col * colW;
                const y = yPos + row * rowH;

                const owned = ownedNames.includes(item.name);
                const inCart = this.cart.some(c => c.name === item.name);

                // Card background
                let cardColor, cardAlpha, borderColor;
                if (owned) {
                    cardColor = 0xc8e6c9; cardAlpha = 0.8; borderColor = 0x66bb6a;
                } else if (inCart) {
                    cardColor = 0xfff9c4; cardAlpha = 0.8; borderColor = 0xfdd835;
                } else {
                    cardColor = 0xffffff; cardAlpha = 0.9; borderColor = 0xccbbdd;
                }

                const card = this.add.rectangle(x, y, colW - 8, rowH - 8, cardColor, cardAlpha)
                    .setStrokeStyle(2, borderColor);

                // Emoji
                this.add.text(x, y - 20, item.emoji, { fontSize: '26px' }).setOrigin(0.5);

                // Name
                this.add.text(x, y + 6, item.name, {
                    fontSize: '11px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#443355',
                    fontStyle: 'bold',
                }).setOrigin(0.5);

                // Price info
                this.add.text(x, y + 20, `Sells: $${item.price}  Cook: ${item.cookTime / 1000}s`, {
                    fontSize: '8px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#888888',
                }).setOrigin(0.5);

                if (owned) {
                    this.add.text(x, y + 32, '✓ Owned', {
                        fontSize: '10px',
                        fontFamily: "'Comic Sans MS', sans-serif",
                        color: '#388e3c',
                        fontStyle: 'bold',
                    }).setOrigin(0.5);
                } else if (inCart) {
                    this.add.text(x, y + 32, 'In Cart ✓', {
                        fontSize: '10px',
                        fontFamily: "'Comic Sans MS', sans-serif",
                        color: '#f9a825',
                        fontStyle: 'bold',
                    }).setOrigin(0.5);
                } else {
                    // Buy button
                    const canAfford = this.money - this.getCartTotal() >= item.cost;
                    const buyBtn = this.add.rectangle(x, y + 32, 60, 18, canAfford ? 0x7e57c2 : 0xcccccc)
                        .setInteractive({ useHandCursor: canAfford })
                        .setStrokeStyle(1, canAfford ? 0x4a148c : 0xaaaaaa);

                    this.add.text(x, y + 32, `$${item.cost}`, {
                        fontSize: '10px',
                        fontFamily: "'Comic Sans MS', sans-serif",
                        color: canAfford ? '#ffffff' : '#888888',
                        fontStyle: 'bold',
                    }).setOrigin(0.5);

                    if (canAfford) {
                        buyBtn.on('pointerover', () => buyBtn.setFillStyle(0x9575cd));
                        buyBtn.on('pointerout', () => buyBtn.setFillStyle(0x7e57c2));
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

        // === DECORATIONS SECTION ===
        yPos += 20;
        this.add.text(cx, yPos, '🎨 DECORATIONS', {
            fontSize: '20px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ff8c00',
            fontStyle: 'bold',
            stroke: '#ffffff',
            strokeThickness: 2,
        }).setOrigin(0.5);
        yPos += 30;

        // Group decorations by category
        const decoCategories = {};
        for (const item of DECORATION_ITEMS) {
            if (!decoCategories[item.category]) decoCategories[item.category] = [];
            decoCategories[item.category].push(item);
        }

        for (const [catName, items] of Object.entries(decoCategories)) {
            this.add.text(padX - colW / 2 + 10, yPos, catName, {
                fontSize: '16px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#ff8c00',
                fontStyle: 'bold',
            });
            yPos += 28;

            items.forEach((item, i) => {
                const col = i % cols;
                const row = Math.floor(i / cols);
                const x = padX + col * colW;
                const y = yPos + row * rowH;

                const owned = this.ownedDecorations.includes(item.name);
                const inCart = this.cart.some(c => c.name === item.name);

                let cardColor, cardAlpha, borderColor;
                if (owned) {
                    cardColor = 0xc8e6c9; cardAlpha = 0.8; borderColor = 0x66bb6a;
                } else if (inCart) {
                    cardColor = 0xfff9c4; cardAlpha = 0.8; borderColor = 0xfdd835;
                } else {
                    cardColor = 0xfff3e0; cardAlpha = 0.9; borderColor = 0xffb74d;
                }

                this.add.rectangle(x, y, colW - 8, rowH - 8, cardColor, cardAlpha)
                    .setStrokeStyle(2, borderColor);

                this.add.text(x, y - 20, item.emoji, { fontSize: '26px' }).setOrigin(0.5);

                this.add.text(x, y + 6, item.name, {
                    fontSize: '10px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#5d4037',
                    fontStyle: 'bold',
                }).setOrigin(0.5);

                this.add.text(x, y + 20, item.desc, {
                    fontSize: '7px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#888888',
                }).setOrigin(0.5);

                if (owned) {
                    this.add.text(x, y + 32, '✓ Placed', {
                        fontSize: '10px',
                        fontFamily: "'Comic Sans MS', sans-serif",
                        color: '#388e3c',
                        fontStyle: 'bold',
                    }).setOrigin(0.5);
                } else if (inCart) {
                    this.add.text(x, y + 32, 'In Cart ✓', {
                        fontSize: '10px',
                        fontFamily: "'Comic Sans MS', sans-serif",
                        color: '#f9a825',
                        fontStyle: 'bold',
                    }).setOrigin(0.5);
                } else {
                    const canAfford = this.money - this.getCartTotal() >= item.cost;
                    const buyBtn = this.add.rectangle(x, y + 32, 60, 18, canAfford ? 0xff8c00 : 0xcccccc)
                        .setInteractive({ useHandCursor: canAfford })
                        .setStrokeStyle(1, canAfford ? 0xe65100 : 0xaaaaaa);

                    this.add.text(x, y + 32, `$${item.cost}`, {
                        fontSize: '10px',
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
        // Restart scene to redraw items with updated cart state
        this.scene.restart({
            ...this.gameState,
            money: this.money,
            unlockedFood: [...this.unlockedFood],
            ownedDecorations: [...this.ownedDecorations],
            _cart: this.cart.map(c => c.name),
        });
    }

    init(data) {
        this.gameState = data;
        this.money = data.money || 0;
        this.unlockedFood = data.unlockedFood || [];
        this.ownedDecorations = data.ownedDecorations || [];
        // Restore cart from restart
        if (data._cart) {
            this.cart = data._cart.map(name =>
                GROCERY_ITEMS.find(g => g.name === name) || DECORATION_ITEMS.find(d => d.name === name)
            ).filter(Boolean);
        } else {
            this.cart = [];
        }
    }

    checkout() {
        if (this.cart.length === 0) {
            this.goBack();
            return;
        }

        const total = this.getCartTotal();
        if (total > this.money) return;

        // Deduct money and add items
        this.money -= total;
        for (const item of this.cart) {
            // Check if it's a food item or decoration
            if (item.cookTime !== undefined) {
                // Food item
                if (!this.unlockedFood.some(f => f.name === item.name)) {
                    this.unlockedFood.push({
                        name: item.name,
                        emoji: item.emoji,
                        cookTime: item.cookTime,
                        price: item.price,
                    });
                }
            } else if (item.spot !== undefined) {
                // Decoration
                if (!this.ownedDecorations.includes(item.name)) {
                    this.ownedDecorations.push(item.name);
                }
            }
        }
        this.cart = [];
        this.goBack();
    }

    goBack() {
        this.scene.start('GameScene', {
            ...this.gameState,
            money: this.money,
            unlockedFood: [...this.unlockedFood],
            ownedDecorations: [...this.ownedDecorations],
        });
    }
}

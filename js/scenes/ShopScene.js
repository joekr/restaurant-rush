class ShopScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ShopScene' });
    }

    init(data) {
        this.money = data.money;
        this.day = data.day;
        this.ownedTables = data.ownedTables;
        this.unlockedFood = data.unlockedFood || [];
        this.dayEarnings = data.dayEarnings || 0;
        this.customersServed = data.customersServed || 0;
        this.customersLost = data.customersLost || 0;
    }

    create() {
        const cx = GAME_WIDTH / 2;

        // Background
        this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x2a1a0a);

        // Day summary header
        this.add.text(cx, 30, `📅 Day ${this.day} Complete!`, {
            fontSize: '32px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffdd44',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5);

        // Stats
        this.add.text(cx, 75, `Earned: $${this.dayEarnings}  |  Served: ${this.customersServed}  |  Lost: ${this.customersLost}`, {
            fontSize: '16px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#cccccc',
        }).setOrigin(0.5);

        // Money display
        this.moneyText = this.add.text(cx, 110, `💰 $${this.money}`, {
            fontSize: '24px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#44dd44',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5);

        // Shop title
        this.add.text(cx, 150, '🛒 SHOP', {
            fontSize: '28px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5);

        let yPos = 195;

        // --- Furniture Section ---
        this.add.text(100, yPos, '🪑 Furniture', {
            fontSize: '20px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffaa44',
        });
        yPos += 35;

        const allTablePositions = [...STARTING_TABLES, ...EXTRA_TABLE_POSITIONS];
        const maxTables = allTablePositions.length;
        const tableCost = 25 + (this.ownedTables - STARTING_TABLES.length) * 15;

        if (this.ownedTables < maxTables) {
            this.createShopItem(100, yPos, `New Table ($${tableCost})`, `🪑 Table #${this.ownedTables + 1} — more customers!`, tableCost, () => {
                this.ownedTables++;
                this.money -= tableCost;
                this.refreshShop();
            });
        } else {
            this.add.text(120, yPos, '✅ All tables purchased!', {
                fontSize: '14px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#888888',
            });
        }
        yPos += 55;

        // --- Food Section ---
        this.add.text(100, yPos, '🍽️ New Menu Items', {
            fontSize: '20px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffaa44',
        });
        yPos += 35;

        const unlockedNames = this.unlockedFood.map(f => f.name);
        let hasUnlockable = false;

        for (const food of UNLOCKABLE_MENU) {
            if (unlockedNames.includes(food.name)) {
                this.add.text(120, yPos, `✅ ${food.emoji} ${food.name} — unlocked!`, {
                    fontSize: '14px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#888888',
                });
            } else {
                hasUnlockable = true;
                this.createShopItem(100, yPos, `${food.emoji} ${food.name} ($${food.unlockCost})`, `Sells for $${food.price}, cooks in ${food.cookTime / 1000}s`, food.unlockCost, () => {
                    this.unlockedFood.push(food);
                    this.money -= food.unlockCost;
                    this.refreshShop();
                });
            }
            yPos += 45;
        }

        if (!hasUnlockable && unlockedNames.length === UNLOCKABLE_MENU.length) {
            // All food unlocked - no extra message needed
        }

        // --- Next Day Button ---
        const nextBtn = this.add.rectangle(cx, GAME_HEIGHT - 50, 250, 50, 0x4488cc)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(3, 0x2266aa);

        this.add.text(cx, GAME_HEIGHT - 50, `▶  Start Day ${this.day + 1}`, {
            fontSize: '22px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5);

        nextBtn.on('pointerover', () => nextBtn.setFillStyle(0x55aaee));
        nextBtn.on('pointerout', () => nextBtn.setFillStyle(0x4488cc));
        nextBtn.on('pointerdown', () => {
            this.scene.start('GameScene', {
                money: this.money,
                day: this.day + 1,
                ownedTables: this.ownedTables,
                unlockedFood: [...this.unlockedFood],
            });
        });
    }

    createShopItem(x, y, title, description, cost, onBuy) {
        const canAfford = this.money >= cost;

        const btn = this.add.rectangle(x + 280, y + 12, 560, 40, canAfford ? 0x334433 : 0x333333, 0.8)
            .setStrokeStyle(1, canAfford ? 0x44aa44 : 0x666666);

        this.add.text(x + 20, y + 4, title, {
            fontSize: '16px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: canAfford ? '#ffffff' : '#666666',
        });

        this.add.text(x + 20, y + 22, description, {
            fontSize: '11px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#999999',
        });

        if (canAfford) {
            const buyBtn = this.add.rectangle(x + 510, y + 12, 70, 28, 0x44aa44)
                .setInteractive({ useHandCursor: true })
                .setStrokeStyle(2, 0x228822);

            this.add.text(x + 510, y + 12, 'BUY', {
                fontSize: '14px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#ffffff',
                fontStyle: 'bold',
            }).setOrigin(0.5);

            buyBtn.on('pointerover', () => buyBtn.setFillStyle(0x55cc55));
            buyBtn.on('pointerout', () => buyBtn.setFillStyle(0x44aa44));
            buyBtn.on('pointerdown', () => onBuy());
        } else {
            this.add.text(x + 510, y + 12, '🚫', {
                fontSize: '16px',
            }).setOrigin(0.5);
        }
    }

    refreshShop() {
        this.scene.restart({
            money: this.money,
            day: this.day,
            ownedTables: this.ownedTables,
            unlockedFood: [...this.unlockedFood],
            dayEarnings: this.dayEarnings,
            customersServed: this.customersServed,
            customersLost: this.customersLost,
        });
    }
}

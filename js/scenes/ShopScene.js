class ShopScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ShopScene' });
    }

    init(data) {
        this.money = data.money;
        this.day = data.day;
        this.ownedTables = data.ownedTables;
        this.unlockedFood = data.unlockedFood || [];
        this.wallpaper = data.wallpaper || WALLPAPERS[0].name;
        this.ownedWallpapers = data.ownedWallpapers || [];
        this.gameTrack = data.gameTrack || 'rush';
        this.character = data.character || 'boy';
        this.hiredWaiters = data.hiredWaiters || 0;
        this.hiredSecurity = data.hiredSecurity || 0;
        this.ownedDecorations = data.ownedDecorations || [];
        this.ownedFurniture = data.ownedFurniture || [];
        this.houseFurniture = data.houseFurniture || {};
        this.hasPatio = data.hasPatio || false;
        this.patioTables = data.patioTables || 0;
        this.dayEarnings = data.dayEarnings || 0;
        this.customersServed = data.customersServed || 0;
        this.customersLost = data.customersLost || 0;
    }

    create() {
        const cx = GAME_WIDTH / 2;

        // Background (fixed)
        this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x2a1a0a).setScrollFactor(0);

        // --- Fixed header area ---
        const headerBg = this.add.rectangle(cx, 60, GAME_WIDTH, 120, 0x2a1a0a).setScrollFactor(0).setDepth(20);

        this.add.text(cx, 15, `📅 Day ${this.day} Complete!`, {
            fontSize: '28px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffdd44',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21);

        this.add.text(cx, 52, `Earned: $${this.dayEarnings}  |  Served: ${this.customersServed}  |  Lost: ${this.customersLost}`, {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#cccccc',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21);

        this.moneyText = this.add.text(cx, 80, `💰 $${this.money}`, {
            fontSize: '22px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#44dd44',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21);

        this.add.text(cx, 108, '🛒 SHOP  (scroll for more)', {
            fontSize: '20px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21);

        // --- Fixed footer (Next Day button) ---
        const footerBg = this.add.rectangle(cx, GAME_HEIGHT - 35, GAME_WIDTH, 70, 0x2a1a0a).setScrollFactor(0).setDepth(20);

        const nextBtn = this.add.rectangle(cx, GAME_HEIGHT - 35, 250, 45, 0x4488cc)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(3, 0x2266aa)
            .setScrollFactor(0).setDepth(21);

        this.add.text(cx, GAME_HEIGHT - 35, `▶  Start Day ${this.day + 1}`, {
            fontSize: '20px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21);

        nextBtn.on('pointerover', () => nextBtn.setFillStyle(0x55aaee));
        nextBtn.on('pointerout', () => nextBtn.setFillStyle(0x4488cc));
        nextBtn.on('pointerdown', () => {
            this.scene.start('GameScene', {
                money: this.money,
                day: this.day + 1,
                ownedTables: this.ownedTables,
                unlockedFood: [...this.unlockedFood],
                wallpaper: this.wallpaper,
                ownedWallpapers: [...this.ownedWallpapers],
                gameTrack: this.gameTrack,
                character: this.character,
                hiredWaiters: this.hiredWaiters,
                hiredSecurity: this.hiredSecurity,
                ownedDecorations: [...this.ownedDecorations],
                ownedFurniture: [...this.ownedFurniture],
                houseFurniture: { ...this.houseFurniture },
                hasPatio: this.hasPatio,
                patioTables: this.patioTables,
            });
        });

        // --- Scrollable shop content ---
        let yPos = 135;

        // --- Furniture Section ---
        this.add.text(100, yPos, '🪑 Furniture', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffaa44',
        });
        yPos += 30;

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
        yPos += 45;

        // --- Patio Section ---
        this.add.text(100, yPos, '☀️ Patio', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffaa44',
        });
        yPos += 30;

        if (!this.hasPatio) {
            this.createShopItem(100, yPos, `Build Patio ($${PATIO_COST})`, `Outdoor seating with umbrellas — comes with 1 table!`, PATIO_COST, () => {
                this.hasPatio = true;
                this.patioTables = 1;
                this.money -= PATIO_COST;
                this.refreshShop();
            });
            yPos += 45;
        } else {
            this.add.text(120, yPos + 4, '✅ Patio built!', {
                fontSize: '13px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#888888',
            });
            yPos += 28;

            // Patio tables
            const maxPatioTables = PATIO_TABLE_POSITIONS.length;
            const patioTableCost = 20 + this.patioTables * 15;
            if (this.patioTables < maxPatioTables) {
                this.createShopItem(100, yPos, `Patio Table ($${patioTableCost})`, `☀️ Outdoor table #${this.patioTables + 1} — serve more customers outside!`, patioTableCost, () => {
                    this.patioTables++;
                    this.money -= patioTableCost;
                    this.refreshShop();
                });
            } else {
                this.add.text(120, yPos + 4, '✅ All patio tables placed!', {
                    fontSize: '13px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#888888',
                });
            }
            yPos += 45;
        }

        // --- Staff Section ---
        this.add.text(100, yPos, '👥 Staff', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffaa44',
        });
        yPos += 30;

        if (this.hiredWaiters < MAX_HIRED_WAITERS) {
            const waiterIndex = this.hiredWaiters;
            const cost = WAITER_HIRE_COSTS[waiterIndex];
            const color = AI_WAITER_COLORS[waiterIndex];
            this.createShopItem(100, yPos, `Hire ${color.name} Waiter ($${cost})`, `AI helper — takes orders and serves food (slower than you)`, cost, () => {
                this.hiredWaiters++;
                this.money -= cost;
                this.refreshShop();
            });
        } else {
            this.add.text(120, yPos + 4, '✅ Full staff hired!', {
                fontSize: '13px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#888888',
            });
        }

        // Show hired waiters
        for (let i = 0; i < this.hiredWaiters; i++) {
            const c = AI_WAITER_COLORS[i];
            this.add.text(120, yPos + (i > 0 || this.hiredWaiters >= MAX_HIRED_WAITERS ? 0 : 38) + i * 22 + (this.hiredWaiters < MAX_HIRED_WAITERS ? 0 : 22), `✅ ${c.name} Waiter — hired!`, {
                fontSize: '12px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#888888',
            });
        }
        yPos += 45 + this.hiredWaiters * 22;

        // --- Security Section ---
        this.add.text(100, yPos, '🛡️ Security', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffaa44',
        });
        yPos += 30;

        if (this.hiredSecurity < MAX_SECURITY) {
            const cost = SECURITY_COSTS[this.hiredSecurity];
            const guardNum = this.hiredSecurity + 1;
            const desc = this.hiredSecurity === 0
                ? 'Auto-chases robbers when they appear!'
                : 'Faster response — guards work together!';
            this.createShopItem(100, yPos, `Hire Guard #${guardNum} ($${cost})`, `🛡️ ${desc}`, cost, () => {
                this.hiredSecurity++;
                this.money -= cost;
                this.refreshShop();
            });
        } else {
            this.add.text(120, yPos + 4, '✅ Full security team hired!', {
                fontSize: '13px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#888888',
            });
        }

        for (let i = 0; i < this.hiredSecurity; i++) {
            this.add.text(120, yPos + (this.hiredSecurity < MAX_SECURITY ? 38 : 22) + i * 22, `✅ Guard #${i + 1} — on duty!`, {
                fontSize: '12px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#888888',
            });
        }
        yPos += 45 + this.hiredSecurity * 22;

        // --- Food Section ---
        this.add.text(100, yPos, '🍽️ New Menu Items', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffaa44',
        });
        yPos += 30;

        const unlockedNames = this.unlockedFood.map(f => f.name);

        for (const food of UNLOCKABLE_MENU) {
            if (unlockedNames.includes(food.name)) {
                this.add.text(120, yPos + 4, `✅ ${food.emoji} ${food.name} — unlocked!`, {
                    fontSize: '13px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#888888',
                });
                yPos += 30;
            } else {
                this.createShopItem(100, yPos, `${food.emoji} ${food.name} ($${food.unlockCost})`, `Sells for $${food.price}, cooks in ${food.cookTime / 1000}s`, food.unlockCost, () => {
                    this.unlockedFood.push(food);
                    this.money -= food.unlockCost;
                    this.refreshShop();
                });
                yPos += 40;
            }
        }
        yPos += 10;

        // --- Wallpaper Section ---
        this.add.text(100, yPos, '🎨 Wallpaper', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffaa44',
        });
        yPos += 30;

        for (const wp of WALLPAPERS) {
            const owned = wp.cost === 0 || this.ownedWallpapers.includes(wp.name);
            const active = this.wallpaper === wp.name;

            if (active) {
                this.add.rectangle(100 + 280, yPos + 10, 560, 30, 0x224422, 0.8)
                    .setStrokeStyle(2, 0x44cc44);
                this.add.rectangle(120, yPos + 10, 16, 16, wp.color).setStrokeStyle(1, 0xffffff);
                this.add.text(145, yPos + 3, `${wp.name} ✅`, {
                    fontSize: '13px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#44cc44',
                });
            } else if (owned) {
                this.add.rectangle(100 + 280, yPos + 10, 560, 30, 0x333333, 0.8)
                    .setStrokeStyle(1, 0x666666);
                this.add.rectangle(120, yPos + 10, 16, 16, wp.color).setStrokeStyle(1, 0xffffff);
                this.add.text(145, yPos + 3, wp.name, {
                    fontSize: '13px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#ffffff',
                });
                const equipBtn = this.add.rectangle(100 + 510, yPos + 10, 60, 22, 0x4488cc)
                    .setInteractive({ useHandCursor: true })
                    .setStrokeStyle(2, 0x2266aa);
                this.add.text(100 + 510, yPos + 10, 'EQUIP', {
                    fontSize: '11px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: '#ffffff',
                    fontStyle: 'bold',
                }).setOrigin(0.5);
                equipBtn.on('pointerover', () => equipBtn.setFillStyle(0x55aaee));
                equipBtn.on('pointerout', () => equipBtn.setFillStyle(0x4488cc));
                equipBtn.on('pointerdown', () => {
                    this.wallpaper = wp.name;
                    this.refreshShop();
                });
            } else {
                const canAfford = this.money >= wp.cost;
                this.add.rectangle(100 + 280, yPos + 10, 560, 30, canAfford ? 0x334433 : 0x333333, 0.8)
                    .setStrokeStyle(1, canAfford ? 0x44aa44 : 0x666666);
                this.add.rectangle(120, yPos + 10, 16, 16, wp.color).setStrokeStyle(1, 0xffffff);
                this.add.text(145, yPos + 3, `${wp.name} — $${wp.cost}`, {
                    fontSize: '13px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: canAfford ? '#ffffff' : '#666666',
                });
                if (canAfford) {
                    const buyBtn = this.add.rectangle(100 + 510, yPos + 10, 60, 22, 0x44aa44)
                        .setInteractive({ useHandCursor: true })
                        .setStrokeStyle(2, 0x228822);
                    this.add.text(100 + 510, yPos + 10, 'BUY', {
                        fontSize: '11px',
                        fontFamily: "'Comic Sans MS', sans-serif",
                        color: '#ffffff',
                        fontStyle: 'bold',
                    }).setOrigin(0.5);
                    buyBtn.on('pointerover', () => buyBtn.setFillStyle(0x55cc55));
                    buyBtn.on('pointerout', () => buyBtn.setFillStyle(0x44aa44));
                    buyBtn.on('pointerdown', () => {
                        this.ownedWallpapers.push(wp.name);
                        this.wallpaper = wp.name;
                        this.money -= wp.cost;
                        this.refreshShop();
                    });
                } else {
                    this.add.text(100 + 510, yPos + 10, '🚫', { fontSize: '14px' }).setOrigin(0.5);
                }
            }
            yPos += 32;
        }

        // Set up scrolling
        const contentHeight = yPos + 40;
        const visibleTop = 120;
        const visibleBottom = GAME_HEIGHT - 70;
        const maxScroll = Math.max(0, contentHeight - visibleBottom);

        this.cameras.main.setBounds(0, 0, GAME_WIDTH, Math.max(GAME_HEIGHT, contentHeight));

        this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
            const cam = this.cameras.main;
            cam.scrollY = Phaser.Math.Clamp(cam.scrollY + deltaY * 0.5, 0, maxScroll);
        });
    }

    createShopItem(x, y, title, description, cost, onBuy) {
        const canAfford = this.money >= cost;

        this.add.rectangle(x + 280, y + 12, 560, 36, canAfford ? 0x334433 : 0x333333, 0.8)
            .setStrokeStyle(1, canAfford ? 0x44aa44 : 0x666666);

        this.add.text(x + 20, y + 2, title, {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: canAfford ? '#ffffff' : '#666666',
        });

        this.add.text(x + 20, y + 18, description, {
            fontSize: '10px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#999999',
        });

        if (canAfford) {
            const buyBtn = this.add.rectangle(x + 510, y + 12, 60, 24, 0x44aa44)
                .setInteractive({ useHandCursor: true })
                .setStrokeStyle(2, 0x228822);

            this.add.text(x + 510, y + 12, 'BUY', {
                fontSize: '12px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#ffffff',
                fontStyle: 'bold',
            }).setOrigin(0.5);

            buyBtn.on('pointerover', () => buyBtn.setFillStyle(0x55cc55));
            buyBtn.on('pointerout', () => buyBtn.setFillStyle(0x44aa44));
            buyBtn.on('pointerdown', () => onBuy());
        } else {
            this.add.text(x + 510, y + 12, '🚫', { fontSize: '14px' }).setOrigin(0.5);
        }
    }

    refreshShop() {
        this.scene.restart({
            money: this.money,
            day: this.day,
            ownedTables: this.ownedTables,
            unlockedFood: [...this.unlockedFood],
            wallpaper: this.wallpaper,
            ownedWallpapers: [...this.ownedWallpapers],
            gameTrack: this.gameTrack,
                character: this.character,
            hiredWaiters: this.hiredWaiters,
                hiredSecurity: this.hiredSecurity,
                ownedDecorations: [...this.ownedDecorations],
                ownedFurniture: [...this.ownedFurniture],
                houseFurniture: { ...this.houseFurniture },
            hasPatio: this.hasPatio,
            patioTables: this.patioTables,
            dayEarnings: this.dayEarnings,
            customersServed: this.customersServed,
            customersLost: this.customersLost,
        });
    }
}

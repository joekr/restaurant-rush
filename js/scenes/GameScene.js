class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    init(data) {
        this.money = data.money || STARTING_MONEY;
        this.day = data.day || 1;
        this.ownedTables = data.ownedTables || STARTING_TABLES.length;
        this.unlockedFood = data.unlockedFood || [];
        this.wallpaper = data.wallpaper || WALLPAPERS[0].name;
        this.ownedWallpapers = data.ownedWallpapers || [];
        this.gameTrack = data.gameTrack || 'rush';
        this.hiredWaiters = data.hiredWaiters || 0;
        this.hasPatio = data.hasPatio || false;
        this.patioTables = data.patioTables || 0;
        this.dayTimer = 0;
        this.customerTimer = 0;
        this.tables = [];
        this.customers = [];
        this.aiWaiters = [];
        this.carrying = null; // food item the waiter is carrying
        this.pendingOrders = []; // orders submitted to kitchen
        this.readyOrders = []; // cooked food ready for pickup
        this.dayEnding = false;
        this.dayEarnings = 0;
        this.customersServed = 0;
        this.customersLost = 0;
    }

    create() {
        // Switch to game music
        musicManager.playTrack(this.gameTrack);

        this.drawRestaurant();
        this.createTables();
        this.createKitchen();
        this.createPlayer();
        this.createAIWaiters();
        this.createUI();
        this.setupInput();

        // Day timer
        this.dayTimer = DAY_LENGTH;

        // Customer spawn timer
        this.customerSpawnTimer = this.time.addEvent({
            delay: CUSTOMER_SPAWN_INTERVAL - (this.day * 200), // gets faster each day
            callback: this.spawnCustomer,
            callbackScope: this,
            loop: true,
        });

        // Spawn first customer quickly
        this.time.delayedCall(1000, this.spawnCustomer, [], this);
    }

    drawRestaurant() {
        const wp = WALLPAPERS.find(w => w.name === this.wallpaper) || WALLPAPERS[0];
        const wallColor = wp.color;
        const wallThickness = 28;
        const gfx = this.add.graphics();
        const indoorRight = this.hasPatio ? PATIO_X : GAME_WIDTH - wallThickness;

        // === PATIO (draw first, behind everything) ===
        if (this.hasPatio) {
            this.drawPatio(gfx, PATIO_X, wallThickness);
        }

        // === WALLS (wallpaper color fills indoor area) ===
        const indoorWidth = this.hasPatio ? PATIO_X + wallThickness : GAME_WIDTH;
        this.add.rectangle(indoorWidth / 2, GAME_HEIGHT / 2, indoorWidth, GAME_HEIGHT, wallColor);

        // Wallpaper pattern — subtle lighter stripes
        gfx.fillStyle(0xffffff, 0.04);
        for (let sx = 0; sx < indoorWidth; sx += 30) {
            gfx.fillRect(sx, 0, 14, GAME_HEIGHT);
        }

        // === DINING FLOOR — checkerboard tile ===
        const floorTop = COUNTER_Y + 28;
        const floorLeft = wallThickness;
        const floorRight = indoorRight;
        const floorBottom = GAME_HEIGHT - wallThickness;
        const tileSize = 32;

        // Floor base
        gfx.fillStyle(COLORS.FLOOR, 1);
        gfx.fillRoundedRect(floorLeft, floorTop, floorRight - floorLeft, floorBottom - floorTop, 6);

        // Checkerboard pattern
        for (let tx = floorLeft; tx < floorRight; tx += tileSize) {
            for (let ty = floorTop; ty < floorBottom; ty += tileSize) {
                const col = Math.floor((tx - floorLeft) / tileSize);
                const row = Math.floor((ty - floorTop) / tileSize);
                if ((col + row) % 2 === 0) {
                    const tw = Math.min(tileSize, floorRight - tx);
                    const th = Math.min(tileSize, floorBottom - ty);
                    gfx.fillStyle(0x000000, 0.06);
                    gfx.fillRect(tx, ty, tw, th);
                }
            }
        }

        // Floor outline
        gfx.lineStyle(3, 0x000000, 0.2);
        gfx.strokeRoundedRect(floorLeft, floorTop, floorRight - floorLeft, floorBottom - floorTop, 6);

        // === KITCHEN FLOOR ===
        const kitchenWidth = indoorRight - wallThickness;
        gfx.fillStyle(COLORS.KITCHEN_FLOOR, 1);
        gfx.fillRoundedRect(wallThickness, KITCHEN_Y, kitchenWidth, KITCHEN_HEIGHT, 4);

        // Kitchen tile pattern (smaller)
        for (let tx = wallThickness; tx < indoorRight; tx += 20) {
            for (let ty = KITCHEN_Y; ty < KITCHEN_Y + KITCHEN_HEIGHT; ty += 20) {
                const col = Math.floor((tx - wallThickness) / 20);
                const row = Math.floor((ty - KITCHEN_Y) / 20);
                if ((col + row) % 2 === 0) {
                    gfx.fillStyle(0x000000, 0.04);
                    gfx.fillRect(tx, ty, Math.min(20, indoorRight - tx), Math.min(20, KITCHEN_Y + KITCHEN_HEIGHT - ty));
                }
            }
        }

        gfx.lineStyle(2, 0x000000, 0.15);
        gfx.strokeRoundedRect(wallThickness, KITCHEN_Y, kitchenWidth, KITCHEN_HEIGHT, 4);

        // === KITCHEN APPLIANCES ===
        // Stove
        gfx.fillStyle(0x555555, 1);
        gfx.fillRoundedRect(wallThickness + 20, KITCHEN_Y + 15, 60, 45, 6);
        gfx.lineStyle(2.5, 0x333333, 1);
        gfx.strokeRoundedRect(wallThickness + 20, KITCHEN_Y + 15, 60, 45, 6);
        // Burners
        gfx.lineStyle(2, 0xff6633, 0.7);
        gfx.strokeCircle(wallThickness + 38, KITCHEN_Y + 30, 7);
        gfx.strokeCircle(wallThickness + 62, KITCHEN_Y + 30, 7);
        gfx.lineStyle(2, 0xff6633, 0.4);
        gfx.strokeCircle(wallThickness + 38, KITCHEN_Y + 48, 6);
        gfx.strokeCircle(wallThickness + 62, KITCHEN_Y + 48, 6);

        // Fridge
        const fridgeX = indoorRight - 52;
        gfx.fillStyle(0xcccccc, 1);
        gfx.fillRoundedRect(fridgeX, KITCHEN_Y + 10, 50, 55, 6);
        gfx.lineStyle(2.5, 0x999999, 1);
        gfx.strokeRoundedRect(fridgeX, KITCHEN_Y + 10, 50, 55, 6);
        // Fridge handle
        gfx.lineStyle(3, 0x888888, 1);
        gfx.lineBetween(fridgeX + 44, KITCHEN_Y + 20, fridgeX + 44, KITCHEN_Y + 55);
        // Fridge line
        gfx.lineStyle(1, 0x999999, 0.5);
        gfx.lineBetween(fridgeX + 2, KITCHEN_Y + 38, fridgeX + 48, KITCHEN_Y + 38);

        // Sink (centered in indoor kitchen)
        const sinkX = (wallThickness + indoorRight) / 2;
        gfx.fillStyle(0xdddddd, 1);
        gfx.fillRoundedRect(sinkX - 25, KITCHEN_Y + 20, 50, 35, 8);
        gfx.lineStyle(2, 0xaaaaaa, 1);
        gfx.strokeRoundedRect(sinkX - 25, KITCHEN_Y + 20, 50, 35, 8);
        // Faucet
        gfx.fillStyle(0x999999, 1);
        gfx.fillRoundedRect(sinkX - 3, KITCHEN_Y + 12, 6, 12, 2);
        gfx.fillCircle(sinkX, KITCHEN_Y + 12, 5);
        // Water
        gfx.fillStyle(0x88ccff, 0.3);
        gfx.fillEllipse(sinkX, KITCHEN_Y + 40, 30, 16);

        // === COUNTER (big, thick, clearly visible) ===
        const counterH = 28;
        const counterTop = COUNTER_Y - 4;
        const counterWidth = indoorRight - wallThickness;
        // Counter body
        gfx.fillStyle(0x8B5E34, 1);
        gfx.fillRoundedRect(wallThickness - 2, counterTop, counterWidth + 4, counterH, 6);
        // Counter top surface
        gfx.fillStyle(COLORS.COUNTER, 1);
        gfx.fillRoundedRect(wallThickness, counterTop, counterWidth, counterH - 8, 5);
        // Counter highlight shine
        gfx.fillStyle(0xffffff, 0.2);
        gfx.fillRoundedRect(wallThickness + 6, counterTop + 2, counterWidth - 12, 8, 4);
        // Thick outline
        gfx.lineStyle(3, 0x000000, 0.25);
        gfx.strokeRoundedRect(wallThickness - 2, counterTop, counterWidth + 4, counterH, 6);
        // Counter front edge detail
        gfx.fillStyle(0x6b4226, 1);
        gfx.fillRoundedRect(wallThickness, counterTop + counterH - 8, counterWidth, 8, { tl: 0, tr: 0, bl: 5, br: 5 });

        // === WALL DECORATIONS ===
        // Picture frames on back wall (above kitchen)
        const frameY = KITCHEN_Y - 14;
        this.drawWallFrame(gfx, 160, frameY, '🍕');
        this.drawWallFrame(gfx, 340, frameY, '⭐');
        this.drawWallFrame(gfx, 500, frameY, '🍔');
        if (!this.hasPatio) {
            this.drawWallFrame(gfx, 740, frameY, '❤️');
        }

        // Wall sconce lights on side walls
        this.drawWallLight(gfx, wallThickness + 2, 320);
        if (!this.hasPatio) {
            this.drawWallLight(gfx, GAME_WIDTH - wallThickness - 2, 320);
            this.drawWallLight(gfx, GAME_WIDTH - wallThickness - 2, 460);
        }
        this.drawWallLight(gfx, wallThickness + 2, 460);

        // Baseboard trim
        gfx.fillStyle(0x000000, 0.12);
        gfx.fillRect(wallThickness, floorBottom - 4, floorRight - floorLeft, 4);
        gfx.fillRect(wallThickness, floorTop, 4, floorBottom - floorTop);
        if (!this.hasPatio) {
            gfx.fillRect(floorRight - 4, floorTop, 4, floorBottom - floorTop);
        }

        // === DOOR (on bottom wall) ===
        const doorWallX = this.hasPatio ? (wallThickness + indoorRight) / 2 : GAME_WIDTH - 65;
        this.doorX = doorWallX;
        this.doorY = GAME_HEIGHT - wallThickness;
        gfx.fillStyle(0x8B4513, 1);
        gfx.fillRoundedRect(this.doorX - 28, this.doorY - 14, 56, wallThickness + 4, { tl: 8, tr: 8, bl: 0, br: 0 });
        gfx.lineStyle(3, 0x000000, 0.25);
        gfx.strokeRoundedRect(this.doorX - 28, this.doorY - 14, 56, wallThickness + 4, { tl: 8, tr: 8, bl: 0, br: 0 });
        // Door handle
        gfx.fillStyle(0xffcc00, 1);
        gfx.fillCircle(this.doorX + 14, this.doorY, 4);
        gfx.lineStyle(1.5, 0x000000, 0.3);
        gfx.strokeCircle(this.doorX + 14, this.doorY, 4);
        // Door window
        gfx.fillStyle(0x88ccff, 0.5);
        gfx.fillRoundedRect(this.doorX - 16, this.doorY - 10, 24, 12, 3);

        // "OPEN" sign above door
        this.add.text(this.doorX, this.doorY - 26, 'OPEN', {
            fontSize: '10px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ff4444',
            stroke: '#000000',
            strokeThickness: 2,
            fontStyle: 'bold',
        }).setOrigin(0.5);

        // === KITCHEN LABEL ===
        // Chalkboard sign
        gfx.fillStyle(0x2a3a2a, 1);
        gfx.fillRoundedRect(GAME_WIDTH / 2 - 50, KITCHEN_Y + 2, 100, 22, 4);
        gfx.lineStyle(2, 0x8B6914, 1);
        gfx.strokeRoundedRect(GAME_WIDTH / 2 - 50, KITCHEN_Y + 2, 100, 22, 4);

        this.add.text(GAME_WIDTH / 2, KITCHEN_Y + 13, '👨‍🍳 KITCHEN', {
            fontSize: '12px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
        }).setOrigin(0.5);

        // === DECORATIVE PLANTS ===
        this.add.text(wallThickness + 12, floorTop + 10, '🪴', { fontSize: '22px' }).setOrigin(0.5);
        if (!this.hasPatio) {
            this.add.text(GAME_WIDTH - wallThickness - 12, floorTop + 10, '🪴', { fontSize: '22px' }).setOrigin(0.5);
        }

        // === PATIO DOOR (opening in right wall) ===
        if (this.hasPatio) {
            const patioDoorY = 340;
            // Archway opening
            gfx.fillStyle(0x88ccff, 0.3);
            gfx.fillRoundedRect(indoorRight - 4, patioDoorY - 35, 12, 70, { tl: 8, tr: 8, bl: 0, br: 0 });
            // Arrow pointing to patio
            this.add.text(indoorRight + 2, patioDoorY, '▸', {
                fontSize: '18px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#66aa44',
            }).setOrigin(0.5);
        }
    }

    drawWallFrame(gfx, x, y, emoji) {
        // Frame background
        gfx.fillStyle(0xffffff, 0.2);
        gfx.fillRoundedRect(x - 16, y - 14, 32, 28, 4);
        gfx.lineStyle(2.5, 0x8B6914, 0.8);
        gfx.strokeRoundedRect(x - 16, y - 14, 32, 28, 4);
        // Emoji inside frame
        this.add.text(x, y, emoji, { fontSize: '16px' }).setOrigin(0.5);
    }

    drawWallLight(gfx, x, y) {
        // Light fixture bracket
        gfx.fillStyle(0x8B6914, 1);
        gfx.fillRoundedRect(x - 4, y - 8, 8, 10, 2);
        // Light glow
        gfx.fillStyle(0xffffaa, 0.15);
        gfx.fillCircle(x, y + 8, 18);
        gfx.fillStyle(0xffffaa, 0.25);
        gfx.fillCircle(x, y + 6, 8);
        // Bulb
        gfx.fillStyle(0xffeeaa, 1);
        gfx.fillCircle(x, y + 4, 5);
        gfx.lineStyle(1, 0x000000, 0.15);
        gfx.strokeCircle(x, y + 4, 5);
    }

    drawPatio(gfx, patioX, wallThickness) {
        const patioLeft = patioX + 10;
        const patioRight = GAME_WIDTH - 10;
        const patioTop = 60;
        const patioBottom = GAME_HEIGHT - 10;

        // Sky / outdoor background
        gfx.fillStyle(0x88ccee, 1);
        gfx.fillRect(patioX, 0, GAME_WIDTH - patioX, GAME_HEIGHT);

        // Grass area at bottom
        gfx.fillStyle(0x66aa44, 1);
        gfx.fillRect(patioX, patioBottom - 20, GAME_WIDTH - patioX, 30);
        // Grass tufts
        gfx.fillStyle(0x55993a, 1);
        for (let gx = patioX + 15; gx < GAME_WIDTH - 10; gx += 25) {
            gfx.fillTriangle(gx - 4, patioBottom - 18, gx, patioBottom - 28, gx + 4, patioBottom - 18);
        }

        // Patio floor (wooden deck)
        gfx.fillStyle(0xc4a46a, 1);
        gfx.fillRoundedRect(patioLeft, patioTop, patioRight - patioLeft, patioBottom - patioTop - 22, 6);
        // Deck planks
        gfx.lineStyle(1, 0x000000, 0.06);
        for (let py = patioTop + 20; py < patioBottom - 30; py += 20) {
            gfx.lineBetween(patioLeft + 4, py, patioRight - 4, py);
        }
        // Deck outline
        gfx.lineStyle(2.5, 0x000000, 0.15);
        gfx.strokeRoundedRect(patioLeft, patioTop, patioRight - patioLeft, patioBottom - patioTop - 22, 6);

        // Fence along top and right
        const fenceColor = 0xdddddd;
        const fenceY = patioTop - 5;
        // Top fence rail
        gfx.fillStyle(fenceColor, 1);
        gfx.fillRoundedRect(patioLeft, fenceY, patioRight - patioLeft, 8, 3);
        gfx.fillRoundedRect(patioLeft, fenceY + 20, patioRight - patioLeft, 4, 2);
        // Right fence rail
        gfx.fillRoundedRect(patioRight - 8, fenceY, 8, patioBottom - patioTop - 15, 3);
        gfx.fillRoundedRect(patioRight - 20, fenceY, 4, patioBottom - patioTop - 15, 2);
        // Fence posts
        gfx.fillStyle(0xcccccc, 1);
        for (let fx = patioLeft; fx <= patioRight - 8; fx += 50) {
            gfx.fillRoundedRect(fx, fenceY - 4, 6, 32, 2);
        }
        // Fence outlines
        gfx.lineStyle(1.5, 0x000000, 0.1);
        gfx.strokeRoundedRect(patioLeft, fenceY, patioRight - patioLeft, 8, 3);

        // Umbrellas
        const umbrellaPositions = [
            { x: 730, y: 230 },
            { x: 840, y: 230 },
        ];
        for (const u of umbrellaPositions) {
            // Pole
            gfx.fillStyle(0x888888, 1);
            gfx.fillRect(u.x - 2, u.y - 10, 4, 60);
            // Umbrella canopy
            gfx.fillStyle(0xcc3333, 0.8);
            gfx.fillTriangle(u.x - 40, u.y - 5, u.x, u.y - 35, u.x + 40, u.y - 5);
            // Alternate stripe
            gfx.fillStyle(0xffffff, 0.3);
            gfx.fillTriangle(u.x - 20, u.y - 5, u.x, u.y - 35, u.x + 20, u.y - 5);
            gfx.lineStyle(2, 0x000000, 0.15);
            gfx.strokeTriangle(u.x - 40, u.y - 5, u.x, u.y - 35, u.x + 40, u.y - 5);
        }

        // Decorative plants
        this.add.text(patioLeft + 10, patioTop + 10, '🌿', { fontSize: '18px' }).setOrigin(0.5);
        this.add.text(patioRight - 15, patioTop + 10, '🌻', { fontSize: '18px' }).setOrigin(0.5);
        this.add.text(patioLeft + 10, patioBottom - 35, '🌺', { fontSize: '18px' }).setOrigin(0.5);
        this.add.text(patioRight - 15, patioBottom - 35, '🪻', { fontSize: '18px' }).setOrigin(0.5);

        // String lights across the top
        gfx.lineStyle(1.5, 0x333333, 0.3);
        gfx.lineBetween(patioLeft + 5, patioTop + 15, patioRight - 10, patioTop + 15);
        const bulbColors = [0xffdd44, 0xff6644, 0x44ddff, 0x44ff88, 0xff88cc];
        for (let bx = patioLeft + 20; bx < patioRight - 15; bx += 28) {
            const bc = bulbColors[(bx / 28) % bulbColors.length | 0];
            gfx.fillStyle(bc, 0.8);
            gfx.fillCircle(bx, patioTop + 18, 4);
        }

        // "PATIO" sign
        this.add.text((patioLeft + patioRight) / 2, patioTop + 38, '☀️ PATIO', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#665522',
            stroke: '#ffffff',
            strokeThickness: 2,
        }).setOrigin(0.5);
    }

    createTables() {
        // Indoor tables
        const indoorPositions = [...STARTING_TABLES, ...EXTRA_TABLE_POSITIONS];
        for (let i = 0; i < this.ownedTables && i < indoorPositions.length; i++) {
            const pos = indoorPositions[i];
            const table = this.createTable(pos.x, pos.y, this.tables.length);
            this.tables.push(table);
        }
        // Patio tables
        if (this.hasPatio) {
            for (let i = 0; i < this.patioTables && i < PATIO_TABLE_POSITIONS.length; i++) {
                const pos = PATIO_TABLE_POSITIONS[i];
                const table = this.createTable(pos.x, pos.y, this.tables.length, true);
                this.tables.push(table);
            }
        }
    }

    createTable(x, y, index, isPatio = false) {
        const container = this.add.container(x, y);

        // Table top
        const tableSprite = this.add.image(0, 0, 'table');
        container.add(tableSprite);

        // Chairs
        const chair1 = this.add.image(-10, -36, 'chair');
        const chair2 = this.add.image(10, 36, 'chair');
        container.add([chair1, chair2]);

        // Table number
        const label = this.add.text(0, 0, `${index + 1}`, {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5);
        container.add(label);

        // Make interactive
        const hitArea = this.add.rectangle(0, 0, 70, 80, 0xffffff, 0)
            .setInteractive({ useHandCursor: true });
        container.add(hitArea);

        hitArea.on('pointerdown', () => this.interactWithTable(table));

        const table = {
            container,
            x,
            y,
            index,
            customer: null,
            order: null,
            foodReady: false,
            hasFood: false,
            statusText: null,
            patienceBar: null,
        };

        return table;
    }

    createKitchen() {
        // Kitchen pickup area
        this.kitchenZone = { x: GAME_WIDTH / 2, y: COUNTER_Y };

        // Pickup indicator
        this.kitchenText = this.add.text(GAME_WIDTH / 2, COUNTER_Y + 10, '', {
            fontSize: '12px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#333333',
        }).setOrigin(0.5);

        // Ready food display area
        this.readyFoodDisplays = [];

        // Make counter clickable
        const counterHit = this.add.rectangle(GAME_WIDTH / 2, COUNTER_Y, GAME_WIDTH - 40, 30, 0xffffff, 0)
            .setInteractive({ useHandCursor: true });
        counterHit.on('pointerdown', () => this.interactWithKitchen());
    }

    createPlayer() {
        this.player = this.add.image(GAME_WIDTH / 2, 350, 'player');
        this.player.setDepth(10);

        // Carrying indicator (shows what food the waiter holds)
        this.carryText = this.add.text(0, 0, '', {
            fontSize: '20px',
        }).setOrigin(0.5).setDepth(11);

        // Highlight circle under player
        this.playerHighlight = this.add.circle(this.player.x, this.player.y, 20, COLORS.HIGHLIGHT, 0.3)
            .setDepth(9);
    }

    createAIWaiters() {
        for (let i = 0; i < this.hiredWaiters; i++) {
            const startX = 150 + i * 120;
            const startY = 400;

            const sprite = this.add.image(startX, startY, `aiWaiter${i}`);
            sprite.setDepth(10);

            const highlight = this.add.circle(startX, startY, 16, AI_WAITER_COLORS[i].body, 0.3)
                .setDepth(9);

            const carryText = this.add.text(startX, startY, '', {
                fontSize: '18px',
            }).setOrigin(0.5).setDepth(11);

            const nameTag = this.add.text(startX, startY - 30, AI_WAITER_COLORS[i].name, {
                fontSize: '10px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 2,
            }).setOrigin(0.5).setDepth(11);

            const waiter = {
                sprite,
                highlight,
                carryText,
                nameTag,
                x: startX,
                y: startY,
                state: 'idle', // idle, movingToTable, takingOrder, movingToKitchen, waitingForFood, movingToServe
                targetTable: null,
                carrying: null,
                thinkTimer: 1000 + i * 500, // stagger initial thinking
                targetX: startX,
                targetY: startY,
            };

            this.aiWaiters.push(waiter);
        }
    }

    updateAIWaiters(delta) {
        for (const waiter of this.aiWaiters) {
            // Move toward target
            this.moveAIWaiter(waiter, delta);

            // Update visual positions
            waiter.sprite.setPosition(waiter.x, waiter.y);
            waiter.highlight.setPosition(waiter.x, waiter.y + 5);
            waiter.carryText.setPosition(waiter.x + 18, waiter.y - 12);
            waiter.nameTag.setPosition(waiter.x, waiter.y - 30);

            if (waiter.carrying) {
                waiter.carryText.setText(waiter.carrying.emoji);
            } else {
                waiter.carryText.setText('');
            }

            // State machine
            switch (waiter.state) {
                case 'idle':
                    this.aiWaiterIdle(waiter, delta);
                    break;
                case 'movingToTable':
                    this.aiWaiterMovingToTable(waiter);
                    break;
                case 'takingOrder':
                    this.aiWaiterTakingOrder(waiter, delta);
                    break;
                case 'movingToKitchen':
                    this.aiWaiterMovingToKitchen(waiter);
                    break;
                case 'waitingForFood':
                    this.aiWaiterWaitingForFood(waiter, delta);
                    break;
                case 'movingToServe':
                    this.aiWaiterMovingToServe(waiter);
                    break;
            }
        }
    }

    moveAIWaiter(waiter, delta) {
        const dx = waiter.targetX - waiter.x;
        const dy = waiter.targetY - waiter.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const isMoving = dist > 5;
        if (isMoving) {
            const speed = AI_WAITER_SPEED * (delta / 1000);
            const nx = dx / dist;
            const ny = dy / dist;
            waiter.x += nx * speed;
            waiter.y += ny * speed;
            waiter.x = Phaser.Math.Clamp(waiter.x, 40, GAME_WIDTH - 40);
            waiter.y = Phaser.Math.Clamp(waiter.y, COUNTER_Y + 20, GAME_HEIGHT - 40);

            // Bobbing while moving
            waiter.bobTime = (waiter.bobTime || 0) + delta * 0.007;
            const bob = Math.sin(waiter.bobTime) * 2;
            waiter.sprite.y = waiter.y + bob;

            // Lean in direction of movement
            waiter.sprite.rotation = Phaser.Math.Linear(waiter.sprite.rotation, nx * 0.08, 0.12);
        } else {
            waiter.sprite.y = waiter.y;
            waiter.sprite.rotation = Phaser.Math.Linear(waiter.sprite.rotation, 0, 0.12);
        }
    }

    aiWaiterAtTarget(waiter) {
        const dx = waiter.targetX - waiter.x;
        const dy = waiter.targetY - waiter.y;
        return Math.sqrt(dx * dx + dy * dy) < 10;
    }

    aiWaiterIdle(waiter, delta) {
        waiter.thinkTimer -= delta;
        if (waiter.thinkTimer > 0) return;
        waiter.thinkTimer = AI_WAITER_THINK_DELAY;

        // Priority 1: If carrying food, find the matching table to serve
        if (waiter.carrying) {
            const table = this.tables.find(t =>
                t.customer && t.orderTaken && !t.hasFood &&
                t.order && t.order.name === waiter.carrying.name &&
                !this.isTableClaimedByOtherAI(t, waiter)
            );
            if (table) {
                waiter.targetTable = table;
                waiter.targetX = table.x;
                waiter.targetY = table.y + 20;
                waiter.state = 'movingToServe';
                table.claimedBy = waiter;
                return;
            }
            // No matching table, just wait
            return;
        }

        // Priority 2: Pick up ready food from kitchen
        if (this.readyOrders.length > 0) {
            // Check if there's a matching table that needs this food
            const readyOrder = this.readyOrders.find(o => {
                const table = this.tables.find(t =>
                    t.customer && t.orderTaken && !t.hasFood &&
                    t.order && t.order.name === o.item.name &&
                    !this.isTableClaimedByOtherAI(t, waiter)
                );
                return !!table;
            });
            if (readyOrder) {
                waiter.targetX = this.kitchenZone.x + Phaser.Math.Between(-30, 30);
                waiter.targetY = this.kitchenZone.y + 30;
                waiter.state = 'movingToKitchen';
                return;
            }
        }

        // Priority 3: Take an order from a waiting customer
        const needsOrder = this.tables.find(t =>
            t.customer && !t.orderTaken &&
            !this.isTableClaimedByOtherAI(t, waiter)
        );
        if (needsOrder) {
            waiter.targetTable = needsOrder;
            waiter.targetX = needsOrder.x;
            waiter.targetY = needsOrder.y + 20;
            waiter.state = 'movingToTable';
            needsOrder.claimedBy = waiter;
            return;
        }
    }

    isTableClaimedByOtherAI(table, currentWaiter) {
        // Check if another AI waiter is already handling this table
        return this.aiWaiters.some(w =>
            w !== currentWaiter &&
            w.targetTable === table &&
            w.state !== 'idle'
        );
    }

    aiWaiterMovingToTable(waiter) {
        if (!this.aiWaiterAtTarget(waiter)) return;

        const table = waiter.targetTable;
        if (!table || !table.customer || table.orderTaken) {
            // Customer left or someone else took the order
            waiter.state = 'idle';
            waiter.targetTable = null;
            waiter.thinkTimer = AI_WAITER_THINK_DELAY;
            return;
        }

        waiter.state = 'takingOrder';
        waiter.thinkTimer = 500; // brief pause to "take order"
    }

    aiWaiterTakingOrder(waiter, delta) {
        waiter.thinkTimer -= delta;
        if (waiter.thinkTimer > 0) return;

        const table = waiter.targetTable;
        if (!table || !table.customer || table.orderTaken) {
            waiter.state = 'idle';
            waiter.targetTable = null;
            waiter.thinkTimer = AI_WAITER_THINK_DELAY;
            return;
        }

        // Take the order
        this.takeOrder(table);
        waiter.targetTable = null;
        waiter.state = 'idle';
        waiter.thinkTimer = AI_WAITER_THINK_DELAY;
    }

    aiWaiterMovingToKitchen(waiter) {
        if (!this.aiWaiterAtTarget(waiter)) return;

        waiter.state = 'waitingForFood';
        waiter.thinkTimer = 300;
    }

    aiWaiterWaitingForFood(waiter, delta) {
        waiter.thinkTimer -= delta;
        if (waiter.thinkTimer > 0) return;

        if (this.readyOrders.length > 0 && !waiter.carrying) {
            // Find food that has a matching waiting table
            const orderIndex = this.readyOrders.findIndex(o => {
                return this.tables.some(t =>
                    t.customer && t.orderTaken && !t.hasFood &&
                    t.order && t.order.name === o.item.name
                );
            });

            if (orderIndex >= 0) {
                const order = this.readyOrders.splice(orderIndex, 1)[0];
                waiter.carrying = order.item;
                this.updateReadyFoodDisplay();
                waiter.state = 'idle';
                waiter.thinkTimer = 300;
                return;
            }
        }

        // Nothing to pick up, go back to idle
        waiter.state = 'idle';
        waiter.thinkTimer = AI_WAITER_THINK_DELAY;
    }

    aiWaiterMovingToServe(waiter) {
        if (!this.aiWaiterAtTarget(waiter)) return;

        const table = waiter.targetTable;
        if (!table || !table.customer || !table.orderTaken || table.hasFood) {
            // Something changed, drop back to idle
            waiter.state = 'idle';
            waiter.targetTable = null;
            waiter.thinkTimer = AI_WAITER_THINK_DELAY;
            return;
        }

        if (waiter.carrying && waiter.carrying.name === table.order.name) {
            // Serve the food
            table.hasFood = true;
            waiter.carrying = null;

            const foodEmoji = this.add.text(table.x, table.y, table.order.emoji, {
                fontSize: '24px',
            }).setOrigin(0.5).setDepth(15);

            this.showFloatingText(table.x, table.y - 50, '😋 Yum!', '#44cc44');

            this.time.delayedCall(1500, () => {
                foodEmoji.destroy();
                this.customerLeaves(table, true);
            });
        }

        waiter.targetTable = null;
        waiter.state = 'idle';
        waiter.thinkTimer = AI_WAITER_THINK_DELAY;
    }

    createUI() {
        // Top bar background
        this.add.rectangle(GAME_WIDTH / 2, 25, GAME_WIDTH, 50, COLORS.UI_BG, 0.85).setDepth(20);

        // Money display
        this.moneyText = this.add.text(20, 15, '', {
            fontSize: '20px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#44dd44',
            stroke: '#000000',
            strokeThickness: 3,
        }).setDepth(21);

        // Day display
        this.dayText = this.add.text(GAME_WIDTH / 2, 15, '', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5, 0).setDepth(21);

        // Timer display
        this.timerText = this.add.text(GAME_WIDTH - 20, 15, '', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffdd44',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(1, 0).setDepth(21);

        // Carrying display
        this.carryingLabel = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 25, '', {
            fontSize: '16px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setDepth(21);

        // Status message (center of screen, fades out)
        this.statusMessage = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, '', {
            fontSize: '24px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5).setDepth(30).setAlpha(0);

        this.updateUI();
    }

    setupInput() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
        });

        // Space to interact with nearest object
        this.input.keyboard.on('keydown-SPACE', () => {
            this.interactWithNearest();
        });

        // Click to move
        this.targetPos = null;
        this.input.on('pointerdown', (pointer) => {
            // Only set move target if we didn't click on a table or counter
            if (!pointer.downElement || pointer.downElement.tagName === 'CANVAS') {
                this.targetPos = { x: pointer.x, y: pointer.y };
            }
        });
    }

    update(time, delta) {
        this.handleMovement(delta);
        if (!this.dayEnding) {
            this.updateAIWaiters(delta);
            this.updateCustomers(delta);
            this.updateKitchen(delta);
        }
        this.updateDayTimer(delta);
        this.updateUI();
    }

    handleMovement(delta) {
        let vx = 0;
        let vy = 0;

        // Keyboard movement
        if (this.cursors.left.isDown || this.wasd.left.isDown) vx = -1;
        if (this.cursors.right.isDown || this.wasd.right.isDown) vx = 1;
        if (this.cursors.up.isDown || this.wasd.up.isDown) vy = -1;
        if (this.cursors.down.isDown || this.wasd.down.isDown) vy = 1;

        // If keyboard input, cancel click-to-move
        if (vx !== 0 || vy !== 0) {
            this.targetPos = null;
        }

        // Click-to-move
        if (this.targetPos && vx === 0 && vy === 0) {
            const dx = this.targetPos.x - this.player.x;
            const dy = this.targetPos.y - this.player.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > 5) {
                vx = dx / dist;
                vy = dy / dist;
            } else {
                this.targetPos = null;
            }
        }

        // Normalize diagonal movement
        if (vx !== 0 && vy !== 0) {
            const len = Math.sqrt(vx * vx + vy * vy);
            vx /= len;
            vy /= len;
        }

        // Apply movement with smoothing
        const speed = PLAYER_SPEED * (delta / 1000);
        this.player.x += vx * speed;
        this.player.y += vy * speed;

        // Clamp to bounds
        this.player.x = Phaser.Math.Clamp(this.player.x, 40, GAME_WIDTH - 40);
        this.player.y = Phaser.Math.Clamp(this.player.y, COUNTER_Y + 20, GAME_HEIGHT - 40);

        // Smooth bobbing while moving
        const isMoving = vx !== 0 || vy !== 0;
        if (isMoving) {
            this.playerBobTime = (this.playerBobTime || 0) + delta * 0.008;
            const bob = Math.sin(this.playerBobTime) * 2;
            this.player.y += bob;
            // Lean slightly in movement direction
            this.player.rotation = Phaser.Math.Linear(this.player.rotation, vx * 0.1, 0.15);
        } else {
            this.player.rotation = Phaser.Math.Linear(this.player.rotation, 0, 0.15);
        }

        // Update highlight and carry text position
        this.playerHighlight.setPosition(this.player.x, this.player.y + 8);
        this.carryText.setPosition(this.player.x + 22, this.player.y - 18);
    }

    // --- Customer System ---

    spawnCustomer() {
        // Find an empty table
        const emptyTables = this.tables.filter(t => !t.customer);
        if (emptyTables.length === 0) return;

        const table = Phaser.Utils.Array.GetRandom(emptyTables);

        // Create customer at door and walk to table
        const custType = Phaser.Math.Between(0, 11);
        const customer = this.add.image(this.doorX, this.doorY, `customer${custType}`);
        customer.setDepth(5);

        // Walk to table smoothly
        this.tweens.add({
            targets: customer,
            x: table.x,
            y: table.y - 30,
            duration: 1200,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                this.seatCustomer(customer, table);
            },
        });
    }

    seatCustomer(customer, table) {
        // Pick a random order from available menu
        const availableMenu = [...MENU_ITEMS, ...this.unlockedFood];
        const order = Phaser.Utils.Array.GetRandom(availableMenu);

        table.customer = customer;
        table.order = order;
        table.orderTaken = false;
        table.hasFood = false;
        table.patience = ORDER_PATIENCE;
        table.maxPatience = ORDER_PATIENCE;

        // Show order bubble
        const bubble = this.add.container(table.x + 35, table.y - 55);
        const bubbleBg = this.add.image(0, 0, 'bubble');
        const orderEmoji = this.add.text(0, -4, order.emoji, { fontSize: '20px' }).setOrigin(0.5);
        bubble.add([bubbleBg, orderEmoji]);
        bubble.setDepth(15);
        table.bubble = bubble;

        // Patience bar
        const barBg = this.add.rectangle(table.x, table.y + 25, 50, 6, 0x333333).setDepth(15);
        const barFill = this.add.rectangle(table.x, table.y + 25, 50, 6, COLORS.CUSTOMER_HAPPY).setDepth(15);
        table.patienceBarBg = barBg;
        table.patienceBar = barFill;

        // Pop-in animation
        this.tweens.add({
            targets: bubble,
            scaleX: { from: 0, to: 1 },
            scaleY: { from: 0, to: 1 },
            duration: 300,
            ease: 'Back.easeOut',
        });
    }

    updateCustomers(delta) {
        for (const table of this.tables) {
            if (!table.customer || table.hasFood) continue;

            table.patience -= delta;
            const ratio = Math.max(0, table.patience / table.maxPatience);

            // Update patience bar
            if (table.patienceBar) {
                table.patienceBar.width = 50 * ratio;
                if (ratio > 0.5) {
                    table.patienceBar.setFillStyle(COLORS.CUSTOMER_HAPPY);
                } else if (ratio > 0.25) {
                    table.patienceBar.setFillStyle(COLORS.CUSTOMER_WAITING);
                } else {
                    table.patienceBar.setFillStyle(COLORS.CUSTOMER_ANGRY);
                    // Shake the customer slightly when angry
                    if (!table.shaking) {
                        table.shaking = true;
                        this.tweens.add({
                            targets: table.customer,
                            x: table.x + 3,
                            duration: 100,
                            yoyo: true,
                            repeat: -1,
                        });
                    }
                }
            }

            // Customer leaves
            if (table.patience <= 0) {
                this.customerLeaves(table, false);
            }
        }
    }

    customerLeaves(table, served) {
        const customer = table.customer;

        if (served) {
            // Calculate tip + speed bonus
            const basePrice = table.order.price;
            const deliveryRatio = table.patience / table.maxPatience;
            const speedBonus = (table.orderTakenInGreen && deliveryRatio > 0.5)
                ? Math.round(basePrice * 0.5)
                : 0;
            const tip = basePrice + speedBonus;

            this.money += tip;
            this.dayEarnings += tip;
            this.customersServed++;

            if (speedBonus > 0) {
                this.showFloatingText(table.x - 20, table.y - 40, `+$${basePrice}`, '#44dd44');
                this.showFloatingText(table.x + 25, table.y - 55, `+$${speedBonus} BONUS!`, '#ffdd00');
                this.showStatusMessage(`Speed bonus! +$${tip} ⚡🎉`);
            } else {
                this.showFloatingText(table.x, table.y - 40, `+$${tip}`, '#44dd44');
                this.showStatusMessage(`Served! +$${tip} 🎉`);
            }
        } else {
            this.customersLost++;
            this.showFloatingText(table.x, table.y - 40, '😤', '#ff4444');
            this.showStatusMessage('Customer left! 😤');
        }

        // Clean up table
        if (table.bubble) { table.bubble.destroy(); table.bubble = null; }
        if (table.patienceBar) { table.patienceBar.destroy(); table.patienceBar = null; }
        if (table.patienceBarBg) { table.patienceBarBg.destroy(); table.patienceBarBg = null; }

        // Stop any shaking tween
        this.tweens.killTweensOf(customer);
        table.shaking = false;

        // Walk out smoothly
        this.tweens.add({
            targets: customer,
            x: this.doorX,
            y: this.doorY,
            duration: 1000,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                customer.destroy();
            },
        });

        table.customer = null;
        table.order = null;
        table.orderTaken = false;
        table.hasFood = false;
        table.claimedBy = null;
    }

    // --- Interaction System ---

    interactWithNearest() {
        // Check tables
        let nearestTable = null;
        let nearestDist = INTERACTION_DISTANCE;
        for (const table of this.tables) {
            const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, table.x, table.y);
            if (dist < nearestDist) {
                nearestDist = dist;
                nearestTable = table;
            }
        }

        // Check kitchen counter
        const kitchenDist = Phaser.Math.Distance.Between(
            this.player.x, this.player.y,
            this.kitchenZone.x, this.kitchenZone.y
        );

        if (nearestTable && nearestDist <= kitchenDist) {
            this.interactWithTable(nearestTable);
        } else if (kitchenDist < INTERACTION_DISTANCE + 20) {
            this.interactWithKitchen();
        }
    }

    interactWithTable(table) {
        const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, table.x, table.y);
        if (dist > INTERACTION_DISTANCE + 20) {
            // Move toward table
            this.targetPos = { x: table.x, y: table.y + 20 };
            return;
        }

        if (!table.customer) return;

        // If customer is waiting to order, take their order (can do this while carrying food)
        if (!table.orderTaken) {
            this.takeOrder(table);
            return;
        }

        // If we're carrying the right food
        if (this.carrying && table.orderTaken && !table.hasFood) {
            if (this.carrying.name === table.order.name) {
                this.serveFood(table);
            } else {
                this.showStatusMessage('Wrong order! 🤔');
            }
            return;
        }
    }

    takeOrder(table) {
        // Track if order was taken while patience was still green (>50%)
        const orderRatio = table.patience / table.maxPatience;
        table.orderTakenInGreen = orderRatio > 0.5;
        table.orderTaken = true;

        // Reset patience to delivery timer
        table.patience = DELIVER_PATIENCE;
        table.maxPatience = DELIVER_PATIENCE;

        // Stop any angry shaking since they just got attended to
        if (table.shaking) {
            this.tweens.killTweensOf(table.customer);
            table.customer.x = table.x;
            table.shaking = false;
        }

        // Change bubble appearance to show order is taken
        if (table.bubble) {
            table.bubble.getAt(0).setTint(0xddffdd);
        }

        // Submit order to kitchen
        const order = {
            item: table.order,
            tableIndex: table.index,
            cookTimer: table.order.cookTime,
        };
        this.pendingOrders.push(order);

        this.showFloatingText(table.x, table.y - 50, '📝 Order taken!', '#4488ff');
        this.showStatusMessage(`${table.order.emoji} sent to kitchen!`);
    }

    interactWithKitchen() {
        const dist = Phaser.Math.Distance.Between(
            this.player.x, this.player.y,
            this.kitchenZone.x, this.kitchenZone.y
        );

        if (dist > INTERACTION_DISTANCE + 30) {
            this.targetPos = { x: this.kitchenZone.x, y: this.kitchenZone.y + 30 };
            return;
        }

        // If carrying food, can't pick up more
        if (this.carrying && this.readyOrders.length > 0) {
            this.showStatusMessage("Hands full! Serve first. 🍽️");
            return;
        }

        // Pick up ready food
        if (!this.carrying && this.readyOrders.length > 0) {
            const readyOrder = this.readyOrders.shift();
            this.carrying = readyOrder.item;
            this.updateReadyFoodDisplay();
            this.showStatusMessage(`Picked up ${readyOrder.item.emoji}!`);
        } else if (!this.carrying && this.readyOrders.length === 0 && this.pendingOrders.length > 0) {
            this.showStatusMessage('Still cooking... ⏳');
        }
    }

    serveFood(table) {
        table.hasFood = true;
        this.carrying = null;

        // Show food on table briefly
        const foodEmoji = this.add.text(table.x, table.y, table.order.emoji, {
            fontSize: '24px',
        }).setOrigin(0.5).setDepth(15);

        // Happy customer eats and leaves after a moment
        this.showFloatingText(table.x, table.y - 50, '😋 Yum!', '#44cc44');

        this.time.delayedCall(1500, () => {
            foodEmoji.destroy();
            this.customerLeaves(table, true);
        });
    }

    // --- Kitchen System ---

    updateKitchen(delta) {
        // Cook pending orders
        for (let i = this.pendingOrders.length - 1; i >= 0; i--) {
            const order = this.pendingOrders[i];
            order.cookTimer -= delta;

            if (order.cookTimer <= 0) {
                this.pendingOrders.splice(i, 1);
                this.readyOrders.push(order);
                this.updateReadyFoodDisplay();
                this.showStatusMessage(`${order.item.emoji} is ready! 🔔`);

                // Flash the counter
                this.tweens.add({
                    targets: this.kitchenText,
                    alpha: { from: 1, to: 0.2 },
                    duration: 300,
                    yoyo: true,
                    repeat: 3,
                });
            }
        }

        // Update kitchen text
        let kitchenStr = '';
        if (this.pendingOrders.length > 0) {
            const cooking = this.pendingOrders.map(o => {
                const pct = Math.max(0, Math.ceil(o.cookTimer / 1000));
                return `${o.item.emoji}(${pct}s)`;
            }).join(' ');
            kitchenStr += `Cooking: ${cooking}  `;
        }
        if (this.readyOrders.length > 0) {
            const ready = this.readyOrders.map(o => o.item.emoji).join(' ');
            kitchenStr += `✅ Ready: ${ready}`;
        }
        this.kitchenText.setText(kitchenStr);
    }

    updateReadyFoodDisplay() {
        // Clean up old displays
        this.readyFoodDisplays.forEach(d => d.destroy());
        this.readyFoodDisplays = [];

        // Show ready food on counter
        this.readyOrders.forEach((order, i) => {
            const x = GAME_WIDTH / 2 - 60 + i * 40;
            const y = COUNTER_Y + 6;
            const food = this.add.text(x, y, order.item.emoji, {
                fontSize: '20px',
            }).setOrigin(0.5).setDepth(15);
            this.readyFoodDisplays.push(food);
        });
    }

    // --- Day Timer ---

    updateDayTimer(delta) {
        if (this.dayEnding) return;

        this.dayTimer -= delta;

        if (this.dayTimer <= 0) {
            this.dayTimer = 0;
            this.endDay();
        }
    }

    endDay() {
        if (this.dayEnding) return;
        this.dayEnding = true;

        // Stop spawning customers
        if (this.customerSpawnTimer) {
            this.customerSpawnTimer.remove();
            this.customerSpawnTimer = null;
        }

        // Show "Day Over!" message
        this.showStatusMessage('⏰ Day Over!');

        // Let current customers finish for a moment, then clear out
        this.time.delayedCall(1500, () => {
            if (!this.scene.isActive()) return;

            // Force remaining customers out
            for (const table of this.tables) {
                if (table.customer) {
                    this.customerLeaves(table, false);
                }
            }

            this.time.delayedCall(1200, () => {
                if (!this.scene.isActive()) return;

                this.goToNextScene();
            });
        });
    }

    goToNextScene() {
        // Check for game over
        if (this.money <= 0) {
            this.scene.start('GameOverScene', {
                day: this.day,
                finalMoney: this.money,
            });
        } else {
            this.scene.start('ShopScene', {
                money: this.money,
                day: this.day,
                ownedTables: this.ownedTables,
                unlockedFood: this.unlockedFood,
                wallpaper: this.wallpaper,
                ownedWallpapers: this.ownedWallpapers,
                gameTrack: this.gameTrack,
                hiredWaiters: this.hiredWaiters,
                hasPatio: this.hasPatio,
                patioTables: this.patioTables,
                dayEarnings: this.dayEarnings,
                customersServed: this.customersServed,
                customersLost: this.customersLost,
            });
        }
    }

    // --- UI ---

    updateUI() {
        this.moneyText.setText(`💰 $${this.money}`);
        this.dayText.setText(`📅 Day ${this.day}`);

        const seconds = Math.max(0, Math.ceil(this.dayTimer / 1000));
        this.timerText.setText(`⏰ ${seconds}s`);

        if (seconds <= 10) {
            this.timerText.setColor('#ff4444');
        } else {
            this.timerText.setColor('#ffdd44');
        }

        // Carrying indicator
        if (this.carrying) {
            this.carryText.setText(this.carrying.emoji);
            this.carryingLabel.setText(`Carrying: ${this.carrying.emoji} ${this.carrying.name}`);
        } else {
            this.carryText.setText('');
            this.carryingLabel.setText('');
        }
    }

    // --- Helpers ---

    showFloatingText(x, y, text, color) {
        const ft = this.add.text(x, y, text, {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: color,
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setDepth(25);

        this.tweens.add({
            targets: ft,
            y: y - 40,
            alpha: 0,
            duration: 1200,
            ease: 'Power2',
            onComplete: () => ft.destroy(),
        });
    }

    showStatusMessage(text) {
        this.statusMessage.setText(text);
        this.statusMessage.setAlpha(1);
        this.tweens.killTweensOf(this.statusMessage);
        this.tweens.add({
            targets: this.statusMessage,
            alpha: 0,
            duration: 2000,
            delay: 800,
        });
    }
}

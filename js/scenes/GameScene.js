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
        this.character = data.character || 'boy';
        this.hiredSecurity = data.hiredSecurity || 0;
        this.ownedDecorations = data.ownedDecorations || [];
        this.ownedFurniture = data.ownedFurniture || [];
        this.houseFurniture = data.houseFurniture || {};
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
        this.vipActive = false;
        this.vipDropTimer = 0;
        this.robber = null;
        this.robberActive = false;
        this.robberHits = 0;
        this.robberCooldown = 5000; // initial grace period
        this.robberStealTimer = 0;
        this.dayEarnings = 0;
        this.customersServed = 0;
        this.customersLost = 0;
    }

    create() {
        // Switch to game music
        musicManager.playTrack(this.gameTrack);

        this.drawRestaurant();
        this.drawDecorations();
        this.drawFurniture();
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

    // --- Anime-style Restaurant Drawing ---

    drawRestaurant() {
        const wallThickness = 28;
        const gfx = this.add.graphics();
        const indoorRight = this.hasPatio ? PATIO_X : GAME_WIDTH - wallThickness;

        // === PATIO (draw first, behind everything) ===
        if (this.hasPatio) {
            this.drawPatio(gfx, PATIO_X, wallThickness);
        }

        // === WALL BACKGROUND (wallpaper color) ===
        const indoorWidth = this.hasPatio ? PATIO_X + wallThickness : GAME_WIDTH;
        const wp = WALLPAPERS.find(w => w.name === this.wallpaper) || WALLPAPERS[0];
        this.add.rectangle(indoorWidth / 2, GAME_HEIGHT / 2, indoorWidth, GAME_HEIGHT, wp.color);

        // === DINING FLOOR — cute tile pattern ===
        const floorTop = COUNTER_Y + 28;
        const floorLeft = wallThickness;
        const floorRight = indoorRight;
        const floorBottom = GAME_HEIGHT - wallThickness;
        const tileSize = 24;
        const tileColors = [0xfce4ec, 0xffffff, 0xf8bbd0, 0xfff0f5];
        for (let ty = floorTop; ty < floorBottom; ty += tileSize) {
            for (let tx = floorLeft; tx < floorRight; tx += tileSize) {
                const ci = ((tx / tileSize | 0) + (ty / tileSize | 0)) % 2;
                gfx.fillStyle(ci === 0 ? 0xfce4ec : 0xfff5f7, 1);
                gfx.fillRect(tx, ty, Math.min(tileSize, floorRight - tx), Math.min(tileSize, floorBottom - ty));
            }
        }
        // Subtle tile grid lines
        gfx.lineStyle(0.5, 0xe0c0d0, 0.3);
        for (let ty = floorTop; ty <= floorBottom; ty += tileSize) {
            gfx.lineBetween(floorLeft, ty, floorRight, ty);
        }
        for (let tx = floorLeft; tx <= floorRight; tx += tileSize) {
            gfx.lineBetween(tx, floorTop, tx, floorBottom);
        }

        // === KITCHEN AREA — soft mint floor ===
        const kitchenWidth = indoorRight - wallThickness;
        gfx.fillStyle(COLORS.KITCHEN_FLOOR, 1);
        gfx.fillRect(wallThickness, KITCHEN_Y, kitchenWidth, KITCHEN_HEIGHT);
        // Cute kitchen floor tiles
        gfx.lineStyle(0.5, 0xb2dfdb, 0.3);
        for (let ty = KITCHEN_Y; ty <= KITCHEN_Y + KITCHEN_HEIGHT; ty += 20) {
            gfx.lineBetween(wallThickness, ty, indoorRight, ty);
        }
        for (let tx = wallThickness; tx <= indoorRight; tx += 20) {
            gfx.lineBetween(tx, KITCHEN_Y, tx, KITCHEN_Y + KITCHEN_HEIGHT);
        }

        // Kitchen outline — clean rounded rect
        gfx.lineStyle(2.5, COLORS.INK, 0.6);
        gfx.strokeRoundedRect(wallThickness, KITCHEN_Y, kitchenWidth, KITCHEN_HEIGHT, 4);

        // === WALLS — clean dark outlines ===
        gfx.lineStyle(3, COLORS.INK, 0.7);
        // Top wall
        gfx.lineBetween(0, KITCHEN_Y - 2, indoorWidth, KITCHEN_Y - 2);
        // Bottom wall
        gfx.lineBetween(0, GAME_HEIGHT - wallThickness + 2, indoorWidth, GAME_HEIGHT - wallThickness + 2);
        // Left wall
        gfx.lineBetween(wallThickness - 2, KITCHEN_Y - 2, wallThickness - 2, GAME_HEIGHT - wallThickness + 2);
        // Right wall (only if no patio)
        if (!this.hasPatio) {
            gfx.lineBetween(GAME_WIDTH - wallThickness + 2, KITCHEN_Y - 2, GAME_WIDTH - wallThickness + 2, GAME_HEIGHT - wallThickness + 2);
        }

        // Wall fill (top strip above kitchen)
        gfx.fillStyle(0xe8d5f5, 1);
        gfx.fillRect(0, 0, indoorWidth, KITCHEN_Y - 2);

        // Side wall fills
        gfx.fillStyle(0xe8d5f5, 1);
        gfx.fillRect(0, KITCHEN_Y - 2, wallThickness - 2, GAME_HEIGHT);
        if (!this.hasPatio) {
            gfx.fillRect(GAME_WIDTH - wallThickness + 2, KITCHEN_Y - 2, wallThickness, GAME_HEIGHT);
        }
        // Bottom wall fill
        gfx.fillStyle(0xe8d5f5, 1);
        gfx.fillRect(0, GAME_HEIGHT - wallThickness + 2, indoorWidth, wallThickness);

        // === KITCHEN APPLIANCES (anime style — bright, rounded) ===

        // Stove — rounded rectangle with bright color
        gfx.fillStyle(0xef5350, 0.8);
        gfx.fillRoundedRect(wallThickness + 20, KITCHEN_Y + 15, 60, 45, 6);
        gfx.lineStyle(2.5, COLORS.INK, 0.7);
        gfx.strokeRoundedRect(wallThickness + 20, KITCHEN_Y + 15, 60, 45, 6);
        // Burners — clean bright circles
        gfx.fillStyle(0xff8a65, 1);
        gfx.fillCircle(wallThickness + 38, KITCHEN_Y + 30, 7);
        gfx.fillCircle(wallThickness + 62, KITCHEN_Y + 30, 7);
        gfx.fillCircle(wallThickness + 38, KITCHEN_Y + 48, 6);
        gfx.fillCircle(wallThickness + 62, KITCHEN_Y + 48, 6);
        gfx.lineStyle(1.5, COLORS.INK, 0.5);
        gfx.strokeCircle(wallThickness + 38, KITCHEN_Y + 30, 7);
        gfx.strokeCircle(wallThickness + 62, KITCHEN_Y + 30, 7);
        gfx.strokeCircle(wallThickness + 38, KITCHEN_Y + 48, 6);
        gfx.strokeCircle(wallThickness + 62, KITCHEN_Y + 48, 6);
        // Sparkle on stove
        this.drawSparkle(gfx, wallThickness + 72, KITCHEN_Y + 18, 4, 0xffd740);
        // Label
        this.add.text(wallThickness + 50, KITCHEN_Y + 68, 'stove', {
            fontSize: '9px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#887799',
        }).setOrigin(0.5);

        // Fridge — rounded rectangle in cool blue
        const fridgeX = indoorRight - 52;
        gfx.fillStyle(0x81d4fa, 0.8);
        gfx.fillRoundedRect(fridgeX, KITCHEN_Y + 10, 50, 55, 6);
        gfx.lineStyle(2.5, COLORS.INK, 0.7);
        gfx.strokeRoundedRect(fridgeX, KITCHEN_Y + 10, 50, 55, 6);
        // Fridge handle — small rounded rect
        gfx.fillStyle(0xb3e5fc, 1);
        gfx.fillRoundedRect(fridgeX + 40, KITCHEN_Y + 22, 4, 30, 2);
        gfx.lineStyle(1.5, COLORS.INK, 0.5);
        gfx.strokeRoundedRect(fridgeX + 40, KITCHEN_Y + 22, 4, 30, 2);
        // Divider line
        gfx.lineStyle(1.5, COLORS.INK, 0.3);
        gfx.lineBetween(fridgeX + 3, KITCHEN_Y + 38, fridgeX + 47, KITCHEN_Y + 38);
        // Sparkle
        this.drawSparkle(gfx, fridgeX + 10, KITCHEN_Y + 18, 3, 0xffd740);
        // Label
        this.add.text(fridgeX + 25, KITCHEN_Y + 68, 'fridge', {
            fontSize: '9px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#887799',
        }).setOrigin(0.5);

        // Sink — rounded rectangle in soft purple
        const sinkX = (wallThickness + indoorRight) / 2;
        gfx.fillStyle(0xce93d8, 0.6);
        gfx.fillRoundedRect(sinkX - 25, KITCHEN_Y + 20, 50, 35, 6);
        gfx.lineStyle(2, COLORS.INK, 0.6);
        gfx.strokeRoundedRect(sinkX - 25, KITCHEN_Y + 20, 50, 35, 6);
        // Faucet — clean curved shape
        gfx.fillStyle(0xb0bec5, 1);
        gfx.fillRoundedRect(sinkX - 2, KITCHEN_Y + 12, 4, 10, 2);
        gfx.lineStyle(1.5, COLORS.INK, 0.5);
        gfx.strokeRoundedRect(sinkX - 2, KITCHEN_Y + 12, 4, 10, 2);
        // Water drops
        gfx.fillStyle(0x90caf9, 0.5);
        gfx.fillCircle(sinkX - 3, KITCHEN_Y + 40, 2);
        gfx.fillCircle(sinkX + 3, KITCHEN_Y + 42, 1.5);

        // === COUNTER — bright rounded bar with stripe ===
        const counterTop = COUNTER_Y - 4;
        const counterWidth = indoorRight - wallThickness;
        gfx.fillStyle(COLORS.COUNTER, 1);
        gfx.fillRoundedRect(wallThickness - 2, counterTop + 4, counterWidth + 4, 18, 4);
        // Stripe detail
        gfx.fillStyle(0xffe0b2, 0.7);
        gfx.fillRect(wallThickness + 4, counterTop + 10, counterWidth - 8, 4);
        // Outline
        gfx.lineStyle(2.5, COLORS.INK, 0.7);
        gfx.strokeRoundedRect(wallThickness - 2, counterTop + 4, counterWidth + 4, 18, 4);

        // === WALL DECORATIONS — cute anime frames ===
        const frameY = KITCHEN_Y - 14;
        this.drawWallFrame(gfx, 160, frameY, 'pizza');
        this.drawWallFrame(gfx, 340, frameY, 'star');
        this.drawWallFrame(gfx, 500, frameY, 'burger');
        if (!this.hasPatio) {
            this.drawWallFrame(gfx, 740, frameY, 'heart');
        }

        // Wall lights — cute hanging lamps
        this.drawWallLight(gfx, wallThickness + 2, 320);
        if (!this.hasPatio) {
            this.drawWallLight(gfx, GAME_WIDTH - wallThickness - 2, 320);
            this.drawWallLight(gfx, GAME_WIDTH - wallThickness - 2, 460);
        }
        this.drawWallLight(gfx, wallThickness + 2, 460);

        // === DOOR (cute rounded shape with star) ===
        const doorWallX = this.hasPatio ? (wallThickness + indoorRight) / 2 : GAME_WIDTH - 65;
        this.doorX = doorWallX;
        this.doorY = GAME_HEIGHT - wallThickness;

        // Door fill
        gfx.fillStyle(COLORS.DOOR, 0.9);
        gfx.fillRoundedRect(this.doorX - 26, this.doorY - 12, 52, wallThickness, 8);
        gfx.lineStyle(2.5, COLORS.INK, 0.8);
        gfx.strokeRoundedRect(this.doorX - 26, this.doorY - 12, 52, wallThickness, 8);
        // Door window
        gfx.fillStyle(0xe1f5fe, 0.8);
        gfx.fillRoundedRect(this.doorX - 16, this.doorY - 8, 22, 10, 4);
        gfx.lineStyle(1.5, COLORS.INK, 0.5);
        gfx.strokeRoundedRect(this.doorX - 16, this.doorY - 8, 22, 10, 4);
        // Star on door
        this.drawStar(gfx, this.doorX + 12, this.doorY, 4, 0xffd740, 0.8);

        // "OPEN" sign
        this.add.text(this.doorX, this.doorY - 24, 'OPEN', {
            fontSize: '10px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#7e57c2',
            fontStyle: 'bold',
        }).setOrigin(0.5);

        // === KITCHEN LABEL ===
        gfx.fillStyle(0xf3e5f5, 0.8);
        gfx.fillRoundedRect(GAME_WIDTH / 2 - 48, KITCHEN_Y + 2, 96, 20, 6);
        gfx.lineStyle(1.5, COLORS.INK, 0.5);
        gfx.strokeRoundedRect(GAME_WIDTH / 2 - 48, KITCHEN_Y + 2, 96, 20, 6);

        this.add.text(GAME_WIDTH / 2, KITCHEN_Y + 12, 'KITCHEN', {
            fontSize: '12px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#7e57c2',
            fontStyle: 'bold',
        }).setOrigin(0.5);

        // === Scattered sparkle decorations ===
        this.drawSparkle(gfx, 100, 280, 5, COLORS.HIGHLIGHT);
        this.drawSparkle(gfx, 550, 500, 4, 0xff80ab);
        this.drawSparkle(gfx, 350, 250, 3, 0xb388ff);
        if (!this.hasPatio) {
            this.drawSparkle(gfx, 800, 400, 5, COLORS.HIGHLIGHT);
        }

        // === PATIO DOOR (opening in right wall) ===
        if (this.hasPatio) {
            const patioDoorY = 340;
            // Clean archway
            gfx.fillStyle(0xe1f5fe, 0.4);
            gfx.beginPath();
            gfx.arc(indoorRight, patioDoorY, 30, -Math.PI / 2, Math.PI / 2);
            gfx.fillPath();
            gfx.lineStyle(2.5, COLORS.INK, 0.5);
            gfx.beginPath();
            gfx.arc(indoorRight, patioDoorY, 30, -Math.PI / 2, Math.PI / 2);
            gfx.strokePath();
            // Arrow
            this.add.text(indoorRight + 4, patioDoorY, '>', {
                fontSize: '16px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#7e57c2',
                fontStyle: 'bold',
            }).setOrigin(0.5);
        }
    }

    // Helper: draw a small sparkle/star shape
    drawSparkle(gfx, x, y, size, color) {
        gfx.fillStyle(color, 0.7);
        // 4-pointed star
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

    // Helper: draw a filled star
    drawStar(gfx, x, y, r, color, alpha) {
        gfx.fillStyle(color, alpha || 1);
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

    // Helper: draw a filled heart
    drawHeart(gfx, x, y, size, color, alpha) {
        gfx.fillStyle(color, alpha || 1);
        gfx.beginPath();
        gfx.moveTo(x, y + size * 0.6);
        gfx.lineTo(x - size, y - size * 0.2);
        gfx.arc(x - size * 0.5, y - size * 0.5, size * 0.55, Math.PI * 0.8, 0, false);
        gfx.arc(x + size * 0.5, y - size * 0.5, size * 0.55, Math.PI, Math.PI * 0.2, false);
        gfx.lineTo(x + size, y - size * 0.2);
        gfx.closePath();
        gfx.fillPath();
    }

    drawWallFrame(gfx, x, y, type) {
        // Clean rounded frame
        gfx.fillStyle(0xfff9c4, 0.8);
        gfx.fillRoundedRect(x - 16, y - 14, 32, 28, 6);
        gfx.lineStyle(2, COLORS.INK, 0.6);
        gfx.strokeRoundedRect(x - 16, y - 14, 32, 28, 6);

        // Draw cute icon inside frame
        switch (type) {
            case 'pizza':
                // Cute filled triangle
                gfx.fillStyle(0xffab40, 0.8);
                gfx.beginPath();
                gfx.moveTo(x, y - 8);
                gfx.lineTo(x - 8, y + 6);
                gfx.lineTo(x + 8, y + 6);
                gfx.closePath();
                gfx.fillPath();
                gfx.lineStyle(1.5, COLORS.INK, 0.5);
                gfx.strokePath();
                // Toppings
                gfx.fillStyle(0xef5350, 0.8);
                gfx.fillCircle(x - 2, y, 2);
                gfx.fillCircle(x + 3, y + 2, 1.5);
                break;
            case 'star':
                this.drawStar(gfx, x, y, 8, COLORS.HIGHLIGHT, 0.8);
                gfx.lineStyle(1.5, COLORS.INK, 0.4);
                // Outline the star
                gfx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const oAngle = (i * 2 * Math.PI / 5) - Math.PI / 2;
                    const iAngle = oAngle + Math.PI / 5;
                    const ox = x + Math.cos(oAngle) * 8;
                    const oy = y + Math.sin(oAngle) * 8;
                    const ix = x + Math.cos(iAngle) * 3;
                    const iy = y + Math.sin(iAngle) * 3;
                    if (i === 0) gfx.moveTo(ox, oy);
                    else gfx.lineTo(ox, oy);
                    gfx.lineTo(ix, iy);
                }
                gfx.closePath();
                gfx.strokePath();
                break;
            case 'burger':
                // Cute filled burger
                gfx.fillStyle(0xd4a373, 0.9);
                gfx.beginPath();
                gfx.arc(x, y - 2, 9, Math.PI, 0);
                gfx.closePath();
                gfx.fillPath();
                gfx.fillStyle(0x8d6e63, 0.9);
                gfx.fillRect(x - 9, y - 1, 18, 4);
                gfx.fillStyle(0x4caf50, 0.8);
                gfx.fillRect(x - 9, y + 3, 18, 2);
                gfx.fillStyle(0xd4a373, 0.9);
                gfx.fillRect(x - 8, y + 5, 16, 3);
                gfx.lineStyle(1.5, COLORS.INK, 0.5);
                gfx.beginPath();
                gfx.arc(x, y - 2, 9, Math.PI, 0);
                gfx.strokePath();
                gfx.strokeRect(x - 9, y - 1, 18, 9);
                break;
            case 'heart':
                this.drawHeart(gfx, x, y, 8, 0xff80ab, 0.8);
                gfx.lineStyle(1.5, COLORS.INK, 0.4);
                gfx.beginPath();
                gfx.moveTo(x, y + 8 * 0.6);
                gfx.lineTo(x - 8, y - 8 * 0.2);
                gfx.arc(x - 4, y - 4, 4.4, Math.PI * 0.8, 0, false);
                gfx.arc(x + 4, y - 4, 4.4, Math.PI, Math.PI * 0.2, false);
                gfx.lineTo(x + 8, y - 8 * 0.2);
                gfx.closePath();
                gfx.strokePath();
                break;
        }
    }

    drawWallLight(gfx, x, y) {
        // Cute hanging lamp shape
        // Chain/wire
        gfx.lineStyle(2, COLORS.INK, 0.4);
        gfx.lineBetween(x, y - 10, x, y);
        // Lamp shade — rounded trapezoid
        gfx.fillStyle(0xfff59d, 0.8);
        gfx.beginPath();
        gfx.moveTo(x - 4, y);
        gfx.lineTo(x - 8, y + 10);
        gfx.lineTo(x + 8, y + 10);
        gfx.lineTo(x + 4, y);
        gfx.closePath();
        gfx.fillPath();
        gfx.lineStyle(1.5, COLORS.INK, 0.5);
        gfx.strokePath();
        // Glow circle
        gfx.fillStyle(0xfff9c4, 0.25);
        gfx.fillCircle(x, y + 8, 12);
        // Sparkle
        this.drawSparkle(gfx, x, y + 4, 2.5, COLORS.HIGHLIGHT);
    }

    drawPatio(gfx, patioX, wallThickness) {
        const patioLeft = patioX + 10;
        const patioRight = GAME_WIDTH - 10;
        const patioTop = 60;
        const patioBottom = GAME_HEIGHT - 10;

        // Sky-blue background for patio
        this.add.rectangle(
            patioX + (GAME_WIDTH - patioX) / 2,
            GAME_HEIGHT / 2,
            GAME_WIDTH - patioX,
            GAME_HEIGHT,
            0xbbdefb
        );

        // Gradient-like sky layers
        gfx.fillStyle(0x90caf9, 0.3);
        gfx.fillRect(patioX, 0, GAME_WIDTH - patioX, GAME_HEIGHT / 3);
        gfx.fillStyle(0xb3e5fc, 0.2);
        gfx.fillRect(patioX, GAME_HEIGHT / 3, GAME_WIDTH - patioX, GAME_HEIGHT / 3);

        // Fluffy clouds
        const cloudColor = 0xffffff;
        gfx.fillStyle(cloudColor, 0.7);
        gfx.fillCircle(GAME_WIDTH - 60, 25, 14);
        gfx.fillCircle(GAME_WIDTH - 45, 20, 10);
        gfx.fillCircle(GAME_WIDTH - 75, 22, 11);
        gfx.fillCircle(GAME_WIDTH - 50, 28, 9);

        gfx.fillStyle(cloudColor, 0.5);
        gfx.fillCircle(patioX + 40, 35, 10);
        gfx.fillCircle(patioX + 55, 30, 8);
        gfx.fillCircle(patioX + 30, 32, 7);

        // Sun
        const sunX = GAME_WIDTH - 45;
        const sunY = 30;
        gfx.fillStyle(0xfff176, 0.8);
        gfx.fillCircle(sunX, sunY, 14);
        gfx.lineStyle(2, COLORS.INK, 0.15);
        gfx.strokeCircle(sunX, sunY, 14);
        // Sun sparkle rays
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            this.drawSparkle(gfx, sunX + Math.cos(angle) * 22, sunY + Math.sin(angle) * 22, 2, 0xfff176);
        }

        // Patio floor — cute light green tiles
        for (let ty = patioTop; ty < patioBottom - 22; ty += 24) {
            for (let tx = patioLeft; tx < patioRight; tx += 24) {
                const ci = ((tx / 24 | 0) + (ty / 24 | 0)) % 2;
                gfx.fillStyle(ci === 0 ? 0xc8e6c9 : 0xe8f5e9, 1);
                gfx.fillRect(tx, ty, Math.min(24, patioRight - tx), Math.min(24, patioBottom - 22 - ty));
            }
        }

        // Fence — cute with round tops
        gfx.fillStyle(0xffcc80, 1);
        // Top rail
        gfx.fillRoundedRect(patioLeft, patioTop - 2, patioRight - patioLeft, 6, 3);
        // Second rail
        gfx.fillRoundedRect(patioLeft, patioTop + 16, patioRight - patioLeft, 4, 2);
        // Right rail
        gfx.fillRoundedRect(patioRight - 4, patioTop, 6, patioBottom - patioTop - 22, 3);
        // Fence posts with round tops
        gfx.lineStyle(2, COLORS.INK, 0.5);
        for (let fx = patioLeft; fx <= patioRight; fx += 50) {
            gfx.fillStyle(0xffcc80, 1);
            gfx.fillRoundedRect(fx - 3, patioTop - 6, 6, 30, 3);
            gfx.strokeRoundedRect(fx - 3, patioTop - 6, 6, 30, 3);
            // Round top ball
            gfx.fillStyle(0xffe0b2, 1);
            gfx.fillCircle(fx, patioTop - 8, 4);
            gfx.strokeCircle(fx, patioTop - 8, 4);
        }
        // Fence outlines
        gfx.lineStyle(2, COLORS.INK, 0.5);
        gfx.strokeRoundedRect(patioLeft, patioTop - 2, patioRight - patioLeft, 6, 3);
        gfx.strokeRoundedRect(patioRight - 4, patioTop, 6, patioBottom - patioTop - 22, 3);

        // Bright umbrella canopies
        const umbrellaPositions = [
            { x: 730, y: 230, color: 0xff80ab },
            { x: 840, y: 230, color: 0x80d8ff },
        ];
        for (const u of umbrellaPositions) {
            // Pole
            gfx.fillStyle(0x8d6e63, 1);
            gfx.fillRoundedRect(u.x - 2, u.y - 8, 4, 58, 2);
            gfx.lineStyle(1.5, COLORS.INK, 0.5);
            gfx.strokeRoundedRect(u.x - 2, u.y - 8, 4, 58, 2);
            // Canopy — filled rounded triangle shape
            gfx.fillStyle(u.color, 0.85);
            gfx.beginPath();
            gfx.moveTo(u.x - 35, u.y - 3);
            gfx.lineTo(u.x, u.y - 30);
            gfx.lineTo(u.x + 35, u.y - 3);
            gfx.closePath();
            gfx.fillPath();
            gfx.lineStyle(2, COLORS.INK, 0.5);
            gfx.strokePath();
            // Scalloped edge
            for (let s = -30; s <= 30; s += 15) {
                gfx.fillStyle(u.color, 0.6);
                gfx.fillCircle(u.x + s, u.y - 4, 5);
            }
        }

        // Flower decorations — simple filled circles with petals
        const flowerPositions = [
            { x: patioLeft + 12, y: patioTop + 10, color: 0xff80ab },
            { x: patioRight - 15, y: patioTop + 10, color: 0xce93d8 },
            { x: patioLeft + 12, y: patioBottom - 35, color: 0xfff176 },
            { x: patioRight - 15, y: patioBottom - 35, color: 0xff80ab },
        ];
        for (const fp of flowerPositions) {
            // Stem
            gfx.fillStyle(0x66bb6a, 1);
            gfx.fillRoundedRect(fp.x - 1, fp.y, 2, 10, 1);
            // Petals
            for (let p = 0; p < 5; p++) {
                const pa = (p / 5) * Math.PI * 2;
                const px = fp.x + Math.cos(pa) * 4;
                const py = (fp.y - 2) + Math.sin(pa) * 4;
                gfx.fillStyle(fp.color, 0.8);
                gfx.fillCircle(px, py, 3);
            }
            // Center
            gfx.fillStyle(0xfff176, 1);
            gfx.fillCircle(fp.x, fp.y - 2, 2);
        }

        // Bottom grass area
        gfx.fillStyle(0xa5d6a7, 0.6);
        gfx.fillRect(patioX + 10, patioBottom - 22, GAME_WIDTH - patioX - 20, 14);
        // Grass tufts
        for (let gx = patioX + 15; gx < GAME_WIDTH - 10; gx += 12) {
            gfx.fillStyle(0x66bb6a, 0.7);
            gfx.beginPath();
            gfx.moveTo(gx - 3, patioBottom - 18);
            gfx.lineTo(gx, patioBottom - 28);
            gfx.lineTo(gx + 3, patioBottom - 18);
            gfx.closePath();
            gfx.fillPath();
        }

        // "PATIO" label
        this.add.text((patioLeft + patioRight) / 2, patioTop + 36, 'PATIO', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#7e57c2',
            fontStyle: 'bold',
        }).setOrigin(0.5);
    }

    drawDecorations() {
        // Place owned decorations in the restaurant
        const placed = { wall: 0, floor: 0, ceiling: 0 };

        for (const decoName of this.ownedDecorations) {
            const deco = DECORATION_ITEMS.find(d => d.name === decoName);
            if (!deco) continue;

            const positions = DECO_POSITIONS[deco.spot];
            const idx = placed[deco.spot];
            if (!positions || idx >= positions.length) continue;

            const pos = positions[idx];
            placed[deco.spot]++;

            this.add.text(pos.x, pos.y, deco.emoji, {
                fontSize: deco.spot === 'ceiling' ? '28px' : '22px',
            }).setOrigin(0.5).setDepth(deco.spot === 'ceiling' ? 8 : 2);

            // Label under decoration
            this.add.text(pos.x, pos.y + (deco.spot === 'ceiling' ? 18 : 14), deco.name, {
                fontSize: '7px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#888888',
            }).setOrigin(0.5).setDepth(2);
        }
    }

    drawFurniture() {
        const placed = { kitchen: 0, counter: 0, dining: 0 };

        for (const furName of this.ownedFurniture) {
            const fur = FURNITURE_ITEMS.find(f => f.name === furName);
            if (!fur) continue;

            const positions = FURNITURE_POSITIONS[fur.spot];
            const idx = placed[fur.spot];
            if (!positions || idx >= positions.length) continue;

            const pos = positions[idx];
            placed[fur.spot]++;

            const size = fur.spot === 'kitchen' ? '18px' : '22px';
            const depth = fur.spot === 'kitchen' ? 1 : 3;

            this.add.text(pos.x, pos.y, fur.emoji, {
                fontSize: size,
            }).setOrigin(0.5).setDepth(depth);

            this.add.text(pos.x, pos.y + 14, fur.name, {
                fontSize: '7px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#777777',
            }).setOrigin(0.5).setDepth(depth);
        }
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
            color: '#7e57c2',
            stroke: '#ffffff',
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
            color: '#7e57c2',
        }).setOrigin(0.5);

        // Ready food display area
        this.readyFoodDisplays = [];

        // Make counter clickable
        const counterHit = this.add.rectangle(GAME_WIDTH / 2, COUNTER_Y, GAME_WIDTH - 40, 30, 0xffffff, 0)
            .setInteractive({ useHandCursor: true });
        counterHit.on('pointerdown', () => this.interactWithKitchen());
    }

    createPlayer() {
        this.player = this.add.image(GAME_WIDTH / 2, 350, `player_${this.character}`);
        this.player.setDepth(10);

        // Tray graphic (shown when carrying food)
        this.playerTray = this.add.graphics().setDepth(10.5);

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

            const trayGfx = this.add.graphics().setDepth(10.5);

            const carryText = this.add.text(startX, startY, '', {
                fontSize: '18px',
            }).setOrigin(0.5).setDepth(11);

            const nameTag = this.add.text(startX, startY - 30, AI_WAITER_COLORS[i].name, {
                fontSize: '10px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#7e57c2',
                stroke: '#ffffff',
                strokeThickness: 2,
            }).setOrigin(0.5).setDepth(11);

            const waiter = {
                sprite,
                highlight,
                trayGfx,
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
            const wtx = waiter.x + 18;
            const wty = waiter.y - 10;
            waiter.carryText.setPosition(wtx, wty - 8);
            waiter.nameTag.setPosition(waiter.x, waiter.y - 30);

            if (waiter.carrying) {
                waiter.carryText.setText(waiter.carrying.emoji);
                this.drawTray(waiter.trayGfx, wtx, wty);
            } else {
                waiter.carryText.setText('');
                this.clearTray(waiter.trayGfx);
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

        if (dist > 5) {
            const speed = AI_WAITER_SPEED * (delta / 1000);
            const nx = dx / dist;
            const ny = dy / dist;
            waiter.x += nx * speed;
            waiter.y += ny * speed;
            waiter.x = Phaser.Math.Clamp(waiter.x, 40, GAME_WIDTH - 40);
            waiter.y = Phaser.Math.Clamp(waiter.y, COUNTER_Y + 20, GAME_HEIGHT - 40);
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
                if (!this.scene.isActive()) return;
                foodEmoji.destroy();
                if (table.customer) {
                    this.customerLeaves(table, true);
                }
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
            color: '#69f0ae',
            stroke: '#000000',
            strokeThickness: 3,
        }).setDepth(21);

        // Furniture store button (top left, after money)
        const furnitureBtn = this.add.rectangle(165, 25, 100, 30, 0xff8c00, 0.9)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(2, 0xe65100)
            .setDepth(21);
        this.add.text(165, 25, '🪑 Furniture', {
            fontSize: '12px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5).setDepth(22);

        furnitureBtn.on('pointerover', () => furnitureBtn.setFillStyle(0xffa726));
        furnitureBtn.on('pointerout', () => furnitureBtn.setFillStyle(0xff8c00, 0.9));
        furnitureBtn.on('pointerdown', () => this.goToFurniture());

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
            color: '#ffd740',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(1, 0).setDepth(21);

        // Grocery store button (top right corner)
        const groceryBtn = this.add.rectangle(GAME_WIDTH - 75, 25, 90, 30, 0x7e57c2, 0.9)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(2, 0x4a148c)
            .setDepth(21);
        this.add.text(GAME_WIDTH - 75, 25, '🛒 Store', {
            fontSize: '13px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5).setDepth(22);

        groceryBtn.on('pointerover', () => groceryBtn.setFillStyle(0x9575cd));
        groceryBtn.on('pointerout', () => groceryBtn.setFillStyle(0x7e57c2, 0.9));
        groceryBtn.on('pointerdown', () => this.goToGrocery());

        // Move timer to the left of the grocery button
        this.timerText.setOrigin(1, 0);
        this.timerText.x = GAME_WIDTH - 125;

        // Home button (bottom left)
        const homeBtn = this.add.rectangle(55, GAME_HEIGHT - 25, 90, 30, 0x8d6e63, 0.9)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(2, 0x5d4037)
            .setDepth(21);
        this.add.text(55, GAME_HEIGHT - 25, '🏠 Home', {
            fontSize: '13px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5).setDepth(22);

        homeBtn.on('pointerover', () => homeBtn.setFillStyle(0xa1887f));
        homeBtn.on('pointerout', () => homeBtn.setFillStyle(0x8d6e63, 0.9));
        homeBtn.on('pointerdown', () => this.goToHouse());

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
            if (this.robberActive) {
                this.hitRobber();
            } else {
                this.interactWithNearest();
            }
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
            this.updateRobber(delta);
            this.updateVIP(delta);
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

        // Update highlight, tray, and carry text position
        this.playerHighlight.setPosition(this.player.x, this.player.y + 8);
        const trayX = this.player.x + 22;
        const trayY = this.player.y - 14;
        this.carryText.setPosition(trayX, trayY - 8);
        if (this.carrying) {
            this.drawTray(this.playerTray, trayX, trayY);
        } else {
            this.clearTray(this.playerTray);
        }
    }

    // --- Customer System ---

    spawnCustomer() {
        // Find an empty table
        const emptyTables = this.tables.filter(t => !t.customer);
        if (emptyTables.length === 0) return;

        // Check for VIP monkey spawn (patio only, not already active)
        const seatedCount = this.tables.filter(t => t.customer).length;
        if (this.hasPatio && !this.vipActive && seatedCount >= 2 && Math.random() < VIP_SPAWN_CHANCE * 50) {
            // Try to seat VIP at a patio table
            const patioEmpty = emptyTables.filter(t => t.x > PATIO_X);
            if (patioEmpty.length > 0) {
                const table = Phaser.Utils.Array.GetRandom(patioEmpty);
                const customer = this.add.image(this.doorX, this.doorY, 'vip_monkey');
                customer.setDepth(5);
                customer.isVIP = true;
                this.vipActive = true;
                this.showStatusMessage('🎩 VIP Monkey arriving! 💰');
                this.tweens.add({
                    targets: customer,
                    x: table.x,
                    y: table.y - 30,
                    duration: 1200,
                    ease: 'Sine.easeInOut',
                    onComplete: () => {
                        this.seatCustomer(customer, table);
                        table.isVIP = true;
                    },
                });
                return;
            }
        }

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
        table.isVIP = customer.isVIP || false;
        const patienceMult = table.isVIP ? VIP_PATIENCE_BONUS : 1;
        table.patience = ORDER_PATIENCE * patienceMult;
        table.maxPatience = ORDER_PATIENCE * patienceMult;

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
        if (!customer) return;

        if (served) {
            // Calculate tip + speed bonus
            const vipMult = table.isVIP ? VIP_TIP_MULTIPLIER : 1;
            const basePrice = table.order.price * vipMult;
            const deliveryRatio = table.patience / table.maxPatience;
            const speedBonus = (table.orderTakenInGreen && deliveryRatio > 0.5)
                ? Math.round(basePrice * 0.5)
                : 0;
            const tip = basePrice + speedBonus;

            this.money += tip;
            this.dayEarnings += tip;
            this.customersServed++;

            if (table.isVIP) {
                this.showFloatingText(table.x, table.y - 40, `+$${tip} VIP!`, '#ffd700');
                this.showStatusMessage(`🎩 VIP served! +$${tip} 💰🎉`);
            } else if (speedBonus > 0) {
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

        // Reset VIP status
        if (table.isVIP) {
            this.vipActive = false;
        }

        table.customer = null;
        table.order = null;
        table.orderTaken = false;
        table.hasFood = false;
        table.isVIP = false;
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
        const deliverMult = table.isVIP ? VIP_PATIENCE_BONUS : 1;
        table.patience = DELIVER_PATIENCE * deliverMult;
        table.maxPatience = DELIVER_PATIENCE * deliverMult;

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
            if (!this.scene.isActive()) return;
            foodEmoji.destroy();
            if (table.customer) {
                this.customerLeaves(table, true);
            }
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

    // --- VIP Monkey System ---

    updateVIP(delta) {
        // Find any VIP table and drop money
        const vipTable = this.tables.find(t => t.isVIP && t.customer);
        if (!vipTable) return;

        this.vipDropTimer += delta;
        if (this.vipDropTimer >= VIP_DROP_INTERVAL) {
            this.vipDropTimer -= VIP_DROP_INTERVAL;
            this.money += VIP_DROP_AMOUNT;
            this.dayEarnings += VIP_DROP_AMOUNT;

            // Gold coin drop animation
            this.showFloatingText(
                vipTable.x + Phaser.Math.Between(-15, 15),
                vipTable.y - 20,
                `+$${VIP_DROP_AMOUNT} 💰`,
                '#ffd700'
            );
        }
    }

    // --- Robber System ---

    updateRobber(delta) {
        // Cooldown timer
        if (this.robberCooldown > 0) {
            this.robberCooldown -= delta;
            return;
        }

        // If no robber active, check if one should spawn
        if (!this.robberActive) {
            // Count seated customers
            const seatedCount = this.tables.filter(t => t.customer).length;
            if (seatedCount >= 2 && Math.random() < ROBBER_SPAWN_CHANCE) {
                this.spawnRobber();
            }
            return;
        }

        // Robber is active — steal money over time (more robbers = more theft)
        const gangSize = this.robberGang ? this.robberGang.length : 1;
        this.robberStealTimer += delta;
        if (this.robberStealTimer >= 1000) {
            this.robberStealTimer -= 1000;
            const stolen = Math.min(ROBBER_STEAL_AMOUNT * gangSize, this.money);
            if (stolen > 0) {
                this.money -= stolen;
                const showRobber = this.robberGang && this.robberGang.length > 0 ? this.robberGang[0] : null;
                if (showRobber) {
                    this.showFloatingText(
                        showRobber.sprite.x, showRobber.sprite.y - 40,
                        `-$${stolen}`, '#ff2222'
                    );
                }
            }
        }

        // Shake all robber sprites for menacing effect
        if (this.robberGang) {
            for (const r of this.robberGang) {
                r.sprite.x = r.baseX + (Math.random() - 0.5) * 3;
            }
        }
    }

    spawnRobber() {
        this.robberActive = true;
        this.robberHits = 0;
        this.robberStealTimer = 0;
        this.robberGang = [];

        // After day 3, robbers come in groups
        const robberCount = this.day > 3 ? Math.min(1 + Math.floor((this.day - 3) / 2), 4) : 1;
        const hitsNeeded = ROBBER_HITS_NEEDED * robberCount;
        this.robberHitsNeeded = hitsNeeded;

        // Spawn each robber
        for (let r = 0; r < robberCount; r++) {
            const targetX = Phaser.Math.Between(100, 500) + r * 40;
            const targetY = Phaser.Math.Between(280, 460);

            const robSprite = this.add.image(this.doorX, this.doorY, 'robber');
            robSprite.setDepth(18);
            robSprite.setScale(0.85 + Math.random() * 0.2);

            this.tweens.add({
                targets: robSprite,
                x: targetX,
                y: targetY,
                duration: 600 + r * 200,
                ease: 'Power2',
            });

            this.robberGang.push({ sprite: robSprite, baseX: targetX, baseY: targetY });
        }

        // Primary robber reference (for backwards compat)
        this.robber = this.robberGang[0].sprite;
        this.robberBaseX = this.robberGang[0].baseX;

        // Alert!
        const gangMsg = robberCount > 1 ? `${robberCount} ROBBERS` : 'ROBBER';
        const hitsMsg = `Press SPACE ${hitsNeeded} times!`;
        if (this.hiredSecurity > 0) {
            this.showStatusMessage(`🚨 ${gangMsg}! Security is on the way! 🚨`);
            this.sendSecurityGuards();
        } else {
            this.showStatusMessage(`🚨 ${gangMsg}! ${hitsMsg} 🚨`);
        }

        // Robber hit counter display
        this.robberUI = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, '', {
            fontSize: '28px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ff2222',
            stroke: '#000000',
            strokeThickness: 5,
        }).setOrigin(0.5).setDepth(30);
        this.updateRobberUI();

        // Flash screen red briefly
        const flash = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xff0000, 0.2).setDepth(25);
        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 500,
            onComplete: () => flash.destroy(),
        });
    }

    hitRobber() {
        if (!this.robberActive) return;

        this.robberHits++;

        // Visual feedback — flash a random gang member
        const gang = this.robberGang || [];
        if (gang.length > 0) {
            const target = gang[this.robberHits % gang.length];
            this.tweens.add({
                targets: target.sprite,
                alpha: { from: 0.3, to: 1 },
                y: target.sprite.y - 10,
                duration: 150,
                yoyo: true,
            });
            this.showFloatingText(target.sprite.x, target.sprite.y - 30, '💥', '#ffaa00');
        }
        this.updateRobberUI();

        if (this.robberHits >= (this.robberHitsNeeded || ROBBER_HITS_NEEDED)) {
            this.chaseAwayRobber();
        }
    }

    updateRobberUI() {
        if (!this.robberUI) return;
        const total = this.robberHitsNeeded || ROBBER_HITS_NEEDED;
        const remaining = total - this.robberHits;
        if (total <= 6) {
            const hits = '⬛'.repeat(this.robberHits) + '⬜'.repeat(remaining);
            this.robberUI.setText(`🚨 ${hits} SPACE!`);
        } else {
            this.robberUI.setText(`🚨 ${this.robberHits}/${total} SPACE!`);
        }
    }

    chaseAwayRobber() {
        this.robberActive = false;
        this.robberCooldown = ROBBER_COOLDOWN;

        // Clean up UI
        if (this.robberUI) {
            this.robberUI.destroy();
            this.robberUI = null;
        }

        const gangSize = this.robberGang ? this.robberGang.length : 1;
        this.showStatusMessage(gangSize > 1 ? 'Robbers chased away! 🎉' : 'Robber chased away! 🎉');

        // Run away animation for all gang members
        if (this.robberGang) {
            for (const r of this.robberGang) {
                this.showFloatingText(r.sprite.x, r.sprite.y - 30, '😱', '#44cc44');
                this.tweens.add({
                    targets: r.sprite,
                    x: this.doorX,
                    y: this.doorY,
                    alpha: 0,
                    duration: 800 + Math.random() * 300,
                    ease: 'Power2',
                    onComplete: () => r.sprite.destroy(),
                });
            }
            this.robberGang = [];
        }
        this.robber = null;
    }

    sendSecurityGuards() {
        // All guards rush in together — more guards = more hits per wave
        const totalHits = this.robberHitsNeeded || ROBBER_HITS_NEEDED;
        const guardsPerWave = this.hiredSecurity;
        const waves = Math.ceil(totalHits / guardsPerWave);
        const waveDelay = Math.max(300, 800 / this.hiredSecurity); // faster with more guards

        let hitIndex = 0;
        for (let i = 0; i < totalHits; i++) {
            const wave = Math.floor(i / guardsPerWave);
            const posInWave = i % guardsPerWave;
            const hitDelay = 500 + wave * waveDelay + posInWave * 100; // slight stagger within wave

            this.time.delayedCall(hitDelay, () => {
                if (!this.scene.isActive() || !this.robberActive) return;

                // Spawn a guard sprite running to the robber
                const guard = this.add.image(this.doorX, this.doorY, 'security');
                guard.setDepth(19);

                const robberX = this.robber ? this.robber.x : GAME_WIDTH / 2;
                const robberY = this.robber ? this.robber.y : 350;

                this.tweens.add({
                    targets: guard,
                    x: robberX + (i % 2 === 0 ? -25 : 25),
                    y: robberY,
                    duration: 400,
                    ease: 'Power2',
                    onComplete: () => {
                        if (this.robberActive) {
                            this.hitRobber();
                            this.showFloatingText(robberX, robberY - 40, '🛡️', '#4488ff');
                        }
                        // Guard runs back out after a beat
                        this.time.delayedCall(600, () => {
                            if (!this.scene.isActive()) { guard.destroy(); return; }
                            this.tweens.add({
                                targets: guard,
                                x: this.doorX,
                                y: this.doorY,
                                alpha: 0,
                                duration: 600,
                                ease: 'Power2',
                                onComplete: () => guard.destroy(),
                            });
                        });
                    },
                });
            });
        }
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

        // Clean up robber gang if active
        if (this.robberActive) {
            this.robberActive = false;
            if (this.robberGang) {
                for (const r of this.robberGang) r.sprite.destroy();
                this.robberGang = [];
            }
            this.robber = null;
            if (this.robberUI) { this.robberUI.destroy(); this.robberUI = null; }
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

    goToHouse() {
        this.scene.start('HouseScene', {
            money: this.money,
            day: this.day,
            ownedTables: this.ownedTables,
            unlockedFood: [...this.unlockedFood],
            wallpaper: this.wallpaper,
            ownedWallpapers: this.ownedWallpapers,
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
    }

    goToFurniture() {
        this.scene.start('FurnitureScene', {
            money: this.money,
            day: this.day,
            ownedTables: this.ownedTables,
            unlockedFood: [...this.unlockedFood],
            wallpaper: this.wallpaper,
            ownedWallpapers: this.ownedWallpapers,
            gameTrack: this.gameTrack,
            character: this.character,
            hiredWaiters: this.hiredWaiters,
            hiredSecurity: this.hiredSecurity,
            ownedDecorations: [...this.ownedDecorations],
            ownedFurniture: [...this.ownedFurniture],
            hasPatio: this.hasPatio,
            patioTables: this.patioTables,
        });
    }

    goToGrocery() {
        // Pause the game and go to grocery store
        this.scene.start('GroceryScene', {
            money: this.money,
            day: this.day,
            ownedTables: this.ownedTables,
            unlockedFood: [...this.unlockedFood],
            wallpaper: this.wallpaper,
            ownedWallpapers: this.ownedWallpapers,
            gameTrack: this.gameTrack,
            character: this.character,
            hiredWaiters: this.hiredWaiters,
            hiredSecurity: this.hiredSecurity,
            ownedDecorations: [...this.ownedDecorations],
            hasPatio: this.hasPatio,
            patioTables: this.patioTables,
        });
    }

    goToNextScene() {
        // Check for game over
        if (this.money <= 0) {
            this.scene.start('GameOverScene', {
                day: this.day,
                finalMoney: this.money,
            });
            return;
        }

        const shopData = {
                money: this.money,
                day: this.day,
                ownedTables: this.ownedTables,
                unlockedFood: this.unlockedFood,
                wallpaper: this.wallpaper,
                ownedWallpapers: this.ownedWallpapers,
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
        };

        // Special cutscenes at end of certain days
        if (this.day === 2) {
            this.scene.start('PartyCutscene', shopData);
        } else if (this.day === 3) {
            this.scene.start('RobberCutscene', shopData);
        } else {
            this.scene.start('ShopScene', shopData);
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

    drawTray(gfx, x, y) {
        gfx.clear();
        // Tray base — flat oval
        gfx.fillStyle(0xc0c0c0, 1);
        gfx.fillEllipse(x, y + 2, 28, 8);
        // Tray rim — darker edge
        gfx.lineStyle(1.5, 0x888888, 0.8);
        gfx.strokeEllipse(x, y + 2, 28, 8);
        // Shine highlight
        gfx.fillStyle(0xffffff, 0.4);
        gfx.fillEllipse(x - 4, y, 12, 3);
    }

    clearTray(gfx) {
        gfx.clear();
    }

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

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

    // --- Doodle drawing helpers ---

    wobbleLine(gfx, x1, y1, x2, y2, wobble) {
        wobble = wobble || 1.5;
        const steps = Math.max(3, Math.floor(Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2) / 6));
        gfx.beginPath();
        gfx.moveTo(x1 + (Math.random() - 0.5) * wobble, y1 + (Math.random() - 0.5) * wobble);
        for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const wx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * wobble;
            const wy = y1 + (y2 - y1) * t + (Math.random() - 0.5) * wobble;
            gfx.lineTo(wx, wy);
        }
        gfx.strokePath();
    }

    wobbleRect(gfx, x, y, w, h, wobble) {
        wobble = wobble || 1.5;
        this.wobbleLine(gfx, x, y, x + w, y, wobble);
        this.wobbleLine(gfx, x + w, y, x + w, y + h, wobble);
        this.wobbleLine(gfx, x + w, y + h, x, y + h, wobble);
        this.wobbleLine(gfx, x, y + h, x, y, wobble);
    }

    wobbleCircle(gfx, cx, cy, r, segments) {
        segments = segments || 20;
        gfx.beginPath();
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const wr = r + (Math.random() - 0.5) * r * 0.08;
            const px = cx + Math.cos(angle) * wr;
            const py = cy + Math.sin(angle) * wr;
            if (i === 0) gfx.moveTo(px, py);
            else gfx.lineTo(px, py);
        }
        gfx.closePath();
        gfx.strokePath();
    }

    crossHatch(gfx, x, y, w, h, spacing, alpha) {
        spacing = spacing || 8;
        gfx.lineStyle(0.8, COLORS.PENCIL, alpha || 0.12);
        // Diagonal lines one way
        for (let i = -h; i < w; i += spacing) {
            const x1 = Math.max(x, x + i);
            const y1 = Math.max(y, y - i);
            const x2 = Math.min(x + w, x + i + h);
            const y2 = Math.min(y + h, y - i + h);
            if (x1 < x + w && y1 < y + h) {
                gfx.lineBetween(x1, y1, x2, y2);
            }
        }
    }

    // Draw a "sketchy" line — draw it twice with slight offset for that hand-drawn look
    sketchLine(gfx, x1, y1, x2, y2, wobble) {
        this.wobbleLine(gfx, x1, y1, x2, y2, wobble || 1.5);
        // Second pass slightly offset
        this.wobbleLine(gfx, x1 + 0.5, y1 + 0.5, x2 + 0.5, y2 + 0.5, (wobble || 1.5) * 0.7);
    }

    // --- Restaurant Drawing (Doodle / Notebook Style) ---

    drawRestaurant() {
        const wallThickness = 28;
        const gfx = this.add.graphics();
        const indoorRight = this.hasPatio ? PATIO_X : GAME_WIDTH - wallThickness;

        // === PATIO (draw first, behind everything) ===
        if (this.hasPatio) {
            this.drawPatio(gfx, PATIO_X, wallThickness);
        }

        // === PAPER BACKGROUND (cream notebook paper) ===
        const indoorWidth = this.hasPatio ? PATIO_X + wallThickness : GAME_WIDTH;
        this.add.rectangle(indoorWidth / 2, GAME_HEIGHT / 2, indoorWidth, GAME_HEIGHT, COLORS.PAPER);

        // Notebook paper lines — faint blue horizontals
        gfx.lineStyle(1, COLORS.PAPER_LINES, 0.2);
        for (let ly = 24; ly < GAME_HEIGHT; ly += 24) {
            gfx.lineBetween(0, ly, indoorWidth, ly);
        }

        // Red margin line on left
        gfx.lineStyle(1.5, COLORS.MARGIN_RED, 0.25);
        gfx.lineBetween(wallThickness + 4, 0, wallThickness + 4, GAME_HEIGHT);

        // === DINING FLOOR — just paper, no fill ===
        const floorTop = COUNTER_Y + 28;
        const floorLeft = wallThickness;
        const floorRight = indoorRight;
        const floorBottom = GAME_HEIGHT - wallThickness;

        // === KITCHEN AREA — light cross-hatching ===
        const kitchenWidth = indoorRight - wallThickness;
        this.crossHatch(gfx, wallThickness, KITCHEN_Y, kitchenWidth, KITCHEN_HEIGHT, 10, 0.06);

        // Kitchen outline — sketchy wobbly rect
        gfx.lineStyle(1.5, COLORS.INK, 0.3);
        this.wobbleRect(gfx, wallThickness, KITCHEN_Y, kitchenWidth, KITCHEN_HEIGHT, 1.5);

        // === WALLS — sketchy dark lines (drawn twice for that hand-drawn feel) ===
        gfx.lineStyle(2.5, COLORS.INK, 0.6);
        // Top wall
        this.sketchLine(gfx, 0, KITCHEN_Y - 2, indoorWidth, KITCHEN_Y - 2, 2);
        // Bottom wall
        this.sketchLine(gfx, 0, GAME_HEIGHT - wallThickness + 2, indoorWidth, GAME_HEIGHT - wallThickness + 2, 2);
        // Left wall
        this.sketchLine(gfx, wallThickness - 2, KITCHEN_Y - 2, wallThickness - 2, GAME_HEIGHT - wallThickness + 2, 2);
        // Right wall (only if no patio)
        if (!this.hasPatio) {
            this.sketchLine(gfx, GAME_WIDTH - wallThickness + 2, KITCHEN_Y - 2, GAME_WIDTH - wallThickness + 2, GAME_HEIGHT - wallThickness + 2, 2);
        }

        // === KITCHEN APPLIANCES (doodle style) ===
        // Stove — wobbly rectangle with burner circles
        gfx.lineStyle(2, COLORS.INK, 0.5);
        this.wobbleRect(gfx, wallThickness + 20, KITCHEN_Y + 15, 60, 45, 1.5);
        // Burners — simple circles
        gfx.lineStyle(1.5, COLORS.INK, 0.4);
        this.wobbleCircle(gfx, wallThickness + 38, KITCHEN_Y + 30, 7, 12);
        this.wobbleCircle(gfx, wallThickness + 62, KITCHEN_Y + 30, 7, 12);
        this.wobbleCircle(gfx, wallThickness + 38, KITCHEN_Y + 48, 6, 12);
        this.wobbleCircle(gfx, wallThickness + 62, KITCHEN_Y + 48, 6, 12);
        // Label
        this.add.text(wallThickness + 50, KITCHEN_Y + 68, 'stove', {
            fontSize: '9px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#999999',
        }).setOrigin(0.5);

        // Fridge — wobbly rectangle
        const fridgeX = indoorRight - 52;
        gfx.lineStyle(2, COLORS.INK, 0.5);
        this.wobbleRect(gfx, fridgeX, KITCHEN_Y + 10, 50, 55, 1.5);
        // Fridge handle — short line
        gfx.lineStyle(2, COLORS.INK, 0.4);
        this.wobbleLine(gfx, fridgeX + 42, KITCHEN_Y + 22, fridgeX + 42, KITCHEN_Y + 52, 1);
        // Divider line
        gfx.lineStyle(1, COLORS.PENCIL, 0.3);
        this.wobbleLine(gfx, fridgeX + 3, KITCHEN_Y + 38, fridgeX + 47, KITCHEN_Y + 38, 1);
        // Label
        this.add.text(fridgeX + 25, KITCHEN_Y + 68, 'fridge', {
            fontSize: '9px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#999999',
        }).setOrigin(0.5);

        // Sink — wobbly rectangle in center
        const sinkX = (wallThickness + indoorRight) / 2;
        gfx.lineStyle(2, COLORS.INK, 0.45);
        this.wobbleRect(gfx, sinkX - 25, KITCHEN_Y + 20, 50, 35, 1.5);
        // Faucet — stick with curve
        gfx.lineStyle(1.5, COLORS.INK, 0.4);
        this.wobbleLine(gfx, sinkX, KITCHEN_Y + 20, sinkX, KITCHEN_Y + 12, 0.8);
        gfx.beginPath();
        gfx.arc(sinkX + 4, KITCHEN_Y + 13, 4, Math.PI, 0);
        gfx.strokePath();
        // Water squiggles
        gfx.lineStyle(1, COLORS.PAPER_LINES, 0.2);
        this.wobbleLine(gfx, sinkX - 6, KITCHEN_Y + 38, sinkX + 6, KITCHEN_Y + 38, 2);
        this.wobbleLine(gfx, sinkX - 4, KITCHEN_Y + 42, sinkX + 4, KITCHEN_Y + 42, 2);

        // === COUNTER — thick wobbly line ===
        const counterTop = COUNTER_Y - 4;
        const counterWidth = indoorRight - wallThickness;
        gfx.lineStyle(4, COLORS.INK, 0.6);
        this.sketchLine(gfx, wallThickness - 2, counterTop + 10, wallThickness + counterWidth + 2, counterTop + 10, 2);
        // Second line underneath for thickness
        gfx.lineStyle(2, COLORS.INK, 0.3);
        this.sketchLine(gfx, wallThickness, counterTop + 16, wallThickness + counterWidth, counterTop + 16, 1.5);

        // === WALL DECORATIONS — doodle frames ===
        const frameY = KITCHEN_Y - 14;
        this.drawWallFrame(gfx, 160, frameY, 'pizza');
        this.drawWallFrame(gfx, 340, frameY, 'star');
        this.drawWallFrame(gfx, 500, frameY, 'burger');
        if (!this.hasPatio) {
            this.drawWallFrame(gfx, 740, frameY, 'heart');
        }

        // Wall sconce lights — doodle style
        this.drawWallLight(gfx, wallThickness + 2, 320);
        if (!this.hasPatio) {
            this.drawWallLight(gfx, GAME_WIDTH - wallThickness - 2, 320);
            this.drawWallLight(gfx, GAME_WIDTH - wallThickness - 2, 460);
        }
        this.drawWallLight(gfx, wallThickness + 2, 460);

        // === DOOR (doodle style) ===
        const doorWallX = this.hasPatio ? (wallThickness + indoorRight) / 2 : GAME_WIDTH - 65;
        this.doorX = doorWallX;
        this.doorY = GAME_HEIGHT - wallThickness;

        // Door — wobbly rectangle
        gfx.lineStyle(2.5, COLORS.INK, 0.6);
        this.wobbleRect(gfx, this.doorX - 26, this.doorY - 12, 52, wallThickness, 1.5);
        // Door handle — small circle
        gfx.lineStyle(1.5, COLORS.INK, 0.5);
        this.wobbleCircle(gfx, this.doorX + 12, this.doorY, 3, 10);
        // Door window — small rectangle
        gfx.lineStyle(1.5, COLORS.INK, 0.3);
        this.wobbleRect(gfx, this.doorX - 16, this.doorY - 8, 22, 10, 1);

        // "OPEN" sign — handwritten
        this.add.text(this.doorX, this.doorY - 24, 'OPEN', {
            fontSize: '10px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#888888',
        }).setOrigin(0.5).setAngle(-2);

        // === KITCHEN LABEL — handwritten ===
        gfx.lineStyle(1.5, COLORS.INK, 0.3);
        this.wobbleRect(gfx, GAME_WIDTH / 2 - 48, KITCHEN_Y + 2, 96, 20, 1.5);

        this.add.text(GAME_WIDTH / 2, KITCHEN_Y + 12, 'KITCHEN', {
            fontSize: '12px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#555555',
        }).setOrigin(0.5);

        // === PATIO DOOR (opening in right wall) ===
        if (this.hasPatio) {
            const patioDoorY = 340;
            // Doodle archway — wobbly opening
            gfx.lineStyle(2, COLORS.INK, 0.3);
            gfx.beginPath();
            gfx.arc(indoorRight, patioDoorY, 30, -Math.PI / 2, Math.PI / 2);
            gfx.strokePath();
            // Arrow
            this.add.text(indoorRight + 4, patioDoorY, '>', {
                fontSize: '16px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#999999',
            }).setOrigin(0.5);
        }
    }

    drawWallFrame(gfx, x, y, type) {
        // Sketchy frame rectangle
        gfx.lineStyle(1.5, COLORS.INK, 0.35);
        this.wobbleRect(gfx, x - 14, y - 12, 28, 24, 1.5);

        // Draw doodle inside frame based on type
        gfx.lineStyle(1.2, COLORS.INK, 0.25);
        switch (type) {
            case 'pizza':
                // Triangle slice
                gfx.beginPath();
                gfx.moveTo(x, y - 8);
                gfx.lineTo(x - 8, y + 6);
                gfx.lineTo(x + 8, y + 6);
                gfx.closePath();
                gfx.strokePath();
                gfx.fillStyle(COLORS.INK, 0.1);
                gfx.fillCircle(x - 2, y, 2);
                gfx.fillCircle(x + 3, y + 2, 1.5);
                break;
            case 'star':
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
                // Top bun arc
                gfx.beginPath();
                gfx.arc(x, y - 2, 9, Math.PI, 0);
                gfx.strokePath();
                // Layers
                this.wobbleLine(gfx, x - 9, y, x + 9, y, 0.8);
                this.wobbleLine(gfx, x - 8, y + 4, x + 8, y + 4, 0.8);
                // Bottom bun
                gfx.beginPath();
                gfx.moveTo(x - 8, y + 4);
                gfx.lineTo(x - 8, y + 7);
                gfx.lineTo(x + 8, y + 7);
                gfx.lineTo(x + 8, y + 4);
                gfx.strokePath();
                break;
            case 'heart':
                gfx.beginPath();
                gfx.moveTo(x, y + 5);
                gfx.lineTo(x - 8, y - 2);
                gfx.arc(x - 4, y - 5, 5, Math.PI, 0);
                gfx.arc(x + 4, y - 5, 5, Math.PI, 0);
                gfx.lineTo(x + 8, y - 2);
                gfx.closePath();
                gfx.strokePath();
                break;
        }
    }

    drawWallLight(gfx, x, y) {
        // Bracket — short line
        gfx.lineStyle(2, COLORS.INK, 0.3);
        this.wobbleLine(gfx, x, y - 6, x, y + 2, 0.8);
        // Bulb — small doodle circle with rays
        gfx.lineStyle(1.5, COLORS.INK, 0.25);
        this.wobbleCircle(gfx, x, y + 5, 5, 10);
        // Light rays
        gfx.lineStyle(0.8, COLORS.PENCIL, 0.15);
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const rx = x + Math.cos(angle) * 7;
            const ry = (y + 5) + Math.sin(angle) * 7;
            const rx2 = x + Math.cos(angle) * 12;
            const ry2 = (y + 5) + Math.sin(angle) * 12;
            gfx.lineBetween(rx, ry, rx2, ry2);
        }
    }

    drawPatio(gfx, patioX, wallThickness) {
        const patioLeft = patioX + 10;
        const patioRight = GAME_WIDTH - 10;
        const patioTop = 60;
        const patioBottom = GAME_HEIGHT - 10;

        // Paper background for patio area too
        this.add.rectangle(
            patioX + (GAME_WIDTH - patioX) / 2,
            GAME_HEIGHT / 2,
            GAME_WIDTH - patioX,
            GAME_HEIGHT,
            COLORS.PAPER
        );

        // Notebook lines continue into patio
        gfx.lineStyle(1, COLORS.PAPER_LINES, 0.15);
        for (let ly = 24; ly < GAME_HEIGHT; ly += 24) {
            gfx.lineBetween(patioX, ly, GAME_WIDTH, ly);
        }

        // Sun in upper right — circle with rays
        const sunX = GAME_WIDTH - 45;
        const sunY = 30;
        gfx.lineStyle(2, COLORS.INK, 0.2);
        this.wobbleCircle(gfx, sunX, sunY, 14, 16);
        gfx.fillStyle(COLORS.INK, 0.05);
        gfx.fillCircle(sunX, sunY, 13);
        // Sun rays
        gfx.lineStyle(1.2, COLORS.INK, 0.15);
        for (let i = 0; i < 10; i++) {
            const angle = (i / 10) * Math.PI * 2;
            const r1 = 17;
            const r2 = 24 + Math.random() * 4;
            gfx.lineBetween(
                sunX + Math.cos(angle) * r1, sunY + Math.sin(angle) * r1,
                sunX + Math.cos(angle) * r2, sunY + Math.sin(angle) * r2
            );
        }

        // Patio floor area — light cross-hatching to distinguish
        this.crossHatch(gfx, patioLeft, patioTop, patioRight - patioLeft, patioBottom - patioTop - 22, 14, 0.04);

        // Fence along top and right — wobbly lines
        gfx.lineStyle(2.5, COLORS.INK, 0.35);
        // Top horizontal rail
        this.sketchLine(gfx, patioLeft, patioTop, patioRight, patioTop, 2);
        // Second rail below
        gfx.lineStyle(1.5, COLORS.INK, 0.25);
        this.wobbleLine(gfx, patioLeft, patioTop + 18, patioRight, patioTop + 18, 2);
        // Right vertical rail
        gfx.lineStyle(2.5, COLORS.INK, 0.35);
        this.sketchLine(gfx, patioRight, patioTop, patioRight, patioBottom - 22, 2);
        // Fence posts — short vertical lines
        gfx.lineStyle(2, COLORS.INK, 0.3);
        for (let fx = patioLeft; fx <= patioRight; fx += 50) {
            this.wobbleLine(gfx, fx, patioTop - 3, fx, patioTop + 24, 1.5);
        }

        // Umbrellas — scribbly style
        const umbrellaPositions = [
            { x: 730, y: 230 },
            { x: 840, y: 230 },
        ];
        for (const u of umbrellaPositions) {
            // Pole — wobbly vertical line
            gfx.lineStyle(2, COLORS.INK, 0.35);
            this.wobbleLine(gfx, u.x, u.y - 8, u.x, u.y + 50, 1.5);
            // Canopy — scribbly triangle
            gfx.lineStyle(2, COLORS.INK, 0.3);
            gfx.beginPath();
            gfx.moveTo(u.x - 35 + (Math.random() - 0.5) * 2, u.y - 3 + (Math.random() - 0.5) * 2);
            gfx.lineTo(u.x + (Math.random() - 0.5) * 2, u.y - 30 + (Math.random() - 0.5) * 2);
            gfx.lineTo(u.x + 35 + (Math.random() - 0.5) * 2, u.y - 3 + (Math.random() - 0.5) * 2);
            gfx.closePath();
            gfx.strokePath();
            // Scribble lines inside canopy for shading
            gfx.lineStyle(0.8, COLORS.INK, 0.1);
            for (let s = -20; s <= 20; s += 8) {
                this.wobbleLine(gfx, u.x + s, u.y - 5, u.x + s * 0.3, u.y - 25, 2);
            }
        }

        // Scribbly grass at bottom
        gfx.lineStyle(1.5, COLORS.INK, 0.2);
        for (let gx = patioX + 15; gx < GAME_WIDTH - 10; gx += 12) {
            const gh = 6 + Math.random() * 8;
            this.wobbleLine(gfx, gx, patioBottom - 18, gx - 2, patioBottom - 18 - gh, 1.5);
            this.wobbleLine(gfx, gx + 3, patioBottom - 18, gx + 5, patioBottom - 18 - gh * 0.7, 1.5);
        }

        // Doodle flowers
        const flowerPositions = [
            { x: patioLeft + 12, y: patioTop + 10 },
            { x: patioRight - 15, y: patioTop + 10 },
            { x: patioLeft + 12, y: patioBottom - 35 },
            { x: patioRight - 15, y: patioBottom - 35 },
        ];
        for (const fp of flowerPositions) {
            gfx.lineStyle(1.2, COLORS.INK, 0.2);
            // Stem
            this.wobbleLine(gfx, fp.x, fp.y + 6, fp.x, fp.y - 2, 1);
            // Petals — small circles around center
            for (let p = 0; p < 5; p++) {
                const pa = (p / 5) * Math.PI * 2;
                const px = fp.x + Math.cos(pa) * 4;
                const py = (fp.y - 2) + Math.sin(pa) * 4;
                gfx.strokeCircle(px, py, 2.5);
            }
            // Center dot
            gfx.fillStyle(COLORS.INK, 0.15);
            gfx.fillCircle(fp.x, fp.y - 2, 2);
        }

        // "PATIO" — handwritten label
        this.add.text((patioLeft + patioRight) / 2, patioTop + 36, 'PATIO', {
            fontSize: '14px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#999999',
        }).setOrigin(0.5).setAngle(-1);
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
            color: '#555555',
            stroke: '#fff8e7',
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
            color: '#555555',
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
                color: '#555555',
                stroke: '#fff8e7',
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

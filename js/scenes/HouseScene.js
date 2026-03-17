class HouseScene extends Phaser.Scene {
    constructor() {
        super({ key: 'HouseScene' });
    }

    init(data) {
        this.gameState = data;
        this.money = data.money || 0;
        this.ownedFurniture = data.ownedFurniture || [];
        this.houseFurniture = data.houseFurniture || {}; // { itemName: {x, y, room} }
    }

    create() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        this.selectedItem = null;
        this.placedSprites = [];

        // Draw the house
        this.drawHouse();

        // --- Fixed header ---
        this.add.rectangle(cx, 22, GAME_WIDTH, 44, 0x5d4037, 0.9).setDepth(20);
        this.add.text(cx, 22, '🏠 My House — Click a room to place furniture!', {
            fontSize: '18px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            stroke: '#3e2723',
            strokeThickness: 3,
            fontStyle: 'bold',
        }).setOrigin(0.5).setDepth(21);

        // --- Fixed footer with inventory ---
        this.add.rectangle(cx, GAME_HEIGHT - 40, GAME_WIDTH, 80, 0x5d4037, 0.9).setDepth(20);

        this.add.text(20, GAME_HEIGHT - 70, 'Your Furniture:', {
            fontSize: '12px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#bcaaa4',
        }).setDepth(21);

        // Show available furniture items as clickable inventory
        const placedNames = Object.keys(this.houseFurniture);
        const availableItems = this.ownedFurniture
            .map(name => FURNITURE_ITEMS.find(f => f.name === name))
            .filter(Boolean);

        if (availableItems.length === 0) {
            this.add.text(cx, GAME_HEIGHT - 35, 'No furniture yet! Buy some at the Furniture Store.', {
                fontSize: '13px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#888888',
            }).setOrigin(0.5).setDepth(21);
        } else {
            availableItems.forEach((item, i) => {
                const ix = 40 + i * 55;
                const iy = GAME_HEIGHT - 35;
                const isPlaced = placedNames.includes(item.name);

                const itemBg = this.add.rectangle(ix, iy, 48, 48, isPlaced ? 0x66bb6a : 0x8d6e63, 0.7)
                    .setStrokeStyle(2, isPlaced ? 0x388e3c : 0xbcaaa4)
                    .setInteractive({ useHandCursor: !isPlaced })
                    .setDepth(21);

                this.add.text(ix, iy - 8, item.emoji, { fontSize: '20px' }).setOrigin(0.5).setDepth(22);
                this.add.text(ix, iy + 14, isPlaced ? '✓' : item.name.split(' ')[0], {
                    fontSize: '7px',
                    fontFamily: "'Comic Sans MS', sans-serif",
                    color: isPlaced ? '#ffffff' : '#eeeeee',
                }).setOrigin(0.5).setDepth(22);

                if (!isPlaced) {
                    itemBg.on('pointerdown', () => {
                        this.selectedItem = item;
                        this.selectedText.setText(`Selected: ${item.emoji} ${item.name} — click a room to place it!`);
                    });
                    itemBg.on('pointerover', () => itemBg.setFillStyle(0xa1887f, 0.9));
                    itemBg.on('pointerout', () => itemBg.setFillStyle(0x8d6e63, 0.7));
                }
            });
        }

        // Selection indicator
        this.selectedText = this.add.text(cx, GAME_HEIGHT - 75, 'Click a furniture item below, then click a room to place it.', {
            fontSize: '11px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffcc80',
        }).setOrigin(0.5).setDepth(21);

        // Back button
        const backBtn = this.add.rectangle(GAME_WIDTH - 80, 22, 120, 30, 0xef5350)
            .setInteractive({ useHandCursor: true })
            .setStrokeStyle(2, 0xc62828)
            .setDepth(21);
        this.add.text(GAME_WIDTH - 80, 22, '← Back', {
            fontSize: '13px',
            fontFamily: "'Comic Sans MS', sans-serif",
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5).setDepth(22);
        backBtn.on('pointerover', () => backBtn.setFillStyle(0xf44336));
        backBtn.on('pointerout', () => backBtn.setFillStyle(0xef5350));
        backBtn.on('pointerdown', () => this.goBack());

        // Draw already placed furniture
        this.drawPlacedFurniture();
    }

    drawHouse() {
        const cx = GAME_WIDTH / 2;

        // Outdoor sky
        this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xbbdefb);
        // Grass
        this.add.rectangle(cx, GAME_HEIGHT - 10, GAME_WIDTH, 20, 0x66bb6a);

        // House exterior frame
        const gfx = this.add.graphics();
        // House body
        gfx.fillStyle(0xffccbc, 1);
        gfx.fillRoundedRect(60, 80, GAME_WIDTH - 120, 440, 8);
        gfx.lineStyle(3, 0x5d4037, 0.6);
        gfx.strokeRoundedRect(60, 80, GAME_WIDTH - 120, 440, 8);

        // Roof
        gfx.fillStyle(0xcc5533, 1);
        gfx.beginPath();
        gfx.moveTo(40, 90);
        gfx.lineTo(cx, 50);
        gfx.lineTo(GAME_WIDTH - 40, 90);
        gfx.closePath();
        gfx.fillPath();
        gfx.lineStyle(2, 0x5d4037, 0.5);
        gfx.strokePath();

        // === Rooms ===
        const roomY = 90;
        const roomH = 200;
        const roomW = (GAME_WIDTH - 140) / 3;

        // Room dividers
        gfx.lineStyle(3, 0x8d6e63, 0.5);
        gfx.lineBetween(70 + roomW, roomY, 70 + roomW, roomY + roomH * 2 + 20);
        gfx.lineBetween(70 + roomW * 2, roomY, 70 + roomW * 2, roomY + roomH * 2 + 20);
        gfx.lineBetween(70, roomY + roomH + 10, GAME_WIDTH - 70, roomY + roomH + 10);

        // Room labels & clickable areas
        const rooms = [
            { name: 'Living Room', x: 70, y: roomY, w: roomW, h: roomH, color: 0xfff9c4 },
            { name: 'Kitchen', x: 70 + roomW, y: roomY, w: roomW, h: roomH, color: 0xc8e6c9 },
            { name: 'Dining Room', x: 70 + roomW * 2, y: roomY, w: roomW, h: roomH, color: 0xbbdefb },
            { name: 'Bedroom', x: 70, y: roomY + roomH + 10, w: roomW, h: roomH, color: 0xf8bbd0 },
            { name: 'Bathroom', x: 70 + roomW, y: roomY + roomH + 10, w: roomW, h: roomH, color: 0xb2ebf2 },
            { name: 'Game Room', x: 70 + roomW * 2, y: roomY + roomH + 10, w: roomW, h: roomH, color: 0xe1bee7 },
        ];

        this.rooms = rooms;

        rooms.forEach(room => {
            // Room floor color
            gfx.fillStyle(room.color, 0.4);
            gfx.fillRect(room.x, room.y, room.w, room.h);

            // Room label
            this.add.text(room.x + room.w / 2, room.y + 14, room.name, {
                fontSize: '13px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#5d4037',
                fontStyle: 'bold',
            }).setOrigin(0.5);

            // Clickable hit area
            const hitArea = this.add.rectangle(room.x + room.w / 2, room.y + room.h / 2, room.w, room.h, 0xffffff, 0)
                .setInteractive({ useHandCursor: true });

            hitArea.on('pointerdown', (pointer) => {
                if (!this.selectedItem) return;
                this.placeFurniture(this.selectedItem, pointer.x, pointer.y, room.name);
            });

            hitArea.on('pointerover', () => {
                if (this.selectedItem) {
                    gfx.fillStyle(0xffffff, 0.15);
                    gfx.fillRect(room.x, room.y, room.w, room.h);
                }
            });
        });
    }

    placeFurniture(item, x, y, roomName) {
        this.houseFurniture[item.name] = { x, y, room: roomName };
        this.selectedItem = null;
        this.selectedText.setText('Placed! Select another item or go back.');

        // Refresh placed items
        this.drawPlacedFurniture();

        // Restart to refresh inventory highlights
        this.scene.restart({
            ...this.gameState,
            houseFurniture: { ...this.houseFurniture },
        });
    }

    drawPlacedFurniture() {
        this.placedSprites.forEach(s => s.destroy());
        this.placedSprites = [];

        for (const [name, pos] of Object.entries(this.houseFurniture)) {
            const item = FURNITURE_ITEMS.find(f => f.name === name);
            if (!item) continue;

            const emoji = this.add.text(pos.x, pos.y, item.emoji, {
                fontSize: '24px',
            }).setOrigin(0.5).setDepth(5);
            this.placedSprites.push(emoji);

            const label = this.add.text(pos.x, pos.y + 16, item.name, {
                fontSize: '8px',
                fontFamily: "'Comic Sans MS', sans-serif",
                color: '#5d4037',
            }).setOrigin(0.5).setDepth(5);
            this.placedSprites.push(label);
        }
    }

    goBack() {
        this.scene.start('GameScene', {
            ...this.gameState,
            houseFurniture: { ...this.houseFurniture },
        });
    }
}

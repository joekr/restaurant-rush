class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    create() {
        this.createTextures();
        this.scene.start('MenuScene');
    }

    // Helper: draw a wobbly line between two points (hand-drawn effect)
    wobbleLine(gfx, x1, y1, x2, y2, wobble) {
        wobble = wobble || 1.5;
        const steps = Math.max(3, Math.floor(Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2) / 4));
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

    // Helper: draw an imperfect circle (hand-drawn)
    wobbleCircle(gfx, cx, cy, r, segments) {
        segments = segments || 16;
        gfx.beginPath();
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const wobble = r * 0.08;
            const wr = r + (Math.random() - 0.5) * wobble * 2;
            const px = cx + Math.cos(angle) * wr;
            const py = cy + Math.sin(angle) * wr;
            if (i === 0) gfx.moveTo(px, py);
            else gfx.lineTo(px, py);
        }
        gfx.closePath();
        gfx.strokePath();
    }

    // Helper: scribble fill an area with short random lines
    scribbleFill(gfx, x, y, w, h, density) {
        density = density || 12;
        for (let i = 0; i < density; i++) {
            const sx = x + Math.random() * w;
            const sy = y + Math.random() * h;
            const ex = sx + (Math.random() - 0.5) * 8;
            const ey = sy + (Math.random() - 0.5) * 4;
            gfx.beginPath();
            gfx.moveTo(sx, sy);
            gfx.lineTo(ex, ey);
            gfx.strokePath();
        }
    }

    // Helper: draw a doodle person (hand-drawn stick-figure with personality)
    drawPerson(gfx, opts) {
        const cx = 24;

        // -- Legs (wobbly stick lines) --
        gfx.lineStyle(2, COLORS.INK, 0.7);
        this.wobbleLine(gfx, cx - 6, 48, cx - 8, 58, 1);
        this.wobbleLine(gfx, cx + 6, 48, cx + 8, 58, 1);

        // Shoes — little scribbly ovals
        gfx.lineStyle(2, COLORS.INK_DARK, 0.8);
        gfx.beginPath();
        gfx.arc(cx - 8, 59, 4, 0, Math.PI, false);
        gfx.strokePath();
        gfx.beginPath();
        gfx.arc(cx + 8, 59, 4, 0, Math.PI, false);
        gfx.strokePath();

        // -- Body (colored pencil fill + ink outline) --
        // Light colored pencil fill for shirt
        gfx.fillStyle(opts.shirtColor, 0.35);
        gfx.fillEllipse(cx, 38, 24, 20);

        // Pants fill
        gfx.fillStyle(opts.pantsColor, 0.3);
        gfx.fillRect(cx - 10, 44, 20, 8);

        // Body outline (wobbly ellipse)
        gfx.lineStyle(2.2, COLORS.INK, 0.85);
        gfx.beginPath();
        for (let i = 0; i <= 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const rx = 12 + (Math.random() - 0.5) * 1.5;
            const ry = 10 + (Math.random() - 0.5) * 1;
            const px = cx + Math.cos(angle) * rx;
            const py = 38 + Math.sin(angle) * ry;
            if (i === 0) gfx.moveTo(px, py);
            else gfx.lineTo(px, py);
        }
        gfx.closePath();
        gfx.strokePath();

        // Scribble lines inside body for texture
        gfx.lineStyle(1, opts.shirtColor, 0.3);
        this.scribbleFill(gfx, cx - 10, 30, 20, 16, 8);

        // -- Apron (if waiter) --
        if (opts.apron) {
            gfx.fillStyle(opts.apronColor || 0xffffff, 0.25);
            gfx.fillEllipse(cx, 39, 18, 14);
            gfx.lineStyle(1.5, COLORS.INK, 0.4);
            gfx.beginPath();
            for (let i = 0; i <= 14; i++) {
                const angle = (i / 14) * Math.PI * 2;
                const px = cx + Math.cos(angle) * (9 + (Math.random() - 0.5) * 1);
                const py = 39 + Math.sin(angle) * (7 + (Math.random() - 0.5) * 1);
                if (i === 0) gfx.moveTo(px, py);
                else gfx.lineTo(px, py);
            }
            gfx.closePath();
            gfx.strokePath();

            // Apron strings
            gfx.lineStyle(1.2, COLORS.INK, 0.35);
            this.wobbleLine(gfx, cx - 7, 33, cx - 13, 31, 1);
            this.wobbleLine(gfx, cx + 7, 33, cx + 13, 31, 1);
        }

        // -- Arms (stick lines with little hands) --
        gfx.lineStyle(2, COLORS.INK, 0.7);
        this.wobbleLine(gfx, cx - 12, 34, cx - 18, 42, 1.5);
        this.wobbleLine(gfx, cx + 12, 34, cx + 18, 42, 1.5);
        // Hands — small circles
        gfx.lineStyle(1.5, COLORS.INK, 0.6);
        gfx.strokeCircle(cx - 18, 43, 2.5);
        gfx.strokeCircle(cx + 18, 43, 2.5);

        // -- Neck --
        gfx.lineStyle(2, COLORS.INK, 0.6);
        this.wobbleLine(gfx, cx, 28, cx, 22, 0.8);

        // -- Head (imperfect circle) --
        // Light skin-tone fill
        gfx.fillStyle(opts.skinColor, 0.3);
        gfx.fillCircle(cx, 14, 13);

        gfx.lineStyle(2.2, COLORS.INK, 0.9);
        this.wobbleCircle(gfx, cx, 14, 13, 20);

        // -- Eyes (simple dots) --
        gfx.fillStyle(COLORS.INK_DARK, 0.9);
        gfx.fillCircle(cx - 5, 12, 2);
        gfx.fillCircle(cx + 5, 12, 2);

        // -- Mouth --
        gfx.lineStyle(1.5, COLORS.INK, 0.6);
        if (opts.smile) {
            gfx.beginPath();
            gfx.arc(cx, 17, 4, 0.3, Math.PI - 0.3, false);
            gfx.strokePath();
        } else {
            this.wobbleLine(gfx, cx - 3, 19, cx + 3, 19, 0.5);
        }

        // -- Hair (scribble lines on top of head) --
        this.drawHair(gfx, cx, opts.hairStyle, opts.hairColor);
    }

    drawHair(gfx, cx, style, color) {
        gfx.lineStyle(2, color, 0.7);

        switch (style) {
            case 'neat':
                // Short lines on top
                for (let i = -10; i <= 10; i += 3) {
                    this.wobbleLine(gfx, cx + i, 5, cx + i + (Math.random() - 0.5) * 3, -1, 1);
                }
                break;

            case 'curly':
                // Curly scribble loops
                for (let i = 0; i < 6; i++) {
                    const angle = (i / 6) * Math.PI + 0.2;
                    const bx = cx + Math.cos(angle) * 11;
                    const by = 8 - Math.sin(angle) * 9;
                    gfx.beginPath();
                    gfx.arc(bx, by, 4 + Math.random() * 2, 0, Math.PI * 1.8);
                    gfx.strokePath();
                }
                break;

            case 'spiky':
                // Spiky zig-zag lines
                gfx.beginPath();
                gfx.moveTo(cx - 12, 6);
                for (let i = -10; i <= 10; i += 5) {
                    gfx.lineTo(cx + i + (Math.random() - 0.5) * 2, -4 - Math.random() * 6);
                    gfx.lineTo(cx + i + 3, 5 + (Math.random() - 0.5) * 2);
                }
                gfx.strokePath();
                break;

            case 'ponytail':
                // Hair on top + ponytail line
                for (let i = -10; i <= 8; i += 3) {
                    this.wobbleLine(gfx, cx + i, 5, cx + i, 0, 1);
                }
                // Ponytail
                this.wobbleLine(gfx, cx + 10, 5, cx + 16, 10, 1.5);
                this.wobbleLine(gfx, cx + 16, 10, cx + 15, 22, 2);
                gfx.strokeCircle(cx + 15, 23, 3);
                break;

            case 'bun':
                // Hair lines + bun circle on top
                for (let i = -10; i <= 10; i += 4) {
                    this.wobbleLine(gfx, cx + i, 5, cx + i, 1, 0.8);
                }
                this.wobbleCircle(gfx, cx, -2, 6, 12);
                break;

            case 'mohawk':
                // Tall lines in center
                for (let i = -3; i <= 3; i += 2) {
                    this.wobbleLine(gfx, cx + i, 4, cx + i + (Math.random() - 0.5) * 2, -8, 1.5);
                }
                break;

            case 'long':
                // Long flowing lines on sides
                for (let i = -10; i <= 10; i += 3) {
                    this.wobbleLine(gfx, cx + i, 5, cx + i, 0, 0.8);
                }
                // Long sides
                for (let i = 0; i < 3; i++) {
                    this.wobbleLine(gfx, cx - 13 + i, 6, cx - 15 + i, 30, 2);
                    this.wobbleLine(gfx, cx + 11 + i, 6, cx + 13 + i, 30, 2);
                }
                break;

            case 'buzz':
                // Very short dots/dashes
                gfx.lineStyle(1.5, color, 0.5);
                for (let i = -10; i <= 10; i += 3) {
                    for (let j = 0; j < 2; j++) {
                        const hx = cx + i + (Math.random() - 0.5) * 2;
                        const hy = 4 - j * 3 + (Math.random() - 0.5);
                        gfx.beginPath();
                        gfx.moveTo(hx, hy);
                        gfx.lineTo(hx + 1.5, hy - 1);
                        gfx.strokePath();
                    }
                }
                break;
        }
    }

    createTextures() {
        // Player (waiter) - blue theme, neat hair, big smile
        const playerGfx = this.add.graphics();
        this.drawPerson(playerGfx, {
            skinColor: 0xffcc99,
            hairColor: 0x553311,
            hairStyle: 'neat',
            shirtColor: 0x3366cc,
            pantsColor: 0x2244aa,
            shoeColor: 0x222222,
            eyeColor: 0x2244aa,
            apron: true,
            apronColor: 0xffffff,
            smile: true,
        });
        playerGfx.generateTexture('player', 48, 64);
        playerGfx.destroy();

        // Customers — lots of variety!
        const skinTones = [0xffcc99, 0xffddbb, 0xee9966, 0xddaa77, 0xbb8855, 0x99674a, 0x774433, 0xc49a6c];
        const hairColors = [0x553311, 0x222222, 0x442200, 0x884422, 0xcc8833, 0xffcc44, 0xaa3322, 0x664488, 0x111111, 0xdddddd];
        const hairStyles = ['curly', 'spiky', 'ponytail', 'bun', 'mohawk', 'long', 'buzz', 'neat'];
        const shirtColors = [0x6644aa, 0xcc3333, 0x3388cc, 0x33aa55, 0xff8833, 0xcc44aa, 0x4488aa, 0xaaaa33, 0xdd6688, 0x5566cc];
        const pantsColors = [0x444488, 0x336633, 0x664433, 0x333355, 0x885533, 0x553355, 0x445566, 0x3a3a5c];
        const eyeColors = [0x443322, 0x2244aa, 0x224422, 0x553311, 0x222222, 0x663366];

        const NUM_CUSTOMER_TYPES = 12;
        for (let i = 0; i < NUM_CUSTOMER_TYPES; i++) {
            const custGfx = this.add.graphics();
            this.drawPerson(custGfx, {
                skinColor: skinTones[i % skinTones.length],
                hairColor: hairColors[i % hairColors.length],
                hairStyle: hairStyles[i % hairStyles.length],
                shirtColor: shirtColors[i % shirtColors.length],
                pantsColor: pantsColors[i % pantsColors.length],
                shoeColor: [0x222222, 0x443322, 0x333333, 0x553322][i % 4],
                eyeColor: eyeColors[i % eyeColors.length],
                apron: false,
                smile: i % 3 === 0,
            });
            custGfx.generateTexture(`customer${i}`, 48, 64);
            custGfx.destroy();
        }
        // Keep a default 'customer' texture too (first variant)
        this.textures.addImage('customer', this.textures.get('customer0').getSourceImage());

        // Table (hand-drawn wobbly)
        const tableGfx = this.add.graphics();
        // Table legs — wobbly lines
        tableGfx.lineStyle(2.5, COLORS.INK, 0.6);
        this.wobbleLine(tableGfx, 13, 28, 11, 42, 1.5);
        this.wobbleLine(tableGfx, 55, 28, 57, 42, 1.5);
        // Table top — wobbly rectangle
        tableGfx.fillStyle(COLORS.TABLE, 0.2);
        tableGfx.fillRect(4, 10, 60, 22);
        tableGfx.lineStyle(2.5, COLORS.INK, 0.8);
        // top edge (draw twice for sketchy look)
        this.wobbleLine(tableGfx, 4, 10, 64, 10, 1.5);
        this.wobbleLine(tableGfx, 3, 11, 65, 11, 1);
        // bottom edge
        this.wobbleLine(tableGfx, 4, 32, 64, 32, 1.5);
        // sides
        this.wobbleLine(tableGfx, 4, 10, 4, 32, 1);
        this.wobbleLine(tableGfx, 64, 10, 64, 32, 1);
        tableGfx.generateTexture('table', 68, 48);
        tableGfx.destroy();

        // Chair (simple doodle)
        const chairGfx = this.add.graphics();
        chairGfx.lineStyle(2, COLORS.INK, 0.7);
        // Seat — wobbly rectangle
        this.wobbleLine(chairGfx, 3, 8, 23, 8, 1);
        this.wobbleLine(chairGfx, 3, 20, 23, 20, 1);
        this.wobbleLine(chairGfx, 3, 8, 3, 20, 1);
        this.wobbleLine(chairGfx, 23, 8, 23, 20, 1);
        // Light fill
        chairGfx.fillStyle(0xcc4444, 0.2);
        chairGfx.fillRect(4, 9, 19, 11);
        // Legs
        chairGfx.lineStyle(1.5, COLORS.INK, 0.5);
        this.wobbleLine(chairGfx, 5, 20, 4, 26, 1);
        this.wobbleLine(chairGfx, 21, 20, 22, 26, 1);
        chairGfx.generateTexture('chair', 26, 28);
        chairGfx.destroy();

        // Food plate (hand-drawn circle)
        const plateGfx = this.add.graphics();
        plateGfx.lineStyle(1.5, COLORS.INK, 0.5);
        this.wobbleCircle(plateGfx, 12, 12, 11, 16);
        // Inner circle
        plateGfx.lineStyle(1, COLORS.PENCIL, 0.3);
        this.wobbleCircle(plateGfx, 12, 12, 7, 12);
        plateGfx.generateTexture('plate', 24, 24);
        plateGfx.destroy();

        // Order bubble (hand-drawn speech bubble)
        const bubbleGfx = this.add.graphics();
        bubbleGfx.fillStyle(0xffffff, 0.8);
        bubbleGfx.fillRoundedRect(1, 1, 38, 34, 6);
        bubbleGfx.lineStyle(2, COLORS.INK, 0.7);
        // Wobbly rectangle for bubble
        this.wobbleLine(bubbleGfx, 2, 2, 38, 2, 1.5);
        this.wobbleLine(bubbleGfx, 38, 2, 38, 34, 1.5);
        this.wobbleLine(bubbleGfx, 38, 34, 2, 34, 1.5);
        this.wobbleLine(bubbleGfx, 2, 34, 2, 2, 1.5);
        // Tail
        bubbleGfx.lineStyle(2, COLORS.INK, 0.7);
        this.wobbleLine(bubbleGfx, 12, 34, 8, 44, 1);
        this.wobbleLine(bubbleGfx, 20, 34, 8, 44, 1);
        bubbleGfx.generateTexture('bubble', 40, 48);
        bubbleGfx.destroy();

        // AI Waiter textures — each has unique look
        const aiWaiterStyles = [
            { // Red waiter
                skinColor: 0xddaa77,
                hairColor: 0xcc3322,
                hairStyle: 'spiky',
                shirtColor: 0xee6644,
                pantsColor: 0xaa4433,
                shoeColor: 0x332222,
                eyeColor: 0x443322,
                apron: true,
                apronColor: 0xffddbb,
                smile: true,
            },
            { // Green waiter
                skinColor: 0xbb8855,
                hairColor: 0x111111,
                hairStyle: 'bun',
                shirtColor: 0x44bb66,
                pantsColor: 0x338855,
                shoeColor: 0x222222,
                eyeColor: 0x224422,
                apron: true,
                apronColor: 0xccffdd,
                smile: true,
            },
            { // Purple waiter
                skinColor: 0xffddbb,
                hairColor: 0x664488,
                hairStyle: 'ponytail',
                shirtColor: 0xcc44cc,
                pantsColor: 0x883388,
                shoeColor: 0x332233,
                eyeColor: 0x663366,
                apron: true,
                apronColor: 0xffccff,
                smile: true,
            },
        ];

        for (let i = 0; i < aiWaiterStyles.length; i++) {
            const aiGfx = this.add.graphics();
            this.drawPerson(aiGfx, aiWaiterStyles[i]);
            aiGfx.generateTexture(`aiWaiter${i}`, 48, 64);
            aiGfx.destroy();
        }
    }
}

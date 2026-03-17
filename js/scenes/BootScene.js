class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    create() {
        this.createTextures();
        this.scene.start('MenuScene');
    }

    // Draw a realistic-proportioned person
    drawPerson(gfx, opts) {
        const cx = 24;
        const outline = 0x2a2020;
        const ow = 1.8; // outline width

        // Proportions: head ~25% of height, body ~40%, legs ~35%
        const headR = 9;
        const headY = 12;
        const neckY = headY + headR;
        const shoulderY = neckY + 3;
        const bodyW = 18;
        const bodyH = 20;
        const bodyBottom = shoulderY + bodyH;
        const legH = 16;
        const legW = 7;
        const armW = 5;
        const armH = 18;

        // === Shadow under feet ===
        gfx.fillStyle(0x000000, 0.1);
        gfx.fillEllipse(cx, bodyBottom + legH + 1, 20, 4);

        // === Shoes ===
        gfx.fillStyle(opts.shoeColor || 0x222222, 1);
        gfx.fillRoundedRect(cx - 10, bodyBottom + legH - 4, 9, 5, 2);
        gfx.fillRoundedRect(cx + 1, bodyBottom + legH - 4, 9, 5, 2);

        // === Legs ===
        gfx.fillStyle(opts.pantsColor, 1);
        gfx.fillRoundedRect(cx - 9, bodyBottom - 2, legW, legH, 2);
        gfx.fillRoundedRect(cx + 2, bodyBottom - 2, legW, legH, 2);
        gfx.lineStyle(ow, outline, 0.6);
        gfx.strokeRoundedRect(cx - 9, bodyBottom - 2, legW, legH, 2);
        gfx.strokeRoundedRect(cx + 2, bodyBottom - 2, legW, legH, 2);

        // === Body / Torso ===
        gfx.fillStyle(opts.shirtColor, 1);
        gfx.fillRoundedRect(cx - bodyW / 2, shoulderY, bodyW, bodyH, 4);
        // Shirt shading — subtle darker stripe on side
        gfx.fillStyle(0x000000, 0.06);
        gfx.fillRect(cx - bodyW / 2 + 1, shoulderY + 2, 4, bodyH - 4);
        gfx.fillRect(cx + bodyW / 2 - 5, shoulderY + 2, 4, bodyH - 4);
        gfx.lineStyle(ow, outline, 0.6);
        gfx.strokeRoundedRect(cx - bodyW / 2, shoulderY, bodyW, bodyH, 4);

        // === Arms ===
        // Skin-colored hands at bottom of arms
        gfx.fillStyle(opts.shirtColor, 1);
        gfx.fillRoundedRect(cx - bodyW / 2 - armW, shoulderY + 1, armW, armH - 4, 2);
        gfx.fillRoundedRect(cx + bodyW / 2, shoulderY + 1, armW, armH - 4, 2);
        gfx.lineStyle(ow, outline, 0.5);
        gfx.strokeRoundedRect(cx - bodyW / 2 - armW, shoulderY + 1, armW, armH - 4, 2);
        gfx.strokeRoundedRect(cx + bodyW / 2, shoulderY + 1, armW, armH - 4, 2);
        // Hands
        gfx.fillStyle(opts.skinColor, 1);
        gfx.fillCircle(cx - bodyW / 2 - armW / 2, shoulderY + armH - 3, 3);
        gfx.fillCircle(cx + bodyW / 2 + armW / 2, shoulderY + armH - 3, 3);
        gfx.lineStyle(ow * 0.7, outline, 0.4);
        gfx.strokeCircle(cx - bodyW / 2 - armW / 2, shoulderY + armH - 3, 3);
        gfx.strokeCircle(cx + bodyW / 2 + armW / 2, shoulderY + armH - 3, 3);

        // === Apron ===
        if (opts.apron) {
            gfx.fillStyle(opts.apronColor || 0xffffff, 0.9);
            gfx.fillRoundedRect(cx - 7, shoulderY + 4, 14, bodyH - 5, 3);
            gfx.lineStyle(1, outline, 0.3);
            gfx.strokeRoundedRect(cx - 7, shoulderY + 4, 14, bodyH - 5, 3);
            // Apron ties
            gfx.lineStyle(1.2, outline, 0.25);
            gfx.lineBetween(cx - 7, shoulderY + 6, cx - bodyW / 2 - 1, shoulderY + 4);
            gfx.lineBetween(cx + 7, shoulderY + 6, cx + bodyW / 2 + 1, shoulderY + 4);
        }

        // === Neck ===
        gfx.fillStyle(opts.skinColor, 1);
        gfx.fillRect(cx - 3, neckY - 1, 6, 5);

        // === Head ===
        gfx.fillStyle(opts.skinColor, 1);
        gfx.fillCircle(cx, headY, headR);
        // Subtle jaw shape — slightly wider at bottom
        gfx.fillEllipse(cx, headY + 2, headR * 1.8, headR * 1.6);
        // Head outline
        gfx.lineStyle(ow, outline, 0.65);
        gfx.strokeCircle(cx, headY, headR);

        // === Hair ===
        this.drawHair(gfx, cx, headY, headR, opts.hairStyle, opts.hairColor);

        // === Eyes — natural proportioned ===
        const eyeSpacing = 4;
        const eyeY = headY + 1;

        // Eye whites
        gfx.fillStyle(0xffffff, 1);
        gfx.fillEllipse(cx - eyeSpacing, eyeY, 4.5, 3.5);
        gfx.fillEllipse(cx + eyeSpacing, eyeY, 4.5, 3.5);

        // Iris
        gfx.fillStyle(opts.eyeColor || 0x443322, 1);
        gfx.fillCircle(cx - eyeSpacing + 0.3, eyeY + 0.2, 2);
        gfx.fillCircle(cx + eyeSpacing + 0.3, eyeY + 0.2, 2);

        // Pupil
        gfx.fillStyle(0x111111, 1);
        gfx.fillCircle(cx - eyeSpacing + 0.3, eyeY + 0.3, 1);
        gfx.fillCircle(cx + eyeSpacing + 0.3, eyeY + 0.3, 1);

        // Eye highlight
        gfx.fillStyle(0xffffff, 0.85);
        gfx.fillCircle(cx - eyeSpacing - 0.5, eyeY - 0.5, 0.8);
        gfx.fillCircle(cx + eyeSpacing - 0.5, eyeY - 0.5, 0.8);

        // Eye outline
        gfx.lineStyle(1.2, outline, 0.5);
        gfx.strokeEllipse(cx - eyeSpacing, eyeY, 4.5, 3.5);
        gfx.strokeEllipse(cx + eyeSpacing, eyeY, 4.5, 3.5);

        // Eyebrows — natural arches
        gfx.lineStyle(1.5, opts.hairColor, 0.7);
        gfx.beginPath();
        gfx.arc(cx - eyeSpacing, eyeY - 5, 4, Math.PI + 0.3, -0.3, false);
        gfx.strokePath();
        gfx.beginPath();
        gfx.arc(cx + eyeSpacing, eyeY - 5, 4, Math.PI + 0.3, -0.3, false);
        gfx.strokePath();

        // === Nose — small subtle line ===
        gfx.lineStyle(1, outline, 0.25);
        gfx.beginPath();
        gfx.moveTo(cx, headY + 2);
        gfx.lineTo(cx - 1, headY + 4.5);
        gfx.lineTo(cx + 0.5, headY + 4.5);
        gfx.strokePath();

        // === Mouth ===
        if (opts.smile) {
            gfx.lineStyle(1.3, 0xcc6655, 0.6);
            gfx.beginPath();
            gfx.arc(cx, headY + 5.5, 3, 0.2, Math.PI - 0.2, false);
            gfx.strokePath();
        } else {
            gfx.lineStyle(1.3, 0xcc6655, 0.5);
            gfx.lineBetween(cx - 2.5, headY + 7, cx + 2.5, headY + 7);
        }
    }

    drawHair(gfx, cx, headY, headR, style, color) {
        const outline = 0x2a2020;

        gfx.fillStyle(color, 1);
        gfx.lineStyle(1.5, outline, 0.5);

        switch (style) {
            case 'neat': {
                // Short men's cut — covers top/sides of head
                gfx.beginPath();
                gfx.arc(cx, headY - 1, headR + 1.5, Math.PI + 0.15, -0.15, false);
                gfx.lineTo(cx + headR + 0.5, headY + 1);
                gfx.arc(cx, headY, headR - 2, -0.1, Math.PI + 0.1, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                // Part line
                gfx.lineStyle(0.8, outline, 0.2);
                gfx.lineBetween(cx - 3, headY - headR, cx - 4, headY - headR + 6);
                break;
            }
            case 'curly': {
                // Curly volume — bumpy outline
                const bumps = 8;
                gfx.beginPath();
                gfx.moveTo(cx - headR - 1, headY + 1);
                for (let i = 0; i < bumps; i++) {
                    const a = Math.PI + (i / bumps) * Math.PI;
                    const na = Math.PI + ((i + 1) / bumps) * Math.PI;
                    const mx = cx + Math.cos((a + na) / 2) * (headR + 3);
                    const my = headY + Math.sin((a + na) / 2) * (headR + 3);
                    const ex = cx + Math.cos(na) * (headR + 0.5);
                    const ey = headY + Math.sin(na) * (headR + 0.5);
                    gfx.lineTo(mx, my);
                    gfx.lineTo(ex, ey);
                }
                gfx.lineTo(cx + headR + 1, headY + 1);
                gfx.arc(cx, headY, headR - 2, -0.05, Math.PI + 0.05, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                break;
            }
            case 'spiky': {
                // Short spiky — textured top
                gfx.beginPath();
                gfx.moveTo(cx - headR, headY);
                gfx.lineTo(cx - 8, headY - headR - 3);
                gfx.lineTo(cx - 5, headY - headR + 2);
                gfx.lineTo(cx - 2, headY - headR - 5);
                gfx.lineTo(cx + 1, headY - headR + 1);
                gfx.lineTo(cx + 5, headY - headR - 4);
                gfx.lineTo(cx + 8, headY - headR + 2);
                gfx.lineTo(cx + headR, headY);
                gfx.arc(cx, headY, headR - 2, -0.05, Math.PI + 0.05, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                break;
            }
            case 'ponytail': {
                // Smooth top + ponytail
                gfx.beginPath();
                gfx.arc(cx, headY - 1, headR + 1, Math.PI + 0.1, -0.1, false);
                gfx.lineTo(cx + headR, headY + 1);
                gfx.arc(cx, headY, headR - 2, -0.05, Math.PI + 0.05, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                // Ponytail — flowing shape from back
                gfx.fillStyle(color, 1);
                gfx.beginPath();
                gfx.moveTo(cx + headR - 1, headY - 3);
                gfx.lineTo(cx + headR + 4, headY);
                gfx.lineTo(cx + headR + 6, headY + 8);
                gfx.lineTo(cx + headR + 4, headY + 16);
                gfx.lineTo(cx + headR + 2, headY + 18);
                gfx.lineTo(cx + headR, headY + 12);
                gfx.lineTo(cx + headR, headY + 4);
                gfx.closePath();
                gfx.fillPath();
                gfx.lineStyle(1.5, outline, 0.4);
                gfx.strokePath();
                // Hair tie
                gfx.fillStyle(0xcc4466, 1);
                gfx.fillCircle(cx + headR + 1, headY + 2, 2);
                break;
            }
            case 'bun': {
                // Smooth top + bun
                gfx.beginPath();
                gfx.arc(cx, headY - 1, headR + 1, Math.PI + 0.1, -0.1, false);
                gfx.lineTo(cx + headR, headY + 1);
                gfx.arc(cx, headY, headR - 2, -0.05, Math.PI + 0.05, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                // Bun on top
                gfx.fillStyle(color, 1);
                gfx.fillCircle(cx, headY - headR - 2, 5);
                gfx.lineStyle(1.5, outline, 0.4);
                gfx.strokeCircle(cx, headY - headR - 2, 5);
                break;
            }
            case 'mohawk': {
                // Short sides + tall center
                // Sides
                gfx.fillStyle(color, 0.4);
                gfx.beginPath();
                gfx.arc(cx, headY, headR + 0.5, Math.PI + 0.2, -0.2, false);
                gfx.arc(cx, headY, headR - 3, -0.15, Math.PI + 0.15, true);
                gfx.closePath();
                gfx.fillPath();
                // Center tall strip
                gfx.fillStyle(color, 1);
                gfx.beginPath();
                gfx.moveTo(cx - 3, headY - headR + 2);
                gfx.lineTo(cx - 2, headY - headR - 8);
                gfx.lineTo(cx, headY - headR - 10);
                gfx.lineTo(cx + 2, headY - headR - 8);
                gfx.lineTo(cx + 3, headY - headR + 2);
                gfx.closePath();
                gfx.fillPath();
                gfx.lineStyle(1.5, outline, 0.4);
                gfx.strokePath();
                break;
            }
            case 'long': {
                // Long flowing hair — top + sides
                gfx.beginPath();
                gfx.arc(cx, headY - 1, headR + 1.5, Math.PI + 0.1, -0.1, false);
                gfx.lineTo(cx + headR + 1, headY + 1);
                gfx.arc(cx, headY, headR - 2, -0.05, Math.PI + 0.05, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                // Left side
                gfx.fillStyle(color, 1);
                gfx.beginPath();
                gfx.moveTo(cx - headR - 1, headY - 2);
                gfx.lineTo(cx - headR - 3, headY + 5);
                gfx.lineTo(cx - headR - 2, headY + 18);
                gfx.lineTo(cx - headR + 1, headY + 22);
                gfx.lineTo(cx - headR + 3, headY + 20);
                gfx.lineTo(cx - headR + 2, headY + 10);
                gfx.lineTo(cx - headR + 1, headY);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                // Right side
                gfx.beginPath();
                gfx.moveTo(cx + headR + 1, headY - 2);
                gfx.lineTo(cx + headR + 3, headY + 5);
                gfx.lineTo(cx + headR + 2, headY + 18);
                gfx.lineTo(cx + headR - 1, headY + 22);
                gfx.lineTo(cx + headR - 3, headY + 20);
                gfx.lineTo(cx + headR - 2, headY + 10);
                gfx.lineTo(cx + headR - 1, headY);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                break;
            }
            case 'buzz': {
                // Very short buzzcut
                gfx.fillStyle(color, 0.6);
                gfx.beginPath();
                gfx.arc(cx, headY, headR + 0.5, Math.PI + 0.2, -0.2, false);
                gfx.arc(cx, headY, headR - 1, -0.15, Math.PI + 0.15, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                break;
            }
        }
    }

    createTextures() {
        // Player BOY — blue shirt, neat brown hair
        const boyGfx = this.add.graphics();
        this.drawPerson(boyGfx, {
            skinColor: 0xf5c5a3,
            hairColor: 0x4a3020,
            hairStyle: 'neat',
            shirtColor: 0x3366cc,
            pantsColor: 0x2a3d6b,
            shoeColor: 0x222222,
            eyeColor: 0x3a6b8c,
            apron: true,
            apronColor: 0xf5f5f5,
            smile: true,
        });
        boyGfx.generateTexture('player_boy', 48, 64);
        boyGfx.destroy();

        // Player GIRL — pink shirt, ponytail
        const girlGfx = this.add.graphics();
        this.drawPerson(girlGfx, {
            skinColor: 0xf5c5a3,
            hairColor: 0x6b3a20,
            hairStyle: 'ponytail',
            shirtColor: 0xcc4477,
            pantsColor: 0x2a2a3d,
            shoeColor: 0x332222,
            eyeColor: 0x4a8c5a,
            apron: true,
            apronColor: 0xfff0f0,
            smile: true,
        });
        girlGfx.generateTexture('player_girl', 48, 64);
        girlGfx.destroy();

        // Default player
        this.textures.addImage('player', this.textures.get('player_boy').getSourceImage());

        // Customers — varied realistic looks
        const skinTones = [0xf5c5a3, 0xf0dcc0, 0xd4a574, 0xc49464, 0xa67b52, 0x8b6240, 0x6b4a30, 0xe0b898];
        const hairColors = [0x4a3020, 0x1a1a1a, 0x3a2010, 0x6b4a30, 0x8b7040, 0xc4a050, 0x8b3020, 0x4a3040, 0x0a0a0a, 0xaaa095];
        const hairStyles = ['curly', 'spiky', 'ponytail', 'bun', 'mohawk', 'long', 'buzz', 'neat'];
        const shirtColors = [0x5544aa, 0xbb3333, 0x3388bb, 0x339955, 0xdd7733, 0xaa4488, 0x448899, 0x999933, 0xcc5577, 0x4466aa];
        const pantsColors = [0x3a3a5c, 0x2d4d2d, 0x5c4a3a, 0x2d2d44, 0x6b4a30, 0x443355, 0x3a4d5c, 0x33334a];
        const eyeColors = [0x4a3322, 0x2a5588, 0x2a5a2a, 0x5a3a1a, 0x1a1a1a, 0x553355];

        const NUM_CUSTOMER_TYPES = 12;
        for (let i = 0; i < NUM_CUSTOMER_TYPES; i++) {
            const custGfx = this.add.graphics();
            this.drawPerson(custGfx, {
                skinColor: skinTones[i % skinTones.length],
                hairColor: hairColors[i % hairColors.length],
                hairStyle: hairStyles[i % hairStyles.length],
                shirtColor: shirtColors[i % shirtColors.length],
                pantsColor: pantsColors[i % pantsColors.length],
                shoeColor: [0x222222, 0x3a2a1a, 0x2a2a2a, 0x4a3a2a][i % 4],
                eyeColor: eyeColors[i % eyeColors.length],
                apron: false,
                smile: i % 3 === 0,
            });
            custGfx.generateTexture(`customer${i}`, 48, 64);
            custGfx.destroy();
        }
        this.textures.addImage('customer', this.textures.get('customer0').getSourceImage());

        // Table — wood with realistic shading
        const tableGfx = this.add.graphics();
        tableGfx.fillStyle(0x8b6b4a, 1);
        tableGfx.fillRoundedRect(4, 8, 60, 22, 4);
        // Wood grain highlight
        tableGfx.fillStyle(0x9b7b5a, 0.5);
        tableGfx.fillRect(8, 12, 52, 3);
        tableGfx.fillRect(8, 18, 52, 2);
        // Legs
        tableGfx.fillStyle(0x6b5040, 1);
        tableGfx.fillRect(12, 28, 5, 14);
        tableGfx.fillRect(51, 28, 5, 14);
        // Outline
        tableGfx.lineStyle(1.5, 0x2a2020, 0.5);
        tableGfx.strokeRoundedRect(4, 8, 60, 22, 4);
        tableGfx.strokeRect(12, 28, 5, 14);
        tableGfx.strokeRect(51, 28, 5, 14);
        tableGfx.generateTexture('table', 68, 48);
        tableGfx.destroy();

        // Chair — simple wood chair
        const chairGfx = this.add.graphics();
        chairGfx.fillStyle(0x7b5a40, 1);
        chairGfx.fillRoundedRect(3, 6, 20, 12, 3);
        // Cushion
        chairGfx.fillStyle(0xcc8866, 0.5);
        chairGfx.fillRoundedRect(5, 7, 16, 8, 2);
        // Legs
        chairGfx.fillStyle(0x5a4030, 1);
        chairGfx.fillRect(5, 17, 3, 8);
        chairGfx.fillRect(18, 17, 3, 8);
        chairGfx.lineStyle(1.2, 0x2a2020, 0.4);
        chairGfx.strokeRoundedRect(3, 6, 20, 12, 3);
        chairGfx.generateTexture('chair', 26, 28);
        chairGfx.destroy();

        // Plate
        const plateGfx = this.add.graphics();
        plateGfx.fillStyle(0xf5f5f5, 1);
        plateGfx.fillCircle(12, 12, 11);
        plateGfx.lineStyle(1.5, 0xcccccc, 0.6);
        plateGfx.strokeCircle(12, 12, 11);
        plateGfx.lineStyle(0.8, 0xdddddd, 0.4);
        plateGfx.strokeCircle(12, 12, 7);
        plateGfx.generateTexture('plate', 24, 24);
        plateGfx.destroy();

        // Speech bubble
        const bubbleGfx = this.add.graphics();
        bubbleGfx.fillStyle(0xffffff, 0.95);
        bubbleGfx.fillRoundedRect(1, 1, 38, 34, 8);
        bubbleGfx.lineStyle(1.8, 0x2a2020, 0.6);
        bubbleGfx.strokeRoundedRect(1, 1, 38, 34, 8);
        bubbleGfx.fillStyle(0xffffff, 0.95);
        bubbleGfx.beginPath();
        bubbleGfx.moveTo(12, 34);
        bubbleGfx.lineTo(8, 44);
        bubbleGfx.lineTo(20, 34);
        bubbleGfx.closePath();
        bubbleGfx.fillPath();
        bubbleGfx.lineStyle(1.8, 0x2a2020, 0.6);
        bubbleGfx.beginPath();
        bubbleGfx.moveTo(12, 34);
        bubbleGfx.lineTo(8, 44);
        bubbleGfx.lineTo(20, 34);
        bubbleGfx.strokePath();
        bubbleGfx.fillStyle(0xffffff, 1);
        bubbleGfx.fillRect(13, 32, 6, 4);
        bubbleGfx.generateTexture('bubble', 40, 48);
        bubbleGfx.destroy();

        // AI Waiters
        const aiWaiterStyles = [
            {
                skinColor: 0xd4a574,
                hairColor: 0x8b3020,
                hairStyle: 'spiky',
                shirtColor: 0xcc5533,
                pantsColor: 0x5c3a2a,
                shoeColor: 0x2a1a10,
                eyeColor: 0x4a3322,
                apron: true,
                apronColor: 0xfff0dd,
                smile: true,
            },
            {
                skinColor: 0xa67b52,
                hairColor: 0x0a0a0a,
                hairStyle: 'bun',
                shirtColor: 0x339955,
                pantsColor: 0x2a4a3a,
                shoeColor: 0x1a1a1a,
                eyeColor: 0x2a4a2a,
                apron: true,
                apronColor: 0xe8ffe8,
                smile: true,
            },
            {
                skinColor: 0xf0dcc0,
                hairColor: 0x4a3040,
                hairStyle: 'long',
                shirtColor: 0x9944aa,
                pantsColor: 0x3a2a44,
                shoeColor: 0x2a1a2a,
                eyeColor: 0x553355,
                apron: true,
                apronColor: 0xf8e8ff,
                smile: true,
            },
        ];

        for (let i = 0; i < aiWaiterStyles.length; i++) {
            const aiGfx = this.add.graphics();
            this.drawPerson(aiGfx, aiWaiterStyles[i]);
            aiGfx.generateTexture(`aiWaiter${i}`, 48, 64);
            aiGfx.destroy();
        }

        // Security guard
        const secGfx = this.add.graphics();
        this.drawPerson(secGfx, {
            skinColor: 0xd4a574,
            hairColor: 0x1a1a2a,
            hairStyle: 'buzz',
            shirtColor: 0x1a3366,
            pantsColor: 0x1a2244,
            shoeColor: 0x0a0a0a,
            eyeColor: 0x2a4466,
            apron: false,
            smile: false,
        });
        // Badge
        const scx = 24;
        secGfx.fillStyle(0xddaa00, 1);
        secGfx.beginPath();
        for (let i = 0; i < 5; i++) {
            const a = (i * 2 * Math.PI / 5) - Math.PI / 2;
            const ia = a + Math.PI / 5;
            if (i === 0) secGfx.moveTo(scx + Math.cos(a) * 3.5, 30 + Math.sin(a) * 3.5);
            else secGfx.lineTo(scx + Math.cos(a) * 3.5, 30 + Math.sin(a) * 3.5);
            secGfx.lineTo(scx + Math.cos(ia) * 1.5, 30 + Math.sin(ia) * 1.5);
        }
        secGfx.closePath();
        secGfx.fillPath();
        secGfx.generateTexture('security', 48, 64);
        secGfx.destroy();

        // Robber
        const robGfx = this.add.graphics();
        this.drawPerson(robGfx, {
            skinColor: 0xd4a574,
            hairColor: 0x1a1a1a,
            hairStyle: 'buzz',
            shirtColor: 0x1a1a1a,
            pantsColor: 0x2a2a2a,
            shoeColor: 0x0a0a0a,
            eyeColor: 0xaa2222,
            apron: false,
            smile: false,
        });
        // Mask
        const rcx = 24;
        const rhy = 12;
        robGfx.fillStyle(0x1a1a1a, 0.85);
        robGfx.fillRect(rcx - 10, rhy - 1, 20, 7);
        // Eye slits
        robGfx.fillStyle(0xcc2222, 0.8);
        robGfx.fillEllipse(rcx - 4, rhy + 1.5, 4, 2.5);
        robGfx.fillEllipse(rcx + 4, rhy + 1.5, 4, 2.5);
        robGfx.fillStyle(0xffffff, 0.6);
        robGfx.fillCircle(rcx - 4.5, rhy + 1, 0.8);
        robGfx.fillCircle(rcx + 3.5, rhy + 1, 0.8);
        robGfx.generateTexture('robber', 48, 64);
        robGfx.destroy();
    }
}

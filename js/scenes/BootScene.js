class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    create() {
        this.createTextures();
        this.scene.start('MenuScene');
    }

    // Draw a chibi anime-style person
    drawPerson(gfx, opts) {
        const cx = 24;
        const headR = 15;
        const headY = 16;
        const bodyTop = headY + headR - 2;
        const bodyH = 14;
        const bodyW = 20;
        const legH = 8;
        const legW = 7;
        const outline = COLORS.INK;
        const outlineW = 2.5;

        // -- Legs (tiny rounded rectangles) --
        gfx.fillStyle(opts.pantsColor, 1);
        gfx.fillRoundedRect(cx - 9, bodyTop + bodyH - 2, legW, legH, 3);
        gfx.fillRoundedRect(cx + 2, bodyTop + bodyH - 2, legW, legH, 3);
        gfx.lineStyle(outlineW, outline, 0.9);
        gfx.strokeRoundedRect(cx - 9, bodyTop + bodyH - 2, legW, legH, 3);
        gfx.strokeRoundedRect(cx + 2, bodyTop + bodyH - 2, legW, legH, 3);

        // -- Body (tiny rounded rectangle) --
        gfx.fillStyle(opts.shirtColor, 1);
        gfx.fillRoundedRect(cx - bodyW / 2, bodyTop, bodyW, bodyH, 5);
        gfx.lineStyle(outlineW, outline, 0.9);
        gfx.strokeRoundedRect(cx - bodyW / 2, bodyTop, bodyW, bodyH, 5);

        // -- Arms (tiny nubs on sides) --
        gfx.fillStyle(opts.shirtColor, 1);
        gfx.fillRoundedRect(cx - bodyW / 2 - 5, bodyTop + 2, 6, 9, 3);
        gfx.fillRoundedRect(cx + bodyW / 2 - 1, bodyTop + 2, 6, 9, 3);
        gfx.lineStyle(outlineW, outline, 0.9);
        gfx.strokeRoundedRect(cx - bodyW / 2 - 5, bodyTop + 2, 6, 9, 3);
        gfx.strokeRoundedRect(cx + bodyW / 2 - 1, bodyTop + 2, 6, 9, 3);

        // -- Apron (if waiter) --
        if (opts.apron) {
            gfx.fillStyle(opts.apronColor || 0xffffff, 0.85);
            gfx.fillRoundedRect(cx - 7, bodyTop + 2, 14, 10, 3);
            gfx.lineStyle(1.5, outline, 0.5);
            gfx.strokeRoundedRect(cx - 7, bodyTop + 2, 14, 10, 3);
        }

        // -- Head (large circle ~50% of height) --
        gfx.fillStyle(opts.skinColor, 1);
        gfx.fillCircle(cx, headY, headR);
        gfx.lineStyle(outlineW + 0.5, outline, 0.95);
        gfx.strokeCircle(cx, headY, headR);

        // -- Hair (filled shapes, drawn over head) --
        this.drawHair(gfx, cx, headY, headR, opts.hairStyle, opts.hairColor);

        // -- Eyes (large anime eyes) --
        const eyeSpacing = 6;
        const eyeY = headY + 1;
        const eyeW = 5;
        const eyeH = 6;

        // Left eye
        gfx.fillStyle(opts.eyeColor || 0x443322, 1);
        gfx.fillEllipse(cx - eyeSpacing, eyeY, eyeW, eyeH);
        gfx.lineStyle(1.8, outline, 0.9);
        gfx.strokeEllipse(cx - eyeSpacing, eyeY, eyeW, eyeH);

        // Right eye
        gfx.fillStyle(opts.eyeColor || 0x443322, 1);
        gfx.fillEllipse(cx + eyeSpacing, eyeY, eyeW, eyeH);
        gfx.lineStyle(1.8, outline, 0.9);
        gfx.strokeEllipse(cx + eyeSpacing, eyeY, eyeW, eyeH);

        // Eye highlights (big white sparkle top-left, small secondary)
        gfx.fillStyle(0xffffff, 0.95);
        gfx.fillCircle(cx - eyeSpacing - 1, eyeY - 1.5, 1.8);
        gfx.fillCircle(cx + eyeSpacing - 1, eyeY - 1.5, 1.8);
        // Secondary smaller highlight
        gfx.fillStyle(0xffffff, 0.7);
        gfx.fillCircle(cx - eyeSpacing + 1.2, eyeY + 1.5, 0.8);
        gfx.fillCircle(cx + eyeSpacing + 1.2, eyeY + 1.5, 0.8);

        // Eyebrows — small dashes above eyes
        gfx.lineStyle(1.5, outline, 0.6);
        gfx.lineBetween(cx - eyeSpacing - 2, eyeY - 5, cx - eyeSpacing + 2, eyeY - 5);
        gfx.lineBetween(cx + eyeSpacing - 2, eyeY - 5, cx + eyeSpacing + 2, eyeY - 5);

        // -- Blush (soft pink circles on cheeks) --
        gfx.fillStyle(0xff8899, 0.3);
        gfx.fillCircle(cx - 10, eyeY + 3, 3);
        gfx.fillCircle(cx + 10, eyeY + 3, 3);

        // -- Mouth (tiny cute) --
        if (opts.smile) {
            // Small "w" shape for cute smile
            gfx.lineStyle(1.5, outline, 0.6);
            gfx.beginPath();
            gfx.moveTo(cx - 3, headY + 6);
            gfx.lineTo(cx - 1, headY + 7.5);
            gfx.lineTo(cx, headY + 6.5);
            gfx.lineTo(cx + 1, headY + 7.5);
            gfx.lineTo(cx + 3, headY + 6);
            gfx.strokePath();
        } else {
            // Tiny line mouth
            gfx.lineStyle(1.5, outline, 0.5);
            gfx.lineBetween(cx - 2, headY + 7, cx + 2, headY + 7);
        }
    }

    drawHair(gfx, cx, headY, headR, style, color) {
        const outline = COLORS.INK;

        gfx.fillStyle(color, 1);
        gfx.lineStyle(2, outline, 0.8);

        switch (style) {
            case 'neat': {
                // Smooth cap covering top of head
                gfx.beginPath();
                gfx.arc(cx, headY, headR + 1, Math.PI, 0, false);
                gfx.lineTo(cx + headR + 1, headY - 2);
                gfx.arc(cx, headY, headR - 3, 0, Math.PI, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                break;
            }
            case 'curly': {
                // Bumpy rounded shapes on top
                const bumps = 6;
                gfx.beginPath();
                gfx.moveTo(cx - headR, headY);
                for (let i = 0; i < bumps; i++) {
                    const angle = Math.PI + (i / bumps) * Math.PI;
                    const nextAngle = Math.PI + ((i + 1) / bumps) * Math.PI;
                    const mx = cx + Math.cos((angle + nextAngle) / 2) * (headR + 4);
                    const my = headY + Math.sin((angle + nextAngle) / 2) * (headR + 4);
                    const ex = cx + Math.cos(nextAngle) * headR;
                    const ey = headY + Math.sin(nextAngle) * headR;
                    gfx.lineTo(mx, my);
                    gfx.lineTo(ex, ey);
                }
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                break;
            }
            case 'spiky': {
                // Sharp triangular spikes on top
                gfx.beginPath();
                gfx.moveTo(cx - headR, headY - 2);
                gfx.lineTo(cx - 10, headY - headR - 8);
                gfx.lineTo(cx - 5, headY - 4);
                gfx.lineTo(cx - 2, headY - headR - 12);
                gfx.lineTo(cx + 2, headY - 2);
                gfx.lineTo(cx + 6, headY - headR - 10);
                gfx.lineTo(cx + 10, headY - 3);
                gfx.lineTo(cx + headR, headY - 2);
                gfx.arc(cx, headY, headR - 3, -0.1, Math.PI + 0.1, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                break;
            }
            case 'ponytail': {
                // Smooth cap + flowing ponytail shape
                gfx.beginPath();
                gfx.arc(cx, headY, headR + 1, Math.PI, 0, false);
                gfx.lineTo(cx + headR + 1, headY - 2);
                gfx.arc(cx, headY, headR - 3, 0, Math.PI, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                // Ponytail
                gfx.fillStyle(color, 1);
                gfx.beginPath();
                gfx.moveTo(cx + headR - 2, headY - 5);
                gfx.lineTo(cx + headR + 6, headY + 2);
                gfx.lineTo(cx + headR + 8, headY + 18);
                gfx.lineTo(cx + headR + 3, headY + 20);
                gfx.lineTo(cx + headR + 1, headY + 5);
                gfx.lineTo(cx + headR - 2, headY);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                break;
            }
            case 'bun': {
                // Cap + circle bun on top
                gfx.beginPath();
                gfx.arc(cx, headY, headR + 1, Math.PI, 0, false);
                gfx.lineTo(cx + headR + 1, headY - 2);
                gfx.arc(cx, headY, headR - 3, 0, Math.PI, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                // Bun circle on top
                gfx.fillStyle(color, 1);
                gfx.fillCircle(cx, headY - headR - 3, 6);
                gfx.lineStyle(2, outline, 0.8);
                gfx.strokeCircle(cx, headY - headR - 3, 6);
                break;
            }
            case 'mohawk': {
                // Tall strip on top center
                gfx.beginPath();
                gfx.moveTo(cx - 4, headY - headR + 3);
                gfx.lineTo(cx - 3, headY - headR - 12);
                gfx.lineTo(cx, headY - headR - 14);
                gfx.lineTo(cx + 3, headY - headR - 12);
                gfx.lineTo(cx + 4, headY - headR + 3);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                break;
            }
            case 'long': {
                // Flowing sides + cap
                gfx.beginPath();
                gfx.arc(cx, headY, headR + 1, Math.PI, 0, false);
                gfx.lineTo(cx + headR + 1, headY - 2);
                gfx.arc(cx, headY, headR - 3, 0, Math.PI, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                // Left flowing side
                gfx.fillStyle(color, 1);
                gfx.beginPath();
                gfx.moveTo(cx - headR, headY - 4);
                gfx.lineTo(cx - headR - 3, headY - 2);
                gfx.lineTo(cx - headR - 2, headY + 22);
                gfx.lineTo(cx - headR + 2, headY + 22);
                gfx.lineTo(cx - headR + 1, headY);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                // Right flowing side
                gfx.beginPath();
                gfx.moveTo(cx + headR, headY - 4);
                gfx.lineTo(cx + headR + 3, headY - 2);
                gfx.lineTo(cx + headR + 2, headY + 22);
                gfx.lineTo(cx + headR - 2, headY + 22);
                gfx.lineTo(cx + headR - 1, headY);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                break;
            }
            case 'buzz': {
                // Very short cap barely above head
                gfx.beginPath();
                gfx.arc(cx, headY, headR + 0.5, Math.PI + 0.2, -0.2, false);
                gfx.arc(cx, headY, headR - 4, -0.2, Math.PI + 0.2, true);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                break;
            }
        }
    }

    createTextures() {
        // Player BOY (waiter) - blue theme, neat hair
        const boyGfx = this.add.graphics();
        this.drawPerson(boyGfx, {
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
        boyGfx.generateTexture('player_boy', 48, 64);
        boyGfx.destroy();

        // Player GIRL (waitress) - pink theme, ponytail hair
        const girlGfx = this.add.graphics();
        this.drawPerson(girlGfx, {
            skinColor: 0xffcc99,
            hairColor: 0x884422,
            hairStyle: 'ponytail',
            shirtColor: 0xdd5599,
            pantsColor: 0xaa3377,
            shoeColor: 0x332222,
            eyeColor: 0x44aa88,
            apron: true,
            apronColor: 0xfff0f5,
            smile: true,
        });
        girlGfx.generateTexture('player_girl', 48, 64);
        girlGfx.destroy();

        // Default 'player' texture (will be overridden by selection)
        this.textures.addImage('player', this.textures.get('player_boy').getSourceImage());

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

        // Table — cute rounded rectangle with thick outline
        const tableGfx = this.add.graphics();
        // Table top fill
        tableGfx.fillStyle(COLORS.TABLE, 1);
        tableGfx.fillRoundedRect(4, 8, 60, 24, 6);
        // Cute tablecloth stripe
        tableGfx.fillStyle(0xffe0b2, 0.6);
        tableGfx.fillRoundedRect(8, 14, 52, 4, 2);
        // Table legs
        tableGfx.fillStyle(COLORS.TABLE, 1);
        tableGfx.fillRoundedRect(12, 30, 6, 14, 2);
        tableGfx.fillRoundedRect(50, 30, 6, 14, 2);
        // Outlines
        tableGfx.lineStyle(2.5, COLORS.INK, 0.9);
        tableGfx.strokeRoundedRect(4, 8, 60, 24, 6);
        tableGfx.strokeRoundedRect(12, 30, 6, 14, 2);
        tableGfx.strokeRoundedRect(50, 30, 6, 14, 2);
        tableGfx.generateTexture('table', 68, 48);
        tableGfx.destroy();

        // Chair — small rounded square with cushion fill
        const chairGfx = this.add.graphics();
        // Cushion
        chairGfx.fillStyle(COLORS.CHAIR, 1);
        chairGfx.fillRoundedRect(3, 6, 20, 14, 5);
        // Legs
        chairGfx.fillStyle(0x8d6e63, 1);
        chairGfx.fillRoundedRect(5, 18, 4, 8, 2);
        chairGfx.fillRoundedRect(17, 18, 4, 8, 2);
        // Outlines
        chairGfx.lineStyle(2, COLORS.INK, 0.85);
        chairGfx.strokeRoundedRect(3, 6, 20, 14, 5);
        chairGfx.strokeRoundedRect(5, 18, 4, 8, 2);
        chairGfx.strokeRoundedRect(17, 18, 4, 8, 2);
        chairGfx.generateTexture('chair', 26, 28);
        chairGfx.destroy();

        // Food plate — clean circle with inner ring
        const plateGfx = this.add.graphics();
        plateGfx.fillStyle(0xffffff, 1);
        plateGfx.fillCircle(12, 12, 11);
        plateGfx.lineStyle(2, COLORS.INK, 0.7);
        plateGfx.strokeCircle(12, 12, 11);
        // Inner ring
        plateGfx.lineStyle(1, COLORS.PENCIL, 0.4);
        plateGfx.strokeCircle(12, 12, 7);
        plateGfx.generateTexture('plate', 24, 24);
        plateGfx.destroy();

        // Order bubble — clean rounded rectangle with speech tail
        const bubbleGfx = this.add.graphics();
        // Fill
        bubbleGfx.fillStyle(0xffffff, 0.95);
        bubbleGfx.fillRoundedRect(1, 1, 38, 34, 8);
        // Outline
        bubbleGfx.lineStyle(2.5, COLORS.INK, 0.85);
        bubbleGfx.strokeRoundedRect(1, 1, 38, 34, 8);
        // Speech bubble tail (filled triangle)
        bubbleGfx.fillStyle(0xffffff, 0.95);
        bubbleGfx.beginPath();
        bubbleGfx.moveTo(12, 34);
        bubbleGfx.lineTo(8, 44);
        bubbleGfx.lineTo(20, 34);
        bubbleGfx.closePath();
        bubbleGfx.fillPath();
        // Tail outline
        bubbleGfx.lineStyle(2.5, COLORS.INK, 0.85);
        bubbleGfx.beginPath();
        bubbleGfx.moveTo(12, 34);
        bubbleGfx.lineTo(8, 44);
        bubbleGfx.lineTo(20, 34);
        bubbleGfx.strokePath();
        // Cover the tail-bubble seam with white
        bubbleGfx.fillStyle(0xffffff, 1);
        bubbleGfx.fillRect(13, 32, 6, 4);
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

        // Security guard texture — blue uniform, badge
        const secGfx = this.add.graphics();
        this.drawPerson(secGfx, {
            skinColor: 0xddbb99,
            hairColor: 0x222244,
            hairStyle: 'buzz',
            shirtColor: 0x2244aa,
            pantsColor: 0x1a2266,
            shoeColor: 0x111111,
            eyeColor: 0x224488,
            apron: false,
            smile: false,
        });
        // Badge on chest
        const scx = 24;
        secGfx.fillStyle(0xffcc00, 1);
        secGfx.beginPath();
        for (let i = 0; i < 5; i++) {
            const a = (i * 2 * Math.PI / 5) - Math.PI / 2;
            const ia = a + Math.PI / 5;
            if (i === 0) secGfx.moveTo(scx + Math.cos(a) * 4, 36 + Math.sin(a) * 4);
            else secGfx.lineTo(scx + Math.cos(a) * 4, 36 + Math.sin(a) * 4);
            secGfx.lineTo(scx + Math.cos(ia) * 2, 36 + Math.sin(ia) * 2);
        }
        secGfx.closePath();
        secGfx.fillPath();
        // Hat brim
        secGfx.fillStyle(0x1a2266, 1);
        secGfx.fillRect(scx - 16, 5, 32, 4);
        secGfx.generateTexture('security', 48, 64);
        secGfx.destroy();

        // Robber texture — dark chibi character with mask
        const robGfx = this.add.graphics();
        this.drawPerson(robGfx, {
            skinColor: 0xddbb99,
            hairColor: 0x222222,
            hairStyle: 'buzz',
            shirtColor: 0x222222,
            pantsColor: 0x333333,
            shoeColor: 0x111111,
            eyeColor: 0xcc2222,
            apron: false,
            smile: false,
        });
        // Draw mask over the face
        const cx = 24;
        const headY = 16;
        robGfx.fillStyle(0x222222, 0.85);
        robGfx.fillRect(cx - 14, headY - 2, 28, 10);
        // Evil red eye glow through mask
        robGfx.fillStyle(0xff2222, 0.9);
        robGfx.fillCircle(cx - 5, headY + 1, 3);
        robGfx.fillCircle(cx + 5, headY + 1, 3);
        // White eye glint
        robGfx.fillStyle(0xffffff, 0.8);
        robGfx.fillCircle(cx - 4, headY, 1);
        robGfx.fillCircle(cx + 6, headY, 1);
        robGfx.generateTexture('robber', 48, 64);
        robGfx.destroy();
    }
}

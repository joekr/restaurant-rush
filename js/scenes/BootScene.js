class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    create() {
        this.createTextures();
        this.scene.start('MenuScene');
    }

    // Helper: draw a cartoony person
    drawPerson(gfx, opts) {
        const cx = 24; // center x
        const w = 48;
        const h = 64;

        // Shadow under feet
        gfx.fillStyle(0x000000, 0.15);
        gfx.fillEllipse(cx, 60, 24, 6);

        // Legs (rounded capsules)
        gfx.fillStyle(opts.pantsColor, 1);
        gfx.fillRoundedRect(cx - 11, 44, 9, 16, 4); // left leg
        gfx.fillRoundedRect(cx + 2, 44, 9, 16, 4);  // right leg

        // Shoes (rounded)
        gfx.fillStyle(opts.shoeColor || 0x333333, 1);
        gfx.fillRoundedRect(cx - 13, 55, 12, 6, 3);
        gfx.fillRoundedRect(cx + 1, 55, 12, 6, 3);

        // Body (round/elliptical torso)
        gfx.fillStyle(opts.shirtColor, 1);
        gfx.fillEllipse(cx, 38, 28, 22);

        // Apron (if waiter)
        if (opts.apron) {
            gfx.fillStyle(opts.apronColor || 0xffffff, 1);
            gfx.fillEllipse(cx, 39, 22, 16);
            // Apron strings
            gfx.lineStyle(1.5, opts.apronColor || 0xffffff, 0.6);
            gfx.lineBetween(cx - 8, 32, cx - 14, 30);
            gfx.lineBetween(cx + 8, 32, cx + 14, 30);
        }

        // Arms (little round nubs)
        gfx.fillStyle(opts.skinColor, 1);
        gfx.fillCircle(cx - 15, 36, 5); // left arm
        gfx.fillCircle(cx + 15, 36, 5); // right arm

        // Neck
        gfx.fillStyle(opts.skinColor, 1);
        gfx.fillRect(cx - 4, 20, 8, 10);

        // Head (big round head!)
        gfx.fillStyle(opts.skinColor, 1);
        gfx.fillCircle(cx, 14, 14);

        // Outline for head
        gfx.lineStyle(1.5, 0x000000, 0.2);
        gfx.strokeCircle(cx, 14, 14);

        // Eyes
        gfx.fillStyle(0xffffff, 1);
        gfx.fillCircle(cx - 5, 12, 4); // left eye white
        gfx.fillCircle(cx + 5, 12, 4); // right eye white
        gfx.fillStyle(opts.eyeColor || 0x222222, 1);
        gfx.fillCircle(cx - 4, 12, 2.5); // left pupil
        gfx.fillCircle(cx + 6, 12, 2.5); // right pupil
        // Eye shine
        gfx.fillStyle(0xffffff, 0.8);
        gfx.fillCircle(cx - 3, 11, 1);
        gfx.fillCircle(cx + 7, 11, 1);

        // Mouth
        gfx.lineStyle(1.5, 0x000000, 0.5);
        if (opts.smile) {
            // Happy smile arc
            gfx.beginPath();
            gfx.arc(cx, 17, 5, 0.2, Math.PI - 0.2, false);
            gfx.strokePath();
        } else {
            // Neutral small line
            gfx.lineBetween(cx - 3, 19, cx + 3, 19);
        }

        // Blush cheeks
        gfx.fillStyle(0xff8888, 0.25);
        gfx.fillCircle(cx - 9, 17, 3);
        gfx.fillCircle(cx + 9, 17, 3);

        // Hair
        this.drawHair(gfx, cx, opts.hairStyle, opts.hairColor);
    }

    drawHair(gfx, cx, style, color) {
        gfx.fillStyle(color, 1);

        switch (style) {
            case 'neat':
                // Short neat hair on top
                gfx.fillRoundedRect(cx - 14, 1, 28, 14, { tl: 12, tr: 12, bl: 0, br: 0 });
                // Side part line
                gfx.lineStyle(1, 0x000000, 0.15);
                gfx.lineBetween(cx - 4, 2, cx - 6, 10);
                break;

            case 'curly':
                // Big curly poof
                for (let i = 0; i < 7; i++) {
                    const angle = (i / 7) * Math.PI + 0.1;
                    const bx = cx + Math.cos(angle) * 12;
                    const by = 8 - Math.sin(angle) * 10;
                    gfx.fillCircle(bx, by, 6);
                }
                break;

            case 'spiky':
                // Spiky fun hair
                gfx.fillTriangle(cx - 12, 8, cx - 8, -6, cx - 2, 6);
                gfx.fillTriangle(cx - 4, 6, cx, -8, cx + 4, 4);
                gfx.fillTriangle(cx + 2, 6, cx + 8, -5, cx + 12, 8);
                gfx.fillRoundedRect(cx - 13, 4, 26, 10, 4);
                break;

            case 'ponytail':
                // Hair on top + ponytail
                gfx.fillRoundedRect(cx - 13, 1, 26, 12, { tl: 10, tr: 10, bl: 0, br: 0 });
                // Ponytail hanging down
                gfx.fillRoundedRect(cx + 10, 4, 8, 18, 4);
                gfx.fillCircle(cx + 14, 22, 4);
                break;

            case 'bun':
                // Hair on top + bun
                gfx.fillRoundedRect(cx - 13, 1, 26, 12, { tl: 10, tr: 10, bl: 0, br: 0 });
                gfx.fillCircle(cx, -2, 7);
                break;

            case 'mohawk':
                // Tall mohawk strip
                gfx.fillRoundedRect(cx - 4, -8, 8, 16, 3);
                gfx.fillRoundedRect(cx - 12, 4, 24, 8, 4);
                break;

            case 'long':
                // Long flowing hair
                gfx.fillRoundedRect(cx - 14, 1, 28, 12, { tl: 12, tr: 12, bl: 0, br: 0 });
                gfx.fillRoundedRect(cx - 16, 6, 8, 26, 3);
                gfx.fillRoundedRect(cx + 8, 6, 8, 26, 3);
                break;

            case 'buzz':
                // Very short buzz cut
                gfx.fillRoundedRect(cx - 13, 2, 26, 10, { tl: 10, tr: 10, bl: 2, br: 2 });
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
                smile: i % 3 === 0, // some smile, some neutral
            });
            custGfx.generateTexture(`customer${i}`, 48, 64);
            custGfx.destroy();
        }
        // Keep a default 'customer' texture too (first variant)
        this.textures.addImage('customer', this.textures.get('customer0').getSourceImage());

        // Table (cartoony with tablecloth and shadow)
        const tableGfx = this.add.graphics();
        // Table shadow
        tableGfx.fillStyle(0x000000, 0.12);
        tableGfx.fillEllipse(34, 40, 62, 18);
        // Table legs
        tableGfx.fillStyle(0x6b3a1a, 1);
        tableGfx.fillRoundedRect(10, 28, 6, 16, 2);
        tableGfx.fillRoundedRect(52, 28, 6, 16, 2);
        // Table top (rounded, thick)
        tableGfx.fillStyle(COLORS.TABLE, 1);
        tableGfx.fillRoundedRect(2, 8, 64, 26, 10);
        // Tablecloth highlight
        tableGfx.fillStyle(0xffffff, 0.15);
        tableGfx.fillRoundedRect(6, 10, 56, 10, 6);
        // Thick outline
        tableGfx.lineStyle(2.5, 0x000000, 0.25);
        tableGfx.strokeRoundedRect(2, 8, 64, 26, 10);
        tableGfx.generateTexture('table', 68, 48);
        tableGfx.destroy();

        // Chair (cartoony, cushioned)
        const chairGfx = this.add.graphics();
        // Chair legs
        chairGfx.fillStyle(0x5a3520, 1);
        chairGfx.fillRect(4, 18, 3, 8);
        chairGfx.fillRect(19, 18, 3, 8);
        // Chair seat (cushion)
        chairGfx.fillStyle(0xcc4444, 1);
        chairGfx.fillRoundedRect(2, 6, 22, 16, 6);
        // Cushion highlight
        chairGfx.fillStyle(0xffffff, 0.2);
        chairGfx.fillRoundedRect(5, 8, 16, 6, 4);
        // Outline
        chairGfx.lineStyle(2, 0x000000, 0.2);
        chairGfx.strokeRoundedRect(2, 6, 22, 16, 6);
        chairGfx.generateTexture('chair', 26, 28);
        chairGfx.destroy();

        // Food plate
        const plateGfx = this.add.graphics();
        plateGfx.fillStyle(0xffffff, 1);
        plateGfx.fillCircle(12, 12, 12);
        plateGfx.lineStyle(1, 0xcccccc, 1);
        plateGfx.strokeCircle(12, 12, 12);
        plateGfx.generateTexture('plate', 24, 24);
        plateGfx.destroy();

        // Order bubble
        const bubbleGfx = this.add.graphics();
        bubbleGfx.fillStyle(0xffffff, 1);
        bubbleGfx.fillRoundedRect(0, 0, 40, 36, 8);
        bubbleGfx.lineStyle(2, 0x333333, 1);
        bubbleGfx.strokeRoundedRect(0, 0, 40, 36, 8);
        bubbleGfx.fillStyle(0xffffff, 1);
        bubbleGfx.fillTriangle(12, 36, 20, 36, 10, 44);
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

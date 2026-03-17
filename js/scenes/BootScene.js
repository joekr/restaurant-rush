class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    create() {
        this.createTextures();
        this.scene.start('MenuScene');
    }

    drawAnimal(gfx, opts) {
        const cx = 24;
        const outline = 0x2a2020;
        const ow = 2;

        const bodyColor = opts.bodyColor;
        const bellyColor = opts.bellyColor || 0xfff5ee;
        const eyeColor = opts.eyeColor || 0x332211;

        // Layout constants
        const headY = 18;
        const headR = 12;
        const bodyY = 40;
        const bodyRx = 10;
        const bodyRy = 12;
        const footY = 56;

        // === Shadow under feet ===
        gfx.fillStyle(0x000000, 0.1);
        gfx.fillEllipse(cx, footY + 3, 22, 5);

        // === Tail (drawn behind body for most animals) ===
        this._drawTailBehind(gfx, opts, cx, bodyY, bodyColor, outline, ow);

        // === Feet / Legs ===
        gfx.fillStyle(bodyColor, 1);
        gfx.fillEllipse(cx - 6, footY, 6, 4);
        gfx.fillEllipse(cx + 6, footY, 6, 4);
        gfx.lineStyle(ow * 0.7, outline, 0.5);
        gfx.strokeEllipse(cx - 6, footY, 6, 4);
        gfx.strokeEllipse(cx + 6, footY, 6, 4);

        // === Body ===
        if (opts.animalType === 'penguin') {
            // Penguin: oval body IS the head, drawn as one unit
            gfx.fillStyle(bodyColor, 1);
            gfx.fillEllipse(cx, 32, 22, 30);
            gfx.lineStyle(ow, outline, 0.6);
            gfx.strokeEllipse(cx, 32, 22, 30);
            // White belly
            gfx.fillStyle(bellyColor, 1);
            gfx.fillEllipse(cx, 35, 14, 22);
            // Flippers
            gfx.fillStyle(bodyColor, 1);
            gfx.beginPath();
            gfx.moveTo(cx - 11, 24);
            gfx.lineTo(cx - 16, 36);
            gfx.lineTo(cx - 14, 40);
            gfx.lineTo(cx - 11, 36);
            gfx.closePath();
            gfx.fillPath();
            gfx.lineStyle(ow * 0.7, outline, 0.5);
            gfx.strokePath();
            gfx.fillStyle(bodyColor, 1);
            gfx.beginPath();
            gfx.moveTo(cx + 11, 24);
            gfx.lineTo(cx + 16, 36);
            gfx.lineTo(cx + 14, 40);
            gfx.lineTo(cx + 11, 36);
            gfx.closePath();
            gfx.fillPath();
            gfx.lineStyle(ow * 0.7, outline, 0.5);
            gfx.strokePath();
            // Eyes
            this._drawEyes(gfx, cx, 24, 5, eyeColor, outline, ow);
            // Beak
            gfx.fillStyle(0xffaa33, 1);
            gfx.fillTriangle(cx - 3, 30, cx + 3, 30, cx, 34);
            gfx.lineStyle(ow * 0.7, outline, 0.4);
            gfx.beginPath();
            gfx.moveTo(cx - 3, 30);
            gfx.lineTo(cx + 3, 30);
            gfx.lineTo(cx, 34);
            gfx.closePath();
            gfx.strokePath();
            // Apron
            if (opts.apron) {
                this._drawApron(gfx, cx, 32, opts.apronColor, outline);
            }
            return;
        }

        // Normal body for non-penguin animals
        gfx.fillStyle(bodyColor, 1);
        gfx.fillEllipse(cx, bodyY, bodyRx * 2, bodyRy * 2);
        gfx.lineStyle(ow, outline, 0.6);
        gfx.strokeEllipse(cx, bodyY, bodyRx * 2, bodyRy * 2);

        // Belly on body
        gfx.fillStyle(bellyColor, 0.7);
        gfx.fillEllipse(cx, bodyY + 1, bodyRx * 1.2, bodyRy * 1.2);

        // === Apron ===
        if (opts.apron) {
            this._drawApron(gfx, cx, bodyY, opts.apronColor, outline);
        }

        // === Wing shapes for owl and chicken ===
        if (opts.animalType === 'owl') {
            gfx.fillStyle(bodyColor, 1);
            // Left wing
            gfx.beginPath();
            gfx.moveTo(cx - bodyRx, bodyY - 6);
            gfx.lineTo(cx - bodyRx - 5, bodyY + 2);
            gfx.lineTo(cx - bodyRx - 3, bodyY + 10);
            gfx.lineTo(cx - bodyRx + 2, bodyY + 8);
            gfx.closePath();
            gfx.fillPath();
            gfx.lineStyle(ow * 0.7, outline, 0.4);
            gfx.strokePath();
            // Right wing
            gfx.fillStyle(bodyColor, 1);
            gfx.beginPath();
            gfx.moveTo(cx + bodyRx, bodyY - 6);
            gfx.lineTo(cx + bodyRx + 5, bodyY + 2);
            gfx.lineTo(cx + bodyRx + 3, bodyY + 10);
            gfx.lineTo(cx + bodyRx - 2, bodyY + 8);
            gfx.closePath();
            gfx.fillPath();
            gfx.lineStyle(ow * 0.7, outline, 0.4);
            gfx.strokePath();
        }
        if (opts.animalType === 'chicken') {
            gfx.fillStyle(bodyColor, 1);
            // Small wing bump left
            gfx.fillEllipse(cx - bodyRx + 1, bodyY, 6, 8);
            gfx.lineStyle(ow * 0.6, outline, 0.3);
            gfx.strokeEllipse(cx - bodyRx + 1, bodyY, 6, 8);
        }

        // === Head ===
        this._drawHead(gfx, opts, cx, headY, headR, bodyColor, bellyColor, eyeColor, outline, ow);
    }

    _drawApron(gfx, cx, bodyY, apronColor, outline) {
        gfx.fillStyle(apronColor || 0xffffff, 0.9);
        gfx.fillRoundedRect(cx - 7, bodyY - 6, 14, 14, 3);
        gfx.lineStyle(1, outline, 0.3);
        gfx.strokeRoundedRect(cx - 7, bodyY - 6, 14, 14, 3);
        // Apron ties
        gfx.lineStyle(1.2, outline, 0.25);
        gfx.lineBetween(cx - 7, bodyY - 4, cx - 12, bodyY - 6);
        gfx.lineBetween(cx + 7, bodyY - 4, cx + 12, bodyY - 6);
    }

    _drawTailBehind(gfx, opts, cx, bodyY, bodyColor, outline, ow) {
        switch (opts.animalType) {
            case 'cat': {
                // Long curving tail to the right
                gfx.lineStyle(3, bodyColor, 1);
                gfx.beginPath();
                gfx.moveTo(cx + 8, bodyY + 4);
                gfx.lineTo(cx + 14, bodyY);
                gfx.lineTo(cx + 18, bodyY - 6);
                gfx.lineTo(cx + 20, bodyY - 10);
                gfx.lineTo(cx + 18, bodyY - 12);
                gfx.strokePath();
                gfx.lineStyle(ow * 0.6, outline, 0.4);
                gfx.beginPath();
                gfx.moveTo(cx + 8, bodyY + 4);
                gfx.lineTo(cx + 14, bodyY);
                gfx.lineTo(cx + 18, bodyY - 6);
                gfx.lineTo(cx + 20, bodyY - 10);
                gfx.lineTo(cx + 18, bodyY - 12);
                gfx.strokePath();
                break;
            }
            case 'dog': {
                // Short upward tail
                gfx.lineStyle(3.5, bodyColor, 1);
                gfx.beginPath();
                gfx.moveTo(cx + 8, bodyY + 2);
                gfx.lineTo(cx + 12, bodyY - 4);
                gfx.lineTo(cx + 14, bodyY - 8);
                gfx.strokePath();
                gfx.lineStyle(ow * 0.6, outline, 0.4);
                gfx.beginPath();
                gfx.moveTo(cx + 8, bodyY + 2);
                gfx.lineTo(cx + 12, bodyY - 4);
                gfx.lineTo(cx + 14, bodyY - 8);
                gfx.strokePath();
                break;
            }
            case 'bunny': {
                // Round puffy tail
                gfx.fillStyle(0xffffff, 1);
                gfx.fillCircle(cx + 10, bodyY + 2, 4);
                gfx.lineStyle(ow * 0.6, outline, 0.3);
                gfx.strokeCircle(cx + 10, bodyY + 2, 4);
                break;
            }
            case 'fox': {
                // Bushy tail
                gfx.fillStyle(bodyColor, 1);
                gfx.beginPath();
                gfx.moveTo(cx + 8, bodyY + 4);
                gfx.lineTo(cx + 16, bodyY - 2);
                gfx.lineTo(cx + 20, bodyY - 8);
                gfx.lineTo(cx + 22, bodyY - 10);
                gfx.lineTo(cx + 20, bodyY - 4);
                gfx.lineTo(cx + 18, bodyY);
                gfx.lineTo(cx + 14, bodyY + 4);
                gfx.closePath();
                gfx.fillPath();
                // White tip
                gfx.fillStyle(0xffffff, 1);
                gfx.fillCircle(cx + 21, bodyY - 9, 3);
                gfx.lineStyle(ow * 0.6, outline, 0.4);
                gfx.beginPath();
                gfx.moveTo(cx + 8, bodyY + 4);
                gfx.lineTo(cx + 16, bodyY - 2);
                gfx.lineTo(cx + 20, bodyY - 8);
                gfx.lineTo(cx + 22, bodyY - 10);
                gfx.lineTo(cx + 20, bodyY - 4);
                gfx.lineTo(cx + 18, bodyY);
                gfx.lineTo(cx + 14, bodyY + 4);
                gfx.closePath();
                gfx.strokePath();
                break;
            }
            case 'pig': {
                // Curly tail
                gfx.lineStyle(2.5, 0xffaaaa, 1);
                gfx.beginPath();
                gfx.moveTo(cx + 9, bodyY);
                gfx.lineTo(cx + 13, bodyY - 3);
                gfx.strokePath();
                gfx.beginPath();
                gfx.arc(cx + 14, bodyY - 6, 3, Math.PI * 0.5, Math.PI * 2.2, false);
                gfx.strokePath();
                break;
            }
            case 'mouse': {
                // Long thin tail
                gfx.lineStyle(1.5, 0xffaaaa, 1);
                gfx.beginPath();
                gfx.moveTo(cx + 8, bodyY + 4);
                gfx.lineTo(cx + 14, bodyY + 8);
                gfx.lineTo(cx + 20, bodyY + 4);
                gfx.lineTo(cx + 22, bodyY);
                gfx.strokePath();
                break;
            }
            default:
                break;
        }
    }

    _drawEyes(gfx, cx, eyeY, spacing, eyeColor, outline, ow) {
        // Eye whites
        gfx.fillStyle(0xffffff, 1);
        gfx.fillCircle(cx - spacing, eyeY, 3.5);
        gfx.fillCircle(cx + spacing, eyeY, 3.5);
        // Iris
        gfx.fillStyle(eyeColor, 1);
        gfx.fillCircle(cx - spacing + 0.3, eyeY + 0.3, 2);
        gfx.fillCircle(cx + spacing + 0.3, eyeY + 0.3, 2);
        // Pupil
        gfx.fillStyle(0x111111, 1);
        gfx.fillCircle(cx - spacing + 0.3, eyeY + 0.4, 1);
        gfx.fillCircle(cx + spacing + 0.3, eyeY + 0.4, 1);
        // Highlight
        gfx.fillStyle(0xffffff, 0.9);
        gfx.fillCircle(cx - spacing - 0.8, eyeY - 0.8, 0.9);
        gfx.fillCircle(cx + spacing - 0.8, eyeY - 0.8, 0.9);
        // Eye outline
        gfx.lineStyle(ow * 0.7, outline, 0.5);
        gfx.strokeCircle(cx - spacing, eyeY, 3.5);
        gfx.strokeCircle(cx + spacing, eyeY, 3.5);
    }

    _drawBigEyes(gfx, cx, eyeY, spacing, eyeColor, outline, ow) {
        // Larger eyes for frog/owl
        gfx.fillStyle(0xffffff, 1);
        gfx.fillCircle(cx - spacing, eyeY, 5);
        gfx.fillCircle(cx + spacing, eyeY, 5);
        gfx.fillStyle(eyeColor, 1);
        gfx.fillCircle(cx - spacing + 0.3, eyeY + 0.3, 3);
        gfx.fillCircle(cx + spacing + 0.3, eyeY + 0.3, 3);
        gfx.fillStyle(0x111111, 1);
        gfx.fillCircle(cx - spacing + 0.5, eyeY + 0.5, 1.5);
        gfx.fillCircle(cx + spacing + 0.5, eyeY + 0.5, 1.5);
        gfx.fillStyle(0xffffff, 0.9);
        gfx.fillCircle(cx - spacing - 1, eyeY - 1, 1.2);
        gfx.fillCircle(cx + spacing - 1, eyeY - 1, 1.2);
        gfx.lineStyle(ow * 0.7, outline, 0.5);
        gfx.strokeCircle(cx - spacing, eyeY, 5);
        gfx.strokeCircle(cx + spacing, eyeY, 5);
    }

    _drawSmile(gfx, cx, mouthY, outline) {
        gfx.lineStyle(1.5, outline, 0.5);
        gfx.beginPath();
        gfx.arc(cx, mouthY - 1, 3, 0.2, Math.PI - 0.2, false);
        gfx.strokePath();
    }

    _drawNeutralMouth(gfx, cx, mouthY, outline) {
        gfx.lineStyle(1.3, outline, 0.4);
        gfx.lineBetween(cx - 2, mouthY, cx + 2, mouthY);
    }

    _drawHead(gfx, opts, cx, headY, headR, bodyColor, bellyColor, eyeColor, outline, ow) {
        const smile = opts.smile;
        const eyeY = headY + 1;
        const mouthY = headY + 7;

        switch (opts.animalType) {
            case 'cat': {
                // Round head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                // Pointed ears
                gfx.fillStyle(bodyColor, 1);
                gfx.fillTriangle(cx - 10, headY - 7, cx - 4, headY - 14, cx - 2, headY - 5);
                gfx.fillTriangle(cx + 10, headY - 7, cx + 4, headY - 14, cx + 2, headY - 5);
                gfx.lineStyle(ow * 0.8, outline, 0.5);
                gfx.beginPath();
                gfx.moveTo(cx - 10, headY - 7);
                gfx.lineTo(cx - 4, headY - 14);
                gfx.lineTo(cx - 2, headY - 5);
                gfx.strokePath();
                gfx.beginPath();
                gfx.moveTo(cx + 10, headY - 7);
                gfx.lineTo(cx + 4, headY - 14);
                gfx.lineTo(cx + 2, headY - 5);
                gfx.strokePath();
                // Inner ear pink
                gfx.fillStyle(0xffaaaa, 0.6);
                gfx.fillTriangle(cx - 8, headY - 8, cx - 4.5, headY - 12, cx - 3, headY - 6);
                gfx.fillTriangle(cx + 8, headY - 8, cx + 4.5, headY - 12, cx + 3, headY - 6);
                // Eyes
                this._drawEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                // Triangle nose
                gfx.fillStyle(0xffaaaa, 1);
                gfx.fillTriangle(cx - 2, headY + 3, cx + 2, headY + 3, cx, headY + 5);
                // Whiskers
                gfx.lineStyle(0.8, outline, 0.35);
                gfx.lineBetween(cx - 3, headY + 4, cx - 14, headY + 1);
                gfx.lineBetween(cx - 3, headY + 5, cx - 14, headY + 4);
                gfx.lineBetween(cx - 3, headY + 6, cx - 14, headY + 7);
                gfx.lineBetween(cx + 3, headY + 4, cx + 14, headY + 1);
                gfx.lineBetween(cx + 3, headY + 5, cx + 14, headY + 4);
                gfx.lineBetween(cx + 3, headY + 6, cx + 14, headY + 7);
                // Mouth
                if (smile) this._drawSmile(gfx, cx, mouthY, outline);
                else this._drawNeutralMouth(gfx, cx, mouthY, outline);
                break;
            }
            case 'dog': {
                // Round head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                // Floppy ears hanging down sides
                gfx.fillStyle(bodyColor, 1);
                gfx.fillEllipse(cx - headR + 1, headY + 4, 8, 14);
                gfx.fillEllipse(cx + headR - 1, headY + 4, 8, 14);
                gfx.lineStyle(ow * 0.8, outline, 0.4);
                gfx.strokeEllipse(cx - headR + 1, headY + 4, 8, 14);
                gfx.strokeEllipse(cx + headR - 1, headY + 4, 8, 14);
                // Eyes
                this._drawEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                // Round nose
                gfx.fillStyle(0x222222, 1);
                gfx.fillCircle(cx, headY + 4, 2.5);
                // Tongue if smile
                if (smile) {
                    gfx.fillStyle(0xff7777, 1);
                    gfx.fillEllipse(cx, mouthY + 2, 4, 5);
                    gfx.lineStyle(ow * 0.5, outline, 0.3);
                    gfx.strokeEllipse(cx, mouthY + 2, 4, 5);
                    gfx.lineStyle(0.8, outline, 0.3);
                    gfx.lineBetween(cx, mouthY, cx, mouthY + 4);
                } else {
                    this._drawNeutralMouth(gfx, cx, mouthY, outline);
                }
                break;
            }
            case 'bunny': {
                // Round head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                // Very tall upright ears
                gfx.fillStyle(bodyColor, 1);
                gfx.fillEllipse(cx - 5, headY - 20, 7, 16);
                gfx.fillEllipse(cx + 5, headY - 20, 7, 16);
                gfx.lineStyle(ow * 0.8, outline, 0.5);
                gfx.strokeEllipse(cx - 5, headY - 20, 7, 16);
                gfx.strokeEllipse(cx + 5, headY - 20, 7, 16);
                // Pink inner ears
                gfx.fillStyle(0xffaaaa, 0.6);
                gfx.fillEllipse(cx - 5, headY - 20, 4, 12);
                gfx.fillEllipse(cx + 5, headY - 20, 4, 12);
                // Eyes
                this._drawEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                // Small pink nose
                gfx.fillStyle(0xffaaaa, 1);
                gfx.fillCircle(cx, headY + 4, 2);
                // Mouth
                if (smile) this._drawSmile(gfx, cx, mouthY, outline);
                else this._drawNeutralMouth(gfx, cx, mouthY, outline);
                break;
            }
            case 'bear': {
                // Round head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                // Small round ears on top
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx - 9, headY - 9, 5);
                gfx.fillCircle(cx + 9, headY - 9, 5);
                gfx.lineStyle(ow * 0.8, outline, 0.5);
                gfx.strokeCircle(cx - 9, headY - 9, 5);
                gfx.strokeCircle(cx + 9, headY - 9, 5);
                // Inner ear
                gfx.fillStyle(bellyColor, 0.5);
                gfx.fillCircle(cx - 9, headY - 9, 3);
                gfx.fillCircle(cx + 9, headY - 9, 3);
                // Snout/muzzle area
                gfx.fillStyle(bellyColor, 0.8);
                gfx.fillEllipse(cx, headY + 3, 10, 8);
                // Eyes
                this._drawEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                // Nose
                gfx.fillStyle(0x222222, 1);
                gfx.fillEllipse(cx, headY + 2, 4, 3);
                // Mouth
                if (smile) this._drawSmile(gfx, cx, mouthY, outline);
                else this._drawNeutralMouth(gfx, cx, mouthY, outline);
                break;
            }
            case 'fox': {
                // Round head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                // Pointed ears
                gfx.fillStyle(bodyColor, 1);
                gfx.fillTriangle(cx - 10, headY - 6, cx - 5, headY - 16, cx - 2, headY - 5);
                gfx.fillTriangle(cx + 10, headY - 6, cx + 5, headY - 16, cx + 2, headY - 5);
                gfx.lineStyle(ow * 0.8, outline, 0.5);
                gfx.beginPath();
                gfx.moveTo(cx - 10, headY - 6);
                gfx.lineTo(cx - 5, headY - 16);
                gfx.lineTo(cx - 2, headY - 5);
                gfx.strokePath();
                gfx.beginPath();
                gfx.moveTo(cx + 10, headY - 6);
                gfx.lineTo(cx + 5, headY - 16);
                gfx.lineTo(cx + 2, headY - 5);
                gfx.strokePath();
                // White cheeks / snout area
                gfx.fillStyle(0xffffff, 0.8);
                gfx.fillEllipse(cx, headY + 3, 10, 8);
                // Eyes
                this._drawEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                // Pointed nose
                gfx.fillStyle(0x222222, 1);
                gfx.fillCircle(cx, headY + 4, 2);
                // Mouth
                if (smile) this._drawSmile(gfx, cx, mouthY, outline);
                else this._drawNeutralMouth(gfx, cx, mouthY, outline);
                break;
            }
            case 'panda': {
                // White head
                gfx.fillStyle(0xffffff, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                // Black round ears
                gfx.fillStyle(0x111111, 1);
                gfx.fillCircle(cx - 9, headY - 9, 5);
                gfx.fillCircle(cx + 9, headY - 9, 5);
                gfx.lineStyle(ow * 0.8, outline, 0.5);
                gfx.strokeCircle(cx - 9, headY - 9, 5);
                gfx.strokeCircle(cx + 9, headY - 9, 5);
                // Black eye patches
                gfx.fillStyle(0x111111, 1);
                gfx.fillEllipse(cx - 5, eyeY, 7, 6);
                gfx.fillEllipse(cx + 5, eyeY, 7, 6);
                // Eyes on top of patches
                this._drawEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                // Nose
                gfx.fillStyle(0x222222, 1);
                gfx.fillEllipse(cx, headY + 3, 4, 3);
                // Mouth
                if (smile) this._drawSmile(gfx, cx, mouthY, outline);
                else this._drawNeutralMouth(gfx, cx, mouthY, outline);
                break;
            }
            case 'frog': {
                // Wide round green head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillEllipse(cx, headY, headR * 2.2, headR * 1.8);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeEllipse(cx, headY, headR * 2.2, headR * 1.8);
                // Big round eyes on top of head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx - 7, headY - 9, 6);
                gfx.fillCircle(cx + 7, headY - 9, 6);
                gfx.lineStyle(ow * 0.7, outline, 0.4);
                gfx.strokeCircle(cx - 7, headY - 9, 6);
                gfx.strokeCircle(cx + 7, headY - 9, 6);
                // Actual eyes inside the bumps
                this._drawBigEyes(gfx, cx, headY - 9, 7, eyeColor, outline, ow);
                // Wide mouth
                if (smile) {
                    gfx.lineStyle(1.8, outline, 0.5);
                    gfx.beginPath();
                    gfx.arc(cx, headY + 3, 7, 0.15, Math.PI - 0.15, false);
                    gfx.strokePath();
                } else {
                    gfx.lineStyle(1.5, outline, 0.4);
                    gfx.lineBetween(cx - 6, headY + 5, cx + 6, headY + 5);
                }
                // Nostrils
                gfx.fillStyle(outline, 0.4);
                gfx.fillCircle(cx - 3, headY + 1, 1);
                gfx.fillCircle(cx + 3, headY + 1, 1);
                break;
            }
            case 'owl': {
                // Round head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                // Ear tufts
                gfx.fillStyle(bodyColor, 1);
                gfx.fillTriangle(cx - 10, headY - 6, cx - 7, headY - 16, cx - 3, headY - 6);
                gfx.fillTriangle(cx + 10, headY - 6, cx + 7, headY - 16, cx + 3, headY - 6);
                gfx.lineStyle(ow * 0.7, outline, 0.4);
                gfx.beginPath();
                gfx.moveTo(cx - 10, headY - 6);
                gfx.lineTo(cx - 7, headY - 16);
                gfx.lineTo(cx - 3, headY - 6);
                gfx.strokePath();
                gfx.beginPath();
                gfx.moveTo(cx + 10, headY - 6);
                gfx.lineTo(cx + 7, headY - 16);
                gfx.lineTo(cx + 3, headY - 6);
                gfx.strokePath();
                // Facial disc
                gfx.fillStyle(bellyColor, 0.5);
                gfx.fillCircle(cx, headY + 1, headR - 2);
                // Big round eyes
                this._drawBigEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                // Small beak triangle
                gfx.fillStyle(0xffaa33, 1);
                gfx.fillTriangle(cx - 2, headY + 3, cx + 2, headY + 3, cx, headY + 6);
                gfx.lineStyle(ow * 0.5, outline, 0.3);
                gfx.beginPath();
                gfx.moveTo(cx - 2, headY + 3);
                gfx.lineTo(cx + 2, headY + 3);
                gfx.lineTo(cx, headY + 6);
                gfx.closePath();
                gfx.strokePath();
                break;
            }
            case 'mouse': {
                // Round head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                // Very large round ears
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx - 10, headY - 10, 8);
                gfx.fillCircle(cx + 10, headY - 10, 8);
                gfx.lineStyle(ow * 0.8, outline, 0.5);
                gfx.strokeCircle(cx - 10, headY - 10, 8);
                gfx.strokeCircle(cx + 10, headY - 10, 8);
                // Pink inner ears
                gfx.fillStyle(0xffaaaa, 0.5);
                gfx.fillCircle(cx - 10, headY - 10, 5);
                gfx.fillCircle(cx + 10, headY - 10, 5);
                // Eyes
                this._drawEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                // Tiny pink nose
                gfx.fillStyle(0xffaaaa, 1);
                gfx.fillCircle(cx, headY + 4, 1.8);
                // Whiskers
                gfx.lineStyle(0.7, outline, 0.3);
                gfx.lineBetween(cx - 2, headY + 5, cx - 12, headY + 3);
                gfx.lineBetween(cx - 2, headY + 6, cx - 12, headY + 6);
                gfx.lineBetween(cx + 2, headY + 5, cx + 12, headY + 3);
                gfx.lineBetween(cx + 2, headY + 6, cx + 12, headY + 6);
                // Mouth
                if (smile) this._drawSmile(gfx, cx, mouthY, outline);
                else this._drawNeutralMouth(gfx, cx, mouthY, outline);
                break;
            }
            case 'pig': {
                // Pink round head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                // Floppy pig ears
                gfx.fillStyle(bodyColor, 1);
                gfx.fillEllipse(cx - 9, headY - 8, 8, 6);
                gfx.fillEllipse(cx + 9, headY - 8, 8, 6);
                gfx.lineStyle(ow * 0.7, outline, 0.4);
                gfx.strokeEllipse(cx - 9, headY - 8, 8, 6);
                gfx.strokeEllipse(cx + 9, headY - 8, 8, 6);
                // Eyes
                this._drawEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                // Big round snout
                gfx.fillStyle(0xffbbaa, 1);
                gfx.fillEllipse(cx, headY + 4, 10, 7);
                gfx.lineStyle(ow * 0.7, outline, 0.4);
                gfx.strokeEllipse(cx, headY + 4, 10, 7);
                // Nostrils
                gfx.fillStyle(0xdd8877, 1);
                gfx.fillEllipse(cx - 2.5, headY + 4, 2.5, 2);
                gfx.fillEllipse(cx + 2.5, headY + 4, 2.5, 2);
                // Mouth
                if (smile) this._drawSmile(gfx, cx, mouthY + 1, outline);
                else this._drawNeutralMouth(gfx, cx, mouthY + 1, outline);
                break;
            }
            case 'chicken': {
                // Round head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                // Red comb on top
                gfx.fillStyle(0xdd3333, 1);
                gfx.fillCircle(cx - 3, headY - headR + 1, 3);
                gfx.fillCircle(cx, headY - headR - 1, 3.5);
                gfx.fillCircle(cx + 3, headY - headR + 1, 3);
                gfx.lineStyle(ow * 0.6, outline, 0.3);
                gfx.strokeCircle(cx - 3, headY - headR + 1, 3);
                gfx.strokeCircle(cx, headY - headR - 1, 3.5);
                gfx.strokeCircle(cx + 3, headY - headR + 1, 3);
                // Eyes
                this._drawEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                // Beak
                gfx.fillStyle(0xffaa33, 1);
                gfx.fillTriangle(cx - 3, headY + 2, cx + 3, headY + 2, cx, headY + 7);
                gfx.lineStyle(ow * 0.6, outline, 0.4);
                gfx.beginPath();
                gfx.moveTo(cx - 3, headY + 2);
                gfx.lineTo(cx + 3, headY + 2);
                gfx.lineTo(cx, headY + 7);
                gfx.closePath();
                gfx.strokePath();
                // Wattle
                gfx.fillStyle(0xdd3333, 1);
                gfx.fillEllipse(cx, headY + 8, 3, 4);
                break;
            }
            case 'monkey': {
                // Round brown head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                // Lighter face area
                gfx.fillStyle(bellyColor, 0.8);
                gfx.fillEllipse(cx, headY + 2, headR * 1.4, headR * 1.2);
                // Round ears on sides
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx - headR - 2, headY - 2, 5);
                gfx.fillCircle(cx + headR + 2, headY - 2, 5);
                gfx.lineStyle(ow * 0.7, outline, 0.5);
                gfx.strokeCircle(cx - headR - 2, headY - 2, 5);
                gfx.strokeCircle(cx + headR + 2, headY - 2, 5);
                // Inner ear
                gfx.fillStyle(bellyColor, 0.6);
                gfx.fillCircle(cx - headR - 2, headY - 2, 3);
                gfx.fillCircle(cx + headR + 2, headY - 2, 3);
                // Eyes
                this._drawEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                // Round snout/muzzle
                gfx.fillStyle(bellyColor, 0.5);
                gfx.fillEllipse(cx, headY + 5, 8, 5);
                // Nostrils
                gfx.fillStyle(outline, 0.4);
                gfx.fillCircle(cx - 2, headY + 5, 1);
                gfx.fillCircle(cx + 2, headY + 5, 1);
                // Mouth
                if (smile) this._drawSmile(gfx, cx, mouthY + 1, outline);
                else this._drawNeutralMouth(gfx, cx, mouthY + 1, outline);
                // Top hat if opts.topHat
                if (opts.topHat) {
                    const hatY = headY - headR - 2;
                    // Hat brim
                    gfx.fillStyle(0x111111, 1);
                    gfx.fillEllipse(cx, hatY + 2, 22, 5);
                    // Hat body
                    gfx.fillRoundedRect(cx - 7, hatY - 14, 14, 16, 2);
                    // Hat band
                    gfx.fillStyle(0xcc9900, 1);
                    gfx.fillRect(cx - 7, hatY - 2, 14, 3);
                    // Outline
                    gfx.lineStyle(1.5, outline, 0.5);
                    gfx.strokeEllipse(cx, hatY + 2, 22, 5);
                    gfx.strokeRoundedRect(cx - 7, hatY - 14, 14, 16, 2);
                }
                break;
            }
            case 'seal': {
                // Round head — slightly wider
                gfx.fillStyle(bodyColor, 1);
                gfx.fillEllipse(cx, headY, headR * 2.2, headR * 2);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeEllipse(cx, headY, headR * 2.2, headR * 2);
                // Lighter muzzle area
                gfx.fillStyle(bellyColor, 0.6);
                gfx.fillEllipse(cx, headY + 3, headR * 1.4, headR * 1);
                // Big round eyes — seals have big cute eyes
                this._drawBigEyes(gfx, cx, eyeY - 1, 6, eyeColor, outline, ow);
                // Round nose
                gfx.fillStyle(0x333333, 1);
                gfx.fillEllipse(cx, headY + 4, 5, 3.5);
                gfx.lineStyle(ow * 0.5, outline, 0.4);
                gfx.strokeEllipse(cx, headY + 4, 5, 3.5);
                // Whiskers — 3 each side
                gfx.lineStyle(1, outline, 0.3);
                gfx.lineBetween(cx - 6, headY + 3, cx - 16, headY);
                gfx.lineBetween(cx - 6, headY + 5, cx - 16, headY + 5);
                gfx.lineBetween(cx - 6, headY + 7, cx - 15, headY + 9);
                gfx.lineBetween(cx + 6, headY + 3, cx + 16, headY);
                gfx.lineBetween(cx + 6, headY + 5, cx + 16, headY + 5);
                gfx.lineBetween(cx + 6, headY + 7, cx + 15, headY + 9);
                // Mouth
                if (smile) this._drawSmile(gfx, cx, mouthY + 2, outline);
                else this._drawNeutralMouth(gfx, cx, mouthY + 2, outline);
                // Little flippers on sides of head (like ear-flippers)
                gfx.fillStyle(bodyColor, 1);
                gfx.beginPath();
                gfx.moveTo(cx - headR - 1, headY - 2);
                gfx.lineTo(cx - headR - 6, headY + 6);
                gfx.lineTo(cx - headR, headY + 4);
                gfx.closePath();
                gfx.fillPath();
                gfx.lineStyle(ow * 0.7, outline, 0.4);
                gfx.strokePath();
                gfx.fillStyle(bodyColor, 1);
                gfx.beginPath();
                gfx.moveTo(cx + headR + 1, headY - 2);
                gfx.lineTo(cx + headR + 6, headY + 6);
                gfx.lineTo(cx + headR, headY + 4);
                gfx.closePath();
                gfx.fillPath();
                gfx.strokePath();
                // Bow tie (boy) or bow (girl) — drawn based on opts.accessory
                if (opts.accessory === 'bowtie') {
                    // Bow tie at neck area
                    const bty = 30; // neck area (bodyY=40 minus bodyRy=12 + 2)
                    gfx.fillStyle(opts.accessoryColor || 0xcc2222, 1);
                    gfx.fillTriangle(cx - 7, bty, cx, bty - 4, cx, bty + 4);
                    gfx.fillTriangle(cx + 7, bty, cx, bty - 4, cx, bty + 4);
                    gfx.fillCircle(cx, bty, 2.5);
                    gfx.lineStyle(1, outline, 0.4);
                    gfx.beginPath();
                    gfx.moveTo(cx - 7, bty);
                    gfx.lineTo(cx, bty - 4);
                    gfx.lineTo(cx + 7, bty);
                    gfx.lineTo(cx, bty + 4);
                    gfx.closePath();
                    gfx.strokePath();
                } else if (opts.accessory === 'bow') {
                    // Hair bow on top-right of head
                    const bx = cx + 6;
                    const by = headY - headR + 2;
                    gfx.fillStyle(opts.accessoryColor || 0xff66aa, 1);
                    gfx.fillTriangle(bx - 8, by, bx, by - 3, bx, by + 3);
                    gfx.fillTriangle(bx + 8, by, bx, by - 3, bx, by + 3);
                    gfx.fillCircle(bx, by, 2.5);
                    gfx.lineStyle(1, outline, 0.4);
                    gfx.beginPath();
                    gfx.moveTo(bx - 8, by);
                    gfx.lineTo(bx, by - 3);
                    gfx.lineTo(bx + 8, by);
                    gfx.lineTo(bx, by + 3);
                    gfx.closePath();
                    gfx.strokePath();
                }
                break;
            }
            default: {
                // Fallback: generic round head
                gfx.fillStyle(bodyColor, 1);
                gfx.fillCircle(cx, headY, headR);
                gfx.lineStyle(ow, outline, 0.6);
                gfx.strokeCircle(cx, headY, headR);
                this._drawEyes(gfx, cx, eyeY, 5, eyeColor, outline, ow);
                if (smile) this._drawSmile(gfx, cx, mouthY, outline);
                else this._drawNeutralMouth(gfx, cx, mouthY, outline);
                break;
            }
        }
    }

    createTextures() {
        // Player BOY — orange tabby cat with blue apron
        const boyGfx = this.add.graphics();
        this.drawAnimal(boyGfx, {
            animalType: 'cat',
            bodyColor: 0xffaa55,
            bellyColor: 0xfff0dd,
            eyeColor: 0x44aa66,
            apron: true,
            apronColor: 0x5588dd,
            smile: true,
        });
        boyGfx.generateTexture('player_boy', 48, 64);
        boyGfx.destroy();

        // Player GIRL — cream bunny with pink apron
        const girlGfx = this.add.graphics();
        this.drawAnimal(girlGfx, {
            animalType: 'bunny',
            bodyColor: 0xeeddcc,
            bellyColor: 0xfff8f0,
            eyeColor: 0x8855aa,
            apron: true,
            apronColor: 0xffaacc,
            smile: true,
        });
        girlGfx.generateTexture('player_girl', 48, 64);
        girlGfx.destroy();

        // Seal boy — gray seal with red bow tie
        const sealBoyGfx = this.add.graphics();
        this.drawAnimal(sealBoyGfx, {
            animalType: 'seal',
            bodyColor: 0x8899aa,
            bellyColor: 0xccddee,
            eyeColor: 0x224466,
            apron: true,
            apronColor: 0xf0f0ff,
            smile: true,
            accessory: 'bowtie',
            accessoryColor: 0xcc2222,
        });
        sealBoyGfx.generateTexture('player_seal_boy', 48, 64);
        sealBoyGfx.destroy();

        // Seal girl — lighter seal with pink bow
        const sealGirlGfx = this.add.graphics();
        this.drawAnimal(sealGirlGfx, {
            animalType: 'seal',
            bodyColor: 0x99aabb,
            bellyColor: 0xddeeff,
            eyeColor: 0x226644,
            apron: true,
            apronColor: 0xfff0f5,
            smile: true,
            accessory: 'bow',
            accessoryColor: 0xff66aa,
        });
        sealGirlGfx.generateTexture('player_seal_girl', 48, 64);
        sealGirlGfx.destroy();

        // Default player
        this.textures.addImage('player', this.textures.get('player_boy').getSourceImage());

        // Customers — rotating through all 12 animal types
        const customerAnimalTypes = [
            'dog', 'bear', 'fox', 'panda', 'penguin', 'frog',
            'owl', 'mouse', 'pig', 'chicken', 'cat', 'bunny'
        ];
        const customerColors = [
            { bodyColor: 0xcc8844, bellyColor: 0xffeedd, eyeColor: 0x443322 },   // 0: brown dog
            { bodyColor: 0x8b6644, bellyColor: 0xddccaa, eyeColor: 0x332211 },   // 1: brown bear
            { bodyColor: 0xdd7733, bellyColor: 0xfff0dd, eyeColor: 0x886622 },   // 2: orange fox
            { bodyColor: 0x222222, bellyColor: 0xffffff, eyeColor: 0x332211 },   // 3: panda
            { bodyColor: 0x2a2a44, bellyColor: 0xffffff, eyeColor: 0x222222 },   // 4: dark blue penguin
            { bodyColor: 0x44aa44, bellyColor: 0xcceeaa, eyeColor: 0x886622 },   // 5: green frog
            { bodyColor: 0x8b6644, bellyColor: 0xeeddcc, eyeColor: 0xcc8800 },   // 6: brown owl
            { bodyColor: 0xaaaaaa, bellyColor: 0xeeeeee, eyeColor: 0x222222 },   // 7: grey mouse
            { bodyColor: 0xffaaaa, bellyColor: 0xffdddd, eyeColor: 0x443322 },   // 8: pink pig
            { bodyColor: 0xf5e6c8, bellyColor: 0xfff8ee, eyeColor: 0x443322 },   // 9: cream chicken
            { bodyColor: 0x888888, bellyColor: 0xdddddd, eyeColor: 0x44aa44 },   // 10: grey cat
            { bodyColor: 0xddbb88, bellyColor: 0xfff0dd, eyeColor: 0x774422 },   // 11: tan bunny
        ];

        const NUM_CUSTOMER_TYPES = 12;
        for (let i = 0; i < NUM_CUSTOMER_TYPES; i++) {
            const custGfx = this.add.graphics();
            this.drawAnimal(custGfx, {
                animalType: customerAnimalTypes[i],
                bodyColor: customerColors[i].bodyColor,
                bellyColor: customerColors[i].bellyColor,
                eyeColor: customerColors[i].eyeColor,
                apron: false,
                smile: i % 3 === 0,
            });
            custGfx.generateTexture(`customer${i}`, 48, 64);
            custGfx.destroy();
        }
        this.textures.addImage('customer', this.textures.get('customer0').getSourceImage());

        // Table — wood with realistic shading (kept as-is)
        const tableGfx = this.add.graphics();
        tableGfx.fillStyle(0x8b6b4a, 1);
        tableGfx.fillRoundedRect(4, 8, 60, 22, 4);
        tableGfx.fillStyle(0x9b7b5a, 0.5);
        tableGfx.fillRect(8, 12, 52, 3);
        tableGfx.fillRect(8, 18, 52, 2);
        tableGfx.fillStyle(0x6b5040, 1);
        tableGfx.fillRect(12, 28, 5, 14);
        tableGfx.fillRect(51, 28, 5, 14);
        tableGfx.lineStyle(1.5, 0x2a2020, 0.5);
        tableGfx.strokeRoundedRect(4, 8, 60, 22, 4);
        tableGfx.strokeRect(12, 28, 5, 14);
        tableGfx.strokeRect(51, 28, 5, 14);
        tableGfx.generateTexture('table', 68, 48);
        tableGfx.destroy();

        // Chair — simple wood chair (kept as-is)
        const chairGfx = this.add.graphics();
        chairGfx.fillStyle(0x7b5a40, 1);
        chairGfx.fillRoundedRect(3, 6, 20, 12, 3);
        chairGfx.fillStyle(0xcc8866, 0.5);
        chairGfx.fillRoundedRect(5, 7, 16, 8, 2);
        chairGfx.fillStyle(0x5a4030, 1);
        chairGfx.fillRect(5, 17, 3, 8);
        chairGfx.fillRect(18, 17, 3, 8);
        chairGfx.lineStyle(1.2, 0x2a2020, 0.4);
        chairGfx.strokeRoundedRect(3, 6, 20, 12, 3);
        chairGfx.generateTexture('chair', 26, 28);
        chairGfx.destroy();

        // Plate (kept as-is)
        const plateGfx = this.add.graphics();
        plateGfx.fillStyle(0xf5f5f5, 1);
        plateGfx.fillCircle(12, 12, 11);
        plateGfx.lineStyle(1.5, 0xcccccc, 0.6);
        plateGfx.strokeCircle(12, 12, 11);
        plateGfx.lineStyle(0.8, 0xdddddd, 0.4);
        plateGfx.strokeCircle(12, 12, 7);
        plateGfx.generateTexture('plate', 24, 24);
        plateGfx.destroy();

        // Speech bubble (kept as-is)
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

        // AI Waiter 0 — fox with red apron
        const ai0Gfx = this.add.graphics();
        this.drawAnimal(ai0Gfx, {
            animalType: 'fox',
            bodyColor: 0xdd7733,
            bellyColor: 0xfff0dd,
            eyeColor: 0x886622,
            apron: true,
            apronColor: 0xdd4444,
            smile: true,
        });
        ai0Gfx.generateTexture('aiWaiter0', 48, 64);
        ai0Gfx.destroy();

        // AI Waiter 1 — bear with green apron
        const ai1Gfx = this.add.graphics();
        this.drawAnimal(ai1Gfx, {
            animalType: 'bear',
            bodyColor: 0x8b6644,
            bellyColor: 0xddccaa,
            eyeColor: 0x332211,
            apron: true,
            apronColor: 0x44aa55,
            smile: true,
        });
        ai1Gfx.generateTexture('aiWaiter1', 48, 64);
        ai1Gfx.destroy();

        // AI Waiter 2 — owl with purple apron
        const ai2Gfx = this.add.graphics();
        this.drawAnimal(ai2Gfx, {
            animalType: 'owl',
            bodyColor: 0x8b7755,
            bellyColor: 0xeeddcc,
            eyeColor: 0xcc8800,
            apron: true,
            apronColor: 0x9944cc,
            smile: true,
        });
        ai2Gfx.generateTexture('aiWaiter2', 48, 64);
        ai2Gfx.destroy();

        // Security — police dog, blue body, no apron
        const secGfx = this.add.graphics();
        this.drawAnimal(secGfx, {
            animalType: 'dog',
            bodyColor: 0x4466aa,
            bellyColor: 0xaabbdd,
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
            if (i === 0) secGfx.moveTo(scx + Math.cos(a) * 3.5, 40 + Math.sin(a) * 3.5);
            else secGfx.lineTo(scx + Math.cos(a) * 3.5, 40 + Math.sin(a) * 3.5);
            secGfx.lineTo(scx + Math.cos(ia) * 1.5, 40 + Math.sin(ia) * 1.5);
        }
        secGfx.closePath();
        secGfx.fillPath();
        secGfx.generateTexture('security', 48, 64);
        secGfx.destroy();

        // Robber — black mouse with mask
        const robGfx = this.add.graphics();
        this.drawAnimal(robGfx, {
            animalType: 'mouse',
            bodyColor: 0x2a2a2a,
            bellyColor: 0x555555,
            eyeColor: 0xcc2222,
            apron: false,
            smile: false,
        });
        // Mask — dark rectangle over eyes
        const rcx = 24;
        const rhy = 19;
        robGfx.fillStyle(0x1a1a1a, 0.85);
        robGfx.fillRoundedRect(rcx - 11, rhy - 3, 22, 7, 2);
        // Red eye slits showing through mask
        robGfx.fillStyle(0xcc2222, 0.8);
        robGfx.fillEllipse(rcx - 5, rhy, 4, 2.5);
        robGfx.fillEllipse(rcx + 5, rhy, 4, 2.5);
        robGfx.fillStyle(0xffffff, 0.6);
        robGfx.fillCircle(rcx - 5.5, rhy - 0.5, 0.8);
        robGfx.fillCircle(rcx + 4.5, rhy - 0.5, 0.8);
        robGfx.generateTexture('robber', 48, 64);
        robGfx.destroy();

        // VIP Monkey — brown monkey with top hat
        const vipGfx = this.add.graphics();
        this.drawAnimal(vipGfx, {
            animalType: 'monkey',
            bodyColor: 0x8b5e3c,
            bellyColor: 0xdec4a0,
            eyeColor: 0x332211,
            apron: false,
            smile: true,
            topHat: true,
        });
        // Gold sparkles around VIP
        vipGfx.fillStyle(0xffd700, 0.7);
        vipGfx.fillCircle(8, 20, 2);
        vipGfx.fillCircle(40, 18, 1.5);
        vipGfx.fillCircle(6, 45, 1.5);
        vipGfx.fillCircle(42, 42, 2);
        vipGfx.generateTexture('vip_monkey', 48, 64);
        vipGfx.destroy();
    }
}

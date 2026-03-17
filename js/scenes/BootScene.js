class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    create() {
        // Generate all game textures programmatically
        this.createTextures();
        this.scene.start('MenuScene');
    }

    createTextures() {
        // Player (waiter) - simple character with apron
        const playerGfx = this.add.graphics();
        playerGfx.fillStyle(COLORS.PLAYER, 1);
        playerGfx.fillCircle(16, 12, 10); // head
        playerGfx.fillStyle(COLORS.PLAYER_APRON, 1);
        playerGfx.fillRect(8, 20, 16, 16); // apron body
        playerGfx.fillStyle(COLORS.PLAYER, 1);
        playerGfx.fillRect(6, 36, 6, 8); // left leg
        playerGfx.fillRect(20, 36, 6, 8); // right leg
        playerGfx.generateTexture('player', 32, 48);
        playerGfx.destroy();

        // Customer - simple person shape
        const custGfx = this.add.graphics();
        custGfx.fillStyle(0xee8866, 1);
        custGfx.fillCircle(16, 12, 10); // head
        custGfx.fillStyle(0x6644aa, 1);
        custGfx.fillRect(8, 20, 16, 16); // shirt
        custGfx.fillStyle(0x444488, 1);
        custGfx.fillRect(6, 36, 6, 8); // left leg
        custGfx.fillRect(20, 36, 6, 8); // right leg
        custGfx.generateTexture('customer', 32, 48);
        custGfx.destroy();

        // Table
        const tableGfx = this.add.graphics();
        tableGfx.fillStyle(COLORS.TABLE, 1);
        tableGfx.fillRoundedRect(0, 0, 64, 48, 8);
        tableGfx.lineStyle(2, 0x8b5e34, 1);
        tableGfx.strokeRoundedRect(0, 0, 64, 48, 8);
        tableGfx.generateTexture('table', 64, 48);
        tableGfx.destroy();

        // Chair
        const chairGfx = this.add.graphics();
        chairGfx.fillStyle(COLORS.CHAIR, 1);
        chairGfx.fillRoundedRect(2, 2, 20, 20, 4);
        chairGfx.lineStyle(1, 0x4a2a10, 1);
        chairGfx.strokeRoundedRect(2, 2, 20, 20, 4);
        chairGfx.generateTexture('chair', 24, 24);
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
        // Little triangle pointer
        bubbleGfx.fillStyle(0xffffff, 1);
        bubbleGfx.fillTriangle(12, 36, 20, 36, 10, 44);
        bubbleGfx.generateTexture('bubble', 40, 48);
        bubbleGfx.destroy();

        // AI Waiter textures
        for (let i = 0; i < AI_WAITER_COLORS.length; i++) {
            const c = AI_WAITER_COLORS[i];
            const aiGfx = this.add.graphics();
            aiGfx.fillStyle(c.body, 1);
            aiGfx.fillCircle(16, 12, 10); // head
            aiGfx.fillStyle(c.apron, 1);
            aiGfx.fillRect(8, 20, 16, 16); // apron body
            aiGfx.fillStyle(c.body, 1);
            aiGfx.fillRect(6, 36, 6, 8); // left leg
            aiGfx.fillRect(20, 36, 6, 8); // right leg
            aiGfx.generateTexture(`aiWaiter${i}`, 32, 48);
            aiGfx.destroy();
        }
    }
}

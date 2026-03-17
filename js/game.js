// Game configuration
const config = {
    type: Phaser.AUTO,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    scene: [BootScene, MenuScene, CutsceneScene, GameScene, ShopScene, GroceryScene, FurnitureScene, HouseScene, RobberCutscene, PartyCutscene, GameOverScene],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
        antialias: true,
        antialiasGL: true,
        pixelArt: false,
    },
};

const game = new Phaser.Game(config);

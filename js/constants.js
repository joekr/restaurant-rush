// Game constants
const GAME_WIDTH = 900;
const GAME_HEIGHT = 600;

// Colors
const COLORS = {
    FLOOR: 0xf5e6ca,
    KITCHEN_FLOOR: 0xe0d0b0,
    WALL: 0x8b6914,
    WALL_TOP: 0xa0792a,
    COUNTER: 0xd4a574,
    TABLE: 0xc4813d,
    CHAIR: 0x6b4226,
    DOOR: 0x4a90d9,
    PLAYER: 0x4488ff,
    PLAYER_APRON: 0xffffff,
    CUSTOMER_HAPPY: 0x44cc44,
    CUSTOMER_WAITING: 0xcccc44,
    CUSTOMER_ANGRY: 0xcc4444,
    MONEY_GREEN: 0x44bb44,
    UI_BG: 0x2a1a0a,
    UI_TEXT: '#ffffff',
    HIGHLIGHT: 0xffdd44,
};

// Restaurant layout
const KITCHEN_Y = 60;
const KITCHEN_HEIGHT = 100;
const DINING_Y = KITCHEN_Y + KITCHEN_HEIGHT + 40;
const COUNTER_Y = KITCHEN_Y + KITCHEN_HEIGHT;

// Table positions (will grow as player buys more)
const STARTING_TABLES = [
    { x: 200, y: 340 },
    { x: 450, y: 340 },
];

// Menu items with cook times and prices
const MENU_ITEMS = [
    { name: 'Burger', emoji: '🍔', cookTime: 3000, price: 10, color: 0xcc8833 },
    { name: 'Pizza', emoji: '🍕', cookTime: 4000, price: 15, color: 0xcc3333 },
    { name: 'Salad', emoji: '🥗', cookTime: 2000, price: 8, color: 0x33cc33 },
];

// Unlockable menu items
const UNLOCKABLE_MENU = [
    { name: 'Sushi', emoji: '🍣', cookTime: 5000, price: 20, color: 0xff6666, unlockCost: 50 },
    { name: 'Cake', emoji: '🍰', cookTime: 6000, price: 25, color: 0xff99cc, unlockCost: 80 },
    { name: 'Taco', emoji: '🌮', cookTime: 3500, price: 12, color: 0xffaa33, unlockCost: 40 },
];

// Additional indoor table positions for purchase
const EXTRA_TABLE_POSITIONS = [
    { x: 200, y: 470 },
    { x: 450, y: 470 },
];

// Patio table positions (available after buying patio)
const PATIO_TABLE_POSITIONS = [
    { x: 730, y: 280 },
    { x: 730, y: 410 },
    { x: 840, y: 280 },
    { x: 840, y: 410 },
];

// Patio settings
const PATIO_COST = 60;
const PATIO_X = 640; // where the patio starts (right wall of indoor)

// Wallpaper options
const WALLPAPERS = [
    { name: 'Classic Wood', color: 0x8b6914, cost: 0 },
    { name: 'Ocean Blue', color: 0x2266aa, cost: 20 },
    { name: 'Sunset Orange', color: 0xcc6622, cost: 20 },
    { name: 'Forest Green', color: 0x2a7a3a, cost: 25 },
    { name: 'Royal Purple', color: 0x6633aa, cost: 30 },
    { name: 'Bubblegum Pink', color: 0xcc4488, cost: 30 },
    { name: 'Midnight', color: 0x222244, cost: 35 },
    { name: 'Golden', color: 0xaa8822, cost: 40 },
];

// AI Waiter settings
const AI_WAITER_SPEED = 150; // slower than player
const AI_WAITER_THINK_DELAY = 800; // ms pause between actions
const MAX_HIRED_WAITERS = 3;
const AI_WAITER_COLORS = [
    { body: 0xee6644, apron: 0xffddbb, name: 'Red' },
    { body: 0x44bb66, apron: 0xccffdd, name: 'Green' },
    { body: 0xcc44cc, apron: 0xffccff, name: 'Purple' },
];
const WAITER_HIRE_COSTS = [40, 70, 110];

// Game settings
const STARTING_MONEY = 30;
const ORDER_PATIENCE = 12000; // ms customer waits to have order taken
const DELIVER_PATIENCE = 20000; // ms customer waits for food after ordering
const CUSTOMER_SPAWN_INTERVAL = 6000; // ms between customers
const DAY_LENGTH = 60000; // 60 seconds per day
const PLAYER_SPEED = 250;
const INTERACTION_DISTANCE = 60;

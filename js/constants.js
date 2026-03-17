// Game constants
const GAME_WIDTH = 900;
const GAME_HEIGHT = 600;

// Colors — anime / chibi vibrant palette
const COLORS = {
    PAPER: 0xf0e0f5,         // Soft lavender pastel background
    PAPER_LINES: 0xddccee,   // Soft purple tint (repurposed, used subtly)
    INK: 0x443355,           // Dark anime outline color
    INK_DARK: 0x2a1a3a,      // Deeper dark for strong outlines
    PENCIL: 0x887799,        // Muted purple for subtle details
    MARGIN_RED: 0xff6699,    // Bright pink accent
    FLOOR: 0xfce4ec,         // Light pink floor
    KITCHEN_FLOOR: 0xe8f5e9, // Soft mint kitchen floor
    WALL: 0x7e57c2,          // Medium purple wall
    WALL_TOP: 0x9575cd,      // Lighter purple wall top
    COUNTER: 0xffb74d,       // Warm golden-orange counter
    TABLE: 0xffcc80,         // Soft warm wood
    CHAIR: 0xff8a80,         // Soft coral chair
    DOOR: 0x81d4fa,          // Cute sky blue door
    PLAYER: 0x42a5f5,        // Bright blue
    PLAYER_APRON: 0xffffff,
    CUSTOMER_HAPPY: 0x4cdf50,    // Vivid green
    CUSTOMER_WAITING: 0xffd740,  // Golden yellow
    CUSTOMER_ANGRY: 0xff5252,    // Hot red
    MONEY_GREEN: 0x69f0ae,       // Bright mint green
    UI_BG: 0x1a1a2e,            // Deep navy anime-style
    UI_TEXT: '#ffffff',
    HIGHLIGHT: 0xffd700,         // Bright gold / sparkle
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

// Unlockable menu items (legacy — kept for save compat)
const UNLOCKABLE_MENU = [
    { name: 'Sushi', emoji: '🍣', cookTime: 5000, price: 20, color: 0xff6666, unlockCost: 50 },
    { name: 'Cake', emoji: '🍰', cookTime: 6000, price: 25, color: 0xff99cc, unlockCost: 80 },
    { name: 'Taco', emoji: '🌮', cookTime: 3500, price: 12, color: 0xffaa33, unlockCost: 40 },
];

// Grocery store — all buyable food items
const GROCERY_ITEMS = [
    // Cheap & fast
    { name: 'Fries', emoji: '🍟', cookTime: 1500, price: 6, cost: 15, category: 'Fast Food' },
    { name: 'Hot Dog', emoji: '🌭', cookTime: 2000, price: 7, cost: 15, category: 'Fast Food' },
    { name: 'Sandwich', emoji: '🥪', cookTime: 2000, price: 8, cost: 18, category: 'Fast Food' },
    { name: 'Popcorn', emoji: '🍿', cookTime: 1000, price: 5, cost: 12, category: 'Fast Food' },
    // Mid tier
    { name: 'Sushi', emoji: '🍣', cookTime: 5000, price: 20, cost: 50, category: 'Asian' },
    { name: 'Taco', emoji: '🌮', cookTime: 3500, price: 12, cost: 30, category: 'Mexican' },
    { name: 'Ramen', emoji: '🍜', cookTime: 4500, price: 18, cost: 45, category: 'Asian' },
    { name: 'Curry', emoji: '🍛', cookTime: 4000, price: 16, cost: 40, category: 'Asian' },
    { name: 'Pasta', emoji: '🍝', cookTime: 3500, price: 14, cost: 35, category: 'Italian' },
    // Premium
    { name: 'Steak', emoji: '🥩', cookTime: 6000, price: 30, cost: 75, category: 'Premium' },
    { name: 'Lobster', emoji: '🦞', cookTime: 7000, price: 35, cost: 90, category: 'Premium' },
    { name: 'Cake', emoji: '🍰', cookTime: 5000, price: 22, cost: 55, category: 'Dessert' },
    { name: 'Ice Cream', emoji: '🍨', cookTime: 1500, price: 10, cost: 25, category: 'Dessert' },
    { name: 'Donut', emoji: '🍩', cookTime: 1000, price: 8, cost: 20, category: 'Dessert' },
    { name: 'Pancakes', emoji: '🥞', cookTime: 3000, price: 12, cost: 28, category: 'Breakfast' },
    { name: 'Waffle', emoji: '🧇', cookTime: 3000, price: 11, cost: 26, category: 'Breakfast' },
];

// Decorations for the restaurant
const DECORATION_ITEMS = [
    // Wall art
    { name: 'Pizza Poster', emoji: '🖼️', desc: 'A framed pizza painting', cost: 15, category: 'Wall Art', spot: 'wall' },
    { name: 'Neon Sign', emoji: '💡', desc: 'Glowing "OPEN" neon sign', cost: 25, category: 'Wall Art', spot: 'wall' },
    { name: 'Clock', emoji: '🕐', desc: 'A fancy wall clock', cost: 20, category: 'Wall Art', spot: 'wall' },
    { name: 'Menu Board', emoji: '📋', desc: 'Chalkboard menu display', cost: 18, category: 'Wall Art', spot: 'wall' },
    // Plants
    { name: 'Potted Plant', emoji: '🪴', desc: 'A leafy green plant', cost: 10, category: 'Plants', spot: 'floor' },
    { name: 'Cactus', emoji: '🌵', desc: 'A cute little cactus', cost: 8, category: 'Plants', spot: 'floor' },
    { name: 'Flowers', emoji: '💐', desc: 'Fresh flower bouquet', cost: 12, category: 'Plants', spot: 'floor' },
    { name: 'Bonsai Tree', emoji: '🌳', desc: 'A tiny bonsai tree', cost: 22, category: 'Plants', spot: 'floor' },
    // Fun stuff
    { name: 'Fish Tank', emoji: '🐠', desc: 'Aquarium with colorful fish', cost: 35, category: 'Fun', spot: 'floor' },
    { name: 'Jukebox', emoji: '🎵', desc: 'Classic jukebox', cost: 40, category: 'Fun', spot: 'floor' },
    { name: 'Arcade Machine', emoji: '🕹️', desc: 'Retro arcade cabinet', cost: 45, category: 'Fun', spot: 'floor' },
    { name: 'Teddy Bear', emoji: '🧸', desc: 'A big cuddly bear', cost: 15, category: 'Fun', spot: 'floor' },
    // Fancy
    { name: 'Chandelier', emoji: '✨', desc: 'Sparkling ceiling light', cost: 50, category: 'Fancy', spot: 'ceiling' },
    { name: 'Red Carpet', emoji: '🟥', desc: 'VIP entrance carpet', cost: 30, category: 'Fancy', spot: 'floor' },
    { name: 'Fountain', emoji: '⛲', desc: 'Small indoor fountain', cost: 55, category: 'Fancy', spot: 'floor' },
    { name: 'Gold Trophy', emoji: '🏆', desc: 'Best Restaurant award', cost: 60, category: 'Fancy', spot: 'wall' },
];

// Furniture store items
const FURNITURE_ITEMS = [
    // Seating
    { name: 'Booth Seat', emoji: '🛋️', desc: '+1 table capacity', cost: 35, category: 'Seating', spot: 'dining' },
    { name: 'Bar Stool', emoji: '🪑', desc: 'Counter seating', cost: 20, category: 'Seating', spot: 'counter' },
    { name: 'High Chair', emoji: '🍼', desc: 'For little customers', cost: 15, category: 'Seating', spot: 'dining' },
    { name: 'Outdoor Bench', emoji: '💺', desc: 'Patio bench seat', cost: 25, category: 'Seating', spot: 'dining' },
    // Kitchen
    { name: 'Extra Oven', emoji: '🔥', desc: 'Cook 20% faster', cost: 60, category: 'Kitchen', spot: 'kitchen' },
    { name: 'Blender', emoji: '🥤', desc: 'Make smoothies', cost: 30, category: 'Kitchen', spot: 'kitchen' },
    { name: 'Coffee Machine', emoji: '☕', desc: 'Serve coffee drinks', cost: 40, category: 'Kitchen', spot: 'kitchen' },
    { name: 'Deep Fryer', emoji: '🍳', desc: 'Fry food faster', cost: 45, category: 'Kitchen', spot: 'kitchen' },
    // Storage
    { name: 'Wine Rack', emoji: '🍷', desc: 'Display wine bottles', cost: 35, category: 'Storage', spot: 'counter' },
    { name: 'Spice Rack', emoji: '🧂', desc: 'More seasoning options', cost: 18, category: 'Storage', spot: 'counter' },
    { name: 'Display Case', emoji: '🧁', desc: 'Show off desserts', cost: 40, category: 'Storage', spot: 'counter' },
    { name: 'Freezer', emoji: '🧊', desc: 'Keep ingredients fresh', cost: 50, category: 'Storage', spot: 'kitchen' },
    // Upgrades
    { name: 'Cash Register', emoji: '💰', desc: '+10% tip bonus', cost: 55, category: 'Upgrades', spot: 'counter' },
    { name: 'POS System', emoji: '💳', desc: 'Faster ordering', cost: 65, category: 'Upgrades', spot: 'counter' },
    { name: 'Sound System', emoji: '🔊', desc: 'Music keeps customers happy', cost: 45, category: 'Upgrades', spot: 'dining' },
    { name: 'Air Conditioner', emoji: '❄️', desc: 'Customers stay longer', cost: 50, category: 'Upgrades', spot: 'dining' },
];

// Furniture placement positions
const FURNITURE_POSITIONS = {
    kitchen: [
        { x: 180, y: 100 }, { x: 250, y: 100 }, { x: 320, y: 100 },
        { x: 390, y: 100 }, { x: 460, y: 100 },
    ],
    counter: [
        { x: 100, y: 185 }, { x: 200, y: 185 }, { x: 300, y: 185 },
        { x: 400, y: 185 }, { x: 500, y: 185 }, { x: 550, y: 185 },
    ],
    dining: [
        { x: 340, y: 280 }, { x: 340, y: 400 }, { x: 340, y: 500 },
        { x: 500, y: 280 }, { x: 500, y: 500 },
    ],
};

// Decoration placement positions in the restaurant
const DECO_POSITIONS = {
    wall: [
        { x: 160, y: 55 }, { x: 340, y: 55 }, { x: 500, y: 55 },
    ],
    floor: [
        { x: 60, y: 260 }, { x: 60, y: 400 }, { x: 60, y: 500 },
        { x: 580, y: 260 }, { x: 580, y: 400 }, { x: 580, y: 500 },
    ],
    ceiling: [
        { x: 300, y: 230 }, { x: 450, y: 350 },
    ],
};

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

// Security guard settings
const MAX_SECURITY = 10;
const SECURITY_COSTS = [10, 10, 10, 10, 10, 10, 10, 10, 10, 10];
const SECURITY_CHASE_DELAY = 2000; // ms before guard reaches robber (per guard, stacks)

// VIP Monkey settings
const VIP_SPAWN_CHANCE = 0.004; // per frame when patio + 2+ customers
const VIP_TIP_MULTIPLIER = 3; // pays 3x normal price
const VIP_DROP_INTERVAL = 3000; // drops money every 3 seconds
const VIP_DROP_AMOUNT = 3; // dollars dropped each time
const VIP_PATIENCE_BONUS = 1.5; // 50% more patient than normal

// Robber settings
const ROBBER_STEAL_AMOUNT = 5; // money stolen per second while active
const ROBBER_SPAWN_CHANCE = 0.008; // chance per frame to spawn (when 2+ customers)
const ROBBER_COOLDOWN = 15000; // ms before another robber can appear
const ROBBER_HITS_NEEDED = 3; // space bar presses to chase away

// Game settings
const STARTING_MONEY = 30;
const ORDER_PATIENCE = 12000; // ms customer waits to have order taken
const DELIVER_PATIENCE = 20000; // ms customer waits for food after ordering
const CUSTOMER_SPAWN_INTERVAL = 6000; // ms between customers
const DAY_LENGTH = 60000; // 60 seconds per day
const PLAYER_SPEED = 250;
const INTERACTION_DISTANCE = 60;

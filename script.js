// Game variables
let score = 0;
let timeLeft = 60;
let gameActive = false;
let gameInterval;
let timerInterval;
let ingredientInterval;
let remyPosition = 50; // percentage from left

// Game elements
const remy = document.getElementById('remy');
const pot = document.getElementById('cooking-pot');
const ingredientsContainer = document.getElementById('ingredients-container');
const scoreDisplay = document.getElementById('score');
const timerDisplay = document.getElementById('timer');
const startBtn = document.getElementById('start-btn');
const gameOverScreen = document.getElementById('game-over');
const finalScoreDisplay = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

// Ingredient types (good and bad)
const goodIngredients = ['🍅', '🧄', '🧅', '🥕', '🥔', '🌿', '🧈', '🧀', '🍄', '🥬'];
const badIngredients = ['🔥'];

// Keyboard controls
const keys = {
    left: false,
    right: false
};

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = true;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = false;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = false;
    }
});

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', restartGame);

// Move Remy
function moveRemy() {
    if (!gameActive) return;
    
    if (keys.left && remyPosition > 10) {
        remyPosition -= 2;
    }
    if (keys.right && remyPosition < 90) {
        remyPosition += 2;
    }
    
    remy.style.left = remyPosition + '%';
    pot.style.left = remyPosition + '%';
}

// Create falling ingredient
function createIngredient() {
    if (!gameActive) return;
    
    const ingredient = document.createElement('div');
    ingredient.className = 'ingredient';
    
    // Randomly choose good or bad ingredient (90% good, 10% bad)
    const isBad = Math.random() < 0.15;
    const ingredientType = isBad ? badIngredients[0] : goodIngredients[Math.floor(Math.random() * goodIngredients.length)];
    
    ingredient.textContent = ingredientType;
    ingredient.dataset.type = isBad ? 'bad' : 'good';
    
    // Random horizontal position
    const randomX = Math.random() * 85 + 5; // 5% to 90%
    ingredient.style.left = randomX + '%';
    
    // Random fall speed
    const fallDuration = Math.random() * 2 + 3; // 3-5 seconds
    ingredient.style.animationDuration = fallDuration + 's';
    
    ingredientsContainer.appendChild(ingredient);
    
    // Check for collision during fall
    const collisionChecker = setInterval(() => {
        if (!gameActive || !ingredient.parentElement) {
            clearInterval(collisionChecker);
            return;
        }
        
        if (checkCollision(ingredient)) {
            clearInterval(collisionChecker);
            handleCatch(ingredient);
        }
        
        // Remove if it falls off screen
        const ingredientRect = ingredient.getBoundingClientRect();
        const containerRect = ingredientsContainer.getBoundingClientRect();
        if (ingredientRect.top > containerRect.bottom) {
            clearInterval(collisionChecker);
            if (ingredient.parentElement) {
                ingredient.remove();
            }
        }
    }, 50);
}

// Check collision between ingredient and pot
function checkCollision(ingredient) {
    const ingredientRect = ingredient.getBoundingClientRect();
    const potRect = pot.getBoundingClientRect();
    
    return !(ingredientRect.right < potRect.left || 
             ingredientRect.left > potRect.right || 
             ingredientRect.bottom < potRect.top || 
             ingredientRect.top > potRect.bottom);
}

// Handle catching an ingredient
function handleCatch(ingredient) {
    const isBad = ingredient.dataset.type === 'bad';
    
    if (isBad) {
        // Game over if caught fire
        gameOver();
    } else {
        // Add points for good ingredient
        score += 10;
        scoreDisplay.textContent = score;
        
        // Visual feedback
        ingredient.style.animation = 'none';
        ingredient.style.fontSize = '3em';
        setTimeout(() => {
            if (ingredient.parentElement) {
                ingredient.remove();
            }
        }, 200);
    }
}

// Start game
function startGame() {
    gameActive = true;
    score = 0;
    timeLeft = 60;
    remyPosition = 50;
    
    scoreDisplay.textContent = score;
    timerDisplay.textContent = timeLeft;
    startBtn.classList.add('hidden');
    gameOverScreen.classList.remove('show');
    
    // Reset positions
    remy.style.left = '50%';
    pot.style.left = '50%';
    
    // Clear any existing ingredients
    ingredientsContainer.innerHTML = '';
    
    // Start game loop
    gameInterval = setInterval(moveRemy, 1000 / 60); // 60 FPS
    
    // Start timer
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft;
        
        if (timeLeft <= 0) {
            gameOver();
        }
    }, 1000);
    
    // Start spawning ingredients
    ingredientInterval = setInterval(createIngredient, 1000); // Every second
    createIngredient(); // Create first ingredient immediately
}

// Game over
function gameOver() {
    gameActive = false;
    
    // Clear intervals
    clearInterval(gameInterval);
    clearInterval(timerInterval);
    clearInterval(ingredientInterval);
    
    // Show game over screen
    finalScoreDisplay.textContent = score;
    gameOverScreen.classList.add('show');
    
    // Clear ingredients
    setTimeout(() => {
        ingredientsContainer.innerHTML = '';
    }, 500);
}

// Restart game
function restartGame() {
    gameOverScreen.classList.remove('show');
    startBtn.classList.remove('hidden');
    keys.left = false;
    keys.right = false;
}
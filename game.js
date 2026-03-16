// Space Shooter Game - HTML5 Canvas Version
// Converted from LÖVE2D (Lua)

// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
const player = {
    x: 400,
    y: 550,
    width: 40,
    height: 40,
    speed: 300,
    bullets: [],
    lastShot: 0,
    shootDelay: 0.2
};

const enemies = {
    list: [],
    spawnTimer: 0,
    spawnInterval: 1.0,
    speed: 100,
    width: 30,
    height: 30
};

let score = 0;
let gameOver = false;
let explosionParticles = [];

// Colors
const colors = {
    player: '#33ccff',
    bullet: '#ffff00',
    enemy: '#ff4d4d',
    background: '#0a0a1a'
};

// Input handling
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') {
        e.preventDefault();
    }
    // Restart game
    if (gameOver && e.code === 'KeyR') {
        resetGame();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// Check collision
function checkCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

// Create explosion
function createExplosion(x, y) {
    for (let i = 0; i < 15; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 100 + 50;
        explosionParticles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1.0,
            size: Math.random() * 5 + 2,
            r: 1,
            g: Math.random() * 0.5 + 0.3,
            b: 0
        });
    }
}

// Reset game
function resetGame() {
    player.x = 400;
    player.y = 550;
    player.bullets = [];
    enemies.list = [];
    enemies.spawnTimer = 0;
    enemies.spawnInterval = 1.0;
    score = 0;
    gameOver = false;
    explosionParticles = [];
}

// Update game
function update(dt) {
    if (gameOver) return;

    // Player movement
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed * dt;
    }
    if (keys['ArrowRight'] && player.x < canvas.width - player.width) {
        player.x += player.speed * dt;
    }
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= player.speed * dt;
    }
    if (keys['ArrowDown'] && player.y < canvas.height - player.height) {
        player.y += player.speed * dt;
    }

    // Shooting
    player.lastShot += dt;
    if (keys['Space'] && player.lastShot > player.shootDelay) {
        player.bullets.push({
            x: player.x + player.width / 2 - 2,
            y: player.y,
            width: 4,
            height: 10,
            speed: 500
        });
        player.lastShot = 0;
    }

    // Update bullets
    for (let i = player.bullets.length - 1; i >= 0; i--) {
        const bullet = player.bullets[i];
        bullet.y -= bullet.speed * dt;
        
        if (bullet.y < -10) {
            player.bullets.splice(i, 1);
        }
    }

    // Spawn enemies
    enemies.spawnTimer += dt;
    if (enemies.spawnTimer > enemies.spawnInterval) {
        enemies.list.push({
            x: Math.random() * (canvas.width - enemies.width),
            y: -enemies.height,
            width: enemies.width,
            height: enemies.height
        });
        enemies.spawnTimer = 0;
        // Gradually increase difficulty
        if (enemies.spawnInterval > 0.3) {
            enemies.spawnInterval -= 0.01;
        }
    }

    // Update enemies
    for (let i = enemies.list.length - 1; i >= 0; i--) {
        const enemy = enemies.list[i];
        enemy.y += enemies.speed * dt;

        // Check collision with player
        if (checkCollision(player, enemy)) {
            gameOver = true;
        }

        // Remove off-screen enemies
        if (enemy.y > canvas.height) {
            enemies.list.splice(i, 1);
        }
    }

    // Check bullet-enemy collisions
    for (let i = player.bullets.length - 1; i >= 0; i--) {
        const bullet = player.bullets[i];
        for (let j = enemies.list.length - 1; j >= 0; j--) {
            const enemy = enemies.list[j];
            if (checkCollision(bullet, enemy)) {
                // Create explosion
                createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                
                player.bullets.splice(i, 1);
                enemies.list.splice(j, 1);
                score += 10;
                break;
            }
        }
    }

    // Update explosion particles
    for (let i = explosionParticles.length - 1; i >= 0; i--) {
        const p = explosionParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
            explosionParticles.splice(i, 1);
        }
    }
}

// Draw game
function draw() {
    // Clear and draw background
    ctx.fillStyle = colors.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw stars background
    drawStars();

    if (gameOver) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, 280);
        
        ctx.font = '20px Arial';
        ctx.fillText('Final Score: ' + score, canvas.width / 2, 330);
        ctx.fillText('Press R to Restart', canvas.width / 2, 370);
        return;
    }

    // Draw player (spaceship triangle)
    ctx.fillStyle = colors.player;
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.closePath();
    ctx.fill();

    // Draw bullets
    ctx.fillStyle = colors.bullet;
    for (const bullet of player.bullets) {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    }

    // Draw enemies (aliens)
    for (const enemy of enemies.list) {
        // Body
        ctx.fillStyle = colors.enemy;
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        // Eyes
        ctx.fillStyle = '#000000';
        ctx.fillRect(enemy.x + 5, enemy.y + 10, 6, 6);
        ctx.fillRect(enemy.x + enemy.width - 11, enemy.y + 10, 6, 6);
    }

    // Draw explosion particles
    for (const p of explosionParticles) {
        ctx.fillStyle = `rgba(${Math.floor(p.r * 255)}, ${Math.floor(p.g * 255)}, ${Math.floor(p.b * 255)}, ${p.life})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw score
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Score: ' + score, 10, 30);
}

// Simple star background
const stars = [];
for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2,
        speed: Math.random() * 20 + 10
    });
}

function drawStars() {
    ctx.fillStyle = '#ffffff';
    for (const star of stars) {
        ctx.globalAlpha = Math.random() * 0.5 + 0.3;
        ctx.fillRect(star.x, star.y, star.size, star.size);
        // Animate stars
        star.y += star.speed * 0.016;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    }
    ctx.globalAlpha = 1;
}

// Game loop
let lastTime = 0;

function gameLoop(timestamp) {
    const dt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    // Cap delta time to prevent huge jumps
    const cappedDt = Math.min(dt, 0.1);

    update(cappedDt);
    draw();

    requestAnimationFrame(gameLoop);
}

// Start the game
requestAnimationFrame(gameLoop);


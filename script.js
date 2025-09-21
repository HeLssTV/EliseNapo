document.addEventListener('DOMContentLoaded', () => {

    /* ===================================
        NAVIGATION
    =================================== */
    function showStep(id) {
        document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
        const el = document.getElementById(id);
        if (el) el.classList.add('active');
    }

    /* ===================================
        STEP 1: Main Question
    =================================== */
    const btnYes = document.getElementById('btnYes');
    const btnNo = document.getElementById('btnNo');
    const restartFromNo = document.getElementById('restartFromNo');

    btnYes.addEventListener('click', () => startMemoryGame());
    btnNo.addEventListener('click', () => showStep('noMsg'));
    restartFromNo.addEventListener('click', () => showStep('step1'));

    /* ===================================
        STEP 2: MEMORY GAME
    =================================== */
    const EMOJIS = ["👑", "💍", "🌹", "⭐", "🍫", "🍩", "🍉", "🍎"];
    const memoGrid = document.getElementById('memoGrid');
    const memoStatus = document.getElementById('memoStatus');
    let firstCard = null;
    let lockBoard = false;
    let foundPairsCount = 0;

    function startMemoryGame() {
        showStep('memoryStep');
        resetMemoryGame();
        createMemoryCards();
    }

    function resetMemoryGame() {
        firstCard = null;
        lockBoard = false;
        foundPairsCount = 0;
        memoGrid.innerHTML = '';
        memoStatus.textContent = `Paires trouvées : ${foundPairsCount} / ${EMOJIS.length}`;
    }

    function createMemoryCards() {
        const deck = [...EMOJIS, ...EMOJIS].sort(() => 0.5 - Math.random());
        deck.forEach((emoji, index) => {
            const card = document.createElement('div');
            card.className = 'card-tile';
            card.dataset.emoji = emoji;
            card.dataset.index = index;

            // Créer un élément span pour l'emoji, permettant le fondu
            const emojiSpan = document.createElement('span');
            emojiSpan.className = 'card-emoji';
            emojiSpan.textContent = emoji;
            card.appendChild(emojiSpan);

            card.addEventListener('click', handleCardClick);
            memoGrid.appendChild(card);
        });
    }

    function handleCardClick(event) {
        const clickedCard = event.currentTarget;
        if (lockBoard || clickedCard === firstCard || clickedCard.classList.contains('found')) return;

        clickedCard.classList.add('flipped');

        if (!firstCard) {
            firstCard = clickedCard;
            return;
        }

        const secondCard = clickedCard;
        lockBoard = true;

        if (firstCard.dataset.emoji === secondCard.dataset.emoji) {
            // Match found
            foundPairsCount++;
            memoStatus.textContent = `Paires trouvées : ${foundPairsCount} / ${EMOJIS.length}`;
            firstCard.classList.add('found');
            secondCard.classList.add('found');
            resetCardState();
            if (foundPairsCount === EMOJIS.length) {
                setTimeout(() => startQCM(), 800);
            }
        } else {
            // No match: Add the fade-out class to the symbols, then reset
            firstCard.classList.add('not-matched');
            secondCard.classList.add('not-matched');
            setTimeout(() => {
                firstCard.classList.remove('flipped', 'not-matched');
                secondCard.classList.remove('flipped', 'not-matched');
                resetCardState();
            }, 2000); // Délai de 2 secondes pour l'effet de fondu
        }
    }

    function resetCardState() {
        firstCard = null;
        lockBoard = false;
    }

    document.getElementById('memoRestart').addEventListener('click', startMemoryGame);

    /* ===================================
        STEP 3: QCM
    =================================== */
    const quizForm = document.getElementById('quizForm');
    const quizResult = document.getElementById('quizResult');

    function startQCM() {
        showStep('qcmStep');
        quizForm.reset();
        quizResult.textContent = '';
    }

    document.getElementById('quizReset').addEventListener('click', () => {
        quizForm.reset();
        quizResult.textContent = '';
    });

    document.getElementById('quizCheck').addEventListener('click', () => {
        const correctAnswers = { q1: 'b', q2: 'b', q3: 'c' };
        let allCorrect = true;
        for (const question in correctAnswers) {
            const selectedOption = quizForm.querySelector(`input[name="${question}"]:checked`);
            if (!selectedOption || selectedOption.value !== correctAnswers[question]) {
                allCorrect = false;
                break;
            }
        }
        if (allCorrect) {
            quizResult.textContent = '✅ Tout est correct !';
            setTimeout(() => startMiniGame(), 700);
        } else {
            quizResult.textContent = '❌ Une ou plusieurs réponses sont incorrectes, réessayez !';
        }
    });

    /* ===================================
        STEP 4: MINI-GAME
    =================================== */
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const playGameBtn = document.getElementById('playGameBtn');
    const moveLeftBtn = document.getElementById('moveLeft');
    const moveRightBtn = document.getElementById('moveRight');
    const timeLeftSpan = document.getElementById('timeLeft');
    const gameResultText = document.getElementById('gameResult');

    let player = { x: 0, y: 0, size: 48 };
    let bullets = [];
    let particles = [];
    let animationId = null;
    let gameTimerId = null;
    let gameTime = 25;
    let playing = false;
    const playerSpeed = 28;

    const bgImage = new Image();
    bgImage.src = "https://i.ibb.co/S0hL8WR/space-bg.jpg";

    function startMiniGame() {
        showStep('finalGameStep');
        resizeCanvas();
        resetGameState();
        playGameBtn.textContent = 'Play ▶️';
    }

    function resizeCanvas() {
        const wrapper = canvas.parentElement;
        const width = Math.min(720, wrapper.clientWidth);
        const height = width * 1.25;
        canvas.width = Math.round(width);
        canvas.height = Math.round(height);
        player.size = Math.round(Math.min(56, canvas.width * 0.12));
        player.x = (canvas.width - player.size) / 2;
        player.y = canvas.height - player.size - 16;
        createParticles();
    }

    function createParticles() {
        particles = [];
        const count = Math.round((canvas.width * canvas.height) / 3000);
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: Math.random() * 1.8 + 0.6,
                speed: Math.random() * 0.6 + 0.2
            });
        }
    }

    function resetGameState() {
        bullets = [];
        gameTime = 25;
        timeLeftSpan.textContent = gameTime;
        gameResultText.textContent = '';
        playing = false;
        if (animationId) cancelAnimationFrame(animationId);
        if (gameTimerId) clearInterval(gameTimerId);
    }

    function startGameLoop() {
        playing = true;
        playGameBtn.textContent = 'Playing...';
        animationId = requestAnimationFrame(gameLoop);
        gameTimerId = setInterval(() => {
            if (!playing) return;
            gameTime--;
            timeLeftSpan.textContent = gameTime;
            if (gameTime <= 0) {
                endGame(true);
            }
        }, 1000);
    }

    function gameLoop() {
        if (!playing) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (bgImage.complete) {
            ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
        } else {
            const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, "#1a1a3d");
            gradient.addColorStop(1, "#071021");
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        particles.forEach(p => {
            p.y += p.speed;
            if (p.y > canvas.height) { p.y = 0; p.x = Math.random() * canvas.width; }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.8)';
            ctx.fill();
        });
        if (Math.random() < 0.035) {
            bullets.push({ x: Math.random() * (canvas.width - 20), y: -10, size: 18, speed: 3 + Math.random() * 2 });
        }
        bullets.forEach(b => {
            b.y += b.speed;
            ctx.beginPath();
            ctx.arc(b.x + b.size / 2, b.y + b.size / 2, b.size / 2, 0, Math.PI * 2);
            ctx.fillStyle = '#ff2b2b';
            ctx.shadowColor = 'rgba(255,0,0,0.6)';
            ctx.shadowBlur = 12;
            ctx.fill();
            ctx.shadowBlur = 0;
        });
        for (const b of bullets) {
            if (player.x < b.x + b.size && player.x + player.size > b.x && player.y < b.y + b.size && player.y + player.size > b.y) {
                endGame(false);
                return;
            }
        }
        bullets = bullets.filter(b => b.y < canvas.height + 40);
        animationId = requestAnimationFrame(gameLoop);
    }

    function movePlayer(direction) {
        if (!playing) return;
        if (direction === 'left') {
            player.x = Math.max(0, player.x - playerSpeed);
        } else if (direction === 'right') {
            player.x = Math.min(canvas.width - player.size, player.x + playerSpeed);
        }
    }

    function endGame(win) {
        playing = false;
        if (animationId) cancelAnimationFrame(animationId);
        if (gameTimerId) clearInterval(gameTimerId);
        gameResultText.textContent = win ? '✅ Bravo ! Vous avez survécu !' : '💥 Vous avez été touché !';
        playGameBtn.textContent = 'Play ▶️';
        if (win) {
            setTimeout(() => showStep('successStep'), 900);
        }
    }

    playGameBtn.addEventListener('click', () => {
        if (!playing) {
            startGameLoop();
        }
    });
    moveLeftBtn.addEventListener('click', () => movePlayer('left'));
    moveRightBtn.addEventListener('click', () => movePlayer('right'));

    window.addEventListener('keydown', (e) => {
        if (document.getElementById('finalGameStep').classList.contains('active')) {
            if (e.key === 'ArrowLeft') movePlayer('left');
            if (e.key === 'ArrowRight') movePlayer('right');
        }
    });

    window.addEventListener('resize', () => {
        if (document.getElementById('finalGameStep').classList.contains('active')) {
            resizeCanvas();
        }
    });

    /* ===================================
        STEP 5: FINAL MESSAGE
    =================================== */
    document.getElementById('readMsgBtn').addEventListener('click', () => {
        showStep('finalMessage');
        const message = "I Love you Elise 💖";
        const typingArea = document.getElementById('typingArea');
        typingArea.textContent = '';
        let index = 0;
        const typingInterval = setInterval(() => {
            typingArea.textContent += message[index];
            index++;
            if (index >= message.length) {
                clearInterval(typingInterval);
            }
        }, 120);
    });

    // Initial load
    showStep('step1');
});

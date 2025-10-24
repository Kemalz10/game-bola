const canvas = document.getElementById("gameCanvas");
        const ctx = canvas.getContext("2d");
        const scoreBoard = document.getElementById("scoreBoard");
        const pauseBtn = document.getElementById("pauseBtn");
        const resumeBtn = document.getElementById("resumeBtn");
        const pauseScreen = document.getElementById("pauseScreen");

        const field = { width: canvas.width, height: canvas.height };
        const playerSize = 40;
        const ballSize = 15;

        const player1 = { x: 100, y: 230, score: 0, img: null };
        const player2 = { x: 660, y: 230, score: 0, img: null };
        const ball = { x: field.width / 2, y: field.height / 2, dx: 4, dy: 2 };

        let keys = {};
        let running = false;
        let loopId = null;
        let isPaused = false;

        let teamName1 = "P1";
        let teamName2 = "P2";

        const logos = [
            { name: "Manchester United", src: "assets/manchester_united_png-removebg-preview.png" },
            { name: "Arsenal", src: "assets/arsenal-removebg-preview.png" },
            { name: "Real Madrid", src: "assets/madrid-removebg-preview.png" },
            { name: "Barcelona", src: "assets/barca-removebg-preview.png" },
        ];

        const sel1 = document.getElementById("logoSelect1");
        const sel2 = document.getElementById("logoSelect2");
        logos.forEach((l, idx) => {
            const opt1 = new Option(l.name, idx);
            const opt2 = new Option(l.name, idx);
            sel1.add(opt1);
            sel2.add(opt2);
        });

        sel1.selectedIndex = 0;
        sel2.selectedIndex = 1;

        document.getElementById("startBtn").onclick = () => {
            player1.img = new Image();
            player1.img.src = logos[sel1.value].src;
            player2.img = new Image();
            player2.img.src = logos[sel2.value].src;

            teamName1 = logos[sel1.value].name;
            teamName2 = logos[sel2.value].name;

            resetMatch(true);
            document.getElementById("menu").style.display = "none";
            running = true;
            isPaused = false;
            loopId = requestAnimationFrame(gameLoop);
        };

        document.getElementById("restartBtn").onclick = () => {
            document.getElementById("gameOver").style.display = "none";
            document.getElementById("menu").style.display = "flex";
        };

        function togglePause() {
            isPaused = !isPaused;
            if (isPaused) {
                pauseScreen.style.display = "flex";
                pauseBtn.textContent = "▶ Resume";
                cancelAnimationFrame(loopId);
            } else {
                pauseScreen.style.display = "none";
                pauseBtn.textContent = "⏸ Pause";
                loopId = requestAnimationFrame(gameLoop);
            }
        }

        pauseBtn.addEventListener("click", togglePause);
        resumeBtn.addEventListener("click", togglePause);

        function drawPlayer(player) {
            if (player.img && player.img.complete) {
                ctx.drawImage(player.img, player.x, player.y, playerSize, playerSize);
            } else {
                ctx.fillStyle = "#fff";
                ctx.beginPath();
                ctx.arc(player.x + playerSize / 2, player.y + playerSize / 2, playerSize / 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function drawBall(img) {
            if (img && img.complete) {
                ctx.drawImage(img, ball.x - ballSize, ball.y - ballSize, ballSize * 2, ballSize * 2);
            } else {
                ctx.fillStyle = "#fff";
                ctx.beginPath();
                ctx.arc(ball.x, ball.y, ballSize, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function drawField() {
            ctx.fillStyle = "#339900";
            ctx.fillRect(0, 0, field.width, field.height);

            ctx.strokeStyle = "#ffff";
            ctx.lineWidth = 15;
            ctx.strokeRect(0, 0, field.width, field.height);

            ctx.strokeStyle = "#ffff";
            ctx.lineWidth = 3;
            ctx.setLineDash([15, 15]);
            ctx.beginPath();
            ctx.moveTo(field.width / 2, 15);
            ctx.lineTo(field.width / 2, field.height - 15);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.strokeStyle = "#ffff";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(field.width / 2, field.height / 2, 60, 0, Math.PI * 2);
            ctx.stroke();

            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, field.height / 2, 60, -Math.PI / 2, Math.PI / 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(field.width, field.height / 2, 60, Math.PI / 2, -Math.PI / 2);
            ctx.stroke();

            ctx.strokeStyle = "#800000";
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(0, field.height / 3);
            ctx.lineTo(0, field.height * 2 / 3);
            ctx.stroke();

            ctx.strokeStyle = "#2196F3";
            ctx.beginPath();
            ctx.moveTo(field.width, field.height / 3);
            ctx.lineTo(field.width, field.height * 2 / 3);
            ctx.stroke();

            const cornerRadius = 20;
            ctx.strokeStyle = "#ffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cornerRadius, cornerRadius, cornerRadius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(field.width - cornerRadius, cornerRadius, cornerRadius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cornerRadius, field.height - cornerRadius, cornerRadius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(field.width - cornerRadius, field.height - cornerRadius, cornerRadius, 0, Math.PI * 2);
            ctx.stroke();
        }

        function updatePlayer(player, controls) {
            if (keys[controls.up] && player.y > 0) player.y -= 5;
            if (keys[controls.down] && player.y < field.height - playerSize) player.y += 5;
            if (keys[controls.left] && player.x > 0) player.x -= 5;
            if (keys[controls.right] && player.x < field.width - playerSize) player.x += 5;
        }

        const controls1 = { up: "w", down: "s", left: "a", right: "d" };
        const controls2 = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };

        function checkCollision(px, py) {
            const dx = ball.x - (px + playerSize / 2);
            const dy = ball.y - (py + playerSize / 2);
            return Math.hypot(dx, dy) < ballSize + playerSize / 2;
        }

        function updateBall() {
            ball.x += ball.dx;
            ball.y += ball.dy;

            if (ball.y < ballSize || ball.y > field.height - ballSize) ball.dy *= -1;

            if (checkCollision(player1.x, player1.y) || checkCollision(player2.x, player2.y)) {
                ball.dx *= -1.05;
                ball.dy *= 1.05;
            }

            if (ball.x < 0 && ball.y > field.height / 3 && ball.y < field.height * 2 / 3) {
                player2.score++;
                resetBall(1);
            } else if (ball.x > field.width && ball.y > field.height / 3 && ball.y < field.height * 2 / 3) {
                player1.score++;
                resetBall(2);
            }


            if (ball.x < -20 || ball.x > field.width + 20) {
                resetBall(ball.x < 0 ? 1 : 2);
            }
        }

        function resetBall(direction) {
            ball.x = field.width / 2;
            ball.y = field.height / 2;


            if (direction === 1) {

                ball.dx = -4 * (0.8 + Math.random() * 0.4);
            } else if (direction === 2) {
                ball.dx = 4 * (0.8 + Math.random() * 0.4);
            }

            ball.dy = (Math.random() * 4 - 2);

            updateScore();
            checkGameOver();
        }

        function updateScore() {
            scoreBoard.textContent = `${teamName1}: ${player1.score} | ${teamName2}: ${player2.score}`;
        }

        function checkGameOver() {
            if (player1.score >= 15 || player2.score >= 15) {
                const winner = player1.score > player2.score ? teamName1 : teamName2;
                endGame(`${winner} Wins!`);
            }
        }

        function endGame(message) {
            running = false;
            cancelAnimationFrame(loopId);
            document.getElementById("winnerText").textContent = message;
            document.getElementById("gameOver").style.display = "flex";
        }

        function resetMatch(fullReset = false) {
            player1.x = 100;
            player1.y = 230;
            player2.x = 660;
            player2.y = 230;
            if (fullReset) {
                player1.score = 0;
                player2.score = 0;
            }
            updateScore();
            resetBall(Math.random() > 0.5 ? 1 : 2);
        }

        function gameLoop() {
            if (!running || isPaused) return;

            ctx.clearRect(0, 0, field.width, field.height);

            drawField();
            updatePlayer(player1, controls1);
            updatePlayer(player2, controls2);
            updateBall();
            drawPlayer(player1);
            drawPlayer(player2);
            drawBall(document.getElementById("imgBall"));

            loopId = requestAnimationFrame(gameLoop);
        }

        document.addEventListener("keydown", (e) => {
            keys[e.key] = true;
        });

        document.addEventListener("keyup", (e) => {
            keys[e.key] = false;
        });

        window.addEventListener('load', () => {
            drawField();
        });
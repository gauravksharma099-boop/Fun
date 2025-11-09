import { useEffect, useRef, useState } from "react";

export default function Home() {
  const canvasRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [showPopup, setShowPopup] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [inSecretLobby, setInSecretLobby] = useState(false);
  const bgmRef = useRef(null);
  const jumpSound = useRef(null);
  const outSound = useRef(null);
  const [warningAccepted, setWarningAccepted] = useState(false);

  useEffect(() => {
    if (warningAccepted && bgmRef.current) {
      bgmRef.current.volume = 0.4;
      bgmRef.current.loop = true;
      bgmRef.current.play().catch(() => {});
    }
  }, [warningAccepted]);

  useEffect(() => {
    if (!started) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationFrameId;

    const bird = {
      x: 80,
      y: 200,
      radius: 15,
      gravity: 0.4,
      lift: -7,
      velocity: 0,
    };

    const pipes = [];
    const pipeGap = 120;
    const pipeWidth = 50;
    let frame = 0;
    let secretTimer = 0;

    const spawnPipe = () => {
      const top = Math.random() * (canvas.height / 2);
      pipes.push({ x: canvas.width, top, bottom: top + pipeGap });
    };

    const resetGame = () => {
      setGameOver(false);
      setScore(0);
      setLives(3);
      setInSecretLobby(false);
      bird.y = 200;
      bird.velocity = 0;
      pipes.length = 0;
      frame = 0;
      secretTimer = 0;
    };

    const update = () => {
      frame++;
      secretTimer++;

      // Secret lobby logic
      if (!inSecretLobby && secretTimer > 2400 && Math.random() < 0.01) {
        setInSecretLobby(true);
        setLives((l) => l + 3);
        secretTimer = 0;
      } else if (inSecretLobby && secretTimer > 600) {
        setInSecretLobby(false);
        secretTimer = 0;
      }

      if (frame % 90 === 0) spawnPipe();

      bird.velocity += bird.gravity;
      bird.y += bird.velocity;

      // Collision
      for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= 3;

        if (
          bird.x + bird.radius > p.x &&
          bird.x - bird.radius < p.x + pipeWidth &&
          (bird.y - bird.radius < p.top || bird.y + bird.radius > p.bottom)
        ) {
          if (lives > 1) {
            setLives((l) => l - 1);
            bird.y = 200;
            bird.velocity = 0;
          } else {
            outSound.current.currentTime = 0;
            outSound.current.play();
            setGameOver(true);
          }
        }

        if (p.x + pipeWidth < 0) {
          pipes.splice(i, 1);
          setScore((s) => s + (inSecretLobby ? 7 : 1));
        }
      }

      if (bird.y + bird.radius > canvas.height) {
        if (lives > 1) {
          setLives((l) => l - 1);
          bird.y = 200;
          bird.velocity = 0;
        } else {
          outSound.current.currentTime = 0;
          outSound.current.play();
          setGameOver(true);
        }
      }

      draw();
      if (!gameOver) animationFrameId = requestAnimationFrame(update);
    };

    const draw = () => {
      // Background
      if (inSecretLobby) {
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, "#550000");
        gradient.addColorStop(1, "#ff0000");
        ctx.fillStyle = gradient;
      } else {
        ctx.fillStyle = "#111";
      }
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Pipes
      ctx.fillStyle = inSecretLobby ? "#ff3366" : "#0f0";
      pipes.forEach((p) => {
        ctx.fillRect(p.x, 0, pipeWidth, p.top);
        ctx.fillRect(p.x, p.bottom, pipeWidth, canvas.height - p.bottom);
      });

      // Bird
      ctx.beginPath();
      ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
      ctx.fillStyle = inSecretLobby ? "#ffcccc" : "#fff";
      ctx.fill();

      // Score
      ctx.fillStyle = "#fff";
      ctx.font = "20px monospace";
      ctx.fillText(`Score: ${score}`, 10, 25);
      ctx.fillText(`Lives: ${lives}`, 10, 50);
      if (inSecretLobby)
        ctx.fillText("Khufiya Lobby! 🔥", canvas.width / 2 - 70, 25);
    };

    const handleJump = () => {
      if (!gameOver) {
        bird.velocity = bird.lift;
        jumpSound.current.currentTime = 0;
        jumpSound.current.play();
      }
    };

    canvas.addEventListener("click", handleJump);
    update();

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener("click", handleJump);
    };
  }, [started, gameOver, inSecretLobby, lives]);

  const handleAgree = () => {
    setShowPopup(false);
    setWarningAccepted(true);
    setStarted(true);
  };

  if (showPopup) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white flex-col gap-4">
        <h1 className="text-xl">⚠️ This game is made just for fun!</h1>
        <div className="flex gap-4">
          <button
            onClick={handleAgree}
            className="bg-green-600 px-4 py-2 rounded-lg"
          >
            Yes, Agree
          </button>
          <button
            onClick={() => (window.location.href = 'https://www.google.com')}
            className="bg-red-600 px-4 py-2 rounded-lg"
          >
            Leave
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      {!gameOver && (
        <canvas
          ref={canvasRef}
          width={400}
          height={500}
          className="border border-gray-700 rounded-lg"
        />
      )}
      {gameOver && (
        <div className="text-center">
          <h1 className="text-2xl mb-4 animate-pulse text-red-500">
            💀 Abe noob out hogya!
          </h1>
          <button
            className="bg-white text-black px-4 py-2 rounded-lg"
            onClick={() => setStarted(true)}
          >
            Restart
          </button>
        </div>
      )}

      {/* Audio elements */}
      <audio
        ref={bgmRef}
        src="https://cdn.pixabay.com/download/audio/2023/09/06/audio_5e86b0e80f.mp3?filename=tokyo-ghoul-unravel-instrumental-remix-2023.mp3"
      />
      <audio
        ref={jumpSound}
        src="https://cdn.pixabay.com/download/audio/2022/03/15/audio_44a267e10c.mp3?filename=wing-flap.mp3"
      />
      <audio
        ref={outSound}
        src="https://cdn.pixabay.com/download/audio/2023/04/02/audio_7c85a99a5b.mp3?filename=funny-lose-sound.mp3"
      />
    </div>
  );
}

const pelaajaMaaraVal = document.getElementById("pelaajaMaara");
const nimiInputs = document.getElementById("nimiInputs");
const aloitaPainike = document.getElementById("aloitaPainike");

pelaajaMaaraVal.addEventListener("change", () => {
    const maara = parseInt(pelaajaMaaraVal.value);
    nimiInputs.innerHTML = "";
    for (let i = 1; i <= maara; i++) {
        const label = document.createElement("label");
        label.textContent = `Pelaaja ${i}: `;
        const input = document.createElement("input");
        input.type = "text";
        input.className = "pelaajaNimi";
        input.placeholder = "Nimi";
        label.appendChild(input);
        nimiInputs.appendChild(label);
    }
});

aloitaPainike.addEventListener("click", () => {
  const inputs = document.querySelectorAll(".pelaajaNimi");
  const players = Array.from(inputs).map((input, i) => ({
    name: input.value.trim() || `Pelaaja ${i + 1}`,
    score: 0,
  }));
  const diceCount = parseInt(document.getElementById("noppiaMaara").value);

  document.getElementById("setup").style.display = "none";
  document.getElementById("game").style.display = "block";

  startGame(players, diceCount);
});

// Nopan merkit
const dieFaces = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

function rollDie() {
  return Math.floor(Math.random() * 6) + 1;
}

function startGame(players, diceCount) {
  const winScore = 100;
  let currentPlayer = 0;
  let turnScore = 0;
  let gameOver = false;
  let consecutiveDoubles = 0;

  const vuoroTeksti = document.getElementById("vuoroTeksti");
  const nopatDiv = document.getElementById("nopat");
  const kierrosPisteet = document.getElementById("kierrosPisteet");
  const pisteetDiv = document.getElementById("pisteet");
  const lokiDiv = document.getElementById("loki");
  const voittajaDiv = document.getElementById("voittaja");
  const heitaNoppa = document.getElementById("heitaNoppa");
  const lopetaVuoro = document.getElementById("lopetaVuoro");
  const uusiPeli = document.getElementById("uusiPeli");

  function log(text) {
    const p = document.createElement("p");
    p.textContent = text;
    lokiDiv.prepend(p);
  }

  function renderScores() {
    pisteetDiv.innerHTML = "<strong>Pisteet:</strong>";
    players.forEach((p, i) => {
      const div = document.createElement("div");
      div.textContent = `${p.name}: ${p.score} pistettä`;
      if (i === currentPlayer && !gameOver) div.className = "active";
      pisteetDiv.appendChild(div);
    });
  }

  function showDice(values) {
    nopatDiv.innerHTML = "";
    values.forEach(v => {
      const span = document.createElement("span");
      span.className = "die";
      span.textContent = dieFaces[v];
      nopatDiv.appendChild(span);
    });
  }

  function updateTurnInfo() {
    vuoroTeksti.textContent = `${players[currentPlayer].name} vuorossa`;
    kierrosPisteet.textContent = `Kierroksen pisteet: ${turnScore}`;
  }

  function nextPlayer() {
    turnScore = 0;
    consecutiveDoubles = 0;
    currentPlayer = (currentPlayer + 1) % players.length;
    updateTurnInfo();
    renderScores();
  }

  function endGame(winner) {
    gameOver = true;
    heitaNoppa.style.display = "none";
    lopetaVuoro.style.display = "none";
    uusiPeli.style.display = "inline-block";
    voittajaDiv.textContent = ` ${winner.name} voitti ${winner.score} pisteellä!`;
  }

  heitaNoppa.addEventListener("click", function onHeita() {
    if (gameOver) return;

    const values = [];
    for (let i = 0; i < diceCount; i++) {
      values.push(rollDie());
    }
    showDice(values);

    const name = players[currentPlayer].name;

    if (diceCount === 1) {
      // Yhden nopan säännöt
      if (values[0] === 1) {
        log(`${name} heitti ${values[0]} – ykkönen! Kierroksen pisteet menetetty.`);
        turnScore = 0;
        kierrosPisteet.textContent = `Kierroksen pisteet: 0`;
        setTimeout(() => nextPlayer(), 1000);
      } else {
        turnScore += values[0];
        log(`${name} heitti ${values[0]}. Kierroksen pisteet: ${turnScore}`);
        kierrosPisteet.textContent = `Kierroksen pisteet: ${turnScore}`;
      }
    } else {
      // Kahden nopan säännöt
      const isDouble = values[0] === values[1];
      const bothOnes = values[0] === 1 && values[1] === 1;
      const hasOne = values.includes(1);

      if (bothOnes) {
        // Kaksi ykköstä = 25 pistettä
        consecutiveDoubles++;
        if (consecutiveDoubles >= 3) {
          log(`${name} heitti ${values.join(", ")} – kolmas tupla peräkkäin! Kierroksen pisteet menetetty.`);
          turnScore = 0;
          kierrosPisteet.textContent = `Kierroksen pisteet: 0`;
          setTimeout(() => nextPlayer(), 1000);
        } else {
          turnScore += 25;
          log(`${name} heitti kaksi ykköstä – 25 pistettä! Kierroksen pisteet: ${turnScore}`);
          kierrosPisteet.textContent = `Kierroksen pisteet: ${turnScore}`;
        }
      } else if (hasOne) {
        // Yksi ykkönen = vuoro loppuu, ei pisteitä
        consecutiveDoubles = 0;
        log(`${name} heitti ${values.join(", ")} – ykkönen! Kierroksen pisteet menetetty.`);
        turnScore = 0;
        kierrosPisteet.textContent = `Kierroksen pisteet: 0`;
        setTimeout(() => nextPlayer(), 1000);
      } else if (isDouble) {
        // Tuplat = tuplapisteet
        consecutiveDoubles++;
        if (consecutiveDoubles >= 3) {
          log(`${name} heitti ${values.join(", ")} – kolmas tupla peräkkäin! Kierroksen pisteet menetetty.`);
          turnScore = 0;
          kierrosPisteet.textContent = `Kierroksen pisteet: 0`;
          setTimeout(() => nextPlayer(), 1000);
        } else {
          const points = (values[0] + values[1]) * 2;
          turnScore += points;
          log(`${name} heitti tuplat ${values.join(", ")} – ${points} pistettä! Kierroksen pisteet: ${turnScore}`);
          kierrosPisteet.textContent = `Kierroksen pisteet: ${turnScore}`;
        }
      } else {
        // Normaali heitto
        consecutiveDoubles = 0;
        const sum = values[0] + values[1];
        turnScore += sum;
        log(`${name} heitti ${values.join(", ")} (summa ${sum}). Kierroksen pisteet: ${turnScore}`);
        kierrosPisteet.textContent = `Kierroksen pisteet: ${turnScore}`;
      }
    }
  });

  lopetaVuoro.addEventListener("click", function onLopeta() {
    if (gameOver) return;

    const player = players[currentPlayer];
    player.score += turnScore;
    log(`${player.name} lopetti vuoronsa ja sai ${turnScore} pistettä. Yhteensä: ${player.score}`);

    if (player.score >= winScore) {
      renderScores();
      endGame(player);
      return;
    }

    nextPlayer();
  });

  uusiPeli.addEventListener("click", () => {
    document.getElementById("game").style.display = "none";
    document.getElementById("setup").style.display = "block";
    nopatDiv.innerHTML = "";
    lokiDiv.innerHTML = "";
    voittajaDiv.textContent = "";
    kierrosPisteet.textContent = "";
    heitaNoppa.style.display = "inline-block";
    lopetaVuoro.style.display = "inline-block";
    uusiPeli.style.display = "none";
  });


  updateTurnInfo();
  renderScores();
  log(`Peli alkaa! Tavoite: ${winScore} pistettä. Noppia: ${diceCount}.`);
}

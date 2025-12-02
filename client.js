const clickButton = document.getElementById('clickButton');
const playerList = document.getElementById('playerList');
const timerDisplay = document.getElementById('timer');
const statusDisplay = document.getElementById('status');

const socket = new WebSocket('ws://localhost:8080'); 

socket.onopen = () => {
    statusDisplay.textContent = 'Подключено.';
    clickButton.disabled = false;
};

clickButton.addEventListener('click', () => {
    if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'click' }));
    }
});

socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    if (data.type === 'state') {
        timerDisplay.textContent = `Время: ${data.timeLeft} сек.`;
        clickButton.disabled = data.timeLeft <= 0;
        updatePlayerList(data.players);

    } else if (data.type === 'game_over') {
        clickButton.disabled = true;
        timerDisplay.textContent = 'ИГРА ОКОНЧЕНА!';
        statusDisplay.textContent = `🏆 ${data.message}`;
    }
};

function updatePlayerList(players) {
    playerList.innerHTML = '';
    players.sort((a, b) => b.score - a.score); 

    players.forEach(p => {
        const li = document.createElement('li');
        li.textContent = `Player${p.id}: ${p.score} очков`;
        playerList.appendChild(li);
    });
}

socket.onclose = () => {
    statusDisplay.textContent = 'Отключено от сервера.';
    clickButton.disabled = true;
};
const WebSocket = require('ws');
const PORT = 8080;
const wss = new WebSocket.Server({ port: PORT });
console.log(`Сервер запущен на ws://localhost:${PORT}`);

let players = []; 
let gameTime = 45; 
let playerCounter = 0;

function broadcast(data) {
    const message = JSON.stringify(data);
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
}

function sendGameState() {
    const scores = players.map(p => ({ 
        id: p.id, 
        score: p.score 
    }));
    
    broadcast({
        type: "state",
        players: scores,
        timeLeft: gameTime
    });
}

function startTimer() {
    console.log("Таймер запущен!");
    setInterval(() => {
        if (gameTime > 0) {
            gameTime--;
        } else if (gameTime === 0) {
        }
    }, 1000);
}

startTimer(); 

wss.on('connection', function connection(ws) {
    playerCounter++;
    const newPlayer = {
        id: playerCounter,
        score: 0,
        ws: ws 
    };
    players.push(newPlayer);
    console.log(`Подключился Player${newPlayer.id}.`);

    sendGameState(); 

    ws.on('message', function incoming(message) {
        const msg = JSON.parse(message);
        
        if (msg.type === 'click' && gameTime > 0) {
            const player = players.find(p => p.ws === ws);
            if (player) {
                player.score += 1;
                sendGameState(); 
            }
        }
    });

    ws.on('close', () => {
        const index = players.findIndex(p => p.ws === ws);
        if (index !== -1) {
            console.log(`Player${players[index].id} отключился.`);
            players.splice(index, 1); 
            sendGameState(); 
        }
    });
});
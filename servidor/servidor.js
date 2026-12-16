const http = require('http');
const { Server } = require('socket.io');

const PORTA = process.env.PORT || 3000;

const ORIGENS_PERMITIDAS = (process.env.ORIGENS || 'http://localhost:5500,http://127.0.0.1:5500')
    .split(',')
    .map((origem) => origem.trim());

const servidor = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Servidor do chat no ar.');
});

const io = new Server(servidor, {
    cors: { origin: ORIGENS_PERMITIDAS },
    maxHttpBufferSize: 10 * 1024
});

function contarOnline() {
    return io.sockets.sockets.size;
}

io.on('connection', (socket) => {
    console.log(`Conectou: ${socket.id} (online: ${contarOnline()})`);

    socket.on('ping-teste', (dado) => {
        const texto = String(dado).slice(0, 50);
        console.log(`ping-teste de ${socket.id}: ${texto}`);
        socket.emit('pong-teste', `recebi: ${texto}`);
    });

    socket.on('disconnect', (motivo) => {
        console.log(`Saiu: ${socket.id} (${motivo}) (online: ${contarOnline()})`);
    });
});

servidor.listen(PORTA, () => {
    console.log(`Servidor rodando na porta ${PORTA}`);
});
const http = require('http');
const { Server } = require('socket.io');
const { validarNome } = require('../filtro.js');

const PORTA = process.env.PORT || 3000;

const ORIGENS_PERMITIDAS = (process.env.ORIGENS || 'http://localhost:5500,http://127.0.0.1:5500')
    .split(',')
    .map((origem) => origem.trim());

const TAMANHO_MAXIMO_NOME = 20;
const MAX_TENTATIVAS_ENTRADA = 10;
const SALA = 'sala-principal';

const usuarios = new Map();
const chavesEmUso = new Map();

function chaveDoNome(nome) {
    return nome
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[\s_-]+/g, '');
}

function limparNome(bruto) {
    if (typeof bruto !== 'string') return '';
    return bruto.trim().replace(/\s+/g, ' ');
}

function listaDeNomes() {
    return [...usuarios.values()];
}

function avaliarEntrada(socket, dados) {
    if (usuarios.has(socket.id)) {
        return { ok: false, motivo: 'Você já está na sala.' };
    }

    const nome = limparNome(dados?.nome);

    if (nome === '') {
        return { ok: false, motivo: 'Digite um nome para entrar.' };
    }

    if (nome.length > TAMANHO_MAXIMO_NOME) {
        return { ok: false, motivo: `O nome pode ter no máximo ${TAMANHO_MAXIMO_NOME} caracteres.` };
    }

    const validacao = validarNome(nome);
    if (!validacao.ok) {
        return { ok: false, motivo: validacao.motivo };
    }

    if (chavesEmUso.has(chaveDoNome(nome))) {
        return { ok: false, motivo: 'Esse nome já está em uso. Escolha outro.' };
    }

    return { ok: true, nome };
}

const servidor = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Servidor do chat no ar.');
});

const io = new Server(servidor, {
    cors: { origin: ORIGENS_PERMITIDAS },
    maxHttpBufferSize: 10 * 1024
});

io.on('connection', (socket) => {
    let tentativas = 0;
    console.log(`Conectou: ${socket.id} (conexões: ${io.sockets.sockets.size})`);

    socket.on('entrar', (dados, resposta) => {
        const responder = typeof resposta === 'function' ? resposta : () => {};

        tentativas++;
        if (tentativas > MAX_TENTATIVAS_ENTRADA) {
            socket.disconnect(true);
            return;
        }

        const resultado = avaliarEntrada(socket, dados);

        if (!resultado.ok) {
            responder({ ok: false, motivo: resultado.motivo });
            return;
        }

        usuarios.set(socket.id, resultado.nome);
        chavesEmUso.set(chaveDoNome(resultado.nome), socket.id);
        socket.join(SALA);

        responder({ ok: true, nome: resultado.nome, usuarios: listaDeNomes() });
        socket.to(SALA).emit('sistema', `${resultado.nome} entrou na sala.`);
        io.to(SALA).emit('usuarios', listaDeNomes());

        console.log(`Entrou na sala: ${socket.id} (na sala: ${usuarios.size})`);
    });

    socket.on('disconnect', (motivo) => {
        const nome = usuarios.get(socket.id);
        console.log(`Saiu: ${socket.id} (${motivo})`);

        if (!nome) return;

        usuarios.delete(socket.id);
        chavesEmUso.delete(chaveDoNome(nome));

        io.to(SALA).emit('sistema', `${nome} saiu da sala.`);
        io.to(SALA).emit('usuarios', listaDeNomes());
    });
});

servidor.listen(PORTA, () => {
    console.log(`Servidor rodando na porta ${PORTA}`);
});
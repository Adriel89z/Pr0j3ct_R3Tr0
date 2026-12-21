const http = require('http');
const { Server } = require('socket.io');
const { validarNome, analisarMensagem } = require('../filtro.js');
const { substituirEmotes, emotesDeAviso } = require('../emotes.js');

const PORTA = process.env.PORT || 3000;

const ORIGENS_PERMITIDAS = (process.env.ORIGENS || 'http://localhost:5500,http://127.0.0.1:5500')
    .split(',')
    .map((origem) => origem.trim());

const SALA = 'sala-principal';
const TAMANHO_MAXIMO_NOME = 20;
const TAMANHO_MAXIMO_MENSAGEM = 300;
const INTERVALO_MINIMO_MS = 1000;
const MAX_TENTATIVAS_ENTRADA = 10;
const MAX_INFRACOES = 20;
const MAX_CONEXOES_POR_IP = 5;
const MAX_NA_SALA = 100;

const usuarios = new Map();
const chavesEmUso = new Map();
const conexoesPorIp = new Map();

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

function limparToken(bruto) {
    return typeof bruto === 'string' && /^[A-Za-z0-9-]{16,64}$/.test(bruto) ? bruto : '';
}

function limparMensagem(bruta) {
    if (typeof bruta !== 'string') return '';
    return bruta
        .slice(0, TAMANHO_MAXIMO_MENSAGEM * 4)
        .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
        .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\u2060\ufeff]/g, '')
        .replace(/(\p{M}{2})\p{M}+/gu, '$1')
        .replace(/\s+/g, ' ')
        .trim();
}

function listaDeNomes() {
    return [...usuarios.values()].map((usuario) => usuario.nome);
}

function removerUsuario(id) {
    const usuario = usuarios.get(id);
    if (!usuario) return;

    usuarios.delete(id);
    const chave = chaveDoNome(usuario.nome);
    if (chavesEmUso.get(chave) === id) {
        chavesEmUso.delete(chave);
    }
}

function liberarIp(ip) {
    const restante = (conexoesPorIp.get(ip) || 1) - 1;
    if (restante <= 0) {
        conexoesPorIp.delete(ip);
    } else {
        conexoesPorIp.set(ip, restante);
    }
}

function avaliarEntrada(socket, dados) {
    if (usuarios.has(socket.id)) {
        return { ok: false, motivo: 'Você já está na sala.' };
    }

    const nome = limparNome(dados?.nome);
    const token = limparToken(dados?.token);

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

    const donoId = chavesEmUso.get(chaveDoNome(nome));

    if (donoId !== undefined) {
        const dono = usuarios.get(donoId);
        if (token !== '' && dono && dono.token === token) {
            return { ok: true, nome, token, substituir: donoId };
        }
        return { ok: false, motivo: 'Esse nome já está em uso. Escolha outro.' };
    }

    if (usuarios.size >= MAX_NA_SALA) {
        return { ok: false, motivo: 'A sala está cheia. Tente de novo mais tarde.' };
    }

    return { ok: true, nome, token };
}

const servidor = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Servidor do chat no ar.');
});

const io = new Server(servidor, {
    cors: { origin: ORIGENS_PERMITIDAS },
    maxHttpBufferSize: 10 * 1024
});

io.use((socket, next) => {
    const ip = socket.handshake.address;

    if ((conexoesPorIp.get(ip) || 0) >= MAX_CONEXOES_POR_IP) {
        return next(new Error('Muitas conexões deste endereço.'));
    }

    socket.data.ip = ip;
    next();
});

io.on('connection', (socket) => {
    const ip = socket.data.ip;
    conexoesPorIp.set(ip, (conexoesPorIp.get(ip) || 0) + 1);

    let tentativas = 0;
    let ultimaMensagem = 0;
    let infracoes = 0;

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

        if (resultado.substituir) {
            removerUsuario(resultado.substituir);
            io.sockets.sockets.get(resultado.substituir)?.disconnect(true);
        }

        usuarios.set(socket.id, { nome: resultado.nome, token: resultado.token });
        chavesEmUso.set(chaveDoNome(resultado.nome), socket.id);
        socket.join(SALA);

        responder({ ok: true, nome: resultado.nome, usuarios: listaDeNomes() });

        if (!resultado.substituir) {
            socket.to(SALA).emit('sistema', `${resultado.nome} entrou na sala.`);
        }
        io.to(SALA).emit('usuarios', listaDeNomes());

        console.log(`Entrou na sala: ${socket.id} (na sala: ${usuarios.size})`);
    });

    socket.on('mensagem', (texto, resposta) => {
        const responder = typeof resposta === 'function' ? resposta : () => {};
        const usuario = usuarios.get(socket.id);

        if (!usuario) {
            responder({ ok: false, motivo: 'Entre na sala para enviar mensagens.' });
            return;
        }

        const agora = Date.now();
        if (agora - ultimaMensagem < INTERVALO_MINIMO_MS) {
            infracoes++;
            if (infracoes > MAX_INFRACOES) {
                socket.disconnect(true);
                return;
            }
            responder({ ok: false, motivo: 'Calma! Uma mensagem por segundo.' });
            return;
        }
        ultimaMensagem = agora;
        infracoes = 0;

        const limpo = limparMensagem(texto);

        if (limpo === '') {
            responder({ ok: false, motivo: 'Mensagem vazia.' });
            return;
        }

        if ([...limpo].length > TAMANHO_MAXIMO_MENSAGEM) {
            responder({ ok: false, motivo: `A mensagem pode ter no máximo ${TAMANHO_MAXIMO_MENSAGEM} caracteres.` });
            return;
        }

        const filtrada = analisarMensagem(limpo);
        const textoFinal = filtrada ? emotesDeAviso(3) : substituirEmotes(limpo);

        io.to(SALA).emit('mensagem', { nome: usuario.nome, texto: textoFinal, hora: agora });
        responder({ ok: true, filtrada });
    });

    socket.on('disconnect', (motivo) => {
        liberarIp(ip);
        console.log(`Saiu: ${socket.id} (${motivo})`);

        const usuario = usuarios.get(socket.id);
        if (!usuario) return;

        removerUsuario(socket.id);

        io.to(SALA).emit('sistema', `${usuario.nome} saiu da sala.`);
        io.to(SALA).emit('usuarios', listaDeNomes());
    });
});

process.on('uncaughtException', (erro) => {
    console.error('Erro inesperado:', erro.message);
});

servidor.listen(PORTA, () => {
    console.log(`Servidor rodando na porta ${PORTA}`);
});
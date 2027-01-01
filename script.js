const botaoEntrar = document.getElementById('botao-entrar');
const inputNome = document.getElementById('input-nome');
const telaLogin = document.getElementById('tela-login');
const telaDesktop = document.getElementById('tela-desktop');
const nomeUsuarioSpan = document.getElementById('nome-usuario');

const areaTrabalho = document.getElementById('area-trabalho');
const botoesJanelas = document.getElementById('botoes-janelas');
const relogio = document.getElementById('relogio');

const botoesBarra = new Map();
const janelasPorPrograma = new Map();

const popup = document.getElementById('popup');
const popupMensagem = document.getElementById('popup-mensagem');
const popupOk = document.getElementById('popup-ok');
const popupFechar = document.getElementById('popup-fechar');
const botaoIniciar = document.getElementById('botao-iniciar');
const menuIniciar = document.getElementById('menu-iniciar');
const botaoSair = document.getElementById('botao-sair');

const menuProgramas = document.getElementById('menu-programas');
const menuNomeUsuario = document.getElementById('menu-nome-usuario');

const TAMANHO_MAXIMO_NOME = 20;

const TIPOS_IMAGEM = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const TAMANHO_MAXIMO_ARQUIVO = 10 * 1024 * 1024;
const LADO_MAXIMO_IMAGEM = 800;

const areaIcones = document.getElementById('area-icones');

const programas = [
    {
    id: 'sobre',
    icone: 'ℹ️',
    nome: 'Sobre',
    conteudo: 'Pr0j3ct_R3Tr0, um projeto de estudo.'
    },
    {
    id: 'musica',
    icone: '🎵',
    nome: 'Player de Música',
    montar: montarPlayer
    },
    {
    id: 'editor',
    icone: '🖼️',
    nome: 'Editor de Fotos',
    largura: 560,
    montar: montarEditor
    },
    {
    id: 'papel',
    icone: '🎨',
    nome: 'Papel de Parede',
    largura: 380,
    montar: montarPapelDeParede
    },
    {
    id: 'chat',
    icone: '💬',
    nome: 'Mensageiro',
    largura: 480,
    montar: montarChat
    },
    {
    id: 'mouse',
    icone: '🖱️',
    nome: 'Meu Cursor',
    largura: 480,
    montar: montarMouse
    }
];

const sons = {
    abrirJanela: new Audio('audio/sons/abrir-janela.wav'),
    login: new Audio('audio/sons/login.wav'),
    erro: new Audio('audio/sons/erro.wav'),
    chatMensagem: new Audio('audio/sons/chat-mensagem.wav')
};

const playlist = [];

const limpezasJanelas = new Map();


let somLigado = true;
let volume = 0.6;

function tocarSom(nome) {
    if (!somLigado) return;
    const som = sons[nome];
    if (!som) return;
    som.volume = volume;
    som.currentTime = 0;
    som.play().catch(() => {});
}

const FILTROS = [
    { id: 'nenhum', nome: 'Original' },
    { id: 'sepia', nome: 'Sépia antiga', css: 'sepia(0.85) contrast(1.1) brightness(0.95)' },
    { id: 'estourado', nome: 'Estourado', css: 'contrast(1.8) saturate(2.2) brightness(1.1)' },
    { id: 'pb', nome: 'Preto e branco', css: 'grayscale(1) contrast(1.3)' },
    {
        id: 'descartavel',
        nome: 'Câmera descartável',
        css: 'contrast(1.25) saturate(1.5) sepia(0.2) brightness(1.05)',
        pixels: (dados) => granulado(dados, 45)
    },
    {
        id: 'bits',
        nome: '8 bits',
        css: 'contrast(1.2) saturate(1.5)',
        pixels: (dados) => posterizar(dados, 4)
    },
    { 
    id: 'negativo_px', 
    nome: 'Negativo', 
    pixels: (dados) => {
        for (let i = 0; i < dados.length; i += 4) {
            dados[i]     = 255 - dados[i];
            dados[i + 1] = 255 - dados[i + 1];
            dados[i + 2] = 255 - dados[i + 2];
        }
    }
    },
    {
    id: 'vhs',
    nome: 'Fita VHS',
    css: 'saturate(1.7) contrast(1.2) sepia(0.25) hue-rotate(-10deg)',
    pixels: (dados, largura) => efeitoVHS(dados, largura)
    }
];

const MOLDURAS = [
    { id: 'nenhuma', nome: 'Sem moldura' },
    { id: 'janela', nome: 'Janela do Windows', desenhar: molduraJanela },
    { id: 'erro', nome: 'Caixa de aviso', desenhar: molduraAviso },
    { id: 'win95', nome: 'Windows 95', desenhar: molduraWin95 }
];

function estrelas(posicoes) {
    return posicoes.map(([x, y]) =>
        `radial-gradient(circle 1.5px at ${x}% ${y}%, #ffffff 0%, rgba(255, 255, 255, 0) 100%)`
    );
}

function solido(cor) {
    return `linear-gradient(${cor}, ${cor})`;
}

function caixa(x, y, largura, altura, fundo) {
    const px = largura >= 100 ? 0 : (x / (100 - largura)) * 100;
    const py = altura >= 100 ? 0 : (y / (100 - altura)) * 100;
    return `${fundo} ${px.toFixed(2)}% ${py.toFixed(2)}% / ${largura}% ${altura}% no-repeat`;
}

function predio(x, largura, topo, base, corLuz, passo) {
    const escuro = passo * 0.65;
    const faixas = `repeating-linear-gradient(0deg, #111a39 0 ${escuro}%, ${corLuz} ${escuro}% ${passo}%)`;
    return caixa(x, topo, largura, base - topo, faixas);
}

function bolha(x, y, tamanho) {
    const altura = (tamanho * 16 / 9).toFixed(2);
    return `radial-gradient(ellipse ${tamanho}% ${altura}% at ${x}% ${y}%, rgba(255, 255, 255, .08) 0%, rgba(255, 255, 255, .14) 70%, rgba(255, 255, 255, .55) 94%, rgba(255, 255, 255, 0) 100%)`;
}

const PAPEIS_DE_PAREDE = [
    { id: 'azul', nome: 'Azul clássico', fundo: '#3a6ea5' },
    { id: 'ceu', nome: 'Céu', fundo: 'linear-gradient(#1c6fd8 0%, #6db3f2 55%, #d4ecff 100%)' },
    { id: 'campo', nome: 'Campo', fundo: 'linear-gradient(#7ec8ff 0%, #bfe6ff 55%, #4caf50 55%, #2e7d32 100%)' },
    { id: 'por-do-sol', nome: 'Pôr do sol', fundo: 'linear-gradient(#2b1055, #d4506a 60%, #ffb347)' },
    { id: 'noite', nome: 'Noite', fundo: 'linear-gradient(#050a1f, #16295c)' },
    { 
        id: 'espaco', 
        nome: 'Espaço sideral', 
        fundo: 'radial-gradient(circle at 50% 40%, #3f2b96 0%, #1b1464 40%, #05051a 100%)' 
    },
    { 
        id: 'mar', 
        nome: 'Oceano', 
        fundo: 'linear-gradient(180deg, #87ceeb 0%, #00b4d8 35%, #0077b6 65%, #023e8a 100%)' 
    },
    { 
        id: 'floresta', 
        nome: 'Floresta', 
        fundo: 'linear-gradient(180deg, #a8d5ba 0%, #40916c 45%, #1b4332 100%)' 
    },
    { 
        id: 'aurora', 
        nome: 'Aurora boreal', 
        fundo: 'linear-gradient(135deg, #03045e 0%, #007f73 35%, #80ed99 65%, #240046 100%)' 
    },
    { 
        id: 'deserto', 
        nome: 'Deserto', 
        fundo: 'linear-gradient(180deg, #87ceeb 0%, #f4a261 50%, #e76f51 75%, #9c6644 100%)' 
    },
    { 
        id: 'lavanda', 
        nome: 'Campo de lavanda', 
        fundo: 'linear-gradient(180deg, #b8c0ff 0%, #9381ff 45%, #7251b5 75%, #4a306d 100%)' 
    },
    { 
        id: 'vulcao', 
        nome: 'Vulcão', 
        fundo: 'linear-gradient(180deg, #1b1b2f 0%, #3a0ca3 45%, #e85d04 75%, #ffba08 100%)' 
    },
    {
    id: 'colinas',
    nome: 'Colinas verdes',
    fundo: [
        'radial-gradient(ellipse 110% 34% at 20% 112%, #1f6f1b 30%, #3fa52d 99.6%, transparent 100%)',
        'radial-gradient(ellipse 120% 44% at 88% 112%, #2f8a22 20%, #5bc03f 99.6%, transparent 100%)',
        'radial-gradient(ellipse 13% 5% at 72% 24%, rgba(255, 255, 255, .95), rgba(255, 255, 255, 0) 100%)',
        'radial-gradient(ellipse 9% 4% at 66% 21%, rgba(255, 255, 255, .9), rgba(255, 255, 255, 0) 100%)',
        'radial-gradient(ellipse 11% 4.5% at 24% 14%, rgba(255, 255, 255, .9), rgba(255, 255, 255, 0) 100%)',
        'radial-gradient(ellipse 8% 3.5% at 30% 12%, rgba(255, 255, 255, .85), rgba(255, 255, 255, 0) 100%)',
        'linear-gradient(180deg, #2b74e0 0%, #5eaaf2 40%, #b9e0ff 75%, #e6f4ff 100%)'
    ].join(', ')
    },
    {
        id: 'entardecer',
        nome: 'Entardecer no mar',
        fundo: [
            'radial-gradient(ellipse 5% 20% at 50% 74%, rgba(255, 214, 140, .8), rgba(255, 214, 140, 0) 100%)',
            'linear-gradient(180deg, rgba(0, 0, 0, 0) 58%, #1d2d63 58%, #0b1538 100%)',
            'radial-gradient(ellipse 4% 7.2% at 50% 58%, #fffbe0 0%, #ffe28a 75%, rgba(255, 226, 138, 0) 100%)',
            'radial-gradient(ellipse 50% 75% at 50% 58%, rgba(255, 160, 70, .65), rgba(255, 110, 90, .25) 45%, rgba(255, 110, 90, 0) 100%)',
            'linear-gradient(180deg, #1b1446 0%, #5a2a7e 25%, #c24a7d 45%, #ff9a56 58%)'
        ].join(', ')
    },
    {
        id: 'nebulosa',
        nome: 'Nebulosa',
        fundo: [
            ...estrelas([[8, 55], [12, 18], [28, 72], [44, 12], [52, 85], [63, 40], [78, 68], [90, 22]]),
            'radial-gradient(ellipse 40% 50% at 20% 30%, rgba(180, 60, 255, .55), rgba(180, 60, 255, 0) 70%)',
            'radial-gradient(ellipse 35% 45% at 80% 25%, rgba(40, 140, 255, .5), rgba(40, 140, 255, 0) 70%)',
            'radial-gradient(ellipse 45% 40% at 60% 80%, rgba(255, 70, 140, .4), rgba(255, 70, 140, 0) 70%)',
            'radial-gradient(ellipse 30% 30% at 40% 60%, rgba(60, 220, 200, .25), rgba(60, 220, 200, 0) 70%)',
            'linear-gradient(135deg, #05030f, #120a2e 50%, #05030f)'
        ].join(', ')
    },
    {
        id: 'aero',
        nome: 'Vidro Aero',
        fundo: [
            'linear-gradient(115deg, rgba(255, 255, 255, 0) 28%, rgba(255, 255, 255, .22) 38%, rgba(255, 255, 255, 0) 48%)',
            bolha(72, 68, 6),
            bolha(28, 32, 8),
            bolha(55, 82, 3),
            bolha(88, 40, 4),
            'radial-gradient(ellipse 55% 65% at 12% 95%, rgba(120, 255, 160, .6), rgba(120, 255, 160, 0) 70%)',
            'radial-gradient(ellipse 45% 55% at 88% 8%, rgba(255, 255, 255, .55), rgba(255, 255, 255, 0) 65%)',
            'linear-gradient(135deg, #0a6fd0 0%, #25b0fb 50%, #6fe0c0 100%)'
        ].join(', ')
    },
    {
        id: 'vales',
        nome: 'Vales ao anoitecer',
        fundo: [
            'radial-gradient(ellipse 80% 30% at 10% 110%, #0d1f33 99.6%, transparent 100%)',
            'radial-gradient(ellipse 90% 34% at 70% 112%, #17314d 99.6%, transparent 100%)',
            'radial-gradient(ellipse 100% 36% at 30% 108%, #274a6d 99.6%, transparent 100%)',
            'radial-gradient(ellipse 110% 38% at 85% 106%, #3f6f94 99.6%, transparent 100%)',
            'radial-gradient(ellipse 120% 40% at 40% 104%, #6b9bbd 99.6%, transparent 100%)',
            'linear-gradient(180deg, #2a1b4d 0%, #8a4f8f 35%, #ff9d7a 65%, #ffd9a0 100%)'
        ].join(', ')
    },
    {
        id: 'crt',
        nome: 'Monitor CRT',
        fundo: [
            'repeating-linear-gradient(0deg, rgba(0, 0, 0, .3) 0px, rgba(0, 0, 0, .3) 2px, rgba(0, 0, 0, 0) 2px, rgba(0, 0, 0, 0) 4px)',
            'radial-gradient(ellipse 75% 75% at 50% 50%, #14803a 0%, #0a4a22 45%, #031a0b 80%, #010a04 100%)'
        ].join(', ')
    },
    {
    id: 'quarto-gamer',
    nome: 'Quarto gamer à noite',
    fundo: [
        'radial-gradient(ellipse 85% 85% at 50% 50%, transparent 55%, rgba(0, 0, 0, .45) 100%)',

        caixa(80.5, 73.2, 2, 1.8, solido('#555c83')),
        caixa(56, 73.2, 22, 1.8, 'linear-gradient(90deg, #23c9ff, #a34cff, #23c9ff)'),
        'radial-gradient(ellipse 18% 9% at 67% 74.1%, rgba(100, 90, 255, .45), transparent 100%)',
        caixa(54.4, 42, 11, 0.9, solido('rgba(255, 255, 255, .4)')),
        caixa(56, 44.2, 15, 0.9, solido('rgba(255, 255, 255, .3)')),
        caixa(56, 46.4, 8, 0.9, solido('rgba(160, 255, 200, .4)')),
        caixa(53.2, 40.1, 27.6, 25.5, 'radial-gradient(ellipse at 50% 50%, #3d8cff 0%, #4627a0 45%, #11152e 100%)'),
        caixa(52, 38, 30, 30, 'linear-gradient(145deg, #242d50, #090e20)'),
        caixa(65.5, 68, 3, 3.4, 'linear-gradient(90deg, #303b60, #151a30)'),
        caixa(62, 70.8, 10, 1.4, 'linear-gradient(#303b60, #151a30)'),
        caixa(88, 56, 0.6, 14, 'linear-gradient(180deg, #16c8ff, #a34cff)'),
        caixa(87, 54, 6, 18.4, 'linear-gradient(135deg, #1b2140, #0c1022)'),
        caixa(5, 72, 90, 0.5, solido('#5a5486')),
        caixa(5, 72, 90, 8, 'linear-gradient(180deg, #34304f, #151629)'),

        caixa(34.2, 56, 1.6, 17, 'linear-gradient(180deg, #a34cff, #16c8ff)'),
        caixa(29, 55.5, 12, 18.5, 'linear-gradient(135deg, #313c72, #151b3d)'),
        caixa(28.4, 54.9, 13.2, 19.7, solido('#5865a0')),

        'radial-gradient(ellipse 60% 7% at 50% 81%, rgba(120, 70, 255, .25), transparent 100%)',
        caixa(0, 80, 100, 20, 'linear-gradient(180deg, #17172f, #080b19)'),

        caixa(26.6, 12, 0.8, 39, solido('#41496b')),
        caixa(9.2, 31, 35.6, 1.2, solido('#41496b')),
        predio(10, 6, 37, 51, '#d9ad55', 14),
        predio(16.8, 7, 31.5, 51, '#6fd6ff', 12),
        predio(24.5, 5.5, 40, 51, '#d9ad55', 16),
        predio(30.5, 6.5, 34, 51, '#e8c36a', 13),
        predio(37.5, 6, 38, 51, '#6fd6ff', 15),
        'radial-gradient(ellipse 3.6% 6.4% at 38% 20%, #f2f1ff 0%, #e6e5ff 45%, rgba(168, 166, 255, .55) 60%, rgba(168, 166, 255, 0) 100%)',
        ...estrelas([[13, 15], [19, 23], [24, 16], [31, 22], [34, 14], [42, 27], [15, 28]]),
        caixa(9.2, 12, 35.6, 39, 'linear-gradient(180deg, #080e30, #253b70 65%, #63417e)'),
        caixa(7, 53, 40, 1.2, solido('#4d557a')),
        caixa(8, 10, 38, 43, solido('#41496b')),

        caixa(66.9, 15.6, 16.2, 16.8, 'linear-gradient(135deg, #6b35a8, #192d69)'),
        caixa(66, 14, 18, 20, solido('#343c62')),

        caixa(58, 36, 24, 0.7, 'linear-gradient(90deg, #ff3ea5, #7a3cff)'),

        'radial-gradient(ellipse 22% 10% at 70% 36.3%, rgba(255, 62, 165, .35), transparent 100%)',
        'radial-gradient(ellipse 22% 32% at 75% 24%, rgba(128, 70, 255, .3), transparent 100%)',
        'radial-gradient(ellipse 26% 32% at 67% 53%, rgba(61, 140, 255, .3), transparent 100%)',
        'radial-gradient(ellipse 10% 22% at 90% 63%, rgba(120, 70, 255, .3), transparent 100%)',
        'radial-gradient(ellipse 30% 40% at 27% 32%, rgba(72, 111, 255, .25), transparent 100%)',

        'linear-gradient(135deg, #11152d, #201a3d 55%, #10152b)'
    ].join(', ')
    }
];

let papelAtual = 'azul';

function botaoDeJanela(c, x, y, simbolo) {
    const vermelho = simbolo === 'X';
    const grad = c.createLinearGradient(x, y, x + 22, y + 22);
    grad.addColorStop(0, vermelho ? '#e8886f' : '#5a8cf5');
    grad.addColorStop(1, vermelho ? '#c8381a' : '#2a5bd7');
    c.fillStyle = grad;
    c.fillRect(x, y, 22, 22);
    c.strokeStyle = 'white';
    c.lineWidth = 1;
    c.strokeRect(x + 0.5, y + 0.5, 21, 21);

    c.fillStyle = 'white';
    c.font = 'bold 14px Tahoma, Verdana, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(simbolo, x + 11, y + 12);
}

function desenharBarraTitulo(c, largura, titulo, simbolos) {
    const grad = c.createLinearGradient(0, 0, 0, 30);
    grad.addColorStop(0, '#0997ff');
    grad.addColorStop(0.1, '#0053ee');
    grad.addColorStop(0.8, '#0050ee');
    grad.addColorStop(1, '#0066ff');
    c.fillStyle = grad;
    c.fillRect(0, 0, largura, 30);

    c.fillStyle = 'white';
    c.font = 'bold 14px Tahoma, Verdana, sans-serif';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(titulo, 10, 15);

    let x = largura - 6;
    [...simbolos].reverse().forEach((simbolo) => {
        x -= 22;
        botaoDeJanela(c, x, 4, simbolo);
        x -= 2;
    });
}

function molduraJanela(foto, destino) {
    const borda = 4;
    const barra = 30;

    destino.width = foto.width + borda * 2;
    destino.height = foto.height + barra + borda;
    const c = destino.getContext('2d');

    c.save();
    c.beginPath();
    c.roundRect(0, 0, destino.width, destino.height, [8, 8, 0, 0]);
    c.clip();

    c.fillStyle = '#0831d9';
    c.fillRect(0, 0, destino.width, destino.height);
    desenharBarraTitulo(c, destino.width, 'Minha foto - Visualizador', ['_', '□', 'X']);
    c.drawImage(foto, borda, barra);

    c.restore();
}

function molduraWin95(foto, destino) {
    const borda = 6;
    const barra = 24;

    destino.width = foto.width + borda * 2;
    destino.height = foto.height + barra + borda * 2;
    const c = destino.getContext('2d');

    c.fillStyle = '#c0c0c0';
    c.fillRect(0, 0, destino.width, destino.height);

    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, destino.width, 2); 
    c.fillRect(0, 0, 2, destino.height); 

    c.fillStyle = '#808080';
    c.fillRect(1, destino.height - 2, destino.width - 1, 2); 
    c.fillRect(destino.width - 2, 1, 2, destino.height - 1); 
    c.fillStyle = '#000000';
    c.fillRect(0, destino.height - 1, destino.width, 1); 
    c.fillRect(destino.width - 1, 0, 1, destino.height); 

    const xBarra = 4;
    const yBarra = 4;
    const largBarra = destino.width - 8;
    c.fillStyle = '#000080';
    c.fillRect(xBarra, yBarra, largBarra, barra);

    c.fillStyle = '#ffffff';
    c.font = 'bold 12px Tahoma, sans-serif';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText('imagem.bmp - Paint', xBarra + 6, yBarra + barra / 2);

    const btnX = xBarra + largBarra - 20;
    const btnY = yBarra + 3;
    c.fillStyle = '#c0c0c0';
    c.fillRect(btnX, btnY, 18, 18);
    c.strokeStyle = '#000000';
    c.strokeRect(btnX + 0.5, btnY + 0.5, 17, 17);
    c.fillStyle = '#000000';
    c.textAlign = 'center';
    c.fillText('x', btnX + 9, btnY + 9);

    c.drawImage(foto, borda, barra + borda);
}

function molduraAviso(foto, destino, opcoes = {}) {
    const borda = 4;
    const barra = 30;
    const margem = 12;
    const rodape = 83;

    destino.width = foto.width + (borda + margem) * 2;
    destino.height = barra + margem + foto.height + rodape + borda;
    const c = destino.getContext('2d');

    c.save();
    c.beginPath();
    c.roundRect(0, 0, destino.width, destino.height, [8, 8, 4, 4]);
    c.clip();

    c.fillStyle = '#0831d9';
    c.fillRect(0, 0, destino.width, destino.height);
    c.fillStyle = '#ece9d8';
    c.fillRect(borda, barra, destino.width - borda * 2, destino.height - barra - borda);

    desenharBarraTitulo(c, destino.width, 'Aviso', ['X']);
    c.drawImage(foto, borda + margem, barra + margem);

    const x0 = borda + margem;
    const y0 = barra + margem + foto.height + 10;

    c.fillStyle = '#f5c518';
    c.beginPath();
    c.moveTo(x0 + 16, y0);
    c.lineTo(x0 + 32, y0 + 28);
    c.lineTo(x0, y0 + 28);
    c.closePath();
    c.fill();
    c.strokeStyle = 'black';
    c.lineWidth = 1;
    c.stroke();

    c.fillStyle = 'black';
    c.font = 'bold 16px Tahoma, Verdana, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('!', x0 + 16, y0 + 20);

    const textoLegenda = opcoes.legenda?.trim() || 'Sua foto ficou incrível!';
    c.font = '14px Tahoma, Verdana, sans-serif';
    c.textAlign = 'left';
    const larguraMax = Math.max(40, destino.width - (x0 + 44) - borda - margem);
    c.fillText(textoLegenda, x0 + 44, y0 + 14, larguraMax);

    const botaoX = (destino.width - 75) / 2;
    const botaoY = y0 + 38;
    const grad = c.createLinearGradient(0, botaoY, 0, botaoY + 23);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(1, '#d6d0c0');
    c.fillStyle = grad;
    c.fillRect(botaoX, botaoY, 75, 23);
    c.strokeStyle = '#003c74';
    c.strokeRect(botaoX + 0.5, botaoY + 0.5, 74, 22);
    c.fillStyle = 'black';
    c.textAlign = 'center';
    c.fillText('OK', botaoX + 37.5, botaoY + 12);

    c.restore();
}

function criarSeletor(lista) {
    const select = document.createElement('select');
    lista.forEach((item) => {
        const opcao = document.createElement('option');
        opcao.value = item.id;
        opcao.textContent = item.nome;
        select.appendChild(opcao);
    });
    select.disabled = true;
    return select;
}

function efeitoVHS(dados, largura) {
    for (let i = 0; i < dados.length; i += 4) {
        const linha = Math.floor((i / 4) / largura);
        
        if (linha % 2 === 0) {
            dados[i]     *= 0.7; 
            dados[i + 1] *= 0.7; 
            dados[i + 2] *= 0.7; 
        }

        const ruido = (Math.random() - 0.5) * 25;
        dados[i]     += ruido;
        dados[i + 1] += ruido;
        dados[i + 2] += ruido;
    }
}


function granulado(dados, intensidade) {
    for (let i = 0; i < dados.length; i += 4) {
        const ruido = (Math.random() - 0.5) * intensidade;
        dados[i] += ruido;
        dados[i + 1] += ruido;
        dados[i + 2] += ruido;
    }
}

function posterizar(dados, niveis) {
    const passo = 255 / (niveis - 1);
    for (let i = 0; i < dados.length; i += 4) {
        dados[i] = Math.round(dados[i] / passo) * passo;
        dados[i + 1] = Math.round(dados[i + 1] / passo) * passo;
        dados[i + 2] = Math.round(dados[i + 2] / passo) * passo;
    }
}

let zTopo = 1;
let nomeUsuario = '';
let janelaTopo = null;

function mostrarAviso(mensagem) {
    popupMensagem.textContent = mensagem;
    popup.classList.remove('escondido');
    popup.style.left = `${(window.innerWidth - popup.offsetWidth) / 2}px`;
    popup.style.top = `${(window.innerHeight - popup.offsetHeight) / 2}px`;
    tocarSom('erro');
}

function fecharAviso() {
    popup.classList.add('escondido');
}

function entrar() {
    const nomeDigitado = inputNome.value.trim().replace(/\s+/g, ' ');

    if (nomeDigitado === '') {
        mostrarAviso('Por favor, digite o seu nome.');
        return;
    }

    if (nomeDigitado.length > TAMANHO_MAXIMO_NOME) {
        mostrarAviso('O nome pode ter no máximo ' + TAMANHO_MAXIMO_NOME + ' caracteres.');
        return;
    }

    const resultado = validarNome(nomeDigitado);
    if (!resultado.ok) {
        mostrarAviso(resultado.motivo);
        return;
    }

    if (nomeDigitado.length > TAMANHO_MAXIMO_NOME) {
        mostrarAviso('O nome pode ter no máximo ' + TAMANHO_MAXIMO_NOME + ' caracteres.');
        return;
    }

    nomeUsuario = nomeDigitado;

    try {
        localStorage.setItem('nome', nomeDigitado);
    } catch (erro) {
    }

    nomeUsuarioSpan.textContent = nomeDigitado;
    menuNomeUsuario.textContent = nomeDigitado;
    fecharAviso();
    telaLogin.classList.add('escondido');
    telaDesktop.classList.remove('escondido');
    tocarSom('login');
}

botaoEntrar.addEventListener('click', entrar);

inputNome.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        entrar();
    }
});

popupOk.addEventListener('click', fecharAviso);
popupFechar.addEventListener('click', fecharAviso);

function tornarArrastavel(janela) {
    const titulo = janela.querySelector('.janela-titulo');
    let deslocamentoX = 0;
    let deslocamentoY = 0;

    titulo.addEventListener('pointerdown', (event) => {
        if (event.target.closest('button')) return;
        if (janela.classList.contains('maximizada')) return;
        deslocamentoX = event.clientX - janela.offsetLeft;
        deslocamentoY = event.clientY - janela.offsetTop;

        titulo.setPointerCapture(event.pointerId);
    });

    titulo.addEventListener('pointermove', (event) => {
        if (!titulo.hasPointerCapture(event.pointerId)) return;
        let novaEsquerda = event.clientX - deslocamentoX;
        let novoTopo = event.clientY - deslocamentoY;

        const area = janela.parentElement;
        const limiteMaxEsquerda = area.clientWidth - janela.offsetWidth + 50;
        const limiteMaxTopo = area.clientHeight - janela.offsetHeight + 50;


        novaEsquerda = Math.max(-50, Math.min(novaEsquerda, limiteMaxEsquerda));
        novoTopo = Math.max(0, Math.min(novoTopo, limiteMaxTopo));

        janela.style.left = `${novaEsquerda}px`;
        janela.style.top = `${novoTopo}px`;
    });

    titulo.addEventListener('pointerup', (event) => {
        if (titulo.hasPointerCapture(event.pointerId)) {
            titulo.releasePointerCapture(event.pointerId);
        }
    });
}

function atualizarBarra(janelaAtiva) {
    botoesBarra.forEach((botao, janela) => {
        const ativa = janela === janelaAtiva;
        botao.classList.toggle('ativo', ativa);
        janela.classList.toggle('ativa', ativa);
    });
}

function definirNaoLidas(janela, quantidade) {
    const botao = botoesBarra.get(janela);
    if (!botao) return;

    const titulo = janela.querySelector('.janela-titulo span').textContent;
    botao.textContent = quantidade > 0 ? `${titulo} (${quantidade})` : titulo;
    botao.classList.toggle('piscando', quantidade > 0);
}

function trazerParaFrente(janela) {
    if (janela !== janelaTopo) {
        zTopo++;
        janela.style.zIndex = zTopo;
        janelaTopo = janela;
    }
    atualizarBarra(janela);
}

function encontrarJanelaTopo() {
    let candidata = null;
    let maiorZ = -1;

    botoesBarra.forEach((botao, janela) => {
        if (!janela.classList.contains('minimizada')) {
            const z = Number(janela.style.zIndex);
            if (z > maiorZ) {
                maiorZ = z;
                candidata = janela;
            }
        }
    });

    return candidata;
}

function alternarJanela(janela) {

    if (janela.classList.contains('minimizada')) {
        janela.classList.remove('minimizada');
        trazerParaFrente(janela);
    } else if (janela === janelaTopo) {
    minimizarJanela(janela);
    } else {
        trazerParaFrente(janela);
    }
}

function configurarBotaoMinimizar(janela) {
    const botao = janela.querySelector('.janela-minimizar');
    if (botao) {
        botao.addEventListener('click', () => minimizarJanela(janela));
    }
}

function configurarJanela(janela) {
    tornarArrastavel(janela);
    configurarBotaoFechar(janela);
    configurarBotaoMinimizar(janela);
    configurarBotaoMaximizar(janela);
    janela.addEventListener('pointerdown', () => trazerParaFrente(janela));
}

function fecharJanela(janela) {
    janelasPorPrograma.delete(janela.dataset.programaId);
    
    const botao = botoesBarra.get(janela);
    if (botao) botao.remove();
    botoesBarra.delete(janela);
    const limpeza = limpezasJanelas.get(janela);
    if (limpeza) limpeza();
    limpezasJanelas.delete(janela);
    janela.remove();

    if (janela === janelaTopo) {
        janelaTopo = encontrarJanelaTopo();
        atualizarBarra(janelaTopo);
    }
}

function configurarBotaoFechar(janela) {
    const botaoFechar = janela.querySelector('.janela-fechar');
    if (botaoFechar) {
        botaoFechar.addEventListener('click', () => fecharJanela(janela));
    }
}

let contadorJanelas = 0;

function desselecionarIcones() {
    areaIcones.querySelectorAll('.icone').forEach(icone => {
        icone.classList.remove('selecionado');
    });
}

function criarIcone(programa) {
    const icone = document.createElement('div');
    icone.className = 'icone';

    const imagem = document.createElement('span');
    imagem.className = 'icone-imagem';
    imagem.textContent = programa.icone;

    const nome = document.createElement('span');
    nome.className = 'icone-nome';
    nome.textContent = programa.nome;

    icone.append(imagem, nome);

    icone.addEventListener('dblclick', () => abrirJanela(programa));

    icone.addEventListener('click', (evento) => {
        evento.stopPropagation();
        desselecionarIcones();
        icone.classList.add('selecionado');
    });

    return icone;
}

function criarItemMenu(programa) {
    const item = document.createElement('div');
    item.className = 'menu-item';
    item.textContent = `${programa.icone} ${programa.nome}`;

    item.addEventListener('click', () => {
        abrirJanela(programa);
        menuIniciar.classList.add('escondido');
    });

    return item;
}

programas.forEach(programa => {
    areaIcones.appendChild(criarIcone(programa));
    menuProgramas.appendChild(criarItemMenu(programa));
});

function abrirJanela(programa) {
    const existente = janelasPorPrograma.get(programa.id);

    if (existente) {
        existente.classList.remove('minimizada');
        trazerParaFrente(existente);
        return;
    }
    
    const janela = document.createElement('div');
    janela.className = 'janela';
    janela.dataset.programaId = programa.id;

    if (programa.largura) {
    janela.style.width = `${programa.largura}px`;
}

    const barra = document.createElement('div');
    barra.className = 'janela-titulo';

    const spanTitulo = document.createElement('span');
    spanTitulo.textContent = programa.nome;

    const botoes = document.createElement('div');
    botoes.className = 'janela-botoes';

    const botaoMinimizar = document.createElement('button');
    botaoMinimizar.className = 'janela-minimizar';
    botaoMinimizar.textContent = '_';
    botaoMinimizar.title = 'Minimizar';

    const botaoMaximizar = document.createElement('button');
    botaoMaximizar.className = 'janela-maximizar';
    botaoMaximizar.textContent = '□';
    botaoMaximizar.title = 'Maximizar';

    const botaoFechar = document.createElement('button');
    botaoFechar.className = 'janela-fechar';
    botaoFechar.textContent = 'X';
    botaoFechar.title = 'Fechar';

    botoes.append(botaoMinimizar, botaoMaximizar, botaoFechar);
    barra.append(spanTitulo, botoes);

    const corpo = document.createElement('div');
    corpo.className = 'janela-corpo';
    let limpeza = null;

    if (programa.montar) {
        limpeza = programa.montar(corpo);
    } else {
        corpo.textContent = programa.conteudo;
    }

    janela.append(barra, corpo);

    const deslocamento = (contadorJanelas % 8) * 30;
    janela.style.left = `${150 + deslocamento}px`;
    janela.style.top = `${100 + deslocamento}px`;
    contadorJanelas++;

    areaTrabalho.appendChild(janela);
    configurarJanela(janela);

    const botaoBarra = document.createElement('button');
    botaoBarra.className = 'botao-janela';
    botaoBarra.textContent = programa.nome;
    botaoBarra.addEventListener('click', () => alternarJanela(janela));
    botoesBarra.set(janela, botaoBarra);
    janelasPorPrograma.set(programa.id, janela);
    if (limpeza) limpezasJanelas.set(janela, limpeza);
    botoesJanelas.appendChild(botaoBarra);

    trazerParaFrente(janela);
    tocarSom('abrirJanela');
}

function minimizarJanela(janela) {
    janela.classList.add('minimizada');
    janelaTopo = encontrarJanelaTopo();
    atualizarBarra(janelaTopo);
}

function alternarMaximizar(janela) {
    const maximizada = janela.classList.toggle('maximizada');
    const botao = janela.querySelector('.janela-maximizar');

    if (botao) {
        botao.textContent = maximizada ? '❐' : '□';
        botao.title = maximizada ? 'Restaurar' : 'Maximizar';
    }

    trazerParaFrente(janela);
}

function configurarBotaoMaximizar(janela) {
    const botao = janela.querySelector('.janela-maximizar');
    if (botao) {
        botao.addEventListener('click', () => alternarMaximizar(janela));
    }

    janela.querySelector('.janela-titulo').addEventListener('dblclick', (evento) => {
        if (evento.target.closest('button')) return;
        alternarMaximizar(janela);
    });
}

telaDesktop.addEventListener('click', () => {
    desselecionarIcones();
    menuIniciar.classList.add('escondido');
});

function sair() {
    menuIniciar.classList.add('escondido');

    [...botoesBarra.keys()].forEach(fecharJanela);

    janelaTopo = null;
    nomeUsuario = '';
    contadorJanelas = 0;

    desselecionarIcones();
    telaDesktop.classList.add('escondido');
    telaLogin.classList.remove('escondido');
    inputNome.focus();
    inputNome.select();
}

botaoSair.addEventListener('click', sair);

tornarArrastavel(popup);

function atualizarRelogio() {
    const agora = new Date();
    relogio.textContent = agora.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

atualizarRelogio();
setInterval(atualizarRelogio, 1000);

botaoIniciar.addEventListener('click', (evento) => {
    evento.stopPropagation();
    menuIniciar.classList.toggle('escondido');
});

menuIniciar.addEventListener('click', (evento) => {
    evento.stopPropagation();
});

function aplicarPapelDeParede(id) {
    const papel = PAPEIS_DE_PAREDE.find((p) => p.id === id);
    if (!papel) return false;

    telaDesktop.style.setProperty('--papel-de-parede', papel.fundo);
    papelAtual = id;
    return true;
}

function montarPapelDeParede(corpo) {
    let escolhido = papelAtual;

    const monitor = document.createElement('div');
    monitor.className = 'papel-monitor';

    const tela = document.createElement('div');
    tela.className = 'papel-tela';

    for (let i = 0; i < 3; i++) {
        const miniIcone = document.createElement('span');
        miniIcone.className = 'papel-mini-icone';
        miniIcone.style.top = `${8 + i * 22}px`;
        tela.appendChild(miniIcone);
    }

    const miniBarra = document.createElement('div');
    miniBarra.className = 'papel-mini-barra';
    const miniIniciar = document.createElement('span');
    miniIniciar.className = 'papel-mini-iniciar';
    miniBarra.appendChild(miniIniciar);
    tela.appendChild(miniBarra);

    monitor.appendChild(tela);

    const nomePapel = document.createElement('p');
    nomePapel.className = 'papel-nome';

    const lista = document.createElement('div');
    lista.className = 'papel-lista';

    const botaoAplicar = document.createElement('button');
    botaoAplicar.textContent = 'Aplicar';

    const miniaturas = new Map();

    function selecionar(id) {
        const papel = PAPEIS_DE_PAREDE.find((p) => p.id === id);
        if (!papel) return;

        escolhido = id;
        tela.style.setProperty('--papel-de-parede', papel.fundo);
        nomePapel.textContent = papel.nome;
        miniaturas.forEach((botao, botaoId) => {
            botao.classList.toggle('selecionada', botaoId === id);
        });
        botaoAplicar.disabled = id === papelAtual;
    }

    PAPEIS_DE_PAREDE.forEach((papel) => {
        const miniatura = document.createElement('button');
        miniatura.className = 'papel-miniatura';
        miniatura.title = papel.nome;
        miniatura.style.setProperty('--papel-de-parede', papel.fundo);
        miniatura.addEventListener('click', () => selecionar(papel.id));
        miniaturas.set(papel.id, miniatura);
        lista.appendChild(miniatura);
    });

    botaoAplicar.addEventListener('click', () => {
        if (!aplicarPapelDeParede(escolhido)) return;

        try {
            localStorage.setItem('papelDeParede', escolhido);
        } catch (erro) {
        }

        botaoAplicar.disabled = true;
    });

    const acoes = document.createElement('div');
    acoes.className = 'papel-acoes';
    acoes.appendChild(botaoAplicar);

    corpo.append(monitor, nomePapel, lista, acoes);
    selecionar(papelAtual);

    return null;
}

function montarPlayer(corpo) {
    if (playlist.length === 0) {
        const aviso = document.createElement('p');
        aviso.textContent = 'Nenhuma faixa disponível ainda.';
        corpo.appendChild(aviso);
        return null;
    }
    const audio = new Audio();
    let faixaAtual = 0;

    const nomeFaixa = document.createElement('p');
    const botaoPlay = document.createElement('button');
    botaoPlay.textContent = '▶';

    function carregarFaixa(indice) {
        faixaAtual = indice;
        const faixa = playlist[indice];
        audio.src = faixa.arquivo;
        nomeFaixa.textContent = `${faixa.titulo} - ${faixa.artista}`;
    }

    botaoPlay.addEventListener('click', () => {
        if (audio.paused) {
            audio.play().catch((erro) => console.log('Erro no player:', erro));
        } else {
            audio.pause();
        }
    });

    audio.addEventListener('play', () => { botaoPlay.textContent = '⏸'; });
    audio.addEventListener('pause', () => { botaoPlay.textContent = '▶'; });

    carregarFaixa(0);
    corpo.append(nomeFaixa, botaoPlay);

    return () => {
        audio.pause();
        audio.src = '';
    };
}

try {
    const nomeSalvo = localStorage.getItem('nome');
    if (nomeSalvo) {
        inputNome.value = nomeSalvo.slice(0, TAMANHO_MAXIMO_NOME);
    }
} catch (erro) {
}

try {
    const papelSalvo = localStorage.getItem('papelDeParede');
    if (papelSalvo) aplicarPapelDeParede(papelSalvo);
} catch (erro) {
}

window.addEventListener('dragover', (evento) => evento.preventDefault());
window.addEventListener('drop', (evento) => evento.preventDefault());

function montarEditor(corpo) {
    const ferramentas = document.createElement('div');
    ferramentas.className = 'editor-ferramentas';

    const inputArquivo = document.createElement('input');
    inputArquivo.type = 'file';
    inputArquivo.accept = TIPOS_IMAGEM.join(',');
    inputArquivo.className = 'escondido';

    const botaoAbrir = document.createElement('button');
    botaoAbrir.textContent = 'Abrir imagem...';

    const botaoSalvar = document.createElement('button');
    botaoSalvar.textContent = 'Salvar';
    botaoSalvar.disabled = true;

    const botaoZoom = document.createElement('button');
    botaoZoom.textContent = 'Tamanho real';
    botaoZoom.disabled = true;

    const seletor = criarSeletor(FILTROS);
    const seletorMoldura = criarSeletor(MOLDURAS);

    const inputLegenda = document.createElement('input');
    inputLegenda.type = 'text';
    inputLegenda.maxLength = 40;
    inputLegenda.placeholder = 'Texto do aviso...';
    inputLegenda.value = 'Sua foto ficou incrível!';
    inputLegenda.classList.add('escondido'); 

    ferramentas.append(botaoAbrir, botaoSalvar, botaoZoom, seletor, seletorMoldura, inputLegenda, inputArquivo);

    seletor.addEventListener('change', () => {
        filtroAtual = seletor.value;
        renderizar();
    });

    seletorMoldura.addEventListener('change', () => {
        molduraAtual = seletorMoldura.value;
        inputLegenda.classList.toggle('escondido', molduraAtual !== 'erro');
        renderizar();
    });

    inputLegenda.addEventListener('input', renderizar);
    
    botaoZoom.addEventListener('click', () => {
    const ajustada = area.classList.toggle('ajustada');
    botaoZoom.textContent = ajustada ? 'Tamanho real' : 'Ajustar à janela';
    });

    const area = document.createElement('div');
    area.className = 'editor-area ajustada';

    const canvas = document.createElement('canvas');
    canvas.className = 'editor-canvas';
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    const original = document.createElement('canvas');
    const ctxOriginal = original.getContext('2d');
    const editado = document.createElement('canvas');
    const ctxEditado = editado.getContext('2d');

    let filtroAtual = 'nenhum';
    let molduraAtual = 'nenhuma';

    function desenharVazio() {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#808080';
        ctx.font = '16px Tahoma, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Nenhuma imagem aberta', canvas.width / 2, canvas.height / 2);
    }

function renderizar() {
    const filtro = FILTROS.find((f) => f.id === filtroAtual);
    const moldura = MOLDURAS.find((m) => m.id === molduraAtual);
    if (!filtro || !moldura) return;

    editado.width = original.width;
    editado.height = original.height;
    ctxEditado.filter = filtro.css || 'none';
    ctxEditado.drawImage(original, 0, 0);
    ctxEditado.filter = 'none';

    if (filtro.pixels) {
        const dadosImagem = ctxEditado.getImageData(0, 0, editado.width, editado.height);
        filtro.pixels(dadosImagem.data, editado.width);
        ctxEditado.putImageData(dadosImagem, 0, 0);
    }

    if (moldura.desenhar) {
        moldura.desenhar(editado, canvas, { legenda: inputLegenda.value });
    } else {
        canvas.width = editado.width;
        canvas.height = editado.height;
        ctx.drawImage(editado, 0, 0);
    }
}


    function carregarImagem(arquivo) {
        if (!TIPOS_IMAGEM.includes(arquivo.type)) {
            mostrarAviso('Formato não suportado. Use PNG, JPG, WEBP ou GIF.');
            return;
        }
        if (arquivo.size > TAMANHO_MAXIMO_ARQUIVO) {
            mostrarAviso('A imagem é grande demais. O limite é de 10 MB.');
            return;
        }

        const url = URL.createObjectURL(arquivo);
        const imagem = new Image();

        imagem.onload = () => {
            URL.revokeObjectURL(url);
            const escala = Math.min(1, LADO_MAXIMO_IMAGEM / Math.max(imagem.width, imagem.height));
            canvas.width = Math.round(imagem.width * escala);
            canvas.height = Math.round(imagem.height * escala);

            original.width = canvas.width;
            original.height = canvas.height;
            ctxOriginal.drawImage(imagem, 0, 0, canvas.width, canvas.height);

            filtroAtual = 'nenhum';
            molduraAtual = 'nenhuma';
            seletor.value = 'nenhum';
            seletorMoldura.value = 'nenhuma';
            inputLegenda.classList.add('escondido');
            renderizar();

            botaoSalvar.disabled = false;
            seletor.disabled = false;
            seletorMoldura.disabled = false;
            botaoZoom.disabled = false;
    };

        imagem.onerror = () => {
            URL.revokeObjectURL(url);
            mostrarAviso('Não foi possível abrir essa imagem.');
        };

        imagem.src = url;
    }

    botaoAbrir.addEventListener('click', () => inputArquivo.click());

    inputArquivo.addEventListener('change', () => {
        const arquivo = inputArquivo.files[0];
        if (arquivo) carregarImagem(arquivo);
        inputArquivo.value = '';
    });

        area.addEventListener('dragenter', (evento) => {
        evento.preventDefault();
        area.classList.add('arrastando');
    });

    area.addEventListener('dragover', (evento) => {
        evento.preventDefault();
    });

    area.addEventListener('dragleave', (evento) => {
        if (!area.contains(evento.relatedTarget)) {
            area.classList.remove('arrastando');
        }
    });

    area.addEventListener('drop', (evento) => {
        evento.preventDefault();
        area.classList.remove('arrastando');

        const arquivo = evento.dataTransfer.files[0];
        if (arquivo) carregarImagem(arquivo);
    });

    botaoSalvar.addEventListener('click', () => {
        canvas.toBlob((blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'minha-foto-retro.png';
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }, 'image/png');
    });

    desenharVazio();
    area.appendChild(canvas);
    corpo.append(ferramentas, area);

    return null;
}

const URL_SERVIDOR = ['localhost', '127.0.0.1'].includes(location.hostname)
    ? 'http://localhost:3000'
    : '';

const MAX_LINHAS_CHAT = 200;
const INTERVALO_ENVIO_MS = 1000;

let promessaSocket = null;
let tokenDaSessao = '';

function gerarToken() {
    if (window.crypto && window.crypto.randomUUID) {
        return crypto.randomUUID();
    }
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function obterToken() {
    if (tokenDaSessao) return tokenDaSessao;

    try {
        const salvo = localStorage.getItem('tokenChat');
        if (/^[A-Za-z0-9-]{16,64}$/.test(salvo || '')) {
            tokenDaSessao = salvo;
        } else {
            tokenDaSessao = gerarToken();
            localStorage.setItem('tokenChat', tokenDaSessao);
        }
    } catch (erro) {
        tokenDaSessao = tokenDaSessao || gerarToken();
    }

    return tokenDaSessao;
}

function carregarClienteSocket() {
    if (typeof io !== 'undefined') return Promise.resolve();

    if (!promessaSocket) {
        promessaSocket = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = `${URL_SERVIDOR}/socket.io/socket.io.js`;
            script.onload = resolve;
            script.onerror = () => {
                promessaSocket = null;
                script.remove();
                reject(new Error('servidor indisponivel'));
            };
            document.head.appendChild(script);
        });
    }

    return promessaSocket;
}

function montarChat(corpo) {
    const raiz = document.createElement('div');
    raiz.className = 'chat';

    const status = document.createElement('div');
    status.className = 'chat-status';
    status.textContent = 'Conectando...';

    const principal = document.createElement('div');
    principal.className = 'chat-principal';

    const mensagens = document.createElement('div');
    mensagens.className = 'chat-mensagens';

    const lateral = document.createElement('div');
    lateral.className = 'chat-lateral';

    const tituloLista = document.createElement('div');
    tituloLista.className = 'chat-lateral-titulo';
    tituloLista.textContent = 'Online';

    const lista = document.createElement('ul');
    lista.className = 'chat-usuarios';

    lateral.append(tituloLista, lista);
    principal.append(mensagens, lateral);

    const painelEmotes = document.createElement('div');
    painelEmotes.className = 'chat-emotes escondido';

    const barra = document.createElement('div');
    barra.className = 'chat-barra';

    const botaoEmote = document.createElement('button');
    botaoEmote.textContent = '😀';
    botaoEmote.title = 'Emotes';

    const campo = document.createElement('input');
    campo.type = 'text';
    campo.maxLength = 300;
    campo.placeholder = 'Digite uma mensagem...';
    campo.autocomplete = 'off';

    const botaoEnviar = document.createElement('button');
    botaoEnviar.textContent = 'Enviar';

    barra.append(botaoEmote, campo, botaoEnviar);
    raiz.append(status, principal, painelEmotes, barra);
    corpo.appendChild(raiz);

    let socket = null;
    let ativo = true;
    let nomeNaSala = '';
    let ultimoEnvio = 0;
    let boasVindasMostradas = false;

    const silenciados = new Set();
    let naoLidas = 0;
    let observador = null;

    function setHabilitado(sim) {
        campo.disabled = !sim;
        botaoEnviar.disabled = !sim;
        botaoEmote.disabled = !sim;
        if (!sim) painelEmotes.classList.add('escondido');
    }

    function adicionarLinha(linha) {
        const perto = mensagens.scrollHeight - mensagens.scrollTop - mensagens.clientHeight < 40;
        mensagens.appendChild(linha);

        while (mensagens.children.length > MAX_LINHAS_CHAT) {
            mensagens.firstChild.remove();
        }

        if (perto) mensagens.scrollTop = mensagens.scrollHeight;
    }

    function linhaSistema(texto) {
        const linha = document.createElement('div');
        linha.className = 'chat-sistema';
        linha.textContent = texto;
        adicionarLinha(linha);
    }

        function janelaDoChat() {
        return corpo.closest('.janela');
    }

    function chatEmUso() {
        const janela = janelaDoChat();
        return !!janela && janela.classList.contains('ativa') && !document.hidden;
    }

    function contarNaoLida() {
        const janela = janelaDoChat();
        if (!janela) return;
        naoLidas++;
        definirNaoLidas(janela, naoLidas);
    }

    function limparNaoLidas() {
        if (naoLidas === 0) return;
        naoLidas = 0;
        const janela = janelaDoChat();
        if (janela) definirNaoLidas(janela, 0);
    }

    function alternarSilencio(nome, item) {
        const silenciar = !silenciados.has(nome);

        if (silenciar) {
            silenciados.add(nome);
        } else {
            silenciados.delete(nome);
        }

        item.classList.toggle('silenciado', silenciar);
        item.title = silenciar ? 'Clique para reativar' : 'Clique para silenciar';
        linhaSistema(silenciar ? `Você silenciou ${nome}.` : `Você reativou ${nome}.`);
    }

    function receberMensagem(dados) {
        if (!dados || typeof dados.nome !== 'string' || typeof dados.texto !== 'string') return;
        if (silenciados.has(dados.nome)) return;

        const minha = dados.nome === nomeNaSala;

        const linha = document.createElement('div');
        linha.className = minha ? 'chat-msg minha' : 'chat-msg';

        const cabecalho = document.createElement('div');

        if (Number.isFinite(dados.hora)) {
            const hora = document.createElement('span');
            hora.className = 'chat-hora';
            hora.textContent = new Date(dados.hora).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit'
            });
            cabecalho.appendChild(hora);
        }

        const nome = document.createElement('span');
        nome.className = 'chat-nome';
        nome.textContent = dados.nome.slice(0, 40);
        cabecalho.appendChild(nome);

        const texto = document.createElement('div');
        texto.className = 'chat-texto';
        texto.textContent = dados.texto.slice(0, 1200);

        linha.append(cabecalho, texto);
        adicionarLinha(linha);

        if (!minha) {
            tocarSom('chatMensagem');
            if (!chatEmUso()) contarNaoLida();
        }
    }

    function atualizarLista(nomes) {
        lista.replaceChildren();
        if (!Array.isArray(nomes)) return;

        nomes.slice(0, 100).forEach((nome) => {
            const item = document.createElement('li');
            item.textContent = String(nome).slice(0, 40);

            if (nome === nomeNaSala) {
                item.classList.add('eu');
            } else {
                item.classList.add('clicavel');
                item.title = silenciados.has(nome) ? 'Clique para reativar' : 'Clique para silenciar';
                item.classList.toggle('silenciado', silenciados.has(nome));
                item.addEventListener('click', () => alternarSilencio(nome, item));
            }

            lista.appendChild(item);
        });

        tituloLista.textContent = `Online (${nomes.length})`;
    }

    function entrarNaSala() {
        if (!ativo) return;
        status.textContent = 'Entrando na sala...';

        socket.timeout(5000).emit('entrar', { nome: nomeUsuario, token: obterToken() }, (erro, resposta) => {
            if (!ativo) return;

            if (erro || !resposta || !resposta.ok) {
                nomeNaSala = '';
                setHabilitado(false);
                status.textContent = 'Não foi possível entrar na sala.';
                linhaSistema(resposta?.motivo || 'O servidor não respondeu.');
                return;
            }

            nomeNaSala = resposta.nome;
            status.textContent = `Conectado como ${nomeNaSala}`;
            atualizarLista(resposta.usuarios);
            setHabilitado(true);
            campo.focus();

            if (!boasVindasMostradas) {
                boasVindasMostradas = true;
                linhaSistema('Bem-vindo(a)! Chat público: não compartilhe dados pessoais.');
            }
        });
    }

    function enviar() {
        const texto = campo.value.trim();
        if (texto === '' || !socket || !nomeNaSala) return;

        const agora = Date.now();
        if (agora - ultimoEnvio < INTERVALO_ENVIO_MS) return;
        ultimoEnvio = agora;

        campo.value = '';

        socket.timeout(5000).emit('mensagem', texto, (erro, resposta) => {
            if (!ativo) return;

            if (erro || !resposta) {
                linhaSistema('O servidor não respondeu.');
                return;
            }

            if (!resposta.ok) {
                linhaSistema(resposta.motivo);
                if (campo.value === '') campo.value = texto;
                return;
            }

            if (resposta.filtrada) {
                linhaSistema('Sua mensagem foi trocada por emotes porque continha palavras bloqueadas.');
            }
        });
    }

    function inserirNoCampo(texto) {
        if (campo.value.length + texto.length > campo.maxLength) return;
        const inicio = campo.selectionStart ?? campo.value.length;
        const fim = campo.selectionEnd ?? inicio;
        campo.setRangeText(texto, inicio, fim, 'end');
        campo.focus();
    }

    function conectar() {
        socket = io(URL_SERVIDOR);

        socket.on('connect', entrarNaSala);

        socket.on('connect_error', () => {
            if (!ativo) return;
            nomeNaSala = '';
            setHabilitado(false);
            status.textContent = 'Sem conexão. Tentando de novo...';
        });

        socket.on('disconnect', (motivo) => {
            if (!ativo) return;
            nomeNaSala = '';
            setHabilitado(false);

            if (motivo === 'io server disconnect') {
                status.textContent = 'Desconectado pelo servidor.';
                linhaSistema('Você foi desconectado (entrou em outra janela ou enviou mensagens rápido demais). Feche e abra o Mensageiro para voltar.');
            } else {
                status.textContent = 'Conexão perdida. Tentando reconectar...';
            }
        });

        socket.on('sistema', (texto) => {
            if (typeof texto === 'string') linhaSistema(texto.slice(0, 200));
        });

        socket.on('usuarios', atualizarLista);
        socket.on('mensagem', receberMensagem);
    }

    if (typeof EMOTES !== 'undefined') {
        Object.entries(EMOTES).forEach(([codigo, emoji]) => {
            const botao = document.createElement('button');
            botao.textContent = emoji;
            botao.title = `:${codigo}:`;
            botao.addEventListener('click', () => inserirNoCampo(emoji));
            painelEmotes.appendChild(botao);
        });
    }

    botaoEmote.addEventListener('click', () => painelEmotes.classList.toggle('escondido'));
    botaoEnviar.addEventListener('click', enviar);

    campo.addEventListener('keydown', (evento) => {
        if (evento.key === 'Enter' && !evento.repeat && !evento.isComposing) {
            evento.preventDefault();
            enviar();
        }
    });

    setHabilitado(false);

    function aoMudarVisibilidade() {
        if (chatEmUso()) limparNaoLidas();
    }

    document.addEventListener('visibilitychange', aoMudarVisibilidade);

    Promise.resolve().then(() => {
        const janela = janelaDoChat();
        if (!janela || !ativo) return;

        observador = new MutationObserver(aoMudarVisibilidade);
        observador.observe(janela, { attributes: true, attributeFilter: ['class'] });
    });

    if (!URL_SERVIDOR) {
        status.textContent = 'Chat indisponível nesta versão do site.';
    } else {
        carregarClienteSocket().then(
            () => {
                if (ativo) conectar();
            },
            () => {
                if (!ativo) return;
                status.textContent = 'Servidor do chat indisponível.';
                linhaSistema('Não foi possível falar com o servidor. Feche e abra o Mensageiro para tentar de novo.');
            }
        );
    }

    return () => {
        ativo = false;
        document.removeEventListener('visibilitychange', aoMudarVisibilidade);
        if (observador) observador.disconnect();
        if (socket) socket.disconnect();
    };
}

const LADO_CURSOR = 16;
const ESCALA_CURSOR = 2;
const CHAVE_MOUSE = 'configMouse';
const ER_COR = /^#[0-9a-fA-F]{6}$/;

const MODELOS_CURSOR = [
    {
        id: 'seta', nome: 'Seta', hx: 0, hy: 0,
        cores: { o: '#000000', a: '#ffffff' },
        rotulos: { o: 'Contorno', a: 'Preenchimento' },
        arte: [
            'o...............',
            'oo..............',
            'oao.............',
            'oaao............',
            'oaaao...........',
            'oaaaao..........',
            'oaaaaao.........',
            'oaaaaaao........',
            'oaaaaaaao.......',
            'oaaaaaooo.......',
            'oaaoaao.........',
            'oao.oaao........',
            'oo..oaao........',
            'o....oaao.......',
            '.....oaao.......',
            '.....oooo.......'
        ].join('')
    },
    {
        id: 'coracao', nome: 'Coração', hx: 8, hy: 7,
        cores: { o: '#000000', a: '#e02020' },
        rotulos: { o: 'Contorno', a: 'Cor' },
        arte: [
            '................',
            '..oooo....oooo..',
            '.oaaaao..oaaaao.',
            'oawwaaaooaaaaaao',
            'oawaaaaaaaaaaaao',
            'oaaaaaaaaaaaaaao',
            'oaaaaaaaaaaaaaao',
            '.oaaaaaaaaaaaao.',
            '..oaaaaaaaaaao..',
            '...oaaaaaaaao...',
            '....oaaaaaao....',
            '.....oaaaao.....',
            '......oaao......',
            '.......oo.......',
            '................',
            '................'
        ].join('')
    },
    {
        id: 'estrela', nome: 'Estrela', hx: 8, hy: 8,
        cores: { o: '#7a4a00', a: '#f5d30f' },
        rotulos: { o: 'Contorno', a: 'Cor' },
        arte: [
            '................',
            '................',
            '.......oo.......',
            '......oaao......',
            '......oaao......',
            '..ooooawaaoooo..',
            '.oaaaawaaaaaaao.',
            '..oaaawaaaaaao..',
            '...oaaaaaaaao...',
            '....oaaaaaao....',
            '....oaaaaaao....',
            '....oaaaaaao....',
            '...oaaaooaaao...',
            '...oaoo..ooao...',
            '....o......o....',
            '................'
        ].join('')
    },
    {
        id: 'martini', nome: 'Martíni', hx: 8, hy: 8,
        cores: { o: '#4a4a4a', a: '#7ce0d3', b: '#2bb02b', c: '#8a5a2b' },
        rotulos: { o: 'Vidro', a: 'Bebida', b: 'Azeitona', c: 'Palito' },
        arte: [
            '..............c.',
            '.............c..',
            '..ooooooooooco..',
            '.o.........c..o.',
            '..o.......c..o..',
            '...oawwaacaao...',
            '....oaabbaao....',
            '.....oabbao.....',
            '......oaao......',
            '.......oo.......',
            '.......oo.......',
            '.......oo.......',
            '.......oo.......',
            '.......oo.......',
            '....oooooooo....',
            '................'
        ].join('')
    },
    {
        id: 'gato', nome: 'Gato', hx: 8, hy: 8,
        cores: { o: '#000000', a: '#f58a1f', b: '#ff8fb8' },
        rotulos: { o: 'Contorno', a: 'Pelagem', b: 'Orelhas e nariz' },
        arte: [
            '..o..........o..',
            '.oao........oao.',
            '.oaao......oaao.',
            '.oabao....oabao.',
            '.oabbaooooabbao.',
            '.oabaaaaaaaabao.',
            '..oaaaaaaaaaao..',
            '.oaaaaaaaaaaaao.',
            '.oaaakaaaakaaao.',
            'ooaaakaaaakaaaoo',
            '.oaaaaabbaaaaao.',
            'ooaaaaoaaoaaaaoo',
            '..oaaaaooaaaao..',
            '...ooaaaaaaoo...',
            '.....oooooo.....',
            '................'
        ].join('')
    },
    {
        id: 'fantasma', nome: 'Fantasma', hx: 8, hy: 8,
        cores: { o: '#5b6fa8', a: '#ffffff', b: '#ffb3d1' },
        rotulos: { o: 'Contorno', a: 'Corpo', b: 'Bochechas' },
        arte: [
            '.......oo.......',
            '.....ooaaoo.....',
            '...ooaaaaaaoo...',
            '..oaaaaaaaaaao..',
            '..oaaaaaaaaaao..',
            '.oaaaaaaaaaaaao.',
            '.oaaakkaakkaaao.',
            '.oaaakkaakkaaao.',
            '.oabbaaaaaabbao.',
            '.oaaaaaooaaaaao.',
            '.oaaaaaaaaaaaao.',
            '.oaaaaaaaaaaaao.',
            '.oaaaaaaaaaaaao.',
            '.oaaaooaaooaaao.',
            '.oaaaooaaooaaao.',
            '..ooo..oo..ooo..'
        ].join('')
    },
    {
    id: 'peixe_azul_diagonal',
    nome: 'Peixe Azul',
    hx: 1, hy: 1, 
    cores: {
        o: '#0a0a0a', 
        a: '#78dce8', 
        b: '#8e9aaf', 
        k: '#000000'  
    },
    rotulos: {
        o: 'Contorno',
        a: 'Corpo',
        b: 'Sombra / Nadadeira',
        k: 'Olho'
    },
    arte: [
        '.oooo...........',
        'oaaaaooo........',
        'oakaaaaao.......',
        'oabaaaaabbo.....',
        '.obbaaaaaabo....',
        '..obbaaaaaao....',
        '.obbaaaaaaaao...',
        'obbaaaaaaaaao...',
        '.obbaaaaaaaao...',
        '..obbaaaaaaooo..',
        '...oobbaaaaoaao.',
        '.....ooooooabbao',
        '........oabaaao.',
        '........oabbbo..',
        '.........oooo...',
        '................'
    ].join('')
    },
    {
        id: 'mao_apontando',
        nome: 'Mão Apontando',
        hx: 5, hy: 1, 
        cores: { o: '#1a1a1a', a: '#ffffff', b: '#e2e8f0' },
        rotulos: { o: 'Contorno', a: 'Luva', b: 'Sombra' },
        arte: [
            '....oo..........',
            '...oaao.........',
            '...oaao.........',
            '...oaao.........',
            '...oaaoooo......',
            '...oaaoaaooo....',
            '.oooaaoaaoaao...',
            'oaaoaaoaaoaaoo..',
            'oaaoaaaaaaaabo..',
            '.oaaaaaaaaaabo..',
            '.oaaaaaaaaabbo..',
            '..oaaaaaaabbbo..',
            '..oaaaaaabbbbo..',
            '...obbbbbbbbo...',
            '...oooooooooo...',
            '................'
        ].join('')
    },
    {
    id: 'diamante',
    nome: 'Diamante',
    hx: 8, hy: 13, 
    cores: {
        o: '#1a202c',
        a: '#38bdf8', 
        b: '#0284c7', 
        w: '#e0f2fe' 
    },
    rotulos: {
        o: 'Contorno',
        a: 'Corpo',
        b: 'Sombra',
        w: 'Brilho'
    },
    arte: [
        '................',
        '....oooooooo....',
        '...owwaaaabbo...',
        '..owwwaaaabbbo..',
        '.owwwaaaaabbbbo.',
        'oooooooooooooooo',
        '.oowwaaaaabbboo.',
        '..oowwaaaabbbo..',
        '...oowwaaabbbo..',
        '....oowwaabbo...',
        '.....oowabbo....',
        '......owabo.....',
        '.......obo......',
        '........o.......',
        '................',
        '................'
    ].join('')
    },
        {
        id: 'lapis',
        nome: 'Lápis',
        hx: 1, hy: 14, 
        cores: { 
            o: '#1a1a1a', 
            a: '#f472b6', 
            b: '#facc15', 
            c: '#fde68a', 
            d: '#475569' 
        },
        rotulos: { 
            o: 'Contorno', 
            a: 'Borracha', 
            b: 'Corpo', 
            c: 'Madeira', 
            d: 'Grafite' 
        },
        arte: [
            '..........ooo...',
            '.........oaaao..',
            '........oaaaaao.',
            '.......oaaaaaoo.',
            '......obbbbbo...',
            '.....obbbbbbo...',
            '....obbbbbbbo...',
            '...obbbbbbbo....',
            '..obbbbbbbo.....',
            '.occccccbo......',
            '.occcccbo.......',
            '.occccbo........',
            '.odddoo.........',
            '.oddo...........',
            '.oo.............',
            '................'
        ].join('')
    },
    {
        id: 'sino',
        nome: 'Sino',
        hx: 7, hy: 0, 
        cores: { 
            o: '#1a1a1a', 
            a: '#facc15', 
            b: '#ca8a04' 
        },
        rotulos: { 
            o: 'Contorno', 
            a: 'Ouro', 
            b: 'Sombra' 
        },
        arte: [
            '.......oo.......',
            '......oaaao.....',
            '.....oaaaaao....',
            '....oaaaaaaao...',
            '....oaaaaaaao...',
            '...oaaaaaaaaao..',
            '...oaaaaaaaabo..',
            '...oaaaaaaaabo..',
            '..oaaaaaaaaabbo.',
            '..oaaaaaaaaabbo.',
            '.oaaaaaaaaaabbbo',
            '.obbbbbbbbbbbbbo',
            '..ooooooooooooo.',
            '......oao.......',
            '.......o........',
            '................'
        ].join('')
    },
    {
    id: 'letra_q',
    nome: 'Letra Q',
    hx: 8, hy: 8,
    cores: {
        n: '#2e2447',
        z: '#ffffff',
        p: '#d3cde6'
    },
    rotulos: {
        n: 'Contorno Roxo',
        z: 'Branco',
        p: 'Lilás'
    },
    arte: [
        '................',
        '......nnnnnnnn..',
        '.....nzzzzzzzzn.',
        '.....nzzzzzzzzn.',
        '.....nznnnnnnzn.',
        '.....nzn....nzn.',
        '.....nzn....nzn.',
        '.....nzn....nzn.',
        '.....nzn..nnnzn.',
        '...nnnzn.nzzzpn.',
        '..nzzzznnzzzppn.',
        '.nzzzzpnnppppn..',
        '.nzzzppn.nnnn...',
        '..npppn.........',
        '...nnn..........',
        '................'
    ].join('')
    },
    {
        id: 'mira',
        nome: 'Mira',
        hx: 8, hy: 8,
        cores: {
            o: '#171717',
            b: '#e63946'
        },
        rotulos: {
            o: 'Contorno',
            a: 'Centro',
            b: 'Mira'
        },
        arte: [
            '................',
            '.......oo.......',
            '.......oo.......',
            '.......oo.......',
            '....oo....oo....',
            '...o........o...',
            '..o..........o..',
            'ooo....bb....ooo',
            'ooo....bb....ooo',
            '..o..........o..',
            '...o........o...',
            '....oo....oo....',
            '.......oo.......',
            '.......oo.......',
            '.......oo.......',
            '................'
        ].join('')
    },
    {
    id: 'foguete',
    nome: 'Foguete',
    hx: 2, hy: 1,
    cores: {
        n: '#0d0c4e',
        b: '#3a70e9',
        r: '#c9291f',
        m: '#e9f0f1'
    },
    rotulos: {
        n: 'Contorno',
        b: 'Azul',
        r: 'Vermelho',
        m: 'Branco'
    },
    arte: [
        'nnnnn...........',
        'nbmmbn..........',
        'nbbbn...........',
        'nbbnmn..........',
        'nbnrmrn.........',
        '.n.nmrmn........',
        '....nrmrn.......',
        '.....nmrmn......',
        '......nrmrn.....',
        '.......nmnn.....',
        '........n..n....',
        '............n...',
        '.............n..',
        '................',
        '................',
        '................'
    ].join('')
    },
    {
    id: 'cogumelo_rosa',
    nome: 'Cogumelo Rosa',
    hx: 8, hy: 1,
    cores: {
        o: '#2e2447',
        a: '#ff5c8f',
        m: '#ffffff',
        b: '#fff2b2'
    },
    rotulos: {
        o: 'Contorno',
        a: 'Chapéu Rosa',
        m: 'Mancha',
        b: 'Rosto'
    },
    arte: [
        '....oooooooo....',
        '..oommaaaammoo..',
        '.ommmmaaaammmmo.',
        'ommmmaaaaaammmmo',
        'ommaaaaaaaaaammo',
        'oaaaaammmmaaaaao',
        'oaaaammmmmmaaaao',
        '.oooooooooooooo.',
        '...obbbbbbbbo...',
        '...obobbbbobo...',
        '...obobbbbobo...',
        '...obbbbbbbbo...',
        '...obbbbbbbbo...',
        '....oooooooo....',
        '................',
        '................'
    ].join('')
    },
    {
    id: 'interrogacao_roxa',
    nome: 'Interrogação Roxa',
    hx: 8, hy: 8,
    cores: {
        o: '#2e2447',
        a: '#b19cfe'
    },
    rotulos: {
        o: 'Roxo Escuro',
        a: 'Lilás'
    },
    arte: [
        '................',
        '......ooooa.....',
        '.....ooooooa....',
        '....oooa.oooa...',
        '....ooa...ooa...',
        '....ooa...ooa...',
        '..........ooa...',
        '.........ooa....',
        '........oooa....',
        '.......oooa.....',
        '.......ooa......',
        '.......ooa......',
        '................',
        '.......ooa......',
        '.......ooa......',
        '................'
    ].join('')
    },
    {
    id: 'hollow knight',
    nome: 'Knight',
    hx: 8, hy: 8,
    cores: {
        n: '#1a1c2b',
        z: '#ffffff',
        p: '#6b5f8a'
    },
    rotulos: {
        n: 'Contorno',
        z: 'Branco',
        p: 'Sombra Roxa'
    },
    arte: [
        '.nn..........nn.',
        'nznn........nnzn',
        'nzzn........nzzn',
        'nzzn........nzzn',
        'nzzn........nzzn',
        'nzzn.nnnnnn.nzzn',
        'nzznnzzzzzznnzzn',
        'nzzzzzzzzzzzzzzn',
        'nzznnnzzzznnnzzn',
        'nzznnnnzznnnnzzn',
        'nznnnnnzznnnnnzn',
        'nznnnnnzznnnnnzn',
        'nznnnnnzznnnnnzn',
        '.nznnnzzzznnnzn.',
        '.nzzzzzzzzzzzzn.',
        '..nppppppppppn..'
    ].join('')
    }
];

const MODELOS_RASTRO = [
    { id: 'fantasma', nome: 'Fantasma', rotulos: [], espacamento: 14 },
    { id: 'arcoiris', nome: 'Arco-íris', rotulos: [], espacamento: 6 },
    { id: 'gradiente', nome: 'Gradiente', rotulos: ['Perto do mouse', 'Ponta do rastro'], espacamento: 6 },
    { id: 'bolhas', nome: 'Bolhas', rotulos: ['Cor'], espacamento: 12 },
    { id: 'estrelas', nome: 'Estrelinhas', rotulos: ['Cor 1', 'Cor 2'], espacamento: 10 }
];

const TAMANHOS_RASTRO = { curto: 450, medio: 900, longo: 1500 };
const NOMES_TAMANHO = { curto: 'Curto', medio: 'Médio', longo: 'Longo' };

function configPadrao() {
    return {
        modelo: MODELOS_CURSOR[0].id,
        cores: { ...MODELOS_CURSOR[0].cores },
        rastro: { ativo: false, modelo: 'fantasma', cor1: '#ff5fa8', cor2: '#20c4e8', tamanho: 'medio' }
    };
}

function normalizarConfig(bruto) {
    if (!bruto || typeof bruto !== 'object') return null;

    const modelo = MODELOS_CURSOR.find((m) => m.id === bruto.modelo);
    if (!modelo) return null;

    const cores = {};
    for (const slot of Object.keys(modelo.cores)) {
        const valor = bruto.cores && typeof bruto.cores === 'object' && Object.hasOwn(bruto.cores, slot)
            ? bruto.cores[slot]
            : null;
        if (typeof valor !== 'string' || !ER_COR.test(valor)) return null;
        cores[slot] = valor.toLowerCase();
    }

    const r = bruto.rastro;
    if (!r || typeof r !== 'object') return null;
    if (typeof r.ativo !== 'boolean') return null;
    if (!MODELOS_RASTRO.some((m) => m.id === r.modelo)) return null;
    if (typeof r.cor1 !== 'string' || !ER_COR.test(r.cor1)) return null;
    if (typeof r.cor2 !== 'string' || !ER_COR.test(r.cor2)) return null;
    if (typeof r.tamanho !== 'string' || !Object.hasOwn(TAMANHOS_RASTRO, r.tamanho)) return null;

    return {
        modelo: modelo.id,
        cores,
        rastro: {
            ativo: r.ativo,
            modelo: r.modelo,
            cor1: r.cor1.toLowerCase(),
            cor2: r.cor2.toLowerCase(),
            tamanho: r.tamanho
        }
    };
}

function hexParaRgb(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function misturarCores(hex1, hex2, t) {
    const a = hexParaRgb(hex1);
    const b = hexParaRgb(hex2);
    const m = a.map((valor, i) => Math.round(valor + (b[i] - valor) * t));
    return `rgb(${m[0]}, ${m[1]}, ${m[2]})`;
}

function corComAlpha(hex, alfa) {
    const [r, g, b] = hexParaRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alfa})`;
}

function corDaLetra(letra, cores) {
    if (letra === 'w') return '#ffffff';
    if (letra === 'k') return '#000000';
    return cores[letra];
}

function desenharModelo(c, modelo, cores, escala) {
    for (let y = 0; y < LADO_CURSOR; y++) {
        for (let x = 0; x < LADO_CURSOR; x++) {
            const letra = modelo.arte[y * LADO_CURSOR + x];
            if (letra === '.') continue;
            c.fillStyle = corDaLetra(letra, cores);
            c.fillRect(x * escala, y * escala, escala, escala);
        }
    }
}

function spriteDoModelo(modelo, cores) {
    const tela = document.createElement('canvas');
    tela.width = LADO_CURSOR * ESCALA_CURSOR;
    tela.height = LADO_CURSOR * ESCALA_CURSOR;
    desenharModelo(tela.getContext('2d'), modelo, cores, ESCALA_CURSOR);
    return tela;
}

function cursorEmCss(modelo, cores) {
    const sprite = spriteDoModelo(modelo, cores);
    return `url("${sprite.toDataURL('image/png')}") ${modelo.hx * ESCALA_CURSOR} ${modelo.hy * ESCALA_CURSOR}, auto`;
}

const estadoRastro = {
    canvas: null,
    ctx: null,
    largura: 0,
    altura: 0,
    pontos: [],
    ultimo: null,
    contador: 0,
    config: null,
    sprite: null,
    hx: 0,
    hy: 0,
    rodando: false,
    ouvindo: false
};

function ajustarCanvasRastro() {
    const { canvas, ctx } = estadoRastro;
    if (!canvas) return;

    const proporcao = window.devicePixelRatio || 1;
    estadoRastro.largura = window.innerWidth;
    estadoRastro.altura = window.innerHeight;
    canvas.width = Math.round(estadoRastro.largura * proporcao);
    canvas.height = Math.round(estadoRastro.altura * proporcao);
    canvas.style.width = `${estadoRastro.largura}px`;
    canvas.style.height = `${estadoRastro.altura}px`;
    ctx.setTransform(proporcao, 0, 0, proporcao, 0, 0);
}

function garantirRastro() {
    if (!estadoRastro.canvas) {
        const canvas = document.createElement('canvas');
        canvas.id = 'rastro-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.appendChild(canvas);
        estadoRastro.canvas = canvas;
        estadoRastro.ctx = canvas.getContext('2d');
        ajustarCanvasRastro();
        window.addEventListener('resize', ajustarCanvasRastro);
    }

    if (!estadoRastro.ouvindo) {
        estadoRastro.ouvindo = true;
        window.addEventListener('pointermove', aoMoverMouse, { passive: true });
        document.documentElement.addEventListener('pointerleave', () => {
            estadoRastro.ultimo = null;
        });
    }
}

function adicionarPonto(x, y, agora, quebra) {
    estadoRastro.contador++;
    estadoRastro.pontos.push({
        x,
        y,
        t: agora,
        i: estadoRastro.contador,
        quebra,
        dx: (Math.random() - 0.5) * 10,
        dy: (Math.random() - 0.5) * 10
    });

    if (estadoRastro.pontos.length > 400) {
        estadoRastro.pontos.splice(0, estadoRastro.pontos.length - 400);
    }
}

function aoMoverMouse(evento) {
    const config = estadoRastro.config;
    if (!config || evento.pointerType === 'touch') return;

    const espacamento = MODELOS_RASTRO.find((m) => m.id === config.modelo).espacamento;
    const agora = performance.now();
    const ultimo = estadoRastro.ultimo;
    const x = evento.clientX;
    const y = evento.clientY;

    if (!ultimo) {
        adicionarPonto(x, y, agora, true);
        estadoRastro.ultimo = { x, y };
    } else {
        const distancia = Math.hypot(x - ultimo.x, y - ultimo.y);
        if (distancia < espacamento) return;

        const passos = Math.min(Math.round(distancia / espacamento), 24);
        for (let k = 1; k <= passos; k++) {
            const f = k / passos;
            adicionarPonto(ultimo.x + (x - ultimo.x) * f, ultimo.y + (y - ultimo.y) * f, agora, false);
        }
        estadoRastro.ultimo = { x, y };
    }

    iniciarQuadros();
}

function iniciarQuadros() {
    if (estadoRastro.rodando) return;
    estadoRastro.rodando = true;
    requestAnimationFrame(quadroRastro);
}

function quadroRastro(agora) {
    const continua = desenharRastro(agora);

    if (continua && estadoRastro.config) {
        requestAnimationFrame(quadroRastro);
        return;
    }

    estadoRastro.rodando = false;
    if (estadoRastro.ctx) {
        estadoRastro.ctx.clearRect(0, 0, estadoRastro.largura, estadoRastro.altura);
    }
}

function tracarFita(ctx, pontos, idadeDe, corDe) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 1; i < pontos.length; i++) {
        const a = pontos[i - 1];
        const b = pontos[i];
        if (b.quebra) continue;

        const idade = idadeDe(b);
        ctx.globalAlpha = 1 - idade;
        ctx.lineWidth = 2 + 8 * (1 - idade);
        ctx.strokeStyle = corDe(b, idade);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
    }
}

function desenharBrilho(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.25, y - r * 0.25);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x + r * 0.25, y + r * 0.25);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.25, y + r * 0.25);
    ctx.lineTo(x - r, y);
    ctx.lineTo(x - r * 0.25, y - r * 0.25);
    ctx.closePath();
    ctx.fill();
}

function desenharRastro(agora) {
    const e = estadoRastro;
    const { ctx, config } = e;
    if (!ctx || !config) return false;

    const vida = TAMANHOS_RASTRO[config.tamanho];
    while (e.pontos.length && agora - e.pontos[0].t > vida) e.pontos.shift();

    ctx.clearRect(0, 0, e.largura, e.altura);
    ctx.globalAlpha = 1;

    if (e.pontos.length === 0) {
        e.ultimo = null;
        return false;
    }

    const idadeDe = (p) => Math.min(1, Math.max(0, (agora - p.t) / vida));

    if (config.modelo === 'fantasma') {
        e.pontos.forEach((p) => {
            ctx.globalAlpha = 0.6 * (1 - idadeDe(p));
            ctx.drawImage(e.sprite, Math.round(p.x - e.hx * ESCALA_CURSOR), Math.round(p.y - e.hy * ESCALA_CURSOR));
        });
    } else if (config.modelo === 'arcoiris') {
        tracarFita(ctx, e.pontos, idadeDe, (p) => `hsl(${(p.i * 9) % 360}, 100%, 55%)`);
    } else if (config.modelo === 'gradiente') {
        tracarFita(ctx, e.pontos, idadeDe, (p, idade) => misturarCores(config.cor1, config.cor2, idade));
    } else if (config.modelo === 'bolhas') {
        e.pontos.forEach((p) => {
            const idade = idadeDe(p);
            const raio = 4 + 8 * idade;
            const cx = p.x + p.dx * idade;
            const cy = p.y - 18 * idade;

            ctx.globalAlpha = 0.85 * (1 - idade);
            const brilho = ctx.createRadialGradient(cx - raio * 0.3, cy - raio * 0.3, raio * 0.1, cx, cy, raio);
            brilho.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
            brilho.addColorStop(0.5, corComAlpha(config.cor1, 0.35));
            brilho.addColorStop(1, corComAlpha(config.cor1, 0.7));
            ctx.fillStyle = brilho;
            ctx.beginPath();
            ctx.arc(cx, cy, raio, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.lineWidth = 1;
            ctx.stroke();
        });
    } else if (config.modelo === 'estrelas') {
        e.pontos.forEach((p) => {
            const idade = idadeDe(p);
            ctx.globalAlpha = 1 - idade;
            ctx.fillStyle = p.i % 2 === 0 ? config.cor1 : config.cor2;
            desenharBrilho(ctx, p.x + p.dx, p.y + p.dy, 2 + 6 * (1 - idade));
        });
    }

    ctx.globalAlpha = 1;
    return true;
}

function desligarRastro() {
    estadoRastro.config = null;
    estadoRastro.pontos = [];
    estadoRastro.ultimo = null;

    if (estadoRastro.ctx) {
        estadoRastro.ctx.clearRect(0, 0, estadoRastro.largura, estadoRastro.altura);
    }
}

function ligarRastro(rastro, modelo, cores) {
    garantirRastro();

    estadoRastro.config = { modelo: rastro.modelo, cor1: rastro.cor1, cor2: rastro.cor2, tamanho: rastro.tamanho };
    estadoRastro.sprite = spriteDoModelo(modelo, cores);
    estadoRastro.hx = modelo.hx;
    estadoRastro.hy = modelo.hy;
}

function aplicarConfigAoSite(config) {
    if (!config) {
        document.documentElement.classList.remove('cursor-personalizado');
        document.documentElement.style.removeProperty('--cursor-personalizado');
        desligarRastro();
        return;
    }

    const modelo = MODELOS_CURSOR.find((m) => m.id === config.modelo);

    document.documentElement.style.setProperty('--cursor-personalizado', cursorEmCss(modelo, config.cores));
    document.documentElement.classList.add('cursor-personalizado');

    if (config.rastro.ativo) {
        ligarRastro(config.rastro, modelo, config.cores);
    } else {
        desligarRastro();
    }
}

function carregarMouseSalvo() {
    try {
        const config = normalizarConfig(JSON.parse(localStorage.getItem(CHAVE_MOUSE)));
        if (config) {
            aplicarConfigAoSite(config);
            return config;
        }
    } catch (erro) {
        // nada salvo, ou armazenamento bloqueado: segue com o cursor padrão
    }
    return null;
}

function montarMouse(corpo) {
    const salvoInicial = carregarMouseSalvo();
    let salvoAtual = salvoInicial;
    const base = salvoInicial || configPadrao();

    let modeloId = base.modelo;
    const coresPorModelo = {};
    MODELOS_CURSOR.forEach((m) => { coresPorModelo[m.id] = { ...m.cores }; });
    coresPorModelo[base.modelo] = { ...base.cores };
    const rastro = { ...base.rastro };

    const modeloAtual = () => MODELOS_CURSOR.find((m) => m.id === modeloId);

    function criar(tag, classe, texto) {
        const elemento = document.createElement(tag);
        if (classe) elemento.className = classe;
        if (texto) elemento.textContent = texto;
        return elemento;
    }

    function campoDeCor(rotulo) {
        const rotuloEl = criar('label', 'mouse-campo-cor');
        const texto = criar('span', '', rotulo);
        const entrada = document.createElement('input');
        entrada.type = 'color';
        rotuloEl.append(texto, entrada);
        return { rotuloEl, texto, entrada };
    }

    const raiz = criar('div', 'mouse-app');

    const secaoCursor = criar('div', 'mouse-secao');
    secaoCursor.appendChild(criar('h4', 'mouse-titulo', 'Cursor'));
    const gradeModelos = criar('div', 'mouse-modelos');
    const miniaturas = new Map();

    MODELOS_CURSOR.forEach((modelo) => {
        const botao = criar('button', 'mouse-modelo');
        botao.title = modelo.nome;
        const mini = document.createElement('canvas');
        mini.width = LADO_CURSOR;
        mini.height = LADO_CURSOR;
        botao.append(mini, criar('span', '', modelo.nome));
        botao.addEventListener('click', () => {
            modeloId = modelo.id;
            sincronizar();
            aplicarRascunho();
        });
        miniaturas.set(modelo.id, { botao, mini });
        gradeModelos.appendChild(botao);
    });

    const camposCursor = criar('div', 'mouse-cores');
    const botaoCoresOriginais = criar('button', '', 'Cores originais');
    botaoCoresOriginais.addEventListener('click', () => {
        coresPorModelo[modeloId] = { ...modeloAtual().cores };
        sincronizar();
        aplicarRascunho();
    });

    secaoCursor.append(gradeModelos, camposCursor, botaoCoresOriginais);

    const secaoRastro = criar('div', 'mouse-secao');
    secaoRastro.appendChild(criar('h4', 'mouse-titulo', 'Rastro'));

    const linhaAtivar = criar('label', 'mouse-linha');
    const caixaAtivar = document.createElement('input');
    caixaAtivar.type = 'checkbox';
    linhaAtivar.append(caixaAtivar, criar('span', '', 'Ativar rastro'));

    const linhaModelo = criar('div', 'mouse-linha');
    const seletorRastro = document.createElement('select');
    MODELOS_RASTRO.forEach((m) => {
        const opcao = document.createElement('option');
        opcao.value = m.id;
        opcao.textContent = m.nome;
        seletorRastro.appendChild(opcao);
    });
    const seletorTamanho = document.createElement('select');
    Object.entries(NOMES_TAMANHO).forEach(([valor, nome]) => {
        const opcao = document.createElement('option');
        opcao.value = valor;
        opcao.textContent = nome;
        seletorTamanho.appendChild(opcao);
    });
    linhaModelo.append(criar('span', '', 'Modelo:'), seletorRastro, criar('span', '', 'Tamanho:'), seletorTamanho);

    const linhaCores = criar('div', 'mouse-linha');
    const campo1 = campoDeCor('Cor 1');
    const campo2 = campoDeCor('Cor 2');
    linhaCores.append(campo1.rotuloEl, campo2.rotuloEl);

    secaoRastro.append(linhaAtivar, linhaModelo, linhaCores);

    const teste = criar('div', 'mouse-teste');
    teste.append(criar('span', '', 'Teste no claro'), criar('span', '', 'Teste no escuro'));

    const rodape = criar('div', 'mouse-linha mouse-rodape');
    const aviso = criar('span', 'mouse-aviso');
    const botaoRestaurar = criar('button', '', 'Restaurar padrão');
    const botaoAplicar = criar('button', '', 'Aplicar');
    rodape.append(aviso, botaoRestaurar, botaoAplicar);

    raiz.append(secaoCursor, secaoRastro, teste, rodape);
    corpo.appendChild(raiz);

    if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) {
        aviso.textContent = 'Este aparelho não usa mouse: o cursor e o rastro só aparecem em computadores.';
    }

    function configAtual() {
        return normalizarConfig({
            modelo: modeloId,
            cores: coresPorModelo[modeloId],
            rastro
        });
    }

    function aplicarRascunho() {
        aplicarConfigAoSite(configAtual());
    }

    function desenharMiniaturas() {
        MODELOS_CURSOR.forEach((modelo) => {
            const { botao, mini } = miniaturas.get(modelo.id);
            const c = mini.getContext('2d');
            c.clearRect(0, 0, LADO_CURSOR, LADO_CURSOR);
            desenharModelo(c, modelo, coresPorModelo[modelo.id], 1);
            botao.classList.toggle('selecionada', modelo.id === modeloId);
        });
    }

    function montarCamposDoCursor() {
        camposCursor.replaceChildren();
        const modelo = modeloAtual();

        Object.keys(modelo.cores).forEach((slot) => {
            const campo = campoDeCor(modelo.rotulos[slot]);
            campo.entrada.value = coresPorModelo[modelo.id][slot];
            campo.entrada.addEventListener('input', () => {
                if (!ER_COR.test(campo.entrada.value)) return;
                coresPorModelo[modelo.id][slot] = campo.entrada.value.toLowerCase();
                desenharMiniaturas();
                aplicarRascunho();
            });
            camposCursor.appendChild(campo.rotuloEl);
        });
    }

    function sincronizarRastro() {
        const modelo = MODELOS_RASTRO.find((m) => m.id === rastro.modelo);

        caixaAtivar.checked = rastro.ativo;
        seletorRastro.value = rastro.modelo;
        seletorTamanho.value = rastro.tamanho;
        seletorRastro.disabled = !rastro.ativo;
        seletorTamanho.disabled = !rastro.ativo;

        [campo1, campo2].forEach((campo, indice) => {
            const usa = indice < modelo.rotulos.length;
            campo.rotuloEl.classList.toggle('escondido', !usa);
            campo.entrada.disabled = !rastro.ativo;
            if (usa) campo.texto.textContent = modelo.rotulos[indice];
        });

        campo1.entrada.value = rastro.cor1;
        campo2.entrada.value = rastro.cor2;
    }

    function sincronizar() {
        desenharMiniaturas();
        montarCamposDoCursor();
        sincronizarRastro();
    }

    caixaAtivar.addEventListener('change', () => {
        rastro.ativo = caixaAtivar.checked;
        sincronizarRastro();
        aplicarRascunho();
    });

    seletorRastro.addEventListener('change', () => {
        rastro.modelo = seletorRastro.value;
        sincronizarRastro();
        aplicarRascunho();
    });

    seletorTamanho.addEventListener('change', () => {
        rastro.tamanho = seletorTamanho.value;
        aplicarRascunho();
    });

    campo1.entrada.addEventListener('input', () => {
        if (!ER_COR.test(campo1.entrada.value)) return;
        rastro.cor1 = campo1.entrada.value.toLowerCase();
        aplicarRascunho();
    });

    campo2.entrada.addEventListener('input', () => {
        if (!ER_COR.test(campo2.entrada.value)) return;
        rastro.cor2 = campo2.entrada.value.toLowerCase();
        aplicarRascunho();
    });

    botaoAplicar.addEventListener('click', () => {
        const config = configAtual();
        if (!config) return;

        aplicarConfigAoSite(config);
        salvoAtual = config;

        try {
            localStorage.setItem(CHAVE_MOUSE, JSON.stringify(config));
            aviso.textContent = 'Salvo! Vai valer nas próximas visitas também.';
        } catch (erro) {
            aviso.textContent = 'Aplicado, mas não foi possível salvar para a próxima visita.';
        }
    });

    botaoRestaurar.addEventListener('click', () => {
        const padrao = configPadrao();

        modeloId = padrao.modelo;
        MODELOS_CURSOR.forEach((m) => { coresPorModelo[m.id] = { ...m.cores }; });
        Object.assign(rastro, padrao.rastro);
        salvoAtual = null;

        try {
            localStorage.removeItem(CHAVE_MOUSE);
        } catch (erro) {
            // armazenamento bloqueado: nada a remover
        }

        aplicarConfigAoSite(null);
        sincronizar();
        aviso.textContent = 'Cursor e rastro padrão restaurados.';
    });

    sincronizar();

    return () => {
        aplicarConfigAoSite(salvoAtual);
    };
}

carregarMouseSalvo();

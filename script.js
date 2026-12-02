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
        id: 'computador',
        icone: '🖥️',
        nome: 'Meu Computador',
        conteudo: 'Aqui vai ficar o conteúdo do Meu Computador.'
    },
    {
        id: 'notas',
        icone: '📝',
        nome: 'Bloco de Notas',
        conteudo: 'Uma janela de teste, aberta pelo segundo ícone.'
    },
    {
        id: 'lixeira',
        icone: '🗑️',
        nome: 'Lixeira',
        conteudo: 'Janela onde vai o Lixo!.'
    },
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
    }
];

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
    const nomeDigitado = inputNome.value.trim();

    if (nomeDigitado === '') {
        mostrarAviso('Por favor, digite o seu nome.');
        return;
    }

    if (nomeDigitado.length > TAMANHO_MAXIMO_NOME) {
        mostrarAviso('O nome pode ter no máximo ' + TAMANHO_MAXIMO_NOME + ' caracteres.');
        return;
    }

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

    const botaoFechar = document.createElement('button');
    botaoFechar.className = 'janela-fechar';
    botaoFechar.textContent = 'X';
    botaoFechar.title = 'Fechar';

    botoes.append(botaoMinimizar, botaoFechar);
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

telaDesktop.addEventListener('click', () => {
    desselecionarIcones();
    menuIniciar.classList.add('escondido');
});

function sair() {
    menuIniciar.classList.add('escondido');

    [...botoesBarra.keys()].forEach(fecharJanela);

    janelaTopo = null;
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

    const seletor = document.createElement('select');
    FILTROS.forEach((filtro) => {
        const opcao = document.createElement('option');
        opcao.value = filtro.id;
        opcao.textContent = filtro.nome;
        seletor.appendChild(opcao);
    });
    seletor.disabled = true;

    ferramentas.append(botaoAbrir, botaoSalvar, seletor, inputArquivo);
    seletor.addEventListener('change', () => aplicarFiltro(seletor.value));

    const area = document.createElement('div');
    area.className = 'editor-area';

    const canvas = document.createElement('canvas');
    canvas.className = 'editor-canvas';
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    const original = document.createElement('canvas');
    const ctxOriginal = original.getContext('2d');

    function desenharVazio() {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#808080';
        ctx.font = '16px Tahoma, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Nenhuma imagem aberta', canvas.width / 2, canvas.height / 2);
    }

    function aplicarFiltro(id) {
    const filtro = FILTROS.find((f) => f.id === id);
    if (!filtro) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.filter = filtro.css || 'none';
    ctx.drawImage(original, 0, 0);
    ctx.filter = 'none';

    if (filtro.pixels) {
        const imagemDados = ctx.getImageData(0, 0, canvas.width, canvas.height);
        filtro.pixels(imagemDados.data);
        ctx.putImageData(imagemDados, 0, 0);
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

            seletor.value = 'nenhum';
            aplicarFiltro('nenhum');
            botaoSalvar.disabled = false;
            seletor.disabled = false;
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


const EMOTES = {
    feliz: '😀', rindo: '😂', amor: '😍', legal: '😎',
    triste: '😢', bravo: '😠', surpreso: '😮', pensando: '🤔',
    coracao: '❤️', joia: '👍', palmas: '👏', fogo: '🔥',
    estrela: '⭐', festa: '🎉', fantasma: '👻', computador: '💻'
};

const EMOTES_DE_AVISO = ['🙊', '😶', '🤐', '🙈'];

function substituirEmotes(texto) {
    return texto.replace(/:([a-z0-9_]{1,20}):/gi, (trecho, codigo) => {
        const chave = codigo.toLowerCase();
        return Object.hasOwn(EMOTES, chave) ? EMOTES[chave] : trecho;
    });
}

function emotesDeAviso(quantidade) {
    let resultado = '';
    for (let i = 0; i < quantidade; i++) {
        resultado += EMOTES_DE_AVISO[Math.floor(Math.random() * EMOTES_DE_AVISO.length)];
    }
    return resultado;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EMOTES, substituirEmotes, emotesDeAviso };
}
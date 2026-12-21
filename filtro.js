const PALAVRAS_BLOQUEADAS = [

    "lazarento", "lazarenta", "lazarentos", "lazarentas",
    "arrombado", "arrombada", "arrombados", "arrombadas",
    "foda", "fodas", "foder", "fode", "fodeu", "fudeu",
    "fudeo", "fudido", "fudida", "fudendo", "fudendo",
    "foda-se", "foda se", "fodaç", "fodase",
    "vai se foder", "vai se fude", "vai se fuder",
    "vai tomar no cu", "vai toma no cu",
    "vai pra merda", "vai a merda", "vai à merda",
    "vai pro inferno", "vai se lascar", "vai se ferrar",
    "merda", "merdas", "merdinha", "merdão",
    "bosta", "bostas", "bostinha", "bostão",
    "porra", "porras", "porrada", "porrinha",
    "caralho", "caralhos", "caralhada", "caralhinho",
    "caraio", "carai", "karalho", "krl", "krlh",
    "cacete", "cacetes", "caceta",
    "desgraça", "desgraçado", "desgraçada",
    "desgracado", "desgracada", "desgraçados",
    "inferno", "infernal", "maldito", "maldita",
    "malditos", "malditas",
    "babaca", "babacas", "imbecil", "imbecis",
    "imbessil", "idiota", "idiotas", "otario",
    "otaria", "otários", "otárias", "cretino",
    "cretina", "cretinos", "cretinas",
    "estupido", "estupida", "estúpido", "estúpida",
    "burro", "burra", "burros", "burras",
    "animal", "animais", "inútil", "inutil",
    "inuteis", "retardado", "retardada",
    "retardados", "retardadas", "nojento",
    "nojenta", "nojentos", "nojentas",
    "verme", "vermes", "lixo humano",
    "filho da puta", "filha da puta",
    "filhos da puta", "filhas da puta",
    "fdp", "fdps", "filho de uma puta",
    "filha de uma puta", "filho de um corno",
    "corno", "corna", "cornos", "cornas",
    "chifrudo", "chifruda", "vagabundo",
    "vagabunda", "vagabundos", "vagabundas",
    "vagaba", "vagabas", "safado", "safada",
    "safados", "safadas", "canalha", "canalhas",
    "pilantra", "pilantras", "escroto", "escrota",
    "escrotos", "escrotas", "nojentinho",
    "gozar", "gozada", "gozado", "gozando",
    "gozador", "gozadora", "punheta", "punhetas",
    "punhetinha", "punheteiro", "punheteira",
    "punheteiros", "punheteiras",
    "masturbação", "masturbacao", "masturbar",
    "masturbando", "siririca", "bronha",
    "bronhaço", "boquete", "boquetes",
    "chupada", "chupado", "chupando",
    "chupar", "chupeta", "xupeta",
    "putaria", "putarias", "putinha", "putinhas",
    "puta", "putas", "puto", "putos",
    "puteiro", "putero", "puteiros",
    "vadia", "vadias", "vadiazinha",
    "vadiazinhas", "piranha", "piranhas",
    "rapariga", "raparigas", "biscate",
    "biscates", "tesuda", "tesudo",
    "tezuda", "tezudo", "gostosa",
    "gostoso", "gostosona", "gostosão",
    "safadinha", "safadinho",
    "cafetina", "cafetão",
    "buceta", "bucetas", "bucetuda",
    "bucetinha", "boceta", "bocetas",
    "xota", "xotas", "chota", "chotas",
    "xavasca", "chavasca", "xibiu",
    "xoxota", "chochota", "xoxotas",
    "grelo", "grelinho", "greluda",
    "greludo", "rolinha",
    "piroca", "pirocas", "piroka", "pirok",
    "bilau", "bilauzinho",
    "pau no cu", "pau no seu cu",
    "cuzão", "cusão", "cuzinho",
    "cusinho", "cuzuda", "cuzudo",
    "brioco", "briocos", "rabão", "rabuda",
    "rabudo", "raxada",
    "arregaçada", "arregaçado",
    "arregassado", "arregassada",
    "enrabada", "enrabado", "enrabar",
    "dar o cu", "sentar no pau", "sentar na pica",
    "chupar pau", "chupar rola", "meter no cu",
    "comer alguém", "comer o cu", "dar a buceta",
    "dar a xota", "pau duro", "pinto duro",
    "pau mole", "piroca dura",
    "vai toma no cu", "vai tomar no c",
    "vai se f", "vai se fuder", "vai se foder",
    "f d p", "puta que pariu",
    "puta q pariu",
    "fucking", "motherfucker", "shit",
    "bitch", "asshole", "dick", "pussy",
    "fdp", "phoda", "phoda-se",
    "fudasse", "fudace", "fudasi",
    "krl", "krlh", "karai", "karalho",
    "viado", "viados", "viadinho", "viadinha",
    "bicha", "bichas", "bixinha", "bixinho",
    "bichinha", "bichinho", "bichona",
    "bixona", "bixa", "baitola",
    "boiola", "boiolas", "maricas",
    "sapatão", "sapatona", "traveco",
    "caga", "cagar", "cagado", "cagada",
    "cagando", "cagão", "cagona",
    "cocozão", "cocozinho", "cocô",
    "cocozinho", "merdinha", "bostinha",
    "filho de chocadeira", "filho de uma égua",
    "filha de uma égua", "arrombamento",
    "desgraçado da cabeça", "vai pro caralho",
    "vai pra puta que pariu",
    "vai tomar banho", "vai te lascar",
    "seu merda", "sua merda",
    "seu lixo", "sua vagabunda",
    "seu corno", "sua puta"
];


const NOMES_RESERVADOS = [
    "admin", "administrator", "administrador", "mod", "moderador", "moderator",
  "suporte", "support", "staff", "equipe", "oficial", "official", "gerente",
  "diretor", "ceo", "fundador", "owner", "dono", "webmaster", "sysadmin", "root",
  "sistema", "system", "api", "login", "logout", "cadastro", "register",
  "signup", "signin", "perfil", "profile", "config", "configuracoes", "settings",
  "ajuda", "help", "contato", "contact", "sobre", "about", "termos", "terms",
  "privacidade", "privacy", "seguranca", "security", "status", "blog",
  "noticias", "news", "home", "index", "null", "undefined", "true", "false",
  "bot", "teste", "test", "usuario", "user", "guest", "visitante", "anonimo",
  "verificado", "verified", "pagamento", "payment", "faturamento", "billing",
  "financeiro", "reembolso", "refund", "loja", "store", "shop", "sac", "atendimento"
];

const SUBSTITUICOES = {
    '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't',
    '@': 'a', '$': 's'
};

const PALAVRAS_EXATAS = [
    "pau", "cu", "rola", "rolas", "pica", "picas", "pika", "raba",
    "verme", "vermes", "bicha", "bichas", "dick", "dicks", "shit",
    "puta", "putas", "puto", "putos", "caga",
    "tnc", "pnc", "vsf", "krl", "fck", "fdp", "fdps", "pqp", "vtnc", "vsfd"
];

const EXCECOES = [
    "computador", "computadores", "computacao", "computar",
    "deputado", "deputada", "disputa", "disputar", "reputacao",
    "vermelho", "vermelha", "vermelhos", "vermelhas"
];

function prepararTexto(texto) {
    return texto
        .normalize('NFKD')
        .toLowerCase()
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '')
        .split('')
        .map((letra) => SUBSTITUICOES[letra] ?? letra)
        .join('');
}

function juntarRepetidas(texto) {
    return texto.replace(/(.)\1+/g, '$1');
}

function normalizarTexto(texto) {
    return juntarRepetidas(prepararTexto(texto).replace(/[^a-z]/g, ''));
}

function separarPalavras(texto) {
    return prepararTexto(texto)
        .split(/[^a-z]+/)
        .map(juntarRepetidas)
        .filter(Boolean);
}

function mesclarLetrasSoltas(palavras) {
    const resultado = [];
    let sequencia = '';

    const fechar = () => {
        if (!sequencia) return;
        if (sequencia.length === 1) {
            resultado.push(sequencia);
        } else {
            for (let i = 0; i < sequencia.length; i++) {
                const limite = Math.min(sequencia.length, i + 12);
                for (let j = i + 2; j <= limite; j++) {
                    resultado.push(sequencia.slice(i, j));
                }
            }
        }
        sequencia = '';
    };

    palavras.forEach((palavra) => {
        if (palavra.length === 1) {
            sequencia += palavra;
            return;
        }
        fechar();
        resultado.push(palavra);
    });

    fechar();
    return resultado;
}

const BLOQUEADAS_NORMALIZADAS = [...new Set(PALAVRAS_BLOQUEADAS.map(normalizarTexto))]
    .filter((palavra) => palavra.length >= 4);
const EXATAS_NORMALIZADAS = new Set(PALAVRAS_EXATAS.map(normalizarTexto).filter(Boolean));
const EXCECOES_NORMALIZADAS = new Set(EXCECOES.map(normalizarTexto));
const RESERVADOS_NORMALIZADOS = NOMES_RESERVADOS.map(normalizarTexto);

function contemPalavraBloqueada(texto) {
    const palavras = separarPalavras(texto).filter((p) => !EXCECOES_NORMALIZADAS.has(p));

    if (mesclarLetrasSoltas(palavras).some((p) => EXATAS_NORMALIZADAS.has(p))) {
        return true;
    }

    const colado = palavras.join('');
    return BLOQUEADAS_NORMALIZADAS.some((bloqueada) => colado.includes(bloqueada));
}

function analisarMensagem(texto) {
    const palavras = mesclarLetrasSoltas(separarPalavras(texto));

    return palavras.some((palavra) => {
        if (EXCECOES_NORMALIZADAS.has(palavra)) return false;
        if (EXATAS_NORMALIZADAS.has(palavra)) return true;
        return BLOQUEADAS_NORMALIZADAS.some((bloqueada) => palavra.includes(bloqueada));
    });
}

function soLetras(texto) {
    return juntarRepetidas(
        texto
            .normalize('NFKD')
            .toLowerCase()
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '')
            .replace(/[^a-z]/g, '')
    );
}

function ehReservado(nome) {
    return RESERVADOS_NORMALIZADOS.includes(normalizarTexto(nome))
        || RESERVADOS_NORMALIZADOS.includes(soLetras(nome));
}

function validarNome(nome) {
    if (!/^[\p{Script=Latin}0-9 _-]+$/u.test(nome)) {
        return { ok: false, motivo: 'Use apenas letras, números, espaço, hífen e sublinhado.' };
    }

    if ((nome.match(/[\p{L}0-9]/gu) || []).length < 2) {
        return { ok: false, motivo: 'O nome precisa ter pelo menos 2 letras ou números.' };
    }

    if (ehReservado(nome)) {
        return { ok: false, motivo: 'Esse nome é reservado. Escolha outro.' };
    }

    if (contemPalavraBloqueada(nome)) {
        return { ok: false, motivo: 'Esse nome não é permitido. Escolha outro.' };
    }

    return { ok: true };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { validarNome, analisarMensagem, normalizarTexto };
}
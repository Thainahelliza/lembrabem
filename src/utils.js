/**
 * utils.js
 * Funções de apoio: datas, horários, validação e montagem da lista do dia.
 * Ficam separadas das telas para o código ficar mais fácil de ler e testar.
 */

const DIAS = [
  'domingo', 'segunda-feira', 'terça-feira', 'quarta-feira',
  'quinta-feira', 'sexta-feira', 'sábado',
];
const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

// Depois de 30 minutos do horário sem marcar, a dose aparece como "atrasada".
export const TOLERANCIA_MIN = 30;

/* ---------------------------- Datas ---------------------------- */

// Data no formato AAAA-MM-DD (usado internamente porque ordena certo).
export function dataISO(data = new Date()) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

// Soma (ou subtrai) dias de uma data.
export function somarDias(data, dias) {
  const nova = new Date(data);
  nova.setDate(nova.getDate() + dias);
  return nova;
}

// Ex: "sexta-feira, 12 de dezembro"
export function dataPorExtenso(data) {
  return `${DIAS[data.getDay()]}, ${data.getDate()} de ${MESES[data.getMonth()]}`;
}

// "2026-12-15" vira "15/12/2026"
export function isoParaBR(iso) {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

// "15/12/2026" vira "2026-12-15". Retorna null se a data não existir.
export function brParaISO(texto) {
  const partes = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texto.trim());
  if (!partes) return null;
  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const ano = Number(partes[3]);
  const data = new Date(ano, mes - 1, dia);
  // Confere se a data é real (evita 31/02, por exemplo)
  if (data.getDate() !== dia || data.getMonth() !== mes - 1) return null;
  return dataISO(data);
}

// Quantos dias faltam de hoje até a data informada.
export function diasAte(iso, agora) {
  const [ano, mes, dia] = iso.split('-').map(Number);
  const alvo = new Date(ano, mes - 1, dia);
  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  return Math.round((alvo - hoje) / 86400000);
}

export function saudacao(agora) {
  const hora = agora.getHours();
  if (hora < 12) return 'Bom dia!';
  if (hora < 18) return 'Boa tarde!';
  return 'Boa noite!';
}

/* --------------------------- Horários --------------------------- */

/**
 * Aceita jeitos diferentes de digitar a hora e devolve no padrão HH:MM.
 * "8" vira "08:00", "830" vira "08:30", "20h" vira "20:00", "7:5" é inválido.
 * Isso ajuda quem tem pouca familiaridade com o teclado do celular.
 */
export function normalizarHora(texto) {
  const limpo = String(texto).trim().toLowerCase().replace('h', ':');
  let horas;
  let minutos;
  if (limpo.includes(':')) {
    const [h, m] = limpo.split(':');
    horas = h;
    minutos = m === '' || m === undefined ? '00' : m;
  } else {
    const numeros = limpo.replace(/\D/g, '');
    if (numeros.length <= 2) {
      horas = numeros;
      minutos = '00';
    } else if (numeros.length <= 4) {
      horas = numeros.slice(0, numeros.length - 2);
      minutos = numeros.slice(-2);
    } else {
      return null;
    }
  }
  if (!/^\d{1,2}$/.test(horas) || !/^\d{2}$/.test(minutos)) return null;
  const h = Number(horas);
  const m = Number(minutos);
  if (h > 23 || m > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Lê o campo de horários do remédio ("8, 14, 20:30") e separa
 * os horários válidos dos inválidos. Remove repetidos e ordena.
 */
export function lerHorarios(texto) {
  const pedacos = texto.split(/[,;\s]+/).filter(Boolean);
  const validos = [];
  const invalidos = [];
  pedacos.forEach((pedaco) => {
    const hora = normalizarHora(pedaco);
    if (hora) validos.push(hora);
    else invalidos.push(pedaco);
  });
  const unicos = [...new Set(validos)].sort((a, b) => minutosDoDia(a) - minutosDoDia(b));
  return { horarios: unicos, invalidos };
}

// "08:30" vira 510 (minutos desde a meia-noite)
export function minutosDoDia(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

/* ------------------------ Lista do dia ------------------------ */

// Chave única de uma dose: id do remédio + dia + horário.
export function chaveDose(id, iso, hora) {
  return `${id}|${iso}|${hora}`;
}

/**
 * Define a situação de uma dose:
 *  tomado: a pessoa já marcou
 *  atrasado: passou mais de 30 min do horário
 *  agora: está dentro da janela de 30 min antes ou depois
 *  pendente: ainda vai chegar a hora
 */
export function statusDose(tomado, hora, agora) {
  if (tomado) return 'tomado';
  const diferenca = agora.getHours() * 60 + agora.getMinutes() - minutosDoDia(hora);
  if (diferenca > TOLERANCIA_MIN) return 'atrasado';
  if (diferenca >= -TOLERANCIA_MIN) return 'agora';
  return 'pendente';
}

/**
 * Monta a lista do dia em ordem de horário: cada horário de cada remédio
 * vira uma linha, e as consultas marcadas para hoje também entram.
 */
export function agendaDoDia(itens, registros, agora) {
  const hoje = dataISO(agora);
  const lista = [];
  itens.forEach((item) => {
    if (item.tipo === 'remedio') {
      item.horarios.forEach((hora) => {
        const chave = chaveDose(item.id, hoje, hora);
        lista.push({ chave, item, hora, status: statusDose(!!registros[chave], hora, agora) });
      });
    } else if (item.tipo === 'consulta' && item.data === hoje) {
      lista.push({ chave: chaveDose(item.id, hoje, item.hora), item, hora: item.hora, status: 'consulta' });
    }
  });
  return lista.sort((a, b) => minutosDoDia(a.hora) - minutosDoDia(b.hora));
}

// Próximas consultas (a partir de amanhã), da mais perto para a mais longe.
export function proximasConsultas(itens, agora, limite = 3) {
  const hoje = dataISO(agora);
  return itens
    .filter((i) => i.tipo === 'consulta' && i.data > hoje)
    .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))
    .slice(0, limite);
}

/**
 * Conta quantas doses foram tomadas nos últimos dias (adesão ao tratamento).
 * Só conta horários que já passaram e dias depois do cadastro do remédio.
 */
export function adesao(item, registros, agora, dias = 7) {
  let previstas = 0;
  let tomadas = 0;
  const hoje = dataISO(agora);
  for (let i = 0; i < dias; i += 1) {
    const iso = dataISO(somarDias(agora, -i));
    if (item.criadoEm && iso < item.criadoEm) continue;
    item.horarios.forEach((hora) => {
      const jaPassou = iso < hoje || statusDose(false, hora, agora) === 'atrasado';
      const marcada = !!registros[chaveDose(item.id, iso, hora)];
      if (jaPassou || marcada) {
        previstas += 1;
        if (marcada) tomadas += 1;
      }
    });
  }
  return { previstas, tomadas };
}

/* --------------------------- Outros --------------------------- */

export function gerarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Dados de exemplo colocados na primeira vez que o app abre.
 * Servem para a pessoa ver como o app funciona (e para tirar os prints).
 */
export function dadosDeExemplo(agora) {
  const seisDiasAtras = dataISO(somarDias(agora, -6));
  const itens = [
    {
      id: 'exemplo-losartana',
      tipo: 'remedio',
      nome: 'Losartana',
      dose: '1 comprimido de 50 mg',
      horarios: ['08:00', '20:00'],
      observacao: 'Para pressão. Tomar com água.',
      criadoEm: seisDiasAtras,
    },
    {
      id: 'exemplo-metformina',
      tipo: 'remedio',
      nome: 'Metformina',
      dose: '1 comprimido de 850 mg',
      horarios: ['07:30', '12:30', '19:30'],
      observacao: 'Tomar junto com as refeições.',
      criadoEm: seisDiasAtras,
    },
    {
      id: 'exemplo-consulta',
      tipo: 'consulta',
      nome: 'Cardiologista (Dra. Ana)',
      data: dataISO(somarDias(agora, 3)),
      hora: '09:30',
      local: 'UBS do bairro, sala 4',
      observacao: 'Levar os últimos exames.',
      criadoEm: dataISO(agora),
    },
  ];

  // Histórico de exemplo dos dias anteriores (quase tudo tomado,
  // com duas doses esquecidas para mostrar a porcentagem de adesão).
  const registros = {};
  for (let i = 1; i <= 6; i += 1) {
    const iso = dataISO(somarDias(agora, -i));
    itens.filter((it) => it.tipo === 'remedio').forEach((it) => {
      it.horarios.forEach((hora, indice) => {
        const esquecida = (i === 2 && indice === 1) || (i === 5 && indice === 0);
        if (!esquecida) registros[chaveDose(it.id, iso, hora)] = new Date().toISOString();
      });
    });
  }
  return { itens, registros };
}

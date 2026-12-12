/**
 * LembraBem (versão em arquivo único para o Expo Snack)
 * Aplicativo para ajudar idosos a lembrar horários de remédios e consultas.
 * Projeto de Extensão App Developer, Centro Universitário ENIAC
 * Autora: Thaina Bitencourt (RA 202972017)
 * Código completo e organizado em arquivos: https://github.com/Thainahelliza/lembrabem
 *
 * Este arquivo junta todos os arquivos do projeto em um só, na mesma ordem
 * da pasta src: tema, armazenamento, funções de apoio, componentes, as 4 telas e o App.
 */
import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, BackHandler, ActivityIndicator, StyleSheet,
  ScrollView, TextInput, KeyboardAvoidingView, Platform, Linking,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';


/* =================== src/theme.js =================== */
/**
 * theme.js
 * Cores, tamanhos de letra e o "contexto" de configuração do app.
 *
 * O LembraBem tem dois temas:
 *  1. padrao: fundo branco, texto quase preto e botões azul escuro.
 *  2. contraste: fundo preto, texto branco e botões amarelos (alto contraste).
 *
 * As combinações de cores foram escolhidas para passar com folga da
 * relação de contraste mínima de 4,5:1 recomendada pelas diretrizes WCAG.
 */

const temas = {
  padrao: {
    fundo: '#FFFFFF',
    texto: '#1A1A1A',
    suave: '#4A4A4A', // texto de apoio (datas, dicas)
    primaria: '#0B4F8A', // azul escuro dos botões principais
    textoPrimaria: '#FFFFFF',
    cartao: '#F1F5F9',
    borda: '#0B4F8A',
    sucesso: '#1B6E2E', // verde de "tomado"
    textoSucesso: '#FFFFFF',
    alerta: '#B00020', // vermelho de "atrasado"
    textoAlerta: '#FFFFFF',
    aviso: '#FFF4CC', // faixa amarela de mensagens
    textoAviso: '#1A1A1A',
  },
  contraste: {
    fundo: '#000000',
    texto: '#FFFFFF',
    suave: '#E0E0E0',
    primaria: '#FFD600',
    textoPrimaria: '#000000',
    cartao: '#141414',
    borda: '#FFD600',
    sucesso: '#00E676',
    textoSucesso: '#000000',
    alerta: '#FF5252',
    textoAlerta: '#000000',
    aviso: '#FFD600',
    textoAviso: '#000000',
  },
};

// Opções de tamanho de letra que a pessoa pode escolher na tela de Ajuda.
const ESCALAS = [
  { valor: 1, rotulo: 'Normal' },
  { valor: 1.2, rotulo: 'Grande' },
  { valor: 1.4, rotulo: 'Muito grande' },
];

// Configuração inicial: letra normal (que já é maior que o padrão) e tema claro.
const CONFIG_PADRAO = { escala: 1, altoContraste: false };

// Contexto compartilhado por todas as telas (cores, tamanho de letra, etc.).
const ConfigContext = createContext(null);

// Atalho para as telas lerem a configuração com uma linha só.
function useConfig() {
  return useContext(ConfigContext);
}


/* =================== src/storage.js =================== */
/**
 * storage.js
 * Salva e carrega os dados no próprio celular usando o AsyncStorage.
 *
 * Os dados ficam guardados no aparelho, então o app funciona sem internet.
 * São três "gavetas" (chaves):
 *  - itens: remédios e consultas cadastrados
 *  - registros: doses marcadas como tomadas
 *  - config: tamanho da letra e alto contraste
 */

const CHAVES = {
  itens: '@lembrabem:itens',
  registros: '@lembrabem:registros',
  config: '@lembrabem:config',
};

// Lê um valor salvo e converte de texto (JSON) para objeto.
async function ler(chave, valorPadrao) {
  try {
    const texto = await AsyncStorage.getItem(chave);
    return texto ? JSON.parse(texto) : valorPadrao;
  } catch (erro) {
    console.warn('Erro ao ler dados salvos:', erro);
    return valorPadrao;
  }
}

// Converte o objeto para texto (JSON) e salva.
async function gravar(chave, valor) {
  try {
    await AsyncStorage.setItem(chave, JSON.stringify(valor));
  } catch (erro) {
    console.warn('Erro ao salvar dados:', erro);
  }
}

/**
 * Carrega tudo de uma vez quando o app abre.
 * Retorna primeiraVez = true quando ainda não existe nada salvo,
 * para o App.js colocar alguns dados de exemplo.
 */
async function carregarTudo() {
  const itens = await ler(CHAVES.itens, null);
  const registros = await ler(CHAVES.registros, {});
  const config = await ler(CHAVES.config, null);
  return {
    primeiraVez: itens === null,
    itens: itens || [],
    registros,
    config,
  };
}

const salvarItens = (itens) => gravar(CHAVES.itens, itens);
const salvarRegistros = (registros) => gravar(CHAVES.registros, registros);
const salvarConfig = (config) => gravar(CHAVES.config, config);


/* =================== src/utils.js =================== */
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
const TOLERANCIA_MIN = 30;

/* ---------------------------- Datas ---------------------------- */

// Data no formato AAAA-MM-DD (usado internamente porque ordena certo).
function dataISO(data = new Date()) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

// Soma (ou subtrai) dias de uma data.
function somarDias(data, dias) {
  const nova = new Date(data);
  nova.setDate(nova.getDate() + dias);
  return nova;
}

// Ex: "sexta-feira, 12 de dezembro"
function dataPorExtenso(data) {
  return `${DIAS[data.getDay()]}, ${data.getDate()} de ${MESES[data.getMonth()]}`;
}

// "2026-12-15" vira "15/12/2026"
function isoParaBR(iso) {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

// "15/12/2026" vira "2026-12-15". Retorna null se a data não existir.
function brParaISO(texto) {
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
function diasAte(iso, agora) {
  const [ano, mes, dia] = iso.split('-').map(Number);
  const alvo = new Date(ano, mes - 1, dia);
  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  return Math.round((alvo - hoje) / 86400000);
}

function saudacao(agora) {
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
function normalizarHora(texto) {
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
function lerHorarios(texto) {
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
function minutosDoDia(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

/* ------------------------ Lista do dia ------------------------ */

// Chave única de uma dose: id do remédio + dia + horário.
function chaveDose(id, iso, hora) {
  return `${id}|${iso}|${hora}`;
}

/**
 * Define a situação de uma dose:
 *  tomado: a pessoa já marcou
 *  atrasado: passou mais de 30 min do horário
 *  agora: está dentro da janela de 30 min antes ou depois
 *  pendente: ainda vai chegar a hora
 */
function statusDose(tomado, hora, agora) {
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
function agendaDoDia(itens, registros, agora) {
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
function proximasConsultas(itens, agora, limite = 3) {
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
function adesao(item, registros, agora, dias = 7) {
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

function gerarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Dados de exemplo colocados na primeira vez que o app abre.
 * Servem para a pessoa ver como o app funciona (e para tirar os prints).
 */
function dadosDeExemplo(agora) {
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


/* =================== src/components.js =================== */
/**
 * components.js
 * Peças visuais reaproveitadas em todas as telas: texto, botão, cartão,
 * campo de digitação e etiqueta de situação.
 *
 * Regras de acessibilidade seguidas aqui:
 *  - letra base de 20 pontos (maior que o padrão de 14 dos celulares)
 *  - botões com no mínimo 60 de altura, bem acima dos 48 recomendados
 *  - todo botão tem accessibilityLabel para leitores de tela (TalkBack/VoiceOver)
 */

/* Texto que respeita o tamanho de letra escolhido e o tema. */
function Texto({ tamanho = 20, cor, negrito, style, children, ...resto }) {
  const { cores, fs } = useConfig();
  return (
    <Text
      style={[
        {
          fontSize: fs(tamanho),
          lineHeight: Math.round(fs(tamanho) * 1.35),
          color: cor || cores.texto,
          fontWeight: negrito ? '700' : '400',
        },
        style,
      ]}
      {...resto}
    >
      {children}
    </Text>
  );
}

/* Título de seção. */
function Titulo({ children, style }) {
  return (
    <Texto tamanho={24} negrito style={[{ marginTop: 20, marginBottom: 10 }, style]} accessibilityRole="header">
      {children}
    </Texto>
  );
}

/**
 * Botão grande. Variantes: primario, secundario, sucesso e perigo.
 * "selecionado" é usado nos botões de escolha (ex: Remédio / Consulta).
 */
function Botao({ titulo, onPress, variante = 'primario', acessibilidade, selecionado, style }) {
  const { cores, fs } = useConfig();

  const estilos = {
    primario: { fundo: cores.primaria, texto: cores.textoPrimaria, borda: cores.primaria },
    secundario: { fundo: cores.fundo, texto: cores.primaria, borda: cores.primaria },
    sucesso: { fundo: cores.sucesso, texto: cores.textoSucesso, borda: cores.sucesso },
    perigo: { fundo: cores.alerta, texto: cores.textoAlerta, borda: cores.alerta },
  };
  const e = estilos[variante] || estilos.primario;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={acessibilidade || titulo}
      accessibilityState={selecionado !== undefined ? { selected: selecionado } : undefined}
      style={[
        estilosBase.botao,
        { backgroundColor: e.fundo, borderColor: e.borda, borderWidth: selecionado ? 5 : 2 },
        style,
      ]}
    >
      <Text style={{ color: e.texto, fontSize: fs(20), fontWeight: '700', textAlign: 'center' }}>
        {titulo}
      </Text>
    </TouchableOpacity>
  );
}

/* Cartão com fundo levemente diferente, usado para agrupar informações. */
function Cartao({ children, destaque, style }) {
  const { cores } = useConfig();
  return (
    <View
      style={[
        estilosBase.cartao,
        { backgroundColor: cores.cartao, borderColor: destaque || cores.cartao },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/* Campo de digitação com rótulo em cima, dica e mensagem de erro. */
function Campo({ rotulo, valor, aoMudar, placeholder, dica, erro, teclado = 'default', multilinha }) {
  const { cores, fs } = useConfig();
  return (
    <View style={{ marginBottom: 18 }}>
      <Texto negrito>{rotulo}</Texto>
      {dica ? <Texto tamanho={16} cor={cores.suave}>{dica}</Texto> : null}
      <TextInput
        value={valor}
        onChangeText={aoMudar}
        placeholder={placeholder}
        placeholderTextColor={cores.suave}
        keyboardType={teclado}
        multiline={multilinha}
        accessibilityLabel={rotulo}
        style={[
          estilosBase.campo,
          {
            fontSize: fs(20),
            color: cores.texto,
            backgroundColor: cores.fundo,
            borderColor: erro ? cores.alerta : cores.borda,
            minHeight: multilinha ? 90 : 60,
          },
        ]}
      />
      {erro ? (
        <Texto tamanho={17} cor={cores.alerta} negrito accessibilityLiveRegion="polite">
          {erro}
        </Texto>
      ) : null}
    </View>
  );
}

/* Etiqueta colorida que mostra a situação da dose. */
const ROTULOS = {
  tomado: 'Tomado ✓',
  atrasado: 'Atrasado',
  agora: 'Hora de tomar',
  pendente: 'Mais tarde',
  consulta: 'Consulta hoje',
};

function Etiqueta({ status }) {
  const { cores, fs } = useConfig();
  const mapa = {
    tomado: { fundo: cores.sucesso, texto: cores.textoSucesso },
    atrasado: { fundo: cores.alerta, texto: cores.textoAlerta },
    agora: { fundo: cores.primaria, texto: cores.textoPrimaria },
    pendente: { fundo: cores.cartao, texto: cores.texto },
    consulta: { fundo: cores.primaria, texto: cores.textoPrimaria },
  };
  const c = mapa[status] || mapa.pendente;
  return (
    <View style={[estilosBase.etiqueta, { backgroundColor: c.fundo, borderColor: cores.texto }]}>
      <Text style={{ color: c.texto, fontSize: fs(16), fontWeight: '700' }}>{ROTULOS[status]}</Text>
    </View>
  );
}

const estilosBase = StyleSheet.create({
  botao: {
    minHeight: 60,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 6,
  },
  cartao: {
    borderRadius: 16,
    borderWidth: 3,
    padding: 16,
    marginBottom: 14,
  },
  campo: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 6,
  },
  etiqueta: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 6,
  },
});


/* =================== src/screens/HomeScreen.js =================== */
/**
 * HomeScreen.js (Tela 1: Início / Lista do dia)
 *
 * Mostra a data de hoje, um resumo de quantas doses já foram tomadas,
 * um aviso em vermelho quando existe remédio atrasado, a lista do dia
 * em ordem de horário e as próximas consultas.
 */

function HomeScreen({ itens, registros, agora, alternarDose, navegar }) {
  const { cores } = useConfig();

  // useMemo evita recalcular a lista a cada desenho da tela
  const agenda = useMemo(() => agendaDoDia(itens, registros, agora), [itens, registros, agora]);
  const consultas = useMemo(() => proximasConsultas(itens, agora), [itens, agora]);

  const doses = agenda.filter((a) => a.item.tipo === 'remedio');
  const tomadas = doses.filter((d) => d.status === 'tomado').length;
  const atrasadas = doses.filter((d) => d.status === 'atrasado');

  return (
    <ScrollView contentContainerStyle={estilosInicio.conteudo}>
      <Texto tamanho={18} cor={cores.suave}>Hoje é {dataPorExtenso(agora)}</Texto>
      <Texto tamanho={30} negrito>{saudacao(agora)}</Texto>

      {/* Resumo do dia */}
      <Cartao destaque={cores.borda} style={{ marginTop: 14 }}>
        <Texto tamanho={22} negrito>
          {doses.length === 0
            ? 'Nenhum remédio cadastrado ainda.'
            : `Você tomou ${tomadas} de ${doses.length} doses hoje.`}
        </Texto>
        {doses.length > 0 && tomadas === doses.length ? (
          <Texto cor={cores.sucesso} negrito>Parabéns, tudo certo por hoje!</Texto>
        ) : null}
      </Cartao>

      {/* Alerta de atraso */}
      {atrasadas.length > 0 ? (
        <View
          style={[estilosInicio.alerta, { backgroundColor: cores.alerta }]}
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
        >
          <Texto tamanho={22} negrito cor={cores.textoAlerta}>
            Atenção: {atrasadas.length} {atrasadas.length === 1 ? 'dose atrasada' : 'doses atrasadas'}
          </Texto>
          <Texto cor={cores.textoAlerta}>
            {atrasadas.map((a) => `${a.item.nome} (${a.hora})`).join(', ')}
          </Texto>
        </View>
      ) : null}

      <Botao
        titulo="+ Cadastrar remédio ou consulta"
        onPress={() => navegar('cadastro')}
        style={{ marginTop: 8 }}
      />

      <Titulo>Lista de hoje</Titulo>
      {agenda.length === 0 ? (
        <Texto cor={cores.suave}>Nada marcado para hoje. Use o botão acima para cadastrar.</Texto>
      ) : (
        agenda.map((entrada) => (
          <ItemAgenda
            key={entrada.chave}
            entrada={entrada}
            aoMarcar={() => alternarDose(entrada.chave)}
            aoAbrir={() => navegar('detalhes', { id: entrada.item.id })}
          />
        ))
      )}

      <Titulo>Próximas consultas</Titulo>
      {consultas.length === 0 ? (
        <Texto cor={cores.suave}>Nenhuma consulta marcada.</Texto>
      ) : (
        consultas.map((c) => {
          const faltam = diasAte(c.data, agora);
          return (
            <Cartao key={c.id}>
              <Texto tamanho={22} negrito>{c.nome}</Texto>
              <Texto>{isoParaBR(c.data)} às {c.hora}</Texto>
              <Texto cor={cores.suave}>
                {faltam === 1 ? 'É amanhã' : `Faltam ${faltam} dias`}
              </Texto>
              <Botao
                variante="secundario"
                titulo="Ver detalhes"
                acessibilidade={`Ver detalhes da consulta ${c.nome}`}
                onPress={() => navegar('detalhes', { id: c.id })}
              />
            </Cartao>
          );
        })
      )}

      <Botao
        variante="secundario"
        titulo="Ajuda e tamanho da letra"
        onPress={() => navegar('ajuda')}
        style={{ marginTop: 20 }}
      />
    </ScrollView>
  );
}

/* Uma linha da lista do dia: horário, nome, situação e botões. */
function ItemAgenda({ entrada, aoMarcar, aoAbrir }) {
  const { cores } = useConfig();
  const { item, hora, status } = entrada;
  const corBorda =
    status === 'atrasado' ? cores.alerta : status === 'agora' ? cores.primaria : cores.cartao;

  return (
    <Cartao destaque={corBorda}>
      <View style={estilosInicio.linha}>
        <Texto tamanho={30} negrito style={{ marginRight: 14 }}>{hora}</Texto>
        <View style={{ flex: 1 }}>
          <Texto tamanho={22} negrito>{item.nome}</Texto>
          <Texto cor={cores.suave}>
            {item.tipo === 'remedio' ? item.dose : item.local || 'Consulta'}
          </Texto>
          <Etiqueta status={status} />
        </View>
      </View>

      <View style={estilosInicio.linhaBotoes}>
        {item.tipo === 'remedio' ? (
          <Botao
            variante={status === 'tomado' ? 'secundario' : 'sucesso'}
            titulo={status === 'tomado' ? 'Desfazer' : 'Tomei'}
            acessibilidade={
              status === 'tomado'
                ? `Desfazer, marcar ${item.nome} das ${hora} como não tomado`
                : `Marcar ${item.nome} das ${hora} como tomado`
            }
            onPress={aoMarcar}
            style={{ flex: 1, marginRight: 8 }}
          />
        ) : null}
        <Botao
          variante="secundario"
          titulo="Detalhes"
          acessibilidade={`Ver detalhes de ${item.nome}`}
          onPress={aoAbrir}
          style={{ flex: 1 }}
        />
      </View>
    </Cartao>
  );
}

const estilosInicio = StyleSheet.create({
  conteudo: { padding: 18, paddingBottom: 48 },
  alerta: { borderRadius: 16, padding: 16, marginBottom: 12 },
  linha: { flexDirection: 'row', alignItems: 'flex-start' },
  linhaBotoes: { flexDirection: 'row', marginTop: 10 },
});


/* =================== src/screens/AddScreen.js =================== */
/**
 * AddScreen.js (Tela 2: Cadastro e edição)
 *
 * Cadastra um remédio (nome, dose, horários) ou uma consulta
 * (especialidade/médico, data, hora, local). A mesma tela serve
 * para editar um item que já existe.
 *
 * Todos os campos são validados antes de salvar, e as mensagens de erro
 * aparecem em vermelho logo abaixo do campo, em linguagem simples.
 */

function AddScreen({ params, salvarItem, voltar, agora }) {
  const { cores } = useConfig();
  const editando = params && params.item ? params.item : null;

  // Estado de cada campo do formulário (já preenchido quando é edição)
  const [tipo, setTipo] = useState(editando ? editando.tipo : 'remedio');
  const [nome, setNome] = useState(editando ? editando.nome : '');
  const [dose, setDose] = useState(editando && editando.dose ? editando.dose : '');
  const [horarios, setHorarios] = useState(
    editando && editando.horarios ? editando.horarios.join(', ') : '',
  );
  const [data, setData] = useState(editando && editando.data ? isoParaBR(editando.data) : '');
  const [hora, setHora] = useState(editando && editando.hora ? editando.hora : '');
  const [local, setLocal] = useState(editando && editando.local ? editando.local : '');
  const [observacao, setObservacao] = useState(editando && editando.observacao ? editando.observacao : '');
  const [erros, setErros] = useState({});

  function salvar() {
    const novosErros = {};
    const base = {
      id: editando ? editando.id : gerarId(),
      tipo,
      nome: nome.trim(),
      observacao: observacao.trim(),
      criadoEm: editando && editando.criadoEm ? editando.criadoEm : dataISO(agora),
    };

    if (base.nome.length < 2) {
      novosErros.nome = tipo === 'remedio'
        ? 'Escreva o nome do remédio.'
        : 'Escreva a especialidade ou o nome do médico.';
    }

    let item;
    if (tipo === 'remedio') {
      const lidos = lerHorarios(horarios);
      if (!dose.trim()) novosErros.dose = 'Escreva a dose. Exemplo: 1 comprimido.';
      if (lidos.invalidos.length > 0) {
        novosErros.horarios = `Horário não entendido: ${lidos.invalidos.join(', ')}. Use o formato 08:00.`;
      } else if (lidos.horarios.length === 0) {
        novosErros.horarios = 'Coloque pelo menos um horário.';
      }
      item = { ...base, dose: dose.trim(), horarios: lidos.horarios };
    } else {
      const dataIso = brParaISO(data);
      const horaOk = normalizarHora(hora);
      if (!dataIso) novosErros.data = 'Data inválida. Use dia/mês/ano, exemplo: 20/12/2026.';
      else if (dataIso < dataISO(agora)) novosErros.data = 'Essa data já passou.';
      if (!horaOk) novosErros.hora = 'Hora inválida. Exemplo: 09:30.';
      item = { ...base, data: dataIso, hora: horaOk, local: local.trim() };
    }

    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return; // tem erro, não salva

    salvarItem(item);
    voltar();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={estilosCadastro.conteudo} keyboardShouldPersistTaps="handled">
        {/* Escolha do tipo (fica travado na edição) */}
        {!editando ? (
          <>
            <Texto negrito>O que você quer cadastrar?</Texto>
            <View style={estilosCadastro.linha}>
              <Botao
                titulo="Remédio"
                variante={tipo === 'remedio' ? 'primario' : 'secundario'}
                selecionado={tipo === 'remedio'}
                onPress={() => setTipo('remedio')}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Botao
                titulo="Consulta"
                variante={tipo === 'consulta' ? 'primario' : 'secundario'}
                selecionado={tipo === 'consulta'}
                onPress={() => setTipo('consulta')}
                style={{ flex: 1 }}
              />
            </View>
          </>
        ) : (
          <Texto cor={cores.suave}>
            Editando {editando.tipo === 'remedio' ? 'remédio' : 'consulta'}
          </Texto>
        )}

        <View style={{ height: 16 }} />

        {tipo === 'remedio' ? (
          <>
            <Campo rotulo="Nome do remédio" valor={nome} aoMudar={setNome}
              placeholder="Ex: Losartana" erro={erros.nome} />
            <Campo rotulo="Dose" valor={dose} aoMudar={setDose}
              placeholder="Ex: 1 comprimido de 50 mg" erro={erros.dose} />
            <Campo rotulo="Horários" valor={horarios} aoMudar={setHorarios}
              placeholder="Ex: 08:00, 20:00"
              dica="Separe os horários com vírgula. Pode digitar só 8 ou 20."
              erro={erros.horarios} />
          </>
        ) : (
          <>
            <Campo rotulo="Especialidade ou médico" valor={nome} aoMudar={setNome}
              placeholder="Ex: Cardiologista" erro={erros.nome} />
            <Campo rotulo="Data" valor={data} aoMudar={setData}
              placeholder="dd/mm/aaaa" teclado="numbers-and-punctuation" erro={erros.data} />
            <Campo rotulo="Hora" valor={hora} aoMudar={setHora}
              placeholder="Ex: 09:30" teclado="numbers-and-punctuation" erro={erros.hora} />
            <Campo rotulo="Local (opcional)" valor={local} aoMudar={setLocal}
              placeholder="Ex: UBS do bairro" />
          </>
        )}

        <Campo rotulo="Observação (opcional)" valor={observacao} aoMudar={setObservacao}
          placeholder="Ex: tomar depois do café" multilinha />

        {Object.keys(erros).length > 0 ? (
          <Texto cor={cores.alerta} negrito style={{ marginBottom: 8 }}>
            Confira os campos marcados em vermelho.
          </Texto>
        ) : null}

        <Botao titulo="Salvar" variante="sucesso" onPress={salvar} />
        <Botao titulo="Cancelar" variante="secundario" onPress={voltar} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilosCadastro = StyleSheet.create({
  conteudo: { padding: 18, paddingBottom: 48 },
  linha: { flexDirection: 'row', marginTop: 8 },
});


/* =================== src/screens/DetailsScreen.js =================== */
/**
 * DetailsScreen.js (Tela 3: Detalhes e alertas)
 *
 * Para remédio: mostra dose, observação, os horários de hoje com a
 * situação de cada um, os alertas de atraso e a adesão dos últimos 7 dias.
 * Para consulta: mostra data, hora, local e quantos dias faltam.
 * Nas duas: botões de editar e excluir (com confirmação na própria tela,
 * que funciona igual no celular e no navegador).
 */

function DetailsScreen({
  params, itens, registros, agora, alternarDose, excluirItem, navegar, voltar,
}) {
  const { cores } = useConfig();
  const [confirmando, setConfirmando] = useState(false);
  const item = itens.find((i) => i.id === (params && params.id));

  const resumo = useMemo(
    () => (item && item.tipo === 'remedio' ? adesao(item, registros, agora) : null),
    [item, registros, agora],
  );

  // O item pode ter sido apagado enquanto a tela estava aberta
  if (!item) {
    return (
      <View style={estilosDetalhes.conteudo}>
        <Texto>Este item não existe mais.</Texto>
        <Botao titulo="Voltar" onPress={voltar} />
      </View>
    );
  }

  const hoje = dataISO(agora);

  return (
    <ScrollView contentContainerStyle={estilosDetalhes.conteudo}>
      <Texto tamanho={30} negrito>{item.nome}</Texto>
      <Texto cor={cores.suave}>{item.tipo === 'remedio' ? 'Remédio' : 'Consulta'}</Texto>

      {item.tipo === 'remedio' ? (
        <>
          <Cartao style={{ marginTop: 12 }}>
            <Texto negrito>Dose</Texto>
            <Texto>{item.dose}</Texto>
            {item.observacao ? (
              <>
                <Texto negrito style={{ marginTop: 8 }}>Observação</Texto>
                <Texto>{item.observacao}</Texto>
              </>
            ) : null}
          </Cartao>

          <Titulo>Horários de hoje</Titulo>
          {item.horarios.map((hora) => {
            const chave = chaveDose(item.id, hoje, hora);
            const status = statusDose(!!registros[chave], hora, agora);
            return (
              <Cartao key={hora} destaque={status === 'atrasado' ? cores.alerta : cores.cartao}>
                <View style={estilosDetalhes.linha}>
                  <View style={{ flex: 1 }}>
                    <Texto tamanho={28} negrito>{hora}</Texto>
                    <Etiqueta status={status} />
                  </View>
                  <Botao
                    variante={status === 'tomado' ? 'secundario' : 'sucesso'}
                    titulo={status === 'tomado' ? 'Desfazer' : 'Tomei'}
                    acessibilidade={`${status === 'tomado' ? 'Desfazer' : 'Marcar como tomado'} ${hora}`}
                    onPress={() => alternarDose(chave)}
                    style={{ minWidth: 130 }}
                  />
                </View>
              </Cartao>
            );
          })}

          <Titulo>Alertas</Titulo>
          <Cartao>
            <Texto>
              Se passar {TOLERANCIA_MIN} minutos do horário e a dose não for marcada,
              o LembraBem mostra um aviso vermelho na tela inicial.
            </Texto>
          </Cartao>

          <Titulo>Últimos 7 dias</Titulo>
          <Cartao>
            {resumo.previstas === 0 ? (
              <Texto>Ainda não há doses passadas para contar.</Texto>
            ) : (
              <>
                <Texto tamanho={22} negrito>
                  {resumo.tomadas} de {resumo.previstas} doses tomadas
                  ({Math.round((resumo.tomadas / resumo.previstas) * 100)}%)
                </Texto>
                {/* Barra simples de progresso */}
                <View style={[estilosDetalhes.barraFundo, { borderColor: cores.texto }]}>
                  <View
                    style={{
                      width: `${(resumo.tomadas / resumo.previstas) * 100}%`,
                      height: '100%',
                      backgroundColor: cores.sucesso,
                    }}
                  />
                </View>
              </>
            )}
          </Cartao>
        </>
      ) : (
        <Cartao style={{ marginTop: 12 }}>
          <Texto negrito>Data e hora</Texto>
          <Texto tamanho={24}>{isoParaBR(item.data)} às {item.hora}</Texto>
          <Texto cor={cores.suave}>{textoFaltam(diasAte(item.data, agora))}</Texto>
          {item.local ? (
            <>
              <Texto negrito style={{ marginTop: 8 }}>Local</Texto>
              <Texto>{item.local}</Texto>
            </>
          ) : null}
          {item.observacao ? (
            <>
              <Texto negrito style={{ marginTop: 8 }}>Observação</Texto>
              <Texto>{item.observacao}</Texto>
            </>
          ) : null}
        </Cartao>
      )}

      <View style={{ height: 16 }} />
      <Botao titulo="Editar" onPress={() => navegar('cadastro', { item })} />

      {!confirmando ? (
        <Botao titulo="Excluir" variante="perigo" onPress={() => setConfirmando(true)} />
      ) : (
        <Cartao destaque={cores.alerta}>
          <Texto negrito>Tem certeza que quer excluir "{item.nome}"?</Texto>
          <Botao titulo="Sim, excluir" variante="perigo" onPress={() => excluirItem(item.id)} />
          <Botao titulo="Não, manter" variante="secundario" onPress={() => setConfirmando(false)} />
        </Cartao>
      )}
    </ScrollView>
  );
}

function textoFaltam(dias) {
  if (dias === 0) return 'É hoje!';
  if (dias === 1) return 'É amanhã';
  if (dias < 0) return 'Essa consulta já passou';
  return `Faltam ${dias} dias`;
}

const estilosDetalhes = StyleSheet.create({
  conteudo: { padding: 18, paddingBottom: 48 },
  linha: { flexDirection: 'row', alignItems: 'center' },
  barraFundo: { height: 22, borderWidth: 2, borderRadius: 11, overflow: 'hidden', marginTop: 10 },
});


/* =================== src/screens/HelpScreen.js =================== */
/**
 * HelpScreen.js (Tela 4: Ajuda e acessibilidade)
 *
 * Aqui a pessoa escolhe o tamanho da letra, liga ou desliga o alto
 * contraste, lê um passo a passo curto de uso, encontra telefones úteis
 * e pode apagar os dados ou voltar aos dados de exemplo.
 */

function HelpScreen({ apagarTudo, restaurarExemplo }) {
  const { cores, config, atualizarConfig } = useConfig();
  const [confirmarApagar, setConfirmarApagar] = useState(false);

  // Abre o discador do celular com o número (no navegador pode não funcionar)
  function ligar(numero) {
    Linking.openURL(`tel:${numero}`).catch(() => {});
  }

  return (
    <ScrollView contentContainerStyle={estilosAjuda.conteudo}>
      <Titulo style={{ marginTop: 0 }}>Tamanho da letra</Titulo>
      <View style={estilosAjuda.linha}>
        {ESCALAS.map((op) => (
          <Botao
            key={op.valor}
            titulo={op.rotulo}
            variante={config.escala === op.valor ? 'primario' : 'secundario'}
            selecionado={config.escala === op.valor}
            acessibilidade={`Letra ${op.rotulo}`}
            onPress={() => atualizarConfig({ escala: op.valor })}
            style={{ flex: 1, marginHorizontal: 3 }}
          />
        ))}
      </View>
      <Texto cor={cores.suave}>Exemplo de texto com a letra escolhida.</Texto>

      <Titulo>Contraste</Titulo>
      <Botao
        titulo={config.altoContraste ? 'Alto contraste: LIGADO' : 'Alto contraste: DESLIGADO'}
        variante={config.altoContraste ? 'primario' : 'secundario'}
        acessibilidade={`Alto contraste ${config.altoContraste ? 'ligado' : 'desligado'}. Toque para mudar.`}
        onPress={() => atualizarConfig({ altoContraste: !config.altoContraste })}
      />
      <Texto tamanho={17} cor={cores.suave}>
        O alto contraste deixa o fundo preto e as letras brancas e amarelas,
        o que ajuda quem enxerga pouco.
      </Texto>

      <Titulo>Como usar</Titulo>
      <Cartao>
        <Passo n="1" texto='Na tela inicial, toque em "Cadastrar remédio ou consulta".' />
        <Passo n="2" texto="Escreva o nome, a dose e os horários. Depois toque em Salvar." />
        <Passo n="3" texto='Quando tomar o remédio, toque no botão verde "Tomei".' />
        <Passo n="4" texto="Se esquecer, o app mostra um aviso vermelho na tela inicial." />
        <Passo n="5" texto='Toque em "Detalhes" para ver, editar ou excluir.' />
      </Cartao>

      <Titulo>Telefones úteis</Titulo>
      <Botao titulo="Ligar para o SAMU (192)" variante="perigo" onPress={() => ligar('192')} />
      <Botao titulo="Disque Saúde (136)" variante="secundario" onPress={() => ligar('136')} />

      <Titulo>Dados do aplicativo</Titulo>
      <Texto tamanho={17} cor={cores.suave}>
        As informações ficam guardadas só neste celular e o app funciona sem internet.
      </Texto>
      <Botao titulo="Carregar dados de exemplo" variante="secundario" onPress={restaurarExemplo} />
      {!confirmarApagar ? (
        <Botao titulo="Apagar todos os dados" variante="perigo" onPress={() => setConfirmarApagar(true)} />
      ) : (
        <Cartao destaque={cores.alerta}>
          <Texto negrito>Isso apaga todos os remédios e consultas. Continuar?</Texto>
          <Botao
            titulo="Sim, apagar tudo"
            variante="perigo"
            onPress={() => { apagarTudo(); setConfirmarApagar(false); }}
          />
          <Botao titulo="Cancelar" variante="secundario" onPress={() => setConfirmarApagar(false)} />
        </Cartao>
      )}

      <Texto tamanho={15} cor={cores.suave} style={{ marginTop: 24, textAlign: 'center' }}>
        LembraBem versão 1.0. Projeto de Extensão App Developer.
      </Texto>
    </ScrollView>
  );
}

function Passo({ n, texto }) {
  return (
    <View style={estilosAjuda.passo}>
      <Texto negrito style={{ width: 30 }}>{n}.</Texto>
      <Texto style={{ flex: 1 }}>{texto}</Texto>
    </View>
  );
}

const estilosAjuda = StyleSheet.create({
  conteudo: { padding: 18, paddingBottom: 48 },
  linha: { flexDirection: 'row', marginHorizontal: -3 },
  passo: { flexDirection: 'row', marginBottom: 8 },
});


/* =================== App.js =================== */
/**
 * LembraBem
 * Aplicativo mobile para ajudar idosos a lembrar horários de remédios
 * e consultas médicas, com letras grandes e opção de alto contraste.
 *
 * Projeto de Extensão App Developer
 * Autora: [Seu nome completo]
 * Tecnologia: React Native com Expo (roda no Expo Snack e no Expo Go)
 *
 * Este arquivo é o ponto de entrada do app. Ele:
 *  1. carrega os dados salvos no celular quando o app abre;
 *  2. guarda o estado geral (itens, doses tomadas e configurações);
 *  3. controla a navegação entre as 4 telas (uma pilha simples);
 *  4. atualiza o relógio a cada 30 segundos para os alertas de atraso.
 */


// Título que aparece no topo de cada tela
const TITULOS = {
  inicio: 'LembraBem',
  cadastro: 'Cadastro',
  detalhes: 'Detalhes',
  ajuda: 'Ajuda',
};

export default function App() {
  /* ------------------------- Estado geral ------------------------- */
  const [carregado, setCarregado] = useState(false);
  const [itens, setItens] = useState([]); // remédios e consultas
  const [registros, setRegistros] = useState({}); // doses tomadas
  const [config, setConfig] = useState(CONFIG_PADRAO); // letra e contraste
  const [agora, setAgora] = useState(new Date()); // relógio do app
  const [aviso, setAviso] = useState(''); // mensagem rápida de confirmação

  // Pilha de navegação: a última posição é a tela que aparece
  const [pilha, setPilha] = useState([{ nome: 'inicio', params: {} }]);
  const rota = pilha[pilha.length - 1];

  /* ------------------- Carregar dados ao abrir ------------------- */
  useEffect(() => {
    (async () => {
      const dados = await carregarTudo();
      if (dados.primeiraVez) {
        // Primeira vez: coloca exemplos para a pessoa entender o app
        const exemplo = dadosDeExemplo(new Date());
        setItens(exemplo.itens);
        setRegistros(exemplo.registros);
      } else {
        setItens(dados.itens);
        setRegistros(dados.registros);
      }
      if (dados.config) setConfig({ ...CONFIG_PADRAO, ...dados.config });
      setCarregado(true);
    })();
  }, []);

  // Sempre que algo mudar, salva no celular (só depois de carregar)
  useEffect(() => { if (carregado) salvarItens(itens); }, [itens, carregado]);
  useEffect(() => { if (carregado) salvarRegistros(registros); }, [registros, carregado]);
  useEffect(() => { if (carregado) salvarConfig(config); }, [config, carregado]);

  // Relógio: atualiza a cada 30 s para os status "atrasado" e "hora de tomar"
  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Some com a mensagem de aviso depois de 3 segundos
  useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => setAviso(''), 3000);
    return () => clearTimeout(t);
  }, [aviso]);

  /* -------------------------- Navegação -------------------------- */
  const navegar = useCallback((nome, params = {}) => {
    setPilha((p) => [...p, { nome, params }]);
  }, []);
  const voltar = useCallback(() => {
    setPilha((p) => (p.length > 1 ? p.slice(0, -1) : p));
  }, []);
  const irParaInicio = useCallback(() => setPilha([{ nome: 'inicio', params: {} }]), []);

  // Botão "voltar" físico do Android volta uma tela em vez de fechar o app
  useEffect(() => {
    const assinatura = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pilha.length > 1) {
        voltar();
        return true;
      }
      return false;
    });
    return () => assinatura.remove();
  }, [pilha, voltar]);

  /* ------------------------ Ações nos dados ------------------------ */
  // Cria um item novo ou substitui um que já existe (edição)
  const salvarItem = useCallback((item) => {
    setItens((lista) => {
      const existe = lista.some((i) => i.id === item.id);
      return existe ? lista.map((i) => (i.id === item.id ? item : i)) : [...lista, item];
    });
    setAviso(`"${item.nome}" salvo com sucesso.`);
  }, []);

  // Exclui o item e também os registros de doses dele
  const excluirItem = useCallback((id) => {
    setItens((lista) => lista.filter((i) => i.id !== id));
    setRegistros((regs) => {
      const novos = {};
      Object.keys(regs).forEach((chave) => {
        if (!chave.startsWith(`${id}|`)) novos[chave] = regs[chave];
      });
      return novos;
    });
    setAviso('Item excluído.');
    irParaInicio();
  }, [irParaInicio]);

  // Marca a dose como tomada, ou desfaz se já estava marcada
  const alternarDose = useCallback((chave) => {
    setRegistros((regs) => {
      const novos = { ...regs };
      if (novos[chave]) delete novos[chave];
      else novos[chave] = new Date().toISOString();
      return novos;
    });
  }, []);

  const apagarTudo = useCallback(() => {
    setItens([]);
    setRegistros({});
    setAviso('Todos os dados foram apagados.');
  }, []);

  const restaurarExemplo = useCallback(() => {
    const exemplo = dadosDeExemplo(new Date());
    setItens(exemplo.itens);
    setRegistros(exemplo.registros);
    setAviso('Dados de exemplo carregados.');
  }, []);

  const atualizarConfig = useCallback((parcial) => {
    setConfig((c) => ({ ...c, ...parcial }));
  }, []);

  /* ------------------- Contexto de acessibilidade ------------------- */
  const valorContexto = useMemo(() => ({
    config,
    atualizarConfig,
    cores: config.altoContraste ? temas.contraste : temas.padrao,
    fs: (tamanho) => Math.round(tamanho * config.escala), // aplica o tamanho de letra
  }), [config, atualizarConfig]);
  const cores = valorContexto.cores;

  /* ---------------------------- Telas ---------------------------- */
  // Propriedades que todas as telas podem usar
  const props = {
    params: rota.params, itens, registros, agora,
    navegar, voltar, irParaInicio,
    salvarItem, excluirItem, alternarDose, apagarTudo, restaurarExemplo,
  };

  let tela;
  if (rota.nome === 'cadastro') tela = <AddScreen {...props} />;
  else if (rota.nome === 'detalhes') tela = <DetailsScreen {...props} />;
  else if (rota.nome === 'ajuda') tela = <HelpScreen {...props} />;
  else tela = <HomeScreen {...props} />;

  const titulo = rota.nome === 'cadastro' && rota.params.item ? 'Editar' : TITULOS[rota.nome];

  return (
    <SafeAreaProvider>
      <ConfigContext.Provider value={valorContexto}>
        <SafeAreaView style={[estilosApp.tela, { backgroundColor: cores.fundo }]}>
          <StatusBar style={config.altoContraste ? 'light' : 'dark'} />

          {/* Barra do topo com botão Voltar */}
          <View style={[estilosApp.topo, { borderBottomColor: cores.borda }]}>
            {pilha.length > 1 ? (
              <TouchableOpacity
                onPress={voltar}
                accessibilityRole="button"
                accessibilityLabel="Voltar para a tela anterior"
                style={[estilosApp.voltar, { borderColor: cores.primaria }]}
              >
                <Text style={{ color: cores.primaria, fontSize: valorContexto.fs(20), fontWeight: '700' }}>
                  ‹ Voltar
                </Text>
              </TouchableOpacity>
            ) : null}
            <Text
              accessibilityRole="header"
              style={{ color: cores.texto, fontSize: valorContexto.fs(24), fontWeight: '700', flex: 1 }}
              numberOfLines={1}
            >
              {titulo}
            </Text>
            {/* Atalho para a Ajuda no topo do Início (melhoria da avaliação de usabilidade:
                antes o botão ficava só no fim da tela, e era preciso rolar para achar) */}
            {rota.nome === 'inicio' ? (
              <TouchableOpacity
                onPress={() => navegar('ajuda')}
                accessibilityRole="button"
                accessibilityLabel="Abrir ajuda e tamanho da letra"
                style={[estilosApp.voltar, { borderColor: cores.primaria, marginRight: 0, marginLeft: 12 }]}
              >
                <Text style={{ color: cores.primaria, fontSize: valorContexto.fs(18), fontWeight: '700' }}>
                  Aa Ajuda
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Mensagem rápida de confirmação */}
          {aviso ? (
            <View style={[estilosApp.aviso, { backgroundColor: cores.aviso }]} accessibilityLiveRegion="polite">
              <Text style={{ color: cores.textoAviso, fontSize: valorContexto.fs(18), fontWeight: '700' }}>
                {aviso}
              </Text>
            </View>
          ) : null}

          {carregado ? (
            <View style={{ flex: 1 }}>{tela}</View>
          ) : (
            <View style={estilosApp.carregando}>
              <ActivityIndicator size="large" color={cores.primaria} />
              <Text style={{ color: cores.texto, fontSize: 20, marginTop: 12 }}>Carregando...</Text>
            </View>
          )}
        </SafeAreaView>
      </ConfigContext.Provider>
    </SafeAreaProvider>
  );
}

const estilosApp = StyleSheet.create({
  tela: { flex: 1 },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 3,
    minHeight: 70,
  },
  voltar: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginRight: 12,
    minHeight: 60,
    justifyContent: 'center',
  },
  aviso: { padding: 14, marginHorizontal: 16, marginTop: 10, borderRadius: 12 },
  carregando: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

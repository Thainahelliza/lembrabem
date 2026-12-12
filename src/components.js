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
import React from 'react';
import { Text, TouchableOpacity, View, TextInput, StyleSheet } from 'react-native';
import { useConfig } from './theme';

/* Texto que respeita o tamanho de letra escolhido e o tema. */
export function Texto({ tamanho = 20, cor, negrito, style, children, ...resto }) {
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
export function Titulo({ children, style }) {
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
export function Botao({ titulo, onPress, variante = 'primario', acessibilidade, selecionado, style }) {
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
export function Cartao({ children, destaque, style }) {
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
export function Campo({ rotulo, valor, aoMudar, placeholder, dica, erro, teclado = 'default', multilinha }) {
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

export function Etiqueta({ status }) {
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

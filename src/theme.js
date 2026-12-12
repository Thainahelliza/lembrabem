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
import { createContext, useContext } from 'react';

export const temas = {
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
export const ESCALAS = [
  { valor: 1, rotulo: 'Normal' },
  { valor: 1.2, rotulo: 'Grande' },
  { valor: 1.4, rotulo: 'Muito grande' },
];

// Configuração inicial: letra normal (que já é maior que o padrão) e tema claro.
export const CONFIG_PADRAO = { escala: 1, altoContraste: false };

// Contexto compartilhado por todas as telas (cores, tamanho de letra, etc.).
export const ConfigContext = createContext(null);

// Atalho para as telas lerem a configuração com uma linha só.
export function useConfig() {
  return useContext(ConfigContext);
}

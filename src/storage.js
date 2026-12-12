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
import AsyncStorage from '@react-native-async-storage/async-storage';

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
export async function carregarTudo() {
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

export const salvarItens = (itens) => gravar(CHAVES.itens, itens);
export const salvarRegistros = (registros) => gravar(CHAVES.registros, registros);
export const salvarConfig = (config) => gravar(CHAVES.config, config);

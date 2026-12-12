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
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, BackHandler, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ConfigContext, temas, CONFIG_PADRAO } from './src/theme';
import * as armazenamento from './src/storage';
import { dadosDeExemplo } from './src/utils';
import HomeScreen from './src/screens/HomeScreen';
import AddScreen from './src/screens/AddScreen';
import DetailsScreen from './src/screens/DetailsScreen';
import HelpScreen from './src/screens/HelpScreen';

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
      const dados = await armazenamento.carregarTudo();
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
  useEffect(() => { if (carregado) armazenamento.salvarItens(itens); }, [itens, carregado]);
  useEffect(() => { if (carregado) armazenamento.salvarRegistros(registros); }, [registros, carregado]);
  useEffect(() => { if (carregado) armazenamento.salvarConfig(config); }, [config, carregado]);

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
        <SafeAreaView style={[estilos.tela, { backgroundColor: cores.fundo }]}>
          <StatusBar style={config.altoContraste ? 'light' : 'dark'} />

          {/* Barra do topo com botão Voltar */}
          <View style={[estilos.topo, { borderBottomColor: cores.borda }]}>
            {pilha.length > 1 ? (
              <TouchableOpacity
                onPress={voltar}
                accessibilityRole="button"
                accessibilityLabel="Voltar para a tela anterior"
                style={[estilos.voltar, { borderColor: cores.primaria }]}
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
                style={[estilos.voltar, { borderColor: cores.primaria, marginRight: 0, marginLeft: 12 }]}
              >
                <Text style={{ color: cores.primaria, fontSize: valorContexto.fs(18), fontWeight: '700' }}>
                  Aa Ajuda
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Mensagem rápida de confirmação */}
          {aviso ? (
            <View style={[estilos.aviso, { backgroundColor: cores.aviso }]} accessibilityLiveRegion="polite">
              <Text style={{ color: cores.textoAviso, fontSize: valorContexto.fs(18), fontWeight: '700' }}>
                {aviso}
              </Text>
            </View>
          ) : null}

          {carregado ? (
            <View style={{ flex: 1 }}>{tela}</View>
          ) : (
            <View style={estilos.carregando}>
              <ActivityIndicator size="large" color={cores.primaria} />
              <Text style={{ color: cores.texto, fontSize: 20, marginTop: 12 }}>Carregando...</Text>
            </View>
          )}
        </SafeAreaView>
      </ConfigContext.Provider>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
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

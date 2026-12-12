/**
 * HelpScreen.js (Tela 4: Ajuda e acessibilidade)
 *
 * Aqui a pessoa escolhe o tamanho da letra, liga ou desliga o alto
 * contraste, lê um passo a passo curto de uso, encontra telefones úteis
 * e pode apagar os dados ou voltar aos dados de exemplo.
 */
import React, { useState } from 'react';
import { ScrollView, View, StyleSheet, Linking } from 'react-native';
import { useConfig, ESCALAS } from '../theme';
import { Texto, Titulo, Botao, Cartao } from '../components';

export default function HelpScreen({ apagarTudo, restaurarExemplo }) {
  const { cores, config, atualizarConfig } = useConfig();
  const [confirmarApagar, setConfirmarApagar] = useState(false);

  // Abre o discador do celular com o número (no navegador pode não funcionar)
  function ligar(numero) {
    Linking.openURL(`tel:${numero}`).catch(() => {});
  }

  return (
    <ScrollView contentContainerStyle={estilos.conteudo}>
      <Titulo style={{ marginTop: 0 }}>Tamanho da letra</Titulo>
      <View style={estilos.linha}>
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
    <View style={estilos.passo}>
      <Texto negrito style={{ width: 30 }}>{n}.</Texto>
      <Texto style={{ flex: 1 }}>{texto}</Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: 18, paddingBottom: 48 },
  linha: { flexDirection: 'row', marginHorizontal: -3 },
  passo: { flexDirection: 'row', marginBottom: 8 },
});

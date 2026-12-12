/**
 * DetailsScreen.js (Tela 3: Detalhes e alertas)
 *
 * Para remédio: mostra dose, observação, os horários de hoje com a
 * situação de cada um, os alertas de atraso e a adesão dos últimos 7 dias.
 * Para consulta: mostra data, hora, local e quantos dias faltam.
 * Nas duas: botões de editar e excluir (com confirmação na própria tela,
 * que funciona igual no celular e no navegador).
 */
import React, { useState, useMemo } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { useConfig } from '../theme';
import { Texto, Titulo, Botao, Cartao, Etiqueta } from '../components';
import {
  dataISO, chaveDose, statusDose, adesao, isoParaBR, diasAte, TOLERANCIA_MIN,
} from '../utils';

export default function DetailsScreen({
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
      <View style={estilos.conteudo}>
        <Texto>Este item não existe mais.</Texto>
        <Botao titulo="Voltar" onPress={voltar} />
      </View>
    );
  }

  const hoje = dataISO(agora);

  return (
    <ScrollView contentContainerStyle={estilos.conteudo}>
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
                <View style={estilos.linha}>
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
                <View style={[estilos.barraFundo, { borderColor: cores.texto }]}>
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

const estilos = StyleSheet.create({
  conteudo: { padding: 18, paddingBottom: 48 },
  linha: { flexDirection: 'row', alignItems: 'center' },
  barraFundo: { height: 22, borderWidth: 2, borderRadius: 11, overflow: 'hidden', marginTop: 10 },
});

/**
 * HomeScreen.js (Tela 1: Início / Lista do dia)
 *
 * Mostra a data de hoje, um resumo de quantas doses já foram tomadas,
 * um aviso em vermelho quando existe remédio atrasado, a lista do dia
 * em ordem de horário e as próximas consultas.
 */
import React, { useMemo } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { useConfig } from '../theme';
import { Texto, Titulo, Botao, Cartao, Etiqueta } from '../components';
import {
  agendaDoDia, proximasConsultas, dataPorExtenso, saudacao, isoParaBR, diasAte,
} from '../utils';

export default function HomeScreen({ itens, registros, agora, alternarDose, navegar }) {
  const { cores } = useConfig();

  // useMemo evita recalcular a lista a cada desenho da tela
  const agenda = useMemo(() => agendaDoDia(itens, registros, agora), [itens, registros, agora]);
  const consultas = useMemo(() => proximasConsultas(itens, agora), [itens, agora]);

  const doses = agenda.filter((a) => a.item.tipo === 'remedio');
  const tomadas = doses.filter((d) => d.status === 'tomado').length;
  const atrasadas = doses.filter((d) => d.status === 'atrasado');

  return (
    <ScrollView contentContainerStyle={estilos.conteudo}>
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
          style={[estilos.alerta, { backgroundColor: cores.alerta }]}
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
      <View style={estilos.linha}>
        <Texto tamanho={30} negrito style={{ marginRight: 14 }}>{hora}</Texto>
        <View style={{ flex: 1 }}>
          <Texto tamanho={22} negrito>{item.nome}</Texto>
          <Texto cor={cores.suave}>
            {item.tipo === 'remedio' ? item.dose : item.local || 'Consulta'}
          </Texto>
          <Etiqueta status={status} />
        </View>
      </View>

      <View style={estilos.linhaBotoes}>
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

const estilos = StyleSheet.create({
  conteudo: { padding: 18, paddingBottom: 48 },
  alerta: { borderRadius: 16, padding: 16, marginBottom: 12 },
  linha: { flexDirection: 'row', alignItems: 'flex-start' },
  linhaBotoes: { flexDirection: 'row', marginTop: 10 },
});

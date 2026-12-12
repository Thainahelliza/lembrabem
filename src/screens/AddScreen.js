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
import React, { useState } from 'react';
import { ScrollView, View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useConfig } from '../theme';
import { Texto, Botao, Campo } from '../components';
import { lerHorarios, brParaISO, isoParaBR, normalizarHora, dataISO, gerarId } from '../utils';

export default function AddScreen({ params, salvarItem, voltar, agora }) {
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
      <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
        {/* Escolha do tipo (fica travado na edição) */}
        {!editando ? (
          <>
            <Texto negrito>O que você quer cadastrar?</Texto>
            <View style={estilos.linha}>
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

const estilos = StyleSheet.create({
  conteudo: { padding: 18, paddingBottom: 48 },
  linha: { flexDirection: 'row', marginTop: 8 },
});

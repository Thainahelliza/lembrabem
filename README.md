# LembraBem

Aplicativo mobile que ajuda pessoas idosas a lembrar os horários de remédios, as doses e as consultas médicas. Ele tem letras grandes, alto contraste e botões fáceis de apertar.

Projeto de Extensão **App Developer** do curso de Análise e Desenvolvimento de Sistemas da **Centro Universitário ENIAC**.
Autora: **Thaina Bitencourt** (RA 202972017), Jacareí, 2026.

**Testar online no Expo Snack:** https://snack.expo.dev/@thainahelliza/lembrabemthaina

<p align="center">
  <img src="docs/prints/Figura06_inicio.png" width="230" alt="Tela inicial">
  <img src="docs/prints/Figura08_cadastro.png" width="230" alt="Tela de cadastro">
  <img src="docs/prints/Figura13_letra_grande_contraste.png" width="230" alt="Letra grande e alto contraste">
</p>

## O problema

Muitos idosos tomam vários remédios por dia, em horários diferentes, e ainda precisam lembrar das consultas. Esquecer uma dose ou tomar duas vezes é comum e atrapalha o tratamento. Os aplicativos que já existem costumam ter letras pequenas, muitas telas e anúncios, o que afasta quem tem pouca prática com o celular ou enxerga mal.

## ODS relacionado

**ODS 3: Saúde e Bem-Estar** (Agenda 2030 da ONU): assegurar uma vida saudável e promover o bem-estar para todos, em todas as idades.

## Público-alvo e local de aplicação

* Idosos que moram em comunidades ou em instituições de longa permanência e usam remédios de uso contínuo.
* Familiares e cuidadores que ajudam a organizar os remédios.
* Uso em casa e em centros comunitários ou associações de bairro.

## Funcionalidades

* Lista do dia em ordem de horário, com a situação de cada dose: **Hora de tomar**, **Atrasado**, **Mais tarde** ou **Tomado**.
* Botão verde **"Tomei"** para marcar a dose, com opção de desfazer.
* Aviso vermelho na tela inicial quando uma dose passa 30 minutos do horário sem ser marcada.
* Cadastro de remédios (nome, dose, horários e observação) e de consultas (especialidade, data, hora e local).
* Campo de horário que aceita jeitos diferentes de digitar: `8`, `830` e `20h` viram 08:00, 08:30 e 20:00.
* Detalhes de cada item com a porcentagem de doses tomadas nos últimos 7 dias.
* Edição e exclusão com confirmação na própria tela.
* Ajuste do tamanho da letra (Normal, Grande e Muito grande) e modo de alto contraste.
* Atalhos para ligar para o SAMU (192) e o Disque Saúde (136).
* Funciona **sem internet**: os dados ficam salvos só no próprio celular.

## Telas

| Tela | Para que serve |
|------|----------------|
| 1. Início | Resumo do dia, aviso de atraso, lista do dia e próximas consultas |
| 2. Cadastro | Cadastrar ou editar um remédio ou uma consulta |
| 3. Detalhes e alertas | Horários de hoje, explicação do alerta, adesão de 7 dias, editar e excluir |
| 4. Ajuda e acessibilidade | Tamanho da letra, alto contraste, passo a passo e telefones úteis |

<p align="center">
  <img src="docs/prints/Figura07_alerta_e_tomado.png" width="470" alt="Aviso de atraso e dose tomada">
  <img src="docs/prints/Figura10_detalhes.png" width="470" alt="Detalhes de um remédio">
</p>

## Tecnologias

* [React Native](https://reactnative.dev) com [Expo](https://docs.expo.dev) (Android, iOS e navegador com o mesmo código)
* [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) para salvar os dados no aparelho
* react-native-safe-area-context e expo-status-bar

## Como rodar

### No navegador, pelo Expo Snack (sem instalar nada)

A pasta [`snack/`](snack/App.js) tem o app inteiro em um arquivo só, pronto para colar no Snack.

1. Acesse [snack.expo.dev](https://snack.expo.dev) e entre com uma conta Expo.
2. Abra o [App.js de arquivo único](https://raw.githubusercontent.com/Thainahelliza/lembrabem/main/snack/App.js), copie tudo (Ctrl+A e Ctrl+C) e cole no lugar do `App.js` do Snack.
3. Quando o Snack mostrar o aviso de dependência faltando, clique em **Add dependency** (são `@react-native-async-storage/async-storage` e `react-native-safe-area-context`).
4. Na direita, escolha **Web** para ver no navegador ou **My Device** para abrir no celular com o app **Expo Go**.

### No computador

Precisa do [Node.js](https://nodejs.org) (versão LTS).

```bash
git clone https://github.com/Thainahelliza/lembrabem.git
cd lembrabem
npm install
npx expo start
```

Depois leia o QR Code com o app **Expo Go** no celular (na mesma rede Wi-Fi) ou aperte **w** para abrir no navegador.

Na primeira vez, o app já abre com dados de exemplo. Para voltar a eles: **Ajuda > Carregar dados de exemplo**.

## Estrutura do projeto

```
App.js                       ponto de entrada: estado geral, navegação e relógio dos alertas
index.js                     registro do app no Expo
src/
  theme.js                   cores (padrão e alto contraste) e tamanhos de letra
  storage.js                 salvar e carregar dados com AsyncStorage
  utils.js                   datas, validação de horários, situação das doses e lista do dia
  components.js              botão, texto, cartão, campo e etiqueta acessíveis
  screens/
    HomeScreen.js            Tela 1: Início
    AddScreen.js             Tela 2: Cadastro e edição
    DetailsScreen.js         Tela 3: Detalhes e alertas
    HelpScreen.js            Tela 4: Ajuda e acessibilidade
snack/
  App.js                     o app inteiro em um arquivo só, para colar no Expo Snack
docs/
  prints/                    capturas das telas funcionando
  wireframes/                fluxo de navegação e wireframes (SVG para abrir no Figma, e PNG)
  roteiro_de_testes.md       casos de teste funcionais, de usabilidade e de performance
```

## Acessibilidade

* Letra base de 20 pontos, podendo chegar a 28.
* Contraste mínimo de 6,3:1 entre texto e fundo (a recomendação WCAG AA é 4,5:1). No alto contraste, 21:1.
* Todos os botões com pelo menos 60 de altura.
* Todos os botões com descrição para leitores de tela (TalkBack e VoiceOver).

## Testes

* **Funcionais:** 17 casos de teste, todos aprovados.
* **Usabilidade:** checagem de acessibilidade (WCAG 2.1) e teste simulado com perfis de usuários de 50 a 75 anos.
* **Performance:** abertura em 0,19 s, troca de tela em 0,06 s e rolagem a 60 FPS com 45 doses na lista (Chrome com processador desacelerado em 4 vezes).

Os casos de teste estão em [docs/roteiro_de_testes.md](docs/roteiro_de_testes.md).

## Próximos passos

* Notificação com som no horário do remédio, mesmo com o app fechado (expo-notifications).
* Escolher o horário por botões, sem precisar digitar.
* Aviso para o cuidador quando uma dose atrasar.
* Controle de estoque dos remédios.

## Licença

Projeto acadêmico, de uso livre para fins educacionais.

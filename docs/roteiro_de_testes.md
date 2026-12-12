# LembraBem: roteiro de testes

Execute os testes no celular (Expo Go) ou na aba Web do Snack e preencha as colunas **Resultado obtido** e **Status** (Passou / Falhou). Anote a data, o aparelho e o sistema (ex: "Samsung A15, Android 14, Expo Go"). Quando der, tire print das telas mais importantes para colocar como evidência no relatório.

Antes de começar: vá em **Ajuda > Carregar dados de exemplo** para partir sempre do mesmo ponto.

---

## 1. Testes funcionais

| ID | Requisito | Ação executada | Resultado esperado | Resultado obtido | Status |
|----|-----------|----------------|--------------------|------------------|--------|
| TF01 | Lista do dia | Abrir o app | Aparece a data de hoje, a saudação e a lista de doses em ordem de horário | | |
| TF02 | Cadastro de remédio | Cadastrar "Sinvastatina", dose "1 comprimido", horários "21:00" e salvar | Volta ao Início, mostra "salvo com sucesso" e o remédio aparece na lista às 21:00 | | |
| TF03 | Horários flexíveis | Cadastrar remédio com horários "8, 1430, 20h" | O app entende como 08:00, 14:30 e 20:00 | | |
| TF04 | Validação de campos vazios | Tocar em Salvar com tudo vazio | Mensagens em vermelho embaixo de Nome, Dose e Horários. Nada é salvo | | |
| TF05 | Validação de horário | Digitar horário "25:00" | Mensagem "Horário não entendido: 25:00" | | |
| TF06 | Cadastro de consulta | Escolher Consulta, preencher "Oftalmologista", data daqui a 5 dias, hora "10:00" e salvar | A consulta aparece em "Próximas consultas" com "Faltam 5 dias" | | |
| TF07 | Validação de data | Cadastrar consulta com data "31/02/2026" e depois com uma data que já passou | Mensagens "Data inválida" e "Essa data já passou" | | |
| TF08 | Marcar dose | Tocar em "Tomei" em uma dose | A etiqueta muda para "Tomado ✓", o botão vira "Desfazer" e o resumo soma 1 | | |
| TF09 | Desfazer dose | Tocar em "Desfazer" | A dose volta para a situação anterior e o resumo diminui 1 | | |
| TF10 | Alerta de atraso | Cadastrar remédio com horário de 1 hora atrás e voltar ao Início | Aparece a faixa vermelha "Atenção: dose atrasada" com o nome e o horário | | |
| TF11 | Detalhes do remédio | Tocar em "Detalhes" na Losartana | Mostra dose, observação, horários de hoje, alertas e adesão dos últimos 7 dias | | |
| TF12 | Editar | Em Detalhes, tocar em Editar, mudar a dose e salvar | A dose nova aparece nos Detalhes e no Início | | |
| TF13 | Excluir com confirmação | Em Detalhes, tocar em Excluir e depois "Não, manter"; repetir e tocar em "Sim, excluir" | No primeiro caso nada muda. No segundo, volta ao Início sem o item | | |
| TF14 | Dados salvos | Cadastrar um item, fechar o app por completo e abrir de novo | O item continua lá | | |
| TF15 | Funciona sem internet | Ligar o modo avião e usar o app (cadastrar, marcar dose) | Tudo funciona normalmente | | |
| TF16 | Botão voltar | Entrar em Cadastro e usar "‹ Voltar" (e o voltar do Android) | Volta para a tela anterior sem fechar o app | | |
| TF17 | Apagar tudo | Ajuda > Apagar todos os dados > Sim | A lista fica vazia e aparece "Nada marcado para hoje" | | |

---

## 2. Testes de usabilidade

### 2.1 Checagem de acessibilidade (você mesma executa)

| ID | Item avaliado | Como verificar | Critério de aceite | Resultado obtido | Status |
|----|---------------|----------------|--------------------|------------------|--------|
| TU01 | Tamanho da letra | Olhar o texto comum com o celular a um braço de distância | Texto base de 20 pt, legível sem óculos de leitura para quem enxerga bem | | |
| TU02 | Letra ajustável | Ajuda > "Muito grande" | Todos os textos e botões crescem, sem texto cortado | | |
| TU03 | Contraste | Conferir as cores em https://webaim.org/resources/contrastchecker (ex: #1A1A1A sobre #FFFFFF e #FFFFFF sobre #0B4F8A) | Relação de contraste maior que 4,5:1 (WCAG nível AA) | | |
| TU04 | Alto contraste | Ligar o alto contraste e navegar pelas 4 telas | Todas as telas ficam com fundo preto e texto claro | | |
| TU05 | Área de toque | Tocar nos botões com o polegar, sem mirar | Nenhum toque errado; botões com 60 de altura ou mais | | |
| TU06 | Feedback das ações | Salvar, marcar dose e excluir | Sempre aparece uma resposta visível (mensagem, cor ou etiqueta) | | |
| TU07 | Leitor de tela | Ligar o TalkBack (Android) ou VoiceOver (iPhone) e passar pelos botões | Cada botão é lido com um nome que faz sentido (ex: "Marcar Losartana das 08:00 como tomado") | | |
| TU08 | Linguagem | Ler todos os textos do app | Sem termos técnicos; frases curtas | | |

### 2.2 Teste com pessoas do público-alvo

Convide de **3 a 5 pessoas com 60 anos ou mais** (avós, vizinhos, pessoas do centro comunitário ou da igreja). Explique que é um trabalho da faculdade, que é o app que está sendo testado e não a pessoa, e peça permissão para anotar (sem nome completo, use "Participante 1, 2, 3").

Entregue o celular com o app aberto e peça cada tarefa sem ajudar. Anote o tempo e se precisou de ajuda.

| Tarefa | Descrição para falar ao participante |
|--------|--------------------------------------|
| T1 | "Mostre qual remédio o(a) senhor(a) tem que tomar agora." |
| T2 | "Marque que já tomou a Losartana das 8 horas." |
| T3 | "Cadastre um remédio novo: Vitamina D, 1 cápsula, às 9 da manhã." |
| T4 | "Descubra quando é a próxima consulta." |
| T5 | "Deixe a letra maior." |

**Tabela de registro**

| Participante | Idade | T1 | T2 | T3 | T4 | T5 | Comentários do participante |
|--------------|-------|----|----|----|----|----|-----------------------------|
| P1 | | tempo / ajuda? | | | | | |
| P2 | | | | | | | |
| P3 | | | | | | | |

Legenda sugerida: "OK sozinho", "OK com dica", "Não conseguiu".

**Perguntas rápidas no final** (nota de 1 a 5, sendo 5 "concordo totalmente"):

1. Achei o aplicativo fácil de usar.
2. Consegui ler as letras sem dificuldade.
3. Os botões são fáceis de apertar.
4. Eu usaria este aplicativo no dia a dia.
5. Eu conseguiria usar sozinho(a), sem ajuda de outra pessoa.

Calcule a média de cada pergunta. Anote também o que as pessoas falaram espontaneamente (essas frases ficam ótimas no relatório).

---

## 3. Testes de performance

Ferramentas: cronômetro do celular e o **monitor de desempenho do Expo Go** (chacoalhe o celular e toque em "Toggle performance monitor"; ele mostra RAM, JS FPS e UI FPS). No navegador, dá para usar o Chrome com F12 > aba "Performance" ou "Memory".

Repita cada medição **3 vezes** e anote a média.

| ID | O que medir | Como medir | Meta | Medição 1 | Medição 2 | Medição 3 | Média | Status |
|----|-------------|------------|------|-----------|-----------|-----------|-------|--------|
| TP01 | Abertura do app | Cronometrar do toque no projeto no Expo Go até a lista aparecer (com o app já baixado uma vez) | Até 3 s | | | | | |
| TP02 | Troca de tela | Cronometrar de "Detalhes" até a tela abrir | Até 1 s (sensação de imediato) | | | | | |
| TP03 | Salvar cadastro | Do toque em Salvar até a mensagem de sucesso | Até 1 s | | | | | |
| TP04 | Fluidez | Rolar a tela inicial para cima e para baixo olhando o UI FPS | Perto de 60 FPS, sem travadas visíveis | | | | | |
| TP05 | Memória | Ver o valor de RAM no monitor depois de usar todas as telas | Uso estável, sem crescer a cada troca de tela | | | | | |
| TP06 | Volume de dados | Cadastrar 15 remédios com 3 horários cada (45 linhas) e rolar a lista | Sem travamento e sem demora para abrir | | | | | |
| TP07 | Tamanho do app | Anotar o tamanho do pacote (no build web o bundle ficou em cerca de 436 KB) | Leve, abaixo de 1 MB de código | | | | | |

---

## 4. Registro de defeitos (se aparecer algum)

| ID | Tela | O que aconteceu | Como reproduzir | Gravidade (baixa/média/alta) | Corrigido? |
|----|------|-----------------|-----------------|------------------------------|------------|
| D01 | | | | | |

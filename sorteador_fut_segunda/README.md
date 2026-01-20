# Sorteador de Times - Fut Segunda

## Descrição

Site para sorteio de times de futebol seguindo fielmente as especificações fornecidas e replicando visualmente o design do PDF de referência. O sistema utiliza dados de jogadores do CSV como banco de dados para realizar sorteios equilibrados.

## Funcionalidades

### ✅ Seleção de Jogadores
- Lista de todos os jogadores disponíveis do CSV
- Seleção visual com mudança de cor (escuro → claro)
- Limite máximo de 16 jogadores selecionados
- Desabilitação automática dos demais jogadores ao atingir o limite

### ✅ Atletas Selecionados
- Exibição em grid de 2 colunas dos jogadores escolhidos
- Numeração sequencial (01 a 16)
- Ordem de exibição conforme seleção

### ✅ Sorteio Equilibrado
- Algoritmo que considera múltiplos fatores:
  - Rank/Habilidade (1-5)
  - Skills 01 e 02 (peso 0.25 cada)
  - Ineptidão (peso -0.20)
- Distribuição automática de goleiros (1 por time quando possível)
- Balanceamento por score total com até 100 iterações de otimização
- Diferença máxima tolerada: ≤ 1.0 ponto entre times

### ✅ Escalação
- Exibição lado a lado dos dois times
- TIME ESCURO e TIME CLARO com 8 jogadores cada
- Numeração de 01 a 08 em cada time
- Goleiros aparecem na posição 01 quando disponíveis
- Design com bordas douradas e títulos destacados

### ✅ Download da Escalação
- Geração de arquivo .txt com formato específico
- Conteúdo: "SORTEADOR DE TIMES — SEGUNDA 19H SESC 16"
- Listagem completa dos dois times numerados

### ✅ Funcionalidade de Reiniciar
- Limpeza completa de todas as seleções
- Reset do estado visual da interface
- Retorno ao estado inicial

## Tecnologias Utilizadas

- **HTML5**: Estrutura semântica da página
- **CSS3**: Estilização com paleta de cores específica
- **JavaScript**: Lógica de sorteio e interatividade
- **Responsive Design**: Compatibilidade com dispositivos móveis

## Paleta de Cores

- Preto: #000000
- Cinza escuro: #0B0B0B
- Rosa: #FE5FAF
- Bege: #FFEEDC
- Dourado: #EDB853
- Branco: #FFFFFF

## Estrutura do Projeto

```
sorteador_fut_segunda/
├── index.html              # Página principal
├── src/
│   ├── css/
│   │   └── style.css       # Estilos da aplicação
│   └── js/
│       └── script.js       # Lógica da aplicação
├── data/
│   └── Dadosparaosorteador.csv  # Dados dos jogadores
└── README.md               # Esta documentação
```

## Como Usar

1. Abra o arquivo `index.html` em um navegador web
2. Selecione exatamente 16 jogadores clicando nos nomes
3. Clique em "SORTEAR OS TIMES" para gerar a escalação
4. Use "Download da escalação em texto" para salvar o resultado
5. Clique em "REINICIAR" para começar um novo sorteio

## Algoritmo de Sorteio

O sistema implementa um algoritmo sofisticado que:

1. **Separa goleiros** dos demais jogadores
2. **Calcula score** individual baseado na fórmula:
   ```
   score = rank + 0.25*skill01 + 0.25*skill02 - 0.20*ineptidao
   ```
3. **Distribui goleiros** (1 por time quando possível)
4. **Embaralha** jogadores de linha aleatoriamente
5. **Balanceia** times através de trocas otimizadas
6. **Organiza** escalação com goleiros na posição 01

## Compatibilidade

- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Dispositivos móveis (responsivo)

## Dados dos Jogadores

O sistema utiliza os seguintes campos do CSV:
- **NOME**: Nome do jogador (exibido na interface)
- **HANK DE 1 A 5**: Nível de habilidade (usado no cálculo)
- **POSIÇÃO**: Posição do jogador (detecta goleiros)
- **SKILL 01/02**: Habilidades específicas
- **INEPTIDÃO**: Fator de redução de score


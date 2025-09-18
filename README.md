# Torre de Hanói

Uma implementação interativa do clássico jogo Torre de Hanói usando HTML, CSS e JavaScript.
![alt text](image.png)

# Arquitetura

![alt text](image-1.png)

## Como Jogar

1. **Objetivo**: Mover todos os discos da torre A para a torre C
2. **Regras**: 
   - Só é possível mover um disco por vez
   - Um disco maior nunca pode ficar sobre um disco menor
   - Use a torre B como auxiliar

## Funcionalidades

- Interface visual intuitiva
- Suporte para 3 a 6 discos
- Contador de movimentos
- Indicação do número mínimo de movimentos
- Validação automática de movimentos
- Feedback visual para seleção de discos
- Responsivo para dispositivos móveis
- Modo Trapaça: permite mover qualquer disco para qualquer posição

## Como Usar

1. Abra o arquivo `index.html` em um navegador
2. Selecione o número de discos desejado
3. Clique em uma torre para selecionar o disco do topo
4. Clique em outra torre para mover o disco
5. Continue até mover todos os discos para a torre C

## Modo Trapaça

Clique no botão "Modo Trapaça" para desativar as regras do jogo:
- Permite mover qualquer disco sobre qualquer outro
- Útil para testar configurações ou resolver situações complexas
- O botão fica vermelho quando ativo
- Clique novamente para voltar ao "Modo Normal"

## Estrutura do Projeto

```
torre-hanoi/
├── .amazonq/
│   └── rules/
│       └── torre-hanoi-best-practices.md  # Regras de boas práticas
├── index.html      # Estrutura HTML
├── style.css       # Estilos visuais
├── script.js       # Lógica do jogo
├── test.html       # Página de testes
├── tests.js        # Suite de testes automatizados
└── README.md       # Documentação
```

## Testes Automatizados

Abra o arquivo `test.html` no navegador para executar os testes automatizados que cobrem:
- Inicialização do jogo
- Movimentos válidos e inválidos
- Modo trapaça
- Detecção de vitória
- Seleção de torres
- Cálculos de movimentos mínimos

## Algoritmo

O jogo implementa a validação das regras clássicas da Torre de Hanói:
- Número mínimo de movimentos: 2^n - 1 (onde n é o número de discos)
- Para 3 discos: 7 movimentos mínimos
- Para 4 discos: 15 movimentos mínimos
- Para 5 discos: 31 movimentos mínimos
- Para 6 discos: 63 movimentos mínimos

## Lista de prompts utilizados

* Quero construir uma aplicação que seja um jogo de torre de Hanoi. Torre de Hanói é um quebra-cabeça que consiste em uma base contendo três pinos, em um dos quais são dispostos alguns discos uns sobre os outros, em ordem crescente de diâmetro, de cima para baixo. O problema consiste em passar todos os discos de um pino para outro qualquer, usando um dos pinos como auxiliar, de maneira que um disco maior nunca fique em cima de outro menor em nenhuma situação. O número de discos pode variar sendo que o mais simples contém apenas três. Como eu poderia construir essa aplicação?

* Abri a aplicação e notei que a barra horizontal está mau posicionada, ela está acima dos discos. Poderia corrigir?

* ainda está com problema

* Adicione o botão, "Modo Trapaça", quero que ao clicar nesse botão o usuário fique livre para mover qualquer peça para qualquer lugar

* Adicione informações do "modo trapaça" no README.md

* Poderia criar um diagrama da arquitetura dessa aplicação em draw.io?

* Poderia criar testes automatizados para a aplicação?

* como rodo os testes?

* nenhum teste passou, o erro mais comum foi "Cannot read properties of null (reading 'addEventListener')", poderia corrigir?

* agora todos estão com o seguinte erro "Cannot read properties of null (reading 'value')"

* Proponha uma arquitetura AWS escalável e resiliente para esta aplicação. Caso necessário, faça perguntas para melhorar o planejamento.

* Escala esperada: espero 1000 usuários simultaneos.
   Funcionalidades adicionais: Ranking/Leaderboard
   Dados: Estatísticas dos jogadores
   Regiões: aplicação global
   Orçamento: há preferencia por soluções serverless

   Há outras perguntas que não respondi?

* Está ótimo. Preciso de mais uma coisa: a AWS tem arquiteturas de referência para entrega de conteúdo de jogos? Retorne informações atualizadas deste tópico

* Poderia gerar regras com boas práticas para a aplicação?

* Poderia gerar um código de infraestrutura para essa aplicação na AWS?
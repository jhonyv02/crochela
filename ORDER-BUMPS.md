# Crochela — atualização dos order bumps

O checkout separado `/checkout` mantém o resumo e a imagem do produto original. A página de vendas não foi editada. O formulário de cartão simulado foi substituído pelo Payment Brick oficial que já estava no código. Os extras são opcionais e desmarcados inicialmente; selecioná-los recalcula o total e remonta o formulário oficial com o novo valor. O servidor rejeita extras desconhecidos, duplicados, desativados e totais divergentes.

| ID | Extra | Preço |
|---|---|---:|
| receitas-50 | 50 Receitas de Crochê | R$ 9,90 |
| croche-que-vende | Crochê que Vende | R$ 7,90 |
| biblia-pontos | Bíblia dos Pontos de Crochê | R$ 6,90 |

Com o preço principal de R$ 14,90, o total é R$ 39,60. Se o preço principal configurado for diferente, ele é preservado. O SQLite recebe uma coluna nova automaticamente; faça backup do banco antes de publicar. A seleção e o preço de cada extra são registrados no pedido. A API `/api/extras` exige uma sessão autenticada com acesso pago e consulta os pedidos aprovados da conta. Os conteúdos ficam no servidor, não na pasta pública. O pixel Purchase utiliza o valor efetivo e o identificador do pedido, apenas após aprovação em produção; não foi implementada a API de Conversões da Meta.

## Conteúdo e ativação

Os conteúdos incluem 50 projetos em 5 famílias com 10 tamanhos, 8 modelos de negócio e 100 amostras esquemáticas de 10 famílias de pontos em 10 larguras. Não são 50 modelos completamente diferentes ou 100 técnicas distintas. Os materiais de crochê são iniciais, não foram testados fisicamente; revise com uma artesã antes de vender. As capas são ilustrações vetoriais originais.

Em sandbox, todos os extras aparecem por padrão. Em produção, estão desativados por padrão até a revisão. Após revisar e validar o fluxo de pagamento, configure no ambiente do servidor:

```env
CROCHETECA_ENABLED_EXTRAS=receitas-50,croche-que-vende,biblia-pontos
```

Para desativar todos, use uma lista vazia; para ativar apenas um, use somente seu ID. O catálogo e os preços estão em `src/server/extras.ts`. Não existe painel administrativo de order bumps nesta versão; o controle é pelo servidor. Não há publicação, integração nova com JViana Flow ou teste com cobrança real neste pacote.

## Testes

No Node 22.16+:

```sh
node --experimental-strip-types --test src/server/extras.test.ts
```

Para execução local completa, instale as dependências com as versões do projeto (`bun install --frozen-lockfile` ou gerenciador compatível), configure as credenciais de sandbox e o preço no ambiente, rode `npm run dev` e acesse `/checkout`. Valide Pix e cartão em sandbox, incluindo compra sem extras, com cada extra, com todos, pedido pendente, recusa, aprovação, cadastro/login e o menu Meus Extras. Rode também `npm run lint`, `npm run build` e `npx tsx --test src/server/checkout.test.ts src/server/authAndAi.test.ts src/server/extras.test.ts`. O teste unitário de extras e persistência foi executado; a compilação completa e o teste do SDK não foram verificados neste ambiente sem dependências.

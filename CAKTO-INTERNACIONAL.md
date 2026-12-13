# Crochela — checkout internacional (rascunho, não publicar)
 
- Brasil: preservar Mercado Pago, R$ 14,90 básico e R$ 27,90 completo.
- Internacional: Crochela Completo, acesso vitalício, pagamento único de US$ 7,90, checkout https://pay.cakto.com.br/3dbdkos_1461820.
- A seleção de mercado usa o idioma/região do navegador como aproximação, não a localização real. Campanhas podem usar `?market=international` e `?lang=es`; Brasil pode usar `?market=br`. Validar a seleção e a possibilidade de correção antes de ativar.
- Não alterar a cobrança no checkout nem acrescentar tarifas ao preço anunciado sem autorização.

## Financeiro internacional
A tarifa percentual e a tarifa fixa da Cakto dependem da conta, do país e do método de pagamento. Consultar Meu Perfil > Taxas > Taxas e Prazos > país do comprador. Não utilizar as taxas nacionais para calcular vendas internacionais.
 
Registrar moeda USD, valor bruto, tarifa efetiva, valor líquido, país, método, identificador do pedido, reembolso/chargeback e reserva financeira separadamente. O líquido antes da reserva é o bruto menos a tarifa efetiva. Para estimar uma venda de US$ 7,90, tarifa em centavos = arredondar(790 × percentual / 100) + tarifa fixa em centavos. O valor real da transação deve prevalecer. Não somar BRL e USD diretamente. Não confundir impostos do comprador nem reserva temporária com tarifa do produtor.
 
Referência: https://ajuda.cakto.com.br/pt-br/articles/161-taxas-e-prazos-das-vendas-internacionais-na-cakto

## Bloqueios de publicação
- Configurar e testar webhook autenticado da Cakto para `purchase_approved`, `refund`, `chargeback`, validar o produto, moeda, valor e status no servidor e impedir duplicidade.
- Conectar venda aprovada à concessão de acesso completo pelo e-mail do comprador, com processo seguro de cadastro/recuperação. Revogar acesso quando cabível, respeitando compras anteriores válidas.
- Registrar taxas reais e líquido no financeiro, rastrear compra aprovada em USD sem duplicar o evento do pixel, e testar a página de obrigado.
- Conferir as taxas internacionais no painel e o preço final exibido no checkout.
- Executar lint, build e testar quiz antigo, quiz novo, página de vendas, checkout brasileiro e internacional, acesso, reembolso, atribuição com consentimento e fluxo de pagamento aprovado.
- As traduções existentes são português e espanhol; não anunciar outros idiomas como prontos.
 
Não fazer merge nem deploy até os bloqueios serem resolvidos. O rascunho agora contém o receptor autenticado de webhook V1/V2, persistência de pedidos Cakto em USD, taxas efetivas informadas no evento, comissão do produtor quando identificável e concessão/revogação de acesso no banco existente. Ainda não foi compilado, testado ou publicado. A tabela financeira ainda não está ligada ao painel administrativo, e a compra internacional ainda não está conectada à Meta CAPI.

Variável adicional obrigatória: `CAKTO_PRODUCT_ID` = ID real do produto (UUID `data.product.id`), distinto do código da oferta ou checkout. O receptor falha fechado sem esse ID. O payload de teste oficial é genérico; pode retornar 200 com `matched:0` sem liberar acesso. Uma compra real controlada deve confirmar `matched:1`, taxa e acesso. Validar a segurança do cadastro/recuperação por e-mail antes de publicar. Documentação: https://docs.cakto.com.br/conceitos/webhooks.

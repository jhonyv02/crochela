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
 
Não fazer merge nem deploy até os bloqueios serem resolvidos. O código deste rascunho prepara a oferta e o direcionamento; ainda não implementa o recebimento de webhook nem o financeiro da Cakto.

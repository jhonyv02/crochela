# VexaTrack: homologação Crochela LATAM

A integração está desativada por padrão. Não publicar nesta etapa.
Somente no ambiente de validação, configure as três variáveis VITE_VEXATRACK
do .env.example com a chave pública de coleta e o endpoint de homologação.
Também é permitido testar em localhost. Nenhuma chave de serviço deve estar
no frontend. Confirme que migrations 001–010, Edge Functions e tracker v1.4
estão atualizados, que a origem é autorizada e que o envio externo de CAPI
à Meta está desativado antes de habilitar.

- Quiz LATAM em espanhol: autorização nova e explícita, independente da escolha
  antiga de rastreamento. Desativar o rastreamento geral revoga VexaTrack.
- PageView, QuizStart, QuizComplete, OfferView e CheckoutClick: apenas ações
  reais após consentimento, com IDs fixos do funil. Sem respostas, e-mail ou
  telefone nas propriedades dos eventos.
- O SDK permanece em capi_only, analytics=true/marketing=false; nenhum novo
  Pixel é instalado. Os Pixels e webhooks Hotmart existentes ficam intactos.
- CheckoutClick não significa InitiateCheckout nem Purchase. Apenas a URL
  direta Hotmart já validada pode receber os tokens opacos sck/xcod, preservando
  os parâmetros de campanha e afiliação; links de fallback, Cakto e novos tabs
  permanecem originais. Se o SDK falhar, o checkout continua funcionando.
- Sem retroatividade: eventos anteriores ao consentimento não são enviados.
  O SDK bloqueado/lento ou um clique antes de ele carregar podem impedir a
  coleta/decorar checkout; não bloquear compra.

## Testes antes da publicação

1. Build e lint do repositório completo em Node compatível.
2. Em teste privado abrir quiz LATAM com UTMs sintéticas. Confirmar ausência
   de requisição vexa.js antes do consentimento; verificar o mesmo ao recusar.
3. Permitir medição e concluir o quiz. Conferir cada evento e unidade de sessão
   no diagnóstico VexaTrack; validar revogação e ausência de novos eventos.
4. Testar cada CTA de compra, token, UTMs, parâmetros de afiliado, fallback,
   Cakto e SDK bloqueado. Não efetuar compra real nesta etapa.
5. Em homologação configurar webhook Hotmart separado para VexaTrack;
   conferir assinatura, reconciliação, idempotência, valor/moeda e origem.
   Não substituir webhook de acesso Crochela. Validar deduplicação existente
   antes de permitir CAPI na Meta. Sem confirmar compra por clique.

O webhook de compra, a sincronização de gastos Meta e o teste real ponta a
ponta dependem de configuração/validação no backend e não fazem parte do
patch de frontend. Não considerar a atribuição de venda comprovada até lá.

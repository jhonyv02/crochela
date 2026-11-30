# Crochela — Pixel Meta e API de Conversões
Pixel: **1616720839729643** (ID público, já incluído).

## Configurar no servidor
1. No Gerenciador de Eventos, selecione a fonte de dados deste Pixel. Em Configurações / API de Conversões / configuração manual, gere um token de acesso.
2. Configure `META_CAPI_ACCESS_TOKEN` nos secrets/variáveis privadas da hospedagem. Não inclua o token em código, variáveis VITE_, commits ou frontend.
3. Configure `APP_URL` (ou `CROCHETECA_WEBHOOK_BASE_URL`) com a URL pública HTTPS real da Crochela. Configure um volume persistente para `CROCHETECA_DB_PATH`. A fila e atribuição são armazenadas em SQLite.
4. `META_GRAPH_API_VERSION` opcional (padrão v25.0). `META_TEST_EVENT_CODE` opcional para testes de servidor, remover após testes. O servidor só enfileira pagamentos em modo production; sandbox nunca emite Purchase real. Para teste sem compra real, use os testes automatizados com transporte simulado; para teste ponta a ponta do servidor em produção, use código de teste e uma compra real controlada.
5. Reinicie o servidor após configurar. O Pixel do navegador funciona automaticamente nas páginas públicas, salvo recusa explícita, mesmo sem token. A ativação automática é definida no código, sem depender de variável de ambiente da hospedagem; para exigir consentimento prévio, altere a política no código e publique novamente. O modo automático só deve ser mantido onde houver base legal adequada, após avaliação documentada e transparência; o guia da ANPD recomenda consentimento para cookies publicitários. CAPI não transmite sem token e a atribuição do checkout continua dependente de autorização explícita.

## Eventos
- Navegador: PageView, ViewContent, CheckoutClick (personalizado), InitiateCheckout, AddToCart (seleção de bump), RemoveOrderBump (personalizado), AddPaymentInfo, PixGenerated, PixCopied, PaymentFailed, Purchase.
- Servidor: AddPaymentInfo (pedido validado), Purchase (pagamento confirmado pela API do Mercado Pago, inclusive no webhook e consulta). IDs coincidentes com navegador para deduplicação, valores validados no servidor, BRL, IDs e valores dos produtos incluindo extras. Purchase não é disparado por cadastro, página de obrigado aberta diretamente, Pix pendente ou sandbox.
- Atribuição: UTM e fbclid preservados na navegação após consentimento; _fbp e _fbc quando disponíveis; e-mail normalizado com SHA-256 e IP/user agent na CAPI. UTM guardadas com atribuição interna; não são repassadas à Meta como custom_data. CPF, cartão, senha e código Pix nunca fazem parte do payload de eventos.
- Envio assíncrono via fila persistente, retry com backoff, janela máxima de reenvio de 47h, IDs únicos no SQLite. O corpo de eventos enviados é apagado; atribuição e fila são limpas após 7 dias. Não há painel de relatórios próprio. A recusa bloqueia eventos no navegador e novas coletas no checkout e solicita ao servidor a exclusão dos dados de atribuição e eventos ainda não enviados vinculados à autorização daquele navegador. Eventos já enviados à Meta não podem ser desfeitos por esse botão. Revisar a política de privacidade antes de publicar.

## Verificar
- Eventos de Teste no Gerenciador de Eventos: em uma sessão nova, visitar / e /checkout sem clicar no aviso e conferir PageView, ViewContent e InitiateCheckout; desativar rastreamento e verificar ausência de novos eventos. Autorizar dados adicionais separadamente para testar CAPI, selecionar extras e enviar pagamento. Inspecionar eventos e seus parâmetros; Purchase deve ser ausente enquanto Pix está pendente.
- Após aprovação real controlada: confirmar Purchase em Browser/Server com o mesmo event_id; verificar a deduplicação e o valor real da compra. Fechar o navegador antes da aprovação para confirmar que a origem Server funciona sozinha.
- Conferir Diagnóstico e Qualidade de Correspondência de Eventos no Gerenciador. Remover código de teste e verificar que nenhum outro Pixel está instalado. Não anunciar antes de validar.
- Testes locais: `node --experimental-strip-types --experimental-transform-types --test src/server/metaConversions.test.ts src/server/extras.test.ts` (Node 22). O código não exige dependência nova.

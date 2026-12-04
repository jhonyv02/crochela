## Crochela Studio — R$ 19,90 (pagamento único)
Prévia de oferta pós-compra e ferramentas funcionais de cálculo de pontos/carreiras, fio, custo e exportação de ficha. Não repete os order bumps atuais.

### Fluxo e segurança
- Prévia aparece somente após pedido sandbox aprovado e accessGranted true.
- Continuar leva à tela original de criação de conta/login, sem nova cobrança.
- A produção não recebe a oferta; checkout principal e acesso atual permanecem inalterados.
- Nenhuma credencial ou dado de cartão é armazenado pela prévia.

### Bloqueios antes de liberar vendas
- Confirmar habilitação de Pagamentos Automáticos/CIT sem CVV com representante comercial do Mercado Pago: https://www.mercadopago.com.br/developers/pt/docs/automatic-payments/prerequisites
- Implementar consentimento explícito para salvar cartão no pagamento principal e aceitar a cobrança adicional de R$ 19,90; não reutilizar token de cartão de uso único.
- Implementar entidade separada de pedido Studio vinculada ao pedido principal e ao comprador, idempotência por compra, valor fixado no backend, confirmação independente via webhook e verificação de moeda/valor/referência; nunca revogar acesso principal se o extra falhar ou for reembolsado.
- Pix: QR Code adicional, opção de continuar para conta enquanto aguarda confirmação.
- Vincular entitlement Studio à conta após confirmação, proteger acesso no servidor e garantir recuperação de ambas as compras. E-mail transacional de acesso com link de uso único e expiração ainda não implementado.
- Validar build/lint e testes de sandbox: aceite, recusa, erro, duplicidade, reload, Pix, recuperação e cliente antigo; depois validar com conta habilitada. Não publicar em produção sem esses testes.

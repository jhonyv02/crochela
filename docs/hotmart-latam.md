# Crochela LATAM: Hotmart

This preparation does not switch the live quiz checkout or add/modify Meta, marketing opt-in, or Cakto settings. Activating the webhook does not switch checkout. Once verified, enable the quiz redirect separately.

## Configuration

- `HOTMART_WEBHOOK_ENABLED=true`: otherwise endpoint returns 503 and cannot grant access.
- `HOTMART_WEBHOOK_HOTTOK`: place in server-side hosting secrets only. It must match `X-HOTMART-HOTTOK` from the Hotmart webhook configuration. Do not include it in logs, URLs, frontend code or Git.
- `HOTMART_PRODUCT_ID`: numeric registered Crochela LATAM Hotmart product ID, not its ucode or checkout payment code.
- `HOTMART_PRICE_CENTS=790` and `HOTMART_CURRENCY=USD`: validate the base offer, not what Hotmart displays in local currency including taxes or installment charges. Where present `data.purchase.original_offer_price` is authoritative.
- v2.0.0 `POST /api/webhooks/hotmart`: enable `PURCHASE_APPROVED`, `PURCHASE_COMPLETE`, `PURCHASE_REFUNDED`, and `PURCHASE_CHARGEBACK` for the dedicated product. Pending payments do not grant access. Refunds/chargebacks revoke only this provider's associated entitlement and stale approvals cannot reinstate it.
- [Official purchase webhook payload](https://developers.hotmart.com/docs/pt-BR/2.0.0/webhook/purchase-webhook/).

## Opt-in LATAM quiz checkout

- Default: Cakto. Switching the webhook on does not switch checkout.
- `LATAM_CHECKOUT_PROVIDER=hotmart` and `HOTMART_CHECKOUT_URL=https://pay.hotmart.com/<approved-code>` switch the quiz checkout after webhook config is complete. Use the exact production Hotmart link for this offer. Only a payment URL on the official `pay.hotmart.com` origin is accepted; an invalid or missing config falls back to Cakto. Keep Cakto env configured for rollback and existing buyer events.
- The canonical `/quiz-latam` and existing international result route preserve campaign UTMs and `fbclid`. Brazil's quiz checkout and existing buyer access are unchanged. The quiz only shows the Cakto MXN estimate and fee when Cakto is selected. Hotmart displays the final total and supported payment methods.
- Rollback: unset `LATAM_CHECKOUT_PROVIDER` (or set it to `cakto`). Keep the Hotmart webhook enabled so paid Hotmart buyers retain recovery and reversals still process.

## Buyer access (Spanish)

> Cuando se confirme tu pago, entra en Crochela y elige **Recuperar acceso**. Usa el correo con el que compraste y el código de transacción que empieza con **HP**, que aparece en la confirmación de Hotmart. Si ya tienes una cuenta, ingresa tu contraseña actual.

Link to `https://crochela.appvexa.online/app?lang=es` in the Hotmart buyer instructions. The transaction code plus purchase email are required; an existing account's password is never reset when linking a Hotmart purchase. Buyer onboarding copy must not imply that merely visiting a success page grants access.

## Before changing the live CTA

1. Run `npm ci`, `npm run lint`, `npm run build`, and `node src/server/hotmartPurchase.test.ts` on a compatible Node release (tested module + SQLite stores on Node 24).
2. Use staging + its database and a staging-only token/config. Verify disabled = 503, invalid token = 401, malformed payload = 400/422, wrong product/pending = no grant, and test retries for database failures.
3. Verify a Hotmart v2 sample for the intended single-payment product includes the expected numeric product ID and base offer amount/currency. Test approved callback, repeat, Spanish new- and existing-user redemption with a synthetic unique email, and refund/chargeback/re-ordering. Verify Cakto and existing accounts still work. Do not enter payment details or submit any real transaction in this plan.
4. Only once the preceding steps pass, deploy the backend with production configuration through the normal release process. Verify delivery in Hotmart's event history and check the Crochela checkout URL, final total, methods, fulfillment instructions and return path in Mexico. Compare Cakto/Hotmart separately before changing the live CTA.

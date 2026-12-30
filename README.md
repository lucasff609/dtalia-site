# D'tália Pizzaria e Choperia Água Boa — Pacote de Publicação

Este pacote junta as 3 peças prontas para publicar o site e receber pedidos automaticamente no WhatsApp da pizzaria:

1. **Hospedagem (Vercel):** `public/index.html` + `vercel.json`
2. **Webhook / Backend:** `api/pedido.js` (recebe o pedido via `POST /api/pedido`)
3. **Notificação WhatsApp (Meta Cloud API):** envia automaticamente para `5566992449001`

## Passo a passo rápido

### 1. Subir na Vercel (gratuito para começar)
1. Crie uma conta em https://vercel.com e crie um repositório no GitHub com esta pasta.
2. Na Vercel, clique em **Add New → Project** e importe o repositório.
3. A Vercel detecta `vercel.json` e `api/pedido.js` automaticamente.

### 2. Configurar a API oficial do WhatsApp (Meta Cloud API)
1. Acesse https://developers.facebook.com → crie um App do tipo **Business**.
2. Adicione o produto **WhatsApp** e pegue:
   - `WHATSAPP_TOKEN` (token permanente de System User)
   - `WHATSAPP_PHONE_NUMBER_ID` (ID do número remetente)
3. Na Vercel (**Settings → Environment Variables**), adicione:
   - `WHATSAPP_TOKEN` = seu token da Meta
   - `WHATSAPP_PHONE_NUMBER_ID` = ID do número
   - `WHATSAPP_DEST_NUMBER` = `5566992449001`
   - `WHATSAPP_TEMPLATE_NAME` = nome de um template aprovado pela Meta (necessário para iniciar conversas fora da janela de 24h)
4. Faça **Redeploy** na Vercel.

### 3. Testar o webhook
Com o site no ar, qualquer pedido preenchido em **Finalizar e pagar** faz `POST /api/pedido`. Se a API ainda não estiver configurada, o site cai automaticamente no modo seguro de abrir o link `wa.me/5566992449001` já preenchido.

### 4. Pagamento online automático (opcional)
Para cobrar Pix ou cartão direto no site antes de notificar a pizzaria, integre um gateway (ex.: **Mercado Pago**, **Asaas** ou **Stripe**) no backend `api/pedido.js` e só dispare a mensagem do WhatsApp depois que o webhook do gateway confirmar `status: approved`.

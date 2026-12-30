export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { items, total, payment, customer, address, message } = body;

    if (!customer?.name || !customer?.phone || !address?.street || !address?.number || !address?.district) {
      return res.status(400).json({ error: 'Dados obrigatórios de cliente/endereço ausentes.' });
    }

    const apiUrl = (process.env.GREEN_API_URL || '').replace(/\/+$/, '');
    const idInstance = process.env.GREEN_API_INSTANCE;
    const apiToken = process.env.GREEN_API_TOKEN;
    const chatId = process.env.GREEN_API_CHAT_ID || '5566992449001@c.us';

    if (!apiUrl || !idInstance || !apiToken) {
      return res.status(503).json({
        error: 'Configure GREEN_API_URL, GREEN_API_INSTANCE e GREEN_API_TOKEN na Vercel.'
      });
    }

    const summary = message || [
      "*NOVO PEDIDO — D'tália Água Boa*",
      '',
      ...(Array.isArray(items)
        ? items.map(i => `• ${i.qty}x ${i.name} - R$ ${Number(i.lineTotal || 0).toFixed(2)}`)
        : []),
      '',
      `*Total:* R$ ${Number(total || 0).toFixed(2)}`,
      `*Pagamento:* ${payment || 'Não informado'}`,
      `*Cliente:* ${customer.name} (${customer.phone})`,
      `*Endereço:* ${address.street}, ${address.number} - ${address.district}, ${address.city || 'Água Boa - MT'}`,
      address.ref ? `*Ref.:* ${address.ref}` : ''
    ].filter(line => line !== undefined && line !== null).join('\n');

    const endpoint = `${apiUrl}/waInstance${idInstance}/sendMessage/${apiToken}`;

    const gaRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chatId, message: summary, linkPreview: false })
    });

    const data = await gaRes.json().catch(() => ({}));

    if (!gaRes.ok || !data.idMessage) {
      return res.status(gaRes.status || 502).json({
        error: 'Falha ao enviar via GREEN-API',
        details: data
      });
    }

    return res.status(200).json({ ok: true, provider: 'green-api', idMessage: data.idMessage });
  } catch (err) {
    return res.status(500).json({ error: 'Erro interno ao processar pedido' });
  }
}

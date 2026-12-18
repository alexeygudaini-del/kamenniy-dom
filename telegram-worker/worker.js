/**
 * Cloudflare Worker — приём заявок с сайта и пересылка в Telegram.
 * Токен бота и chat ID хранятся в секретах Worker (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID)
 * и не попадают в код страницы.
 */

const ALLOWED_ORIGINS = [
  'https://stonehouse.example.com', // замените на свой домен
];

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';

    // CORS: разрешаем запросы только с нашего сайта
    const corsHeaders = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405, headers: corsHeaders });
    }

    let data;
    try {
      data = await request.json();
    } catch {
      return new Response('Invalid JSON', { status: 400, headers: corsHeaders });
    }

    // Собираем текст заявки из полей формы
    const lines = ['🔔 Новая заявка с сайта'];
    const fieldLabels = {
      name: 'Имя',
      phone: 'Телефон',
      email: 'Email',
      subject: 'Тема',
      message: 'Сообщение',
      calculator: 'Расчёт',
    };
    for (const [key, label] of Object.entries(fieldLabels)) {
      const value = (data[key] || '').toString().trim();
      if (value) lines.push(`${label}: ${value}`);
    }
    lines.push(`Страница: ${data.page || '—'}`);
    lines.push(`Время: ${new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' })} (МСК)`);

    const text = lines.join('\n');

    // Отправляем сообщение ботом в чат получателя
    const tgResponse = await fetch(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text,
        }),
      }
    );

    if (!tgResponse.ok) {
      return new Response('Telegram API error', { status: 502, headers: corsHeaders });
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  },
};
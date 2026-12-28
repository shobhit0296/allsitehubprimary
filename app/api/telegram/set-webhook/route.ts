import { isAdminRequest } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
import { TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, SITE_URL } from '@/lib/telegram';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req) || req.headers.get('origin') !== req.nextUrl.origin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const token = TELEGRAM_BOT_TOKEN;
  const action = req.nextUrl.searchParams.get('action') || 'set';
  if (action === 'set' && !TELEGRAM_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Webhook secret required' }, { status: 503 });
  }
  if (!token) {
    return NextResponse.json(
      {
        error: 'TELEGRAM_BOT_TOKEN is not configured in .env.local.',
      },
      { status: 400 },
    );
  }

  // Action: Retrieve recent Telegram logs
  if (action === 'logs') {
    try {
      const { telegramRedis } = await import('@/lib/telegram');
      const rawLogs = await telegramRedis.lrange('telegram:logs', 0, 49);
      const parsed = rawLogs.map(l => {
        try {
          return JSON.parse(l);
        } catch {
          return l;
        }
      });
      return NextResponse.json({ total: parsed.length, logs: parsed });
    } catch (e) {
      return NextResponse.json({ error: String(e) }, { status: 500 });
    }
  }

  // Action: Send test message to a chat ID
  if (action === 'test') {
    const testChatId = req.nextUrl.searchParams.get('chat_id');
    if (!testChatId) {
      return NextResponse.json(
        { error: 'Missing chat_id parameter. E.g. /api/telegram/set-webhook?action=test&chat_id=-100xxxxxxxxxx' },
        { status: 400 },
      );
    }
    try {
      const { sendWelcomeAndCleanupOld } = await import('@/lib/telegram');
      const res = await sendWelcomeAndCleanupOld(
        testChatId,
        { id: 12345678, first_name: 'Test Member', username: 'testuser' },
        undefined,
        token,
      );
      return NextResponse.json({ testResult: res });
    } catch (e) {
      return NextResponse.json({ error: String(e) }, { status: 500 });
    }
  }

  // Action: Clear logs
  if (action === 'clear-logs') {
    try {
      const { telegramRedis } = await import('@/lib/telegram');
      await telegramRedis.del('telegram:logs');
      return NextResponse.json({ ok: true, cleared: true });
    } catch (e) {
      return NextResponse.json({ error: String(e) }, { status: 500 });
    }
  }

  // Action: Check webhook info
  if (action === 'info') {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
      const data = await res.json();
      return NextResponse.json(data);
    } catch (e) {
      return NextResponse.json({ error: String(e) }, { status: 500 });
    }
  }

  // Action: Delete webhook
  if (action === 'delete') {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`);
      const data = await res.json();
      return NextResponse.json(data);
    } catch (e) {
      return NextResponse.json({ error: String(e) }, { status: 500 });
    }
  }

  // Action: Set webhook
  if (action !== 'set') return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  let webhookUrl = `${SITE_URL}/api/telegram/webhook`;
  // Ensure we don't accidentally set apex domain that redirects with 308
  webhookUrl = webhookUrl.replace(/^https?:\/\/allsitehub\.site/i, 'https://www.allsitehub.site');

  try {
    const payload: Record<string, unknown> = {
      url: webhookUrl,
      allowed_updates: ['message', 'callback_query', 'chat_member', 'my_chat_member', 'chat_join_request'],
      drop_pending_updates: true,
    };

    if (TELEGRAM_WEBHOOK_SECRET) {
      payload.secret_token = TELEGRAM_WEBHOOK_SECRET;
    }

    const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    return NextResponse.json({
      success: data.ok,
      telegramResponse: data,
      configuredWebhookUrl: webhookUrl,
      instructions: [
        '1. Add your bot as an Administrator in your Telegram group (https://t.me/+gWOCVAqtcXxkZDk9).',
        '2. Ensure bot has permission to Send Messages and Read Group Messages.',
        '3. Whenever anyone joins, the bot will immediately welcome them with your AllSiteHub link!',
      ],
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

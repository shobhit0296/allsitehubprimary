export const TELEGRAM_BOT_TOKEN =
  process.env.TELEGRAM_BOT_TOKEN || '';
export const TELEGRAM_BOT_ID = Number(process.env.TELEGRAM_BOT_ID || '8741338089');
export const TELEGRAM_WEBHOOK_SECRET = process.env.TELEGRAM_SECRET_TOKEN || '';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.allsitehub.site').replace(
  /^https?:\/\/allsitehub\.site/i,
  'https://www.allsitehub.site'
);
export const FREEWEBSTUFF_URL = 'https://freewebstuff.site/';
export const MOVIESNET_URL = 'https://moviesnet.site/';
export const DISCORD_URL = 'https://discord.gg/XCdUpWyxG';
export const TELEGRAM_GROUP_URL = 'https://t.me/+gWOCVAqtcXxkZDk9';

import { Redis } from '@upstash/redis';

const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const telegramRedis = new Redis({ url: redisUrl ?? '', token: redisToken ?? '' });

export async function logTelegramEvent(event: Record<string, unknown>) {
  try {
    const entry = JSON.stringify({
      time: new Date().toISOString(),
      ...event,
    });
    await telegramRedis.lpush('telegram:logs', entry);
    await telegramRedis.ltrim('telegram:logs', 0, 49); // Keep latest 50 events
  } catch (e) {
    console.warn('[Telegram Log Error]:', e);
  }
}

/**
 * Automatically ensures the Telegram webhook is registered and points to the live URL.
 * Throttled via Redis so it checks at most once every 10 minutes, unless force=true.
 */
export async function ensureTelegramWebhookActive(token = TELEGRAM_BOT_TOKEN, force = false) {
  if (!token || !TELEGRAM_WEBHOOK_SECRET) return { ok: false, reason: 'missing_config' };
  const checkKey = 'telegram:webhook_last_verified';
  try {
    if (!force) {
      const recentlyVerified = await telegramRedis.get(checkKey);
      if (recentlyVerified) return { ok: true, cached: true };
    }

    const expectedUrl = `${SITE_URL}/api/telegram/webhook`.replace(
      /^https?:\/\/allsitehub\.site/i,
      'https://www.allsitehub.site'
    );

    const infoRes = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
    const infoData = await infoRes.json();

    const currentUrl = infoData.result?.url || '';
    const isMatching = currentUrl.replace(/^https?:\/\/allsitehub\.site/i, 'https://www.allsitehub.site') === expectedUrl;

    if (!infoData.ok || !currentUrl || !isMatching) {
      console.log(`[Telegram Auto-Heal] Webhook was inactive or wrong (${currentUrl || 'none'}). Re-registering to ${expectedUrl}...`);
      const setRes = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: expectedUrl,
          secret_token: TELEGRAM_WEBHOOK_SECRET,
          allowed_updates: ['message', 'callback_query', 'chat_member', 'my_chat_member', 'chat_join_request'],
          drop_pending_updates: false,
        }),
      });
      const setData = await setRes.json();
      await logTelegramEvent({
        action: 'auto_healed_webhook',
        previous_url: currentUrl || 'none',
        restored_url: expectedUrl,
        success: setData.ok,
      });
      await telegramRedis.set(checkKey, 1, { ex: 600 }); // 10 mins TTL
      return { ok: setData.ok, repaired: true, url: expectedUrl };
    }

    await telegramRedis.set(checkKey, 1, { ex: 600 }); // 10 mins TTL
    return { ok: true, active: true, url: currentUrl };
  } catch (err) {
    console.warn('[Telegram Auto-Heal Error]:', err);
    return { ok: false, error: String(err) };
  }
}


interface SendMessageOptions {
  chat_id: number | string;
  text: string;
  parse_mode?: 'HTML' | 'MarkdownV2' | 'Markdown';
  disable_web_page_preview?: boolean;
  reply_to_message_id?: number;
  reply_markup?: Record<string, unknown>;
}

/**
 * Send a message via Telegram Bot API
 */
export async function sendTelegramMessage(options: SendMessageOptions, token = TELEGRAM_BOT_TOKEN) {
  if (!token) {
    console.warn('[Telegram] No TELEGRAM_BOT_TOKEN configured.');
    await logTelegramEvent({ action: 'sendMessage_error', error: 'TELEGRAM_BOT_TOKEN is missing' });
    return { ok: false, description: 'TELEGRAM_BOT_TOKEN is missing' };
  }

  try {
    const payload: Record<string, unknown> = {
      chat_id: options.chat_id,
      text: options.text,
      parse_mode: options.parse_mode || 'HTML',
      disable_web_page_preview: true,
      link_preview_options: { is_disabled: true },
    };

    if (options.reply_markup) {
      payload.reply_markup = options.reply_markup;
    }

    // Telegram Bot API 7.0+: reply_parameters replaces reply_to_message_id.
    // Do NOT send both or Telegram will reject the call.
    if (options.reply_to_message_id) {
      payload.reply_parameters = {
        message_id: options.reply_to_message_id,
        allow_sending_without_reply: true,
      };
    }

    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    let data = await res.json();

    // Auto-fallback to plain text if HTML entity parsing ever fails
    if (!data.ok && data.description && data.description.includes("can't parse entities")) {
      console.warn('[Telegram] HTML parse error, retrying as plain text...');
      delete payload.parse_mode;
      const retryRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      data = await retryRes.json();
    }

    await logTelegramEvent({
      action: 'sendMessage',
      chat_id: options.chat_id,
      ok: data.ok,
      error_code: data.error_code,
      description: data.description,
      message_id: data.result?.message_id,
    });

    if (!res.ok && !data.ok) {
      console.error('[Telegram] sendMessage failed:', data);
    }
    return data;
  } catch (error) {
    console.error('[Telegram] Error sending message:', error);
    await logTelegramEvent({ action: 'sendMessage_exception', error: String(error) });
    return { ok: false, error: String(error) };
  }
}

/**
 * Delete a message via Telegram Bot API
 */
export async function deleteTelegramMessage(chatId: number | string, messageId: number, token = TELEGRAM_BOT_TOKEN) {
  if (!token || !messageId) return { ok: false };
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/deleteMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        message_id: messageId,
      }),
    });
    const data = await res.json();
    return data;
  } catch (error) {
    console.warn('[Telegram] Failed to delete message:', error);
    return { ok: false, error: String(error) };
  }
}

// In-memory locks to provide instantaneous (0ms) synchronous deduplication
// against concurrent webhook triggers hitting the same serverless instance.
const inMemoryWelcomedUsers = new Map<string, number>();
const inMemoryProcessedUpdates = new Map<number, number>();

/**
 * Checks if a Telegram update was already received and processed.
 * Prevents duplicate actions when Telegram retries webhook delivery.
 */
export async function isUpdateAlreadyProcessed(updateId: number): Promise<boolean> {
  if (!updateId) return false;
  const now = Date.now();

  // 1. Instantaneous synchronous in-memory check (0ms)
  const cachedExp = inMemoryProcessedUpdates.get(updateId);
  if (cachedExp && cachedExp > now) {
    return true;
  }
  inMemoryProcessedUpdates.set(updateId, now + 120_000); // 2 minutes TTL

  // Auto-cleanup stale memory entries if the map grows
  if (inMemoryProcessedUpdates.size > 500) {
    for (const [k, exp] of inMemoryProcessedUpdates) {
      if (exp <= now) inMemoryProcessedUpdates.delete(k);
    }
  }

  // 2. Distributed atomic SET NX check across serverless instances
  try {
    const res = await telegramRedis.set(`telegram:update:${updateId}`, 1, { nx: true, ex: 120 });
    return res !== 'OK';
  } catch {
    return false;
  }
}

/**
 * Atomically checks and locks a member welcome event.
 * Combines synchronous in-memory locking (0ms) with Redis atomic SET NX (120s TTL)
 * to guarantee that multiple concurrent Telegram webhook updates (such as
 * message.new_chat_members and chat_member firing together for the same join)
 * NEVER send duplicate welcome messages.
 */
export async function isUserRecentlyWelcomed(chatId: number | string, userId: number | string): Promise<boolean> {
  if (!chatId || !userId) return false;
  const lockKey = `${chatId}:${userId}`;
  const now = Date.now();

  // 1. Instantaneous synchronous in-memory lock (0ms)
  const memExp = inMemoryWelcomedUsers.get(lockKey);
  if (memExp && memExp > now) {
    return true; // Already processed or in-progress on this instance
  }
  inMemoryWelcomedUsers.set(lockKey, now + 120_000); // 120s memory lock

  // Auto-cleanup stale memory entries
  if (inMemoryWelcomedUsers.size > 500) {
    for (const [k, exp] of inMemoryWelcomedUsers) {
      if (exp <= now) inMemoryWelcomedUsers.delete(k);
    }
  }

  // 2. Distributed atomic SET NX in Upstash Redis
  const redisKey = `telegram:welcomed:${chatId}:${userId}`;
  try {
    const res = await telegramRedis.set(redisKey, 1, { nx: true, ex: 120 });
    // If res is null or anything other than 'OK', another request already set it!
    if (res !== 'OK') {
      return true;
    }
    return false;
  } catch (err) {
    console.warn('[Telegram Lock Warning]:', err);
    // If Redis is unreachable, rely on the in-memory lock
    return false;
  }
}

/**
 * Sends a welcome message to a new user and ensures no duplicate welcome is sent.
 * Note: Older messages are preserved and NEVER deleted.
 */
export async function sendWelcomeAndCleanupOld(
  chatId: number | string,
  user: { id: number; first_name?: string; username?: string },
  replyToMessageId?: number,
  token = TELEGRAM_BOT_TOKEN
) {
  // 1. Drop duplicate triggers (e.g. Telegram firing both 'message.new_chat_members' & 'chat_member' for same join)
  const alreadyWelcomed = await isUserRecentlyWelcomed(chatId, user.id);
  if (alreadyWelcomed) {
    console.log(`[Telegram] Skipped duplicate welcome for user ${user.id} in chat ${chatId}`);
    await logTelegramEvent({ action: 'welcome_skipped_duplicate', chat_id: chatId, user_id: user.id });
    return { ok: true, skipped_duplicate: true };
  }

  // 2. Send the newest welcome message (older messages are kept intact and not deleted)
  const { text } = buildWelcomeMessage(user);
  const result = await sendTelegramMessage(
    {
      chat_id: chatId,
      text,
      reply_to_message_id: replyToMessageId,
    },
    token
  );

  return result;
}

export const sendWelcomeMessage = sendWelcomeAndCleanupOld;

/**
 * Community inline buttons for Telegram
 */
export function getCommunityButtons() {
  return {
    inline_keyboard: [
      [
        { text: '🌐 AllSiteHub', url: `${SITE_URL}/` },
        { text: '🎁 FreeWebStuff', url: FREEWEBSTUFF_URL },
      ],
      [
        { text: '🎬 MoviesNet', url: MOVIESNET_URL },
        { text: '💬 Discord Server', url: DISCORD_URL },
      ],
      [
        { text: '👥 Official Telegram Group', url: TELEGRAM_GROUP_URL },
      ],
    ],
  };
}

/**
 * Build welcome message for new chat members
 */
export function buildWelcomeMessage(user?: { id?: number; first_name?: string; username?: string }) {
  let header = '👋 Welcome to the community! 🚀';
  if (user) {
    if (user.username) {
      header = `👋 Welcome @${escapeHtml(user.username)} to the community! 🚀`;
    } else if (user.first_name) {
      header = `👋 Welcome ${escapeHtml(user.first_name)} to the community! 🚀`;
    }
  }

  const text = `
${header}
🌐 Explore our websites:
• 🌐 AllSiteHub: https://www.allsitehub.site/
• 🛠️ FreeWebStuff: https://freewebstuff.site/
• 🎬 MoviesNet: https://moviesnet.site/
👉 Check them out now and discover something useful! 🔥
❤️ Stay tuned for more!
`.trim();

  return { text };
}

/**
 * Build general info message (for direct messages & bot commands)
 */
export function buildInfoMessage() {
  return buildWelcomeMessage();
}

/**
 * Escapes HTML characters for Telegram HTML parse_mode
 */
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

type TelegramUser = { id: number; username?: string; first_name: string; is_bot: boolean };
type ChatEvent = { chat: { id: number; title?: string; type: string }; from: TelegramUser };
export interface TelegramUpdate {
  update_id: number;
  message?: ChatEvent & { text?: string; message_id: number; new_chat_members?: TelegramUser[] };
  chat_member?: ChatEvent & { old_chat_member: { is_member?: boolean; status: string }; new_chat_member: { is_member?: boolean; status: string; user: TelegramUser } };
  my_chat_member?: ChatEvent;
  chat_join_request?: ChatEvent;
}

import { invoke, isTauri } from '@tauri-apps/api/core';
import type { TelegramSettings, TimerMode } from '../types/komodoro';

export const DEFAULT_TELEGRAM_SETTINGS: TelegramSettings = {
  enabled: false,
  botToken: '',
  chatId: '',
  notifyFocusDone: true,
  notifyBreakDone: true,
};

export async function sendTelegramNotification(
  config: Pick<TelegramSettings, 'botToken' | 'chatId'>,
  text: string,
): Promise<void> {
  const botToken = config.botToken.trim();
  const chatId = config.chatId.trim();
  if (!botToken || !chatId) {
    throw new Error('Bot Token dan Chat ID wajib diisi.');
  }

  if (isTauri()) {
    await invoke('send_telegram_message', {
      botToken,
      chatId,
      text,
    });
    return;
  }

  const resp = await fetch(`https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  });

  if (!resp.ok) {
    const data = (await resp.json().catch(() => ({}))) as { description?: string };
    throw new Error(data.description || `Telegram HTTP ${resp.status}`);
  }
}

export function buildSessionTelegramMessage(params: {
  finishedMode: TimerMode;
  nextMode: TimerMode;
  taskTitle: string | null;
  completedSessionsToday: number;
  dailyTargetSessions: number;
}): string {
  const { finishedMode, nextMode, taskTitle, completedSessionsToday, dailyTargetSessions } = params;
  const taskLine = taskTitle ? `Tugas: ${taskTitle}` : 'Mode fokus bebas';

  if (finishedMode === 'focus') {
    const breakLabel = nextMode === 'long' ? 'istirahat panjang' : 'istirahat pendek';
    return [
      `✅ Sesi Fokus Komodoro selesai! (${completedSessionsToday}/${dailyTargetSessions} sesi)`,
      taskLine,
      `☕ Saatnya ${breakLabel} — regangkan badan sebentar ya!`,
    ].join('\n');
  }

  const endedBreak = finishedMode === 'long' ? 'Istirahat panjang' : 'Istirahat pendek';
  return [
    `⏰ ${endedBreak} sudah habis! Taruh HP dulu ya 📱➡️💻`,
    `🎯 Yuk kembali fokus: ${taskTitle ?? 'Sesi berikutnya di Komodoro'}`,
  ].join('\n');
}

/**
 * Текст ошибки для показа пользователю.
 * API и клиент бросают Error с сообщением от сервера — его и показываем;
 * для неизвестных значений остаётся запасная фраза.
 */
export function errorMessage(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback;
}

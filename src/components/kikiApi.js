const MAX_MESSAGES = 8;

export async function askKiki(messages) {
  const payload = Array.isArray(messages)
    ? messages.slice(-MAX_MESSAGES).map(({ role, content }) => ({ role, content }))
    : [];

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ messages: payload }),
  });

  if (!response.ok) {
    throw new Error(`Chat request failed (${response.status})`);
  }

  const data = await response.json();
  if (!data || typeof data.reply !== 'string') {
    throw new Error('Invalid chat response');
  }

  return {
    reply: data.reply,
    link: data.link ?? null,
  };
}

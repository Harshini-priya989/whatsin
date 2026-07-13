import { GroqService } from '../../groq/GroqService.js';
import { logger } from '../../utils/logger.js';

export class FaithfulnessAgent {
  constructor() {
    this.groq = new GroqService();
  }

  async verify({ question, chunks, answer }) {
    const evidence = chunks.map((chunk, index) => `[${index + 1}] ${chunk.filename} #${chunk.chunkNumber}\n${chunk.text}`).join('\n\n');
    const content = await this.groq.complete(
      [
        {
          role: 'system',
          content:
            'You are a strict faithfulness verifier. Return only JSON: {"verified":true} or {"verified":false,"reason":"..."}'
        },
        {
          role: 'user',
          content: `Question:\n${question}\n\nRetrieved evidence:\n${evidence}\n\nAnswer to verify:\n${answer}\n\nReject if any claim is unsupported, contradicted, or missing evidence.`
        }
      ],
      { temperature: 0 }
    );
    try {
      const parsed = JSON.parse(content.replace(/```json|```/g, '').trim());
      if (!parsed.verified) logger.warn('faithfulness.rejected', { reason: parsed.reason });
      return Boolean(parsed.verified);
    } catch {
      logger.warn('faithfulness.rejected', { reason: 'invalid verifier response' });
      return false;
    }
  }
}

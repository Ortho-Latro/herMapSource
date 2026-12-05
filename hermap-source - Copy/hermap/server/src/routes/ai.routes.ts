import { Router } from 'express';
import { prisma } from '../config/db.js';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateAssistantReply } from '../services/aiAssistant.service.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { aiChatSchema } from '../validators/schemas.js';

const router = Router();
router.use(requireAuth);

router.get('/status', (_req, res) => {
  const usingReal =
    (env.aiProvider === 'openai' && Boolean(env.openAiApiKey)) ||
    (env.aiProvider === 'gemini' && Boolean(env.geminiApiKey));

  res.json({
    isMockMode: !usingReal,
    provider: usingReal ? env.aiProvider : 'mock',
  });
});

router.get('/conversations', async (req, res, next) => {
  try {
    const conversations = await prisma.aIConversation.findMany({
      where: { userId: req.user!.id },
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            role: true,
            content: true,
            isEmergencyFlagged: true,
            createdAt: true,
          },
        },
      },
    });
    res.json({ conversations });
  } catch (err) {
    next(err);
  }
});

router.post('/chat', async (req, res, next) => {
  try {
    const parsed = aiChatSchema.parse(req.body);
    const cleanMessage = sanitizePlainText(parsed.message);
    if (!cleanMessage) {
      throw new AppError('Please enter a message.', 400);
    }

    let conversationId = parsed.conversationId;
    let history: { role: string; content: string }[] = [];

    if (parsed.saveHistory) {
      if (conversationId) {
        const existing = await prisma.aIConversation.findUnique({
          where: { id: conversationId },
          include: { messages: { orderBy: { createdAt: 'asc' } } },
        });
        if (!existing || existing.userId !== req.user!.id) {
          throw new AppError('Conversation not found.', 404);
        }
        history = existing.messages.map((m) => ({ role: m.role, content: m.content }));
      } else {
        const created = await prisma.aIConversation.create({
          data: {
            userId: req.user!.id,
            language: parsed.language,
            saveHistory: true,
            title: cleanMessage.slice(0, 60),
          },
        });
        conversationId = created.id;
      }
    }

    const reply = await generateAssistantReply(cleanMessage, parsed.language, history);

    if (parsed.saveHistory && conversationId) {
      await prisma.aIMessage.createMany({
        data: [
          {
            conversationId,
            role: 'USER',
            content: cleanMessage,
            isEmergencyFlagged: reply.isEmergencyFlagged,
          },
          {
            conversationId,
            role: 'ASSISTANT',
            content: reply.content,
            isEmergencyFlagged: reply.isEmergencyFlagged,
          },
        ],
      });
      await prisma.aIConversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date(), language: parsed.language },
      });
    }

    res.json({
      conversationId: parsed.saveHistory ? conversationId : null,
      reply,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/conversations/:id', async (req, res, next) => {
  try {
    const deleted = await prisma.aIConversation.deleteMany({
      where: { id: req.params.id, userId: req.user!.id },
    });
    if (deleted.count === 0) {
      throw new AppError('Conversation not found.', 404);
    }
    res.json({ message: 'Conversation cleared.' });
  } catch (err) {
    next(err);
  }
});

router.delete('/conversations', async (req, res, next) => {
  try {
    await prisma.aIConversation.deleteMany({
      where: { userId: req.user!.id },
    });
    res.json({ message: 'All saved AI conversation history has been cleared.' });
  } catch (err) {
    next(err);
  }
});

export default router;

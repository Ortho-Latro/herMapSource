import { prisma } from '../config/db.js';

export async function createNotification(input: {
  userId: string;
  title: string;
  message: string;
  type?: 'INFO' | 'STATUS' | 'ASSIGNMENT' | 'APPROVAL';
  link?: string;
}) {
  try {
    return await prisma.notification.create({
      data: {
        userId: input.userId,
        title: input.title,
        message: input.message,
        type: input.type || 'INFO',
        link: input.link,
      },
    });
  } catch (err) {
    console.error('[Notification] Failed to create notification:', (err as Error).message);
    return null;
  }
}

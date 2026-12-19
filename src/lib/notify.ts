import type { Prisma, PrismaClient } from '@prisma/client';

// SS-03 HF-10 INotification — fan a message out to every active administrator (used by SS-09 claims).
type Db = PrismaClient | Prisma.TransactionClient;
export type AdminMessage = { title: string; titleAr?: string; body: string; bodyAr?: string; type?: string; link?: string };

export async function notifyAdmins(db: Db, msg: AdminMessage): Promise<number> {
  const admins = await db.user.findMany({ where: { role: 'ADMIN', isActive: true }, select: { id: true } });
  if (!admins.length) return 0;
  const res = await db.notification.createMany({
    data: admins.map((a) => ({
      userId: a.id,
      title: msg.title,
      titleAr: msg.titleAr ?? null,
      body: msg.body,
      bodyAr: msg.bodyAr ?? null,
      type: msg.type ?? 'SYSTEM',
      link: msg.link ?? null
    }))
  });
  return res.count;
}

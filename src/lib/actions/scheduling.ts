'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';
import { requireRole } from '../auth';
import { clinicDateTime } from '../cairoTime';
import { fmtDateTime } from '../format';

// SS-03 LF-07.3 — update a university section's details and maximum capacity.
export async function updateSectionAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const id = String(formData.get('sectionId') ?? '');
  const name = String(formData.get('name') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const capacity = Number(formData.get('capacity') ?? 0);

  const section = await prisma.section.findUnique({ where: { id }, include: { _count: { select: { students: true } } } });
  if (!section) redirect('/admin/sections?error=' + encodeURIComponent('Section not found.'));
  if (!name) redirect('/admin/sections?error=' + encodeURIComponent('The section needs a name.'));
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) {
    redirect('/admin/sections?error=' + encodeURIComponent('Capacity must be a whole number between 1 and 500.'));
  }
  if (capacity < section._count.students) {
    redirect('/admin/sections?error=' + encodeURIComponent(`Capacity cannot be below the ${section._count.students} students already in this section.`));
  }

  await prisma.section.update({ where: { id }, data: { name, description: description || null, capacity } });
  await prisma.auditLog.create({ data: { actorId: admin.id, action: 'UPDATE_SECTION', entity: 'Section', entityId: id } });
  revalidatePath('/admin/sections');
  redirect('/admin/sections?ok=' + encodeURIComponent('Section updated.'));
}

// SS-03 LF-08.3 + LF-10.2 — reschedule or resize a slot; booked patients and assigned students are notified.
export async function updateSlotAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const id = String(formData.get('slotId') ?? '');
  const startsAt = clinicDateTime(String(formData.get('date') ?? ''), String(formData.get('time') ?? ''));
  const durationMin = Number(formData.get('durationMin') ?? 30);
  const capacity = Number(formData.get('capacity') ?? 1);
  const room = String(formData.get('room') ?? '').trim();

  const slot = await prisma.slot.findUnique({ where: { id }, include: { appointments: { where: { status: 'BOOKED' } }, section: true } });
  if (!slot || slot.status === 'CANCELLED') redirect('/admin/slots?error=' + encodeURIComponent('Only an active slot can be edited.'));
  if (!startsAt) redirect('/admin/slots?error=' + encodeURIComponent('That date and time could not be read.'));
  if (startsAt <= new Date()) redirect('/admin/slots?error=' + encodeURIComponent('A slot cannot be moved into the past.'));
  if (!Number.isInteger(durationMin) || durationMin < 15 || durationMin > 240) {
    redirect('/admin/slots?error=' + encodeURIComponent('Duration must be between 15 and 240 minutes.'));
  }
  if (!Number.isInteger(capacity) || capacity < slot.booked || capacity < 1) {
    redirect('/admin/slots?error=' + encodeURIComponent(`Capacity cannot be below the ${slot.booked} patient(s) already booked.`));
  }
  const clash = await prisma.slot.findFirst({ where: { sectionId: slot.sectionId, startsAt, id: { not: id }, status: { not: 'CANCELLED' } } });
  if (clash) redirect('/admin/slots?error=' + encodeURIComponent('Another slot already exists at that time in this section.'));

  const moved = startsAt.getTime() !== slot.startsAt.getTime();
  await prisma.$transaction(async (tx) => {
    await tx.slot.update({
      where: { id },
      data: { startsAt, durationMin, capacity, room: room || null, status: slot.booked >= capacity ? 'FULL' : 'OPEN' }
    });
    if (moved) {
      const when = fmtDateTime(startsAt);
      const people = slot.appointments.flatMap((a) => [
        { userId: a.patientId, link: '/patient/appointments' },
        ...(a.studentId ? [{ userId: a.studentId, link: '/student/assignments' }] : [])
      ]);
      if (people.length) {
        await tx.notification.createMany({
          data: people.map((p) => ({
            userId: p.userId,
            title: 'Appointment time changed',
            titleAr: 'ميعاد الحجز اتغيّر',
            body: `Your ${slot.section.name} appointment was moved to ${when}.`,
            bodyAr: `ميعادك في ${slot.section.nameAr ?? slot.section.name} اتنقل لـ ${when}.`,
            type: 'APPOINTMENT',
            link: p.link
          }))
        });
      }
    }
    await tx.auditLog.create({ data: { actorId: admin.id, action: 'UPDATE_SLOT', entity: 'Slot', entityId: id } });
  });
  revalidatePath('/admin/slots');
  redirect('/admin/slots?ok=' + encodeURIComponent(moved ? 'Slot updated; booked patients and students were notified.' : 'Slot updated.'));
}

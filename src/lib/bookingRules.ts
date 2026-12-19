// SS-03 HF-09 — booking rules kept in one place so they can be unit-tested (LF-09.2, LF-09.4).
export const MAX_CANCELLATIONS = 2;

export type CancelInput = { status: string; studentId: string | null; previousCancellations: number };

export function cancellationProblem(a: CancelInput): string | null {
  if (a.status !== 'BOOKED') return 'Only an active booking can be cancelled.';
  if (a.previousCancellations >= MAX_CANCELLATIONS)
    return 'Cancellation refused: you have already cancelled two bookings (LF-09.4). Contact the section administrator.';
  if (a.studentId) return 'Cancellation refused: a dental student is already assigned to this appointment.';
  return null;
}

export type SlotInput = { status: string; booked: number; capacity: number; startsAt: Date };

export function slotProblem(slot: SlotInput | null, now: Date = new Date()): string | null {
  if (!slot || slot.status !== 'OPEN' || slot.booked >= slot.capacity || slot.startsAt <= now)
    return 'That slot is no longer available. Please pick another one.';
  return null;
}

// SS-03 Appointment Management (Mariam) — LF-09.2, LF-09.4
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cancellationProblem, slotProblem, MAX_CANCELLATIONS } from '../src/lib/bookingRules';

const now = new Date('2026-12-18T10:00:00Z');
const future = new Date('2026-12-20T09:00:00Z');

test('active booking with fewer than two cancellations and no student can be cancelled', () => {
  assert.equal(cancellationProblem({ status: 'BOOKED', studentId: null, previousCancellations: 1 }), null);
});
test('third cancellation is refused (LF-09.4)', () => {
  assert.match(cancellationProblem({ status: 'BOOKED', studentId: null, previousCancellations: MAX_CANCELLATIONS })!, /two bookings/);
});
test('cancellation refused once a student is assigned (LF-09.4)', () => {
  assert.match(cancellationProblem({ status: 'BOOKED', studentId: 'stu1', previousCancellations: 0 })!, /student is already assigned/);
});
test('only BOOKED appointments can be cancelled', () => {
  assert.match(cancellationProblem({ status: 'CANCELLED', studentId: null, previousCancellations: 0 })!, /active booking/);
});
test('open future slot with space is bookable (LF-09.2)', () => {
  assert.equal(slotProblem({ status: 'OPEN', booked: 0, capacity: 1, startsAt: future }, now), null);
});
test('full, cancelled, past or missing slots are refused', () => {
  assert.ok(slotProblem({ status: 'OPEN', booked: 1, capacity: 1, startsAt: future }, now));
  assert.ok(slotProblem({ status: 'CANCELLED', booked: 0, capacity: 1, startsAt: future }, now));
  assert.ok(slotProblem({ status: 'OPEN', booked: 0, capacity: 1, startsAt: new Date('2026-12-17T09:00:00Z') }, now));
  assert.ok(slotProblem(null, now));
});

// Clinic times are Cairo local time even though the server runs in UTC.
import { clinicDateTime, toClinicInputs } from '../src/lib/cairoTime';
test('10:00 in Cairo in December (UTC+2) is 08:00 UTC', () => {
  assert.equal(clinicDateTime('2026-12-20', '10:00')!.toISOString(), '2026-12-20T08:00:00.000Z');
});
test('summer time (UTC+3) is handled', () => {
  assert.equal(clinicDateTime('2026-07-15', '10:00')!.toISOString(), '2026-07-15T07:00:00.000Z');
});
test('edit form shows the Cairo time back', () => {
  assert.deepEqual(toClinicInputs(new Date('2026-12-20T08:00:00Z')), { date: '2026-12-20', time: '10:00' });
});
test('bad input is rejected', () => {
  assert.equal(clinicDateTime('20/12/2026', '10:00'), null);
  assert.equal(clinicDateTime('2026-12-20', '10am'), null);
});

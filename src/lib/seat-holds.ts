import "server-only";
import type { Prisma } from "@/generated/prisma/client";
export const HOLD_MS = 5 * 60 * 1000;
export function validSeats(seats: unknown): seats is string[] {
  return Array.isArray(seats) && seats.length <= 6 && new Set(seats).size === seats.length && seats.every(seat => typeof seat === "string" && /^[A-Z][1-9]\d?$/.test(seat));
}
export async function lockShow(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT id FROM showtimes WHERE id=${id} FOR UPDATE`;
  await tx.seatHold.deleteMany({where:{showtimeId:id,expiresAt:{lte:new Date()}}});
}

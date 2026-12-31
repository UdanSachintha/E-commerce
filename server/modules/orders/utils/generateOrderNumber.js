import { randomBytes } from "node:crypto";

export default function generateOrderNumber(
  date = new Date()
) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const getPart = (type) =>
    parts.find((part) => part.type === type)?.value;

  const year = getPart("year");
  const month = getPart("month");
  const day = getPart("day");

  const datePart = `${year}${month}${day}`;

  const randomPart = randomBytes(4)
    .toString("hex")
    .toUpperCase();

  return `VEL-${datePart}-${randomPart}`;
}
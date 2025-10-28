import dayjs from "dayjs";
import jalaliday from "jalaliday";
dayjs.extend(jalaliday);

// Gregorian -> Jalali label
export function toFa(isoOrDate, fmt = "YYYY/MM/DD") {
  return dayjs(isoOrDate).calendar("jalali").locale("fa").format(fmt);
}

// Jalali text -> Gregorian ISO
export function faToIso(faStr) {
  const norm = String(faStr).replaceAll("-", "/");
  const d = dayjs(norm, { jalali: true }).calendar("jalali");
  const g = dayjs(d.calendar("gregory").format("YYYY-MM-DD"));
  return g.format("YYYY-MM-DD");
}

export function startOfGranularity(d, g) {
  switch (g) {
    case "day": return dayjs(d).startOf("day");
    case "week": return dayjs(d).startOf("week");
    case "month": return dayjs(d).startOf("month");
    case "quarter": return dayjs(d).startOf("quarter");
    case "year": return dayjs(d).startOf("year");
    default: return dayjs(d);
  }
}

export function addByUnit(d, unit, step = 1) {
  return dayjs(d).add(step, unit);
}

export function faLabel(d, granularity) {
  const jd = dayjs(d).calendar("jalali").locale("fa");
  switch (granularity) {
    case "day": return jd.format("YYYY/MM/DD");
    case "week": return `هفته ${jd.format("WW")}، ${jd.format("YYYY")}`;
    case "month": return jd.format("MMMM YYYY");
    case "quarter": return `فصل ${jd.format("Q")} ${jd.format("YYYY")}`;
    case "year": return jd.format("YYYY");
    default: return jd.format("YYYY/MM/DD");
  }
}

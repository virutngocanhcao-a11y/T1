import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";
import { computeStatus } from "../lib/constants";

const prisma = new PrismaClient();

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\r") {
      // skip
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += c;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function parseDateRange(raw: string): { start: Date | null; end: Date | null } {
  const matches = [...raw.matchAll(/(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/g)];
  if (matches.length === 0) return { start: null, end: null };
  const toDate = (m: RegExpMatchArray) => {
    const day = Number(m[1]);
    const month = Number(m[2]);
    const year = m[3] ? Number(m[3]) : 2026;
    return new Date(Date.UTC(year, month - 1, day));
  };
  const start = toDate(matches[0]);
  const end = toDate(matches[matches.length - 1]);
  return { start, end };
}

function countryFor(region: string): string {
  const r = region.toUpperCase();
  const countries: string[] = [];
  if (r.includes("KR") || r.includes("SEOUL") || r.includes("KOREA")) countries.push("KR");
  if (r.includes("CHINA") || r.includes("CHONGQING") || r.includes("XINYANG") || r.includes("TRUNG QUỐC")) countries.push("China");
  if (r.includes("USA") || r.includes("NEW YORK")) countries.push("USA");
  if (countries.length === 0 || r.includes("VN") || /HCM|HÀ NỘI|HA NOI|ĐÀ NẴNG|DA NANG|CẦN THƠ|CAN THO|HUẾ|HUE|HẢI PHÒNG|HAI PHONG|NHA TRANG|THANH HOÁ|THANH HOA|VIETNAM/.test(r)) {
    countries.push("Vietnam");
  }
  return countries.join(", ");
}

function clean(v: string | undefined): string {
  return (v ?? "").trim();
}

type SeedRow = {
  name: string;
  organizer: string | null;
  members: string;
  category: string;
  promoType: string | null;
  timeLabel: string | null;
  startDate: Date | null;
  endDate: Date | null;
  address: string | null;
  region: string;
  country: string;
  note: string | null;
};

function loadLed(): SeedRow[] {
  const text = fs.readFileSync(path.join(__dirname, "seed-data/led.csv"), "utf8");
  const rows = parseCsv(text).slice(2); // skip legend row + header row
  const result: SeedRow[] = [];
  for (const r of rows) {
    const [, stt, , timeRaw, name, by, , mem, , , address, region] = r;
    if (!clean(stt) || !clean(name)) continue;
    const { start, end } = parseDateRange(clean(timeRaw));
    const regionClean = clean(region);
    result.push({
      name: clean(name),
      organizer: clean(by) || null,
      members: clean(mem) || "T1",
      category: "LED",
      promoType: null,
      timeLabel: clean(timeRaw) || null,
      startDate: start,
      endDate: end,
      address: clean(address) || null,
      region: regionClean,
      country: countryFor(regionClean),
      note: null,
    });
  }
  return result;
}

function loadBooth(): SeedRow[] {
  const text = fs.readFileSync(path.join(__dirname, "seed-data/booth.csv"), "utf8");
  const rows = parseCsv(text).slice(4); // skip 2 legend rows + header row
  const result: SeedRow[] = [];
  for (const r of rows) {
    const [, stt, , timeRaw, boothType, projectBy, , member, note, gift, giftNote, gia] = r;
    if (!clean(stt)) continue;
    const { start, end } = parseDateRange(clean(timeRaw));
    const name = clean(boothType) && clean(projectBy) ? `${clean(boothType)} — ${clean(projectBy)}` : clean(boothType) || clean(projectBy);
    if (!name) continue;
    const noteParts = [clean(note), clean(gift) && `Gift: ${clean(gift)}`, clean(giftNote), clean(gia) && `Giá: ${clean(gia)}`].filter(Boolean);
    result.push({
      name,
      organizer: clean(projectBy) || null,
      members: clean(member) || "T1",
      category: "BOOTH",
      promoType: null,
      timeLabel: clean(timeRaw) || null,
      startDate: start,
      endDate: end,
      address: null,
      region: "",
      country: "Vietnam",
      note: noteParts.length ? noteParts.join(" | ") : null,
    });
  }
  return result;
}

function loadPromo(): SeedRow[] {
  const text = fs.readFileSync(path.join(__dirname, "seed-data/promo.csv"), "utf8");
  const rows = parseCsv(text).slice(4); // skip 2 legend rows + header row
  const result: SeedRow[] = [];
  for (const r of rows) {
    const [, stt, , timeRaw, name, by, , genre, member, note, platform, , region] = r;
    if (!clean(stt) || !clean(name)) continue;
    const { start, end } = parseDateRange(clean(timeRaw));
    const regionClean = clean(region);
    const noteParts = [clean(note), clean(platform) && `Platform: ${clean(platform)}`].filter(Boolean);
    result.push({
      name: clean(name),
      organizer: clean(by) || null,
      members: clean(member) || "T1",
      category: "PROMO",
      promoType: clean(genre) || null,
      timeLabel: clean(timeRaw) || null,
      startDate: start,
      endDate: end,
      address: null,
      region: regionClean,
      country: countryFor(regionClean),
      note: noteParts.length ? noteParts.join(" | ") : null,
    });
  }
  return result;
}

async function main() {
  const rows = [...loadLed(), ...loadBooth(), ...loadPromo()];

  await prisma.project.deleteMany();
  for (const r of rows) {
    await prisma.project.create({
      data: {
        name: r.name,
        organizer: r.organizer,
        members: r.members,
        category: r.category,
        promoType: r.promoType,
        status: computeStatus(r.startDate, r.endDate),
        startDate: r.startDate,
        endDate: r.endDate,
        timeLabel: r.timeLabel,
        address: r.address,
        region: r.region,
        country: r.country,
        note: r.note,
        images: JSON.stringify([]),
      },
    });
  }
  console.log(`Seeded ${rows.length} projects (LED: ${loadLed().length}, BOOTH: ${loadBooth().length}, PROMO: ${loadPromo().length}).`);
}

main().finally(() => prisma.$disconnect());

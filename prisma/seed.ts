import { PrismaClient } from "@prisma/client";
import { computeStatus } from "../lib/constants";

const prisma = new PrismaClient();

function d(dmy: string) {
  const [day, month, year] = dmy.split("/").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function countryFor(region: string) {
  if (region === "KR") return "KR";
  if (region === "China") return "China";
  if (region === "USA") return "USA";
  return "Vietnam";
}

type Row = {
  name: string;
  organizer: string;
  members: string;
  start: string;
  end?: string;
  address?: string;
  region: string;
};

// Imported from the T1 fan-project tracking Google Sheet (first batch, Feb-May 2026).
const rows: Row[] = [
  { name: "AETERNUS - For Keria's 6th Debut Anniversary", organizer: "Đội quần bông cùng Ryu Min cún", members: "Keria", start: "01/02/2026", end: "15/02/2026", address: "Sinchon Station Line 2, Seoul", region: "KR" },
  { name: "AETERNUS - For Keria's 6th Debut Anniversary", organizer: "Đội quần bông cùng Ryu Min cún", members: "Keria", start: "05/02/2026", end: "11/02/2026", address: "Hongik University Station, Seoul", region: "KR" },
  { name: "ONEIRIC - Oner 5th Debut Anniversary Project", organizer: "stavocie", members: "Oner", start: "16/02/2026", end: "21/02/2026", address: "66 Nguyễn Huệ, Q.1, TP. Hồ Chí Minh", region: "HCM" },
  { name: "ONEIRIC - LED Screen at Hongdae Subway Station", organizer: "stavocie", members: "Oner", start: "18/02/2026", end: "24/02/2026", address: "Hongdae Ipgu Station, Seoul", region: "KR" },
  { name: "LED PROJECT – 5 năm, một hành trình của Oner", organizer: "whthnim.here", members: "Oner", start: "16/02/2026", end: "01/03/2026", address: "Gangnam-gu Office Station, Seoul", region: "KR" },
  { name: "Oner 5th Debut", organizer: "whthnim.here", members: "Oner", start: "07/03/2026", address: "12Bis Nguyễn Huệ", region: "HCM" },
  { name: "Keria 6th Debut", organizer: "ryuniverse", members: "Keria", start: "08/03/2026", address: "66 Nguyễn Huệ, TP.HCM", region: "HCM" },
  { name: "The best is yet to come", organizer: "maychemhatde", members: "Doran", start: "15/03/2026", address: "Vincom Metropolis, 29 Liễu Giai", region: "Hà Nội" },
  { name: "Faker — Still The Sun: Act I The Dawn", organizer: "pamnguyen__", members: "Faker", start: "22/03/2026", address: "12Bis Nguyễn Huệ", region: "HCM" },
  { name: "Faker – 13 Years of Legends", organizer: "dojunienuna", members: "Faker", start: "21/03/2026", end: "28/03/2026", address: "Sảnh Hoàng Mai – AEON Mall Huế", region: "Huế" },
  { name: "Faker 13th Debut: For the Sun's Splendor", organizer: "Orynn's Call", members: "Faker", start: "05/04/2026", address: "12Bis Nguyễn Huệ", region: "HCM" },
  { name: "Faker 13th Debut: For the Sun's Splendor", organizer: "Orynn's Call", members: "Faker", start: "05/04/2026", address: "191 Bà Triệu, Hai Bà Trưng, Hà Nội", region: "Hà Nội" },
  { name: "Faker 13th Debut: For the Sun's Splendor", organizer: "Orynn's Call", members: "Faker", start: "05/04/2026", address: "44 Trần Phú, Nha Trang", region: "Nha Trang" },
  { name: "Faker 13th Debut: For the Sun's Splendor", organizer: "Orynn's Call", members: "Faker", start: "05/04/2026", address: "59 Phan Đình Phùng, Cần Thơ", region: "Cần Thơ" },
  { name: "Faker 13th Debut: For the Sun's Splendor", organizer: "Orynn's Call", members: "Faker", start: "05/04/2026", address: "02-04 Cầu Đất, Hải Phòng", region: "Hải Phòng" },
  { name: "13 Years a Name That Built a Legacy", organizer: "i_since_2.01.3", members: "Faker", start: "05/04/2026", address: "66 Tràng Tiền, Hoàn Kiếm, Hà Nội", region: "Hà Nội" },
  { name: "LED Indoor Hongdae", organizer: "Always, uri-team", members: "Faker", start: "02/04/2026", end: "08/04/2026", address: "Hongik University Station, Seoul", region: "KR" },
  { name: "Dự án sinh nhật tuổi 30 - LSH: Love Sanghyeok", organizer: "Orynn's Call", members: "Faker", start: "07/05/2026", region: "KR" },
  { name: "Faker's Glorious 30th – Vincom Liễu Giai", organizer: "glorious.may_ & mirodophile_chuu", members: "Faker", start: "09/05/2026", address: "Vincom Liễu Giai, Ba Đình, Hà Nội", region: "Hà Nội" },
  { name: "Faker 30th Birthday - Times Square LED", organizer: "Faker, My Era", members: "Faker", start: "07/05/2026", address: "1560 Broadway, New York", region: "USA" },
  { name: "Faker Birthday: LED Đà Nẵng", organizer: "uriteammm", members: "Faker", start: "07/05/2026", address: "01 Nguyễn Văn Linh, Cầu Rồng, Đà Nẵng", region: "Đà Nẵng" },
  { name: "Faker Birthday: LED Trùng Khánh", organizer: "uriteammm", members: "Faker", start: "07/05/2026", address: "Liyang Xixi Mall, Chongqing", region: "China" },
  { name: "Chặng 8 - LED Outdoor tại Hàn Quốc", organizer: "orynnscall", members: "Faker", start: "07/05/2026", address: "Yeoksam Building, Gangnam, Seoul", region: "KR" },
];

async function main() {
  await prisma.project.deleteMany();
  for (const r of rows) {
    const startDate = d(r.start);
    const endDate = r.end ? d(r.end) : startDate;
    await prisma.project.create({
      data: {
        name: r.name,
        organizer: r.organizer,
        members: r.members,
        category: "LED",
        status: computeStatus(startDate, endDate),
        startDate,
        endDate,
        timeLabel: r.end ? `${r.start} - ${r.end}` : r.start,
        address: r.address,
        region: r.region,
        country: countryFor(r.region),
        images: JSON.stringify([]),
      },
    });
  }
  console.log(`Seeded ${rows.length} projects.`);
}

main().finally(() => prisma.$disconnect());

import type { Item } from "./types";

export type DemoSeed = Omit<Item, "createdAt"> & { hoursAgo: number };

export const DEMO_SEEDS: DemoSeed[] = [
  {
    id: "demo-student-id",
    status: "found",
    title: "Student ID Card",
    category: "Documents & IDs",
    venue: "Herat University",
    location: "Engineering Faculty, Gate 2 security desk",
    description:
      "A Computer Science student ID card was handed in at the Gate 2 security desk after morning classes. The card is safe with campus security — bring your student number to verify and collect it.",
    contact: "+93 70 456 7890",
    image: "/demo/student-id.svg",
    demo: true,
    hoursAgo: 1,
  },
  {
    id: "demo-wallet",
    status: "lost",
    title: "Leather Wallet with Tazkira",
    category: "Keys & Wallet",
    venue: "Herat Regional Hospital",
    location: "Reception waiting area, ground floor",
    description:
      "Brown leather wallet holding my national ID (Tazkira), a bank card and some cash. I think it slipped out while I was waiting near the reception desk. A reward is waiting for whoever hands it in.",
    contact: "+93 79 123 4567",
    image: "/demo/wallet.svg",
    demo: true,
    hoursAgo: 3,
  },
  {
    id: "demo-keys",
    status: "found",
    title: "Classroom Keys with Blue Tag",
    category: "Keys & Wallet",
    venue: "Schools & Academies",
    location: "Jami High School, main office",
    description:
      "A set of classroom keys on a blue tag was found in the schoolyard after the last bell. They are with the main office — teachers or staff can describe the tag to claim them.",
    contact: "+93 78 555 0192",
    image: "/demo/keys.svg",
    demo: true,
    hoursAgo: 7,
  },
  {
    id: "demo-earbuds",
    status: "lost",
    title: "Wireless Earbuds Case",
    category: "Electronics",
    venue: "Office / Conference",
    location: "Herat Tech Conference, Hall B",
    description:
      "White wireless earbuds charging case with both earbuds inside, lost during the afternoon sessions in Hall B. If you picked it up, please leave it with the registration desk.",
    contact: "+93 77 222 3344",
    image: "/demo/earbuds.svg",
    demo: true,
    hoursAgo: 22,
  },
];

export const DEMO_COUNTS = {
  all: DEMO_SEEDS.length,
  lost: DEMO_SEEDS.filter((item) => item.status === "lost").length,
  found: DEMO_SEEDS.filter((item) => item.status === "found").length,
};

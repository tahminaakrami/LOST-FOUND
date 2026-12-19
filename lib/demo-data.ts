import type { Item } from "./types";

type DemoSeed = Omit<Item, "createdAt"> & { hoursAgo: number };

const DEMO_SEEDS: DemoSeed[] = [
  {
    id: "demo-wallet",
    status: "lost",
    title: "Brown Leather Wallet",
    category: "Keys & Wallet",
    location: "Near Herat Citadel, Ikhtiyaruddin",
    description:
      "Brown bifold wallet with my national ID (Tazkira), a bank card and some cash inside. Lost while walking around the Citadel gate on Friday afternoon. A reward is waiting for whoever finds it.",
    contact: "+93 79 123 4567",
    image: "/demo/wallet.svg",
    demo: true,
    hoursAgo: 2,
  },
  {
    id: "demo-student-id",
    status: "found",
    title: "University Student ID Card",
    category: "Documents & IDs",
    location: "Herat University, Engineering gate",
    description:
      "Found a student ID card for a Computer Science student just outside the engineering faculty gate. The card is safe with the security office at Gate 2 — bring your student number to verify.",
    contact: "+93 70 456 7890",
    image: "/demo/student-id.svg",
    demo: true,
    hoursAgo: 5,
  },
  {
    id: "demo-keys",
    status: "lost",
    title: "Car Keys with Blue Keychain",
    category: "Keys & Wallet",
    location: "Jami Street, near Firousi Market",
    description:
      "Single Toyota key with a blue silicone keychain and a small remote fob. Last seen between the parking area and the bakery on Jami Street. Please call if you spot them.",
    contact: "+93 78 555 0192",
    image: "/demo/keys.svg",
    demo: true,
    hoursAgo: 9,
  },
  {
    id: "demo-earbuds",
    status: "found",
    title: "Wireless Earbuds Case",
    category: "Electronics",
    location: "Herat Public Library, reading hall",
    description:
      "Found a white wireless earbuds charging case on one of the reading tables, both earbuds inside. Describe the brand and the case to claim it.",
    contact: "+93 77 222 3344",
    image: "/demo/earbuds.svg",
    demo: true,
    hoursAgo: 26,
  },
];

export function getDemoItems(now = Date.now()): Item[] {
  return DEMO_SEEDS.map(({ hoursAgo, ...seed }) => ({
    ...seed,
    createdAt: now - hoursAgo * 60 * 60 * 1000,
  }));
}

export const DEMO_COUNTS = {
  all: DEMO_SEEDS.length,
  lost: DEMO_SEEDS.filter((item) => item.status === "lost").length,
  found: DEMO_SEEDS.filter((item) => item.status === "found").length,
};

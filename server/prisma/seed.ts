import { PrismaClient, type Priority, type Status } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "password123";

const titles = [
  "Buy groceries",
  "Call the dentist",
  "Renew gym membership",
  "Send the project report",
  "Book train tickets",
  "Water the plants",
  "Pay electricity bill",
  "Prepare presentation slides",
  "Reply to Laura's email",
  "Clean the apartment",
  "Back up the laptop",
  "Buy a birthday gift",
  "Check the car insurance",
  "Study for the web programming exam",
  "Return library books",
  "Plan the weekend trip",
  "Update the CV",
  "Cancel unused subscription",
  "Fix the bike tyre",
  "Write the README",
  "Schedule a team meeting",
  "Order printer ink",
  "Read chapter 5",
  "Take out the recycling",
];

const priorities: Priority[] = ["LOW", "MEDIUM", "HIGH"];
const DAY = 24 * 60 * 60 * 1000;

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { passwordHash },
    create: { email: DEMO_EMAIL, name: "Demo User", passwordHash },
  });

  await prisma.reminder.deleteMany({ where: { userId: user.id } });

  const now = Date.now();
  await prisma.reminder.createMany({
    data: titles.map((title, i) => {
      const status: Status = i % 4 === 0 ? "DONE" : "PENDING";
      return {
        title,
        description: i % 3 === 0 ? `Notes for "${title.toLowerCase()}".` : null,
        status,
        priority: priorities[i % 3],
        // spread due dates from 3 days ago to ~3 weeks ahead; every 5th has none
        dueAt: i % 5 === 4 ? null : new Date(now + (i - 3) * DAY),
        userId: user.id,
      };
    }),
  });

  console.log(
    `Seeded ${titles.length} reminders for ${DEMO_EMAIL} (password: ${DEMO_PASSWORD})`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

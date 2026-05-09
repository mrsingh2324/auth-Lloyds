import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("admin123", 10);

  const business = await prisma.business.upsert({
    where: { instagramPageId: "demo_page_id" },
    update: {},
    create: {
      name: "Demo Boutique",
      instagramPageId: "demo_page_id",
      accessToken: "demo_access_token",
      hours: {
        mon: "9-18",
        tue: "9-18",
        wed: "9-18",
        thu: "9-18",
        fri: "9-18",
        sat: "10-16",
        sun: "closed"
      },
      tone: "friendly",
      services: [
        { name: "Haircut", price: "₹500" },
        { name: "Hair Color", price: "₹1500" },
        { name: "Facial", price: "₹800" }
      ],
      notifyEmails: ["owner@demo.com"],
      escalationKeywords: ["speak to someone", "human", "agent", "call me"]
    }
  });

  await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      email: "admin@demo.com",
      name: "Demo Admin",
      password,
      role: "OWNER",
      businessId: business.id
    }
  });

  await prisma.fAQ.createMany({
    skipDuplicates: true,
    data: [
      {
        businessId: business.id,
        question: "What are your hours?",
        answer: "We're open Mon–Fri 9am–6pm, Sat 10am–4pm. Closed Sundays!",
        keywords: ["hours", "timing", "open", "close", "when"]
      },
      {
        businessId: business.id,
        question: "Where are you located?",
        answer: "We're at 123 Main Street, Mumbai. Easy parking available!",
        keywords: ["location", "address", "where", "directions"]
      },
      {
        businessId: business.id,
        question: "How do I book an appointment?",
        answer: "Reply here with your preferred date/time and service, and we'll confirm within minutes!",
        keywords: ["book", "appointment", "schedule", "reserve", "booking"]
      }
    ]
  });

  console.log("✅ Seed complete. Login: admin@demo.com / admin123");
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());

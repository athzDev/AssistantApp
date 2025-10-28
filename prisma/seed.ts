import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const demo = await prisma.user.upsert({
    where: { email: 'demo@taskpilot.app' },
    update: {},
    create: {
      email: 'demo@taskpilot.app',
      name: 'Demo User',
      timezone: 'UTC'
    }
  });

  await prisma.task.createMany({
    data: [
      {
        userId: demo.id,
        title: 'Prepare Q3 planning brief',
        description: 'Outline objectives and risks for the upcoming quarter.',
        priority: 'HIGH'
      },
      {
        userId: demo.id,
        title: 'Follow up with design partner',
        description: 'Check on design review notes.',
        priority: 'MEDIUM'
      }
    ],
    skipDuplicates: true
  });

  await prisma.reminder.createMany({
    data: [
      {
        userId: demo.id,
        title: 'Standup reminder',
        description: 'Team standup every weekday',
        dueAt: new Date(Date.now() + 3600 * 1000),
        cronExpr: '0 9 * * 1-5',
        timezone: 'UTC'
      }
    ],
    skipDuplicates: true
  });

  await prisma.conversation.upsert({
    where: { id: 'demo-convo' },
    update: {},
    create: {
      id: 'demo-convo',
      userId: demo.id,
      title: 'Welcome to TaskPilot',
      messages: {
        create: [
          { role: 'USER', content: { text: 'Summarize my emails.' } },
          { role: 'ASSISTANT', content: { text: 'Sure! Here is the summary…' } }
        ]
      }
    }
  });

  console.log('Seeded demo data.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

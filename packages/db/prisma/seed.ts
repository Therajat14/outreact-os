import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_EMAIL = process.env.SEED_DEMO_EMAIL ?? 'demo@outreachos.dev';
const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD ?? 'Password123!';

const t = (daysAgo: number, hoursAgo = 0) => {
  return new Date(Date.now() - daysAgo * 86400000 - hoursAgo * 3600000);
};

async function main() {
  if (await prisma.user.findUnique({ where: { email: DEMO_EMAIL } })) {
    console.log('Demo user already exists — skipping seed. Set SEED_DEMO_EMAIL or drop the DB to re-seed.');
    return;
  }

  const passwordHash = await hash(DEMO_PASSWORD, 12);
  const user = await prisma.user.create({
    data: {
      email: DEMO_EMAIL,
      passwordHash,
      name: 'Rajat Demo',
      onboardingCompleted: true,
      profile: {
        create: {
          fullName: 'Rajat Demo',
          jobTitle: 'Founding Engineer',
          location: 'Bengaluru, India',
          bio: 'Building AI-powered developer tooling.',
          skills: [
            { id: 'sk1', name: 'TypeScript', level: 'expert' },
            { id: 'sk2', name: 'React', level: 'expert' },
            { id: 'sk3', name: 'Node.js', level: 'advanced' },
            { id: 'sk4', name: 'PostgreSQL', level: 'intermediate' },
          ],
        },
      },
      settings: {
        create: {
          timezone: 'Asia/Kolkata',
          notifications: { emailReplies: true, campaignCompleted: true, weeklyReport: false, errorAlerts: true },
          appearance: { theme: 'dark', density: 'comfortable' },
          aiDefaults: { defaultProviderId: null, defaultModel: null, defaultTone: 'professional' },
          emailDefaults: { defaultDailyLimit: 50, defaultDelay: 120, defaultWorkingHoursStart: '09:00', defaultWorkingHoursEnd: '18:00' },
        },
      },
      templates: {
        create: [
          {
            name: 'Startup Outreach',
            description: 'Friendly intro for founder-first cold outreach',
            category: 'startup_outreach',
            subject: 'Quick question about {{company}}',
            body: 'Hi {{recipient_name}},\n\nI noticed {{company}} is building something really interesting in the {{industry}} space.\n\nI have an idea that could help {{company}} ship faster, and I would love to share it with you.\n\nWould you be open to a quick chat this week?\n\nBest,\n{{sender_name}}',
            tone: 'friendly',
            usageCount: 128,
            isDefault: true,
          },
          {
            name: 'Recruiter Outreach',
            description: 'Professional message to hiring managers',
            category: 'recruiter_outreach',
            subject: 'Experienced engineer for {{company}}',
            body: 'Hi {{recipient_name}},\n\nI came across {{company}}\u2019s recent hiring push and wanted to introduce myself.\n\nI suspect my background could be a strong match for what {{company}} is looking for.\n\nCould we schedule a short call?\n\nRegards,\n{{sender_name}}',
            tone: 'professional',
            usageCount: 42,
          },
        ],
      },
    },
  });

  const companies = [
    { name: 'Linear', website: 'https://linear.app', industry: 'Developer Tools', recipient: 'Karri Saarinen', email: 'karri@linear.app' },
    { name: 'Vercel', website: 'https://vercel.com', industry: 'Developer Tools', recipient: 'Guillermo Rauch', email: 'guillermo@vercel.com' },
    { name: 'Figma', website: 'https://figma.com', industry: 'Design Tools', recipient: 'Dylan Field', email: 'dylan@figma.com' },
    { name: 'Notion', website: 'https://notion.so', industry: 'Productivity', recipient: 'Ivan Zhao', email: 'ivan@notion.so' },
    { name: 'Stripe', website: 'https://stripe.com', industry: 'Fintech', recipient: 'Patrick Collison', email: 'patrick@stripe.com' },
    { name: 'Supabase', website: 'https://supabase.com', industry: 'Developer Tools', recipient: 'Paul Copplestone', email: 'paul@supabase.com' },
    { name: 'GitHub', website: 'https://github.com', industry: 'Developer Tools', recipient: 'Thomas Dohmke', email: 'thomas@github.com' },
    { name: 'Wise', website: 'https://wise.com', industry: 'Fintech', recipient: 'Kristo K\u00e4\u00e4rmann', email: 'kristo@wise.com' },
    { name: 'Framer', website: 'https://framer.com', industry: 'Design Tools', recipient: 'Koen Bok', email: 'koen@framer.com' },
    { name: 'Raycast', website: 'https://raycast.com', industry: 'Developer Tools', recipient: 'Thomas Paul Mann', email: 'thomas@raycast.com' },
    { name: 'Revolut', website: 'https://revolut.com', industry: 'Fintech', recipient: 'Nikolay Storonsky', email: 'nikolay@revolut.com' },
    { name: 'Tally', website: 'https://tally.so', industry: 'Productivity', recipient: 'Annibale Siconolfi', email: 'annibale@tally.so' },
    { name: 'Inkdrop', website: 'https://inkdrop.app', industry: 'Developer Tools', recipient: 'Takuya Matsuyama', email: 'takuya@inkdrop.app' },
    { name: 'Fathom', website: 'https://fathom.video', industry: 'Productivity', recipient: 'Jack Abraham', email: 'jack@fathom.video' },
    { name: 'Retool', website: 'https://retool.com', industry: 'Developer Tools', recipient: 'David Hsu', email: 'david@retool.com' },
    { name: 'Miro', website: 'https://miro.com', industry: 'Productivity', recipient: 'Andrey Khusid', email: 'andrey@miro.com' },
    { name: 'Trello', website: 'https://trello.com', industry: 'Productivity', recipient: 'Michael Pryor', email: 'michael@trello.com' },
    { name: 'PayPal', website: 'https://paypal.com', industry: 'Fintech', recipient: 'Alex Chriss', email: 'alex@paypal.com' },
  ] as const;

  const fieldsFor = (company: (typeof companies)[number]) => ({
    overview: `${company.name} is a ${company.industry.toLowerCase()} company building products used by teams worldwide.`,
    mission: `To make ${company.industry.toLowerCase()} effortless for modern teams.`,
    products: [`${company.name} Core`, `${company.name} Pro`],
    technologies: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
    hiringInfo: 'Hiring across engineering and go-to-market roles.',
    recentNews: `Recently raised a new round and expanding the ${company.industry.toLowerCase()} roadmap.`,
    sources: [
      { title: `${company.name} — Homepage`, url: company.website, snippet: `Official site of ${company.name}.` },
    ],
  });

  const campaigns = [
    {
      name: 'SaaS Founders \u2014 Q4 Outreach',
      status: 'completed',
      createdDaysAgo: 21,
      prompt: 'Write a short, friendly cold email to {{company}}. Mention their industry and one specific reason to talk.',
      tone: 'friendly',
      companies: companies.slice(0, 8),
      emailState: 'sent',
    },
    {
      name: 'Y Combinator Batch \u2014 Outreach',
      status: 'running',
      createdDaysAgo: 9,
      prompt: 'Reach out to {{company}}; the email must reference their products and current hiring.',
      tone: 'technical',
      companies: companies.slice(8, 14),
      emailState: 'pending',
    },
    {
      name: 'Fintech Startups \u2014 Follow Up',
      status: 'paused',
      createdDaysAgo: 4,
      prompt: 'A concise follow-up for {{company}} to continue a previous conversation about our API.',
      tone: 'professional',
      companies: companies.slice(14, 18),
      emailState: 'pending',
    },
  ] as const;

  const toQueueJob = (campaignId: string, campaignName: string, company: (typeof companies)[number], status: string, currentStep: string, at: Date, lastError: string | null = null) => ({
    userId: user.id,
    campaignId,
    companyId: company.website,
    company: company.name,
    recipient: company.recipient,
    recipientEmail: company.email,
    currentStep,
    status,
    worker: status === 'completed' ? `${currentStep}-worker` : null,
    retryCount: status === 'failed' ? 2 : 0,
    lastError,
    createdAt: at,
    updatedAt: at,
  });

  const usageBy = (n: number, model: string, providerType: string) => {
    const inputTokens = Math.round(n * 812);
    const outputTokens = Math.round(n * 143);
    return {
      userId: user.id,
      providerType,
      model,
      requestCount: n,
      inputTokens,
      outputTokens,
      totalTokens: inputTokens + outputTokens,
      estimatedCost: Math.round(((inputTokens * 0.0025 + outputTokens * 0.01) / 1000) * 10000) / 10000,
    };
  };

  for (const c of campaigns) {
    const campaign = await prisma.campaign.create({
      data: {
        userId: user.id,
        name: c.name,
        status: c.status,
        dailyLimit: 50,
        emailDelay: 120,
        workingHoursStart: '09:00',
        workingHoursEnd: '18:00',
        timezone: 'Asia/Kolkata',
        promptTemplate: c.prompt,
        tone: c.tone,
        createdAt: t(c.createdDaysAgo),
        totalCompanies: c.companies.length,
      },
    });

    const companiesData = c.companies.map((data) => ({
      campaignId: campaign.id,
      name: data.name,
      website: data.website,
      industry: data.industry,
      recipientName: data.recipient,
      recipientEmail: data.email,
      researchStatus: c.emailState === 'sent' ? 'completed' : c.status === 'running' ? 'completed' : 'pending',
      lastResearchedAt: t(c.createdDaysAgo, 4),
      createdAt: t(c.createdDaysAgo, 5),
      research:
        c.emailState === 'sent' || c.status === 'running'
          ? {
              create: {
                ...fieldsFor(data),
                aiSummary: `AI research profile for ${data.name} in the ${data.industry.toLowerCase()} space.`,
                researchedAt: t(c.createdDaysAgo, 4),
              },
            }
          : undefined,
    }));

    for (const cd of companiesData) {
      const company = await prisma.company.create({ data: cd });

      if (c.emailState === 'sent' || c.status === 'running') {
        const sentAt = t(Math.max(c.createdDaysAgo - 1, 1), 8);
        const status = c.emailState === 'sent'
          ? Math.floor(Math.random() * 5) === 0 ? 'replied' : Math.floor(Math.random() * 8) === 0 ? 'bounced' : 'sent'
          : 'pending_review';
        const open = status === 'bounced' ? false : Math.random() > 0.25;
        const createdAt = t(c.createdDaysAgo, 6);
        await prisma.generatedEmail.create({
          data: {
            userId: user.id,
            campaignId: campaign.id,
            companyId: company.id,
            recipientName: company.recipientName ?? company.name,
            recipientEmail: company.recipientEmail ?? '',
            companyName: company.name,
            subject: `Quick question about ${company.name}`,
            body: `Hi ${company.recipientName ?? 'there'},\n\nI noticed ${company.name} is doing interesting things in the ${company.industry ?? 'tech'} space.\n\nWould you be open to a quick chat?\n\nBest,\nRajat`,
            status,
            aiModel: 'gpt-4o',
            tokensUsed: 955,
            createdAt,
            generatedAt: createdAt,
            sentAt: status !== 'pending_review' ? sentAt : null,
            openedAt: status !== 'pending_review' && open ? new Date(sentAt.getTime() + 3600000) : null,
            repliedAt: status === 'replied' ? new Date(sentAt.getTime() + 7200000) : null,
            approvedAt: status !== 'pending_review' ? createdAt : null,
            timeline:
              status !== 'pending_review'
                ? {
                    create: [
                      { event: 'email_queued', detail: 'Queued for sending', timestamp: createdAt },
                      { event: 'email_sent', detail: 'Sent via Gmail OAuth', timestamp: sentAt },
                      ...(status === 'replied'
                        ? [{ event: 'email_replied', detail: 'Reply received in inbox', timestamp: new Date(sentAt.getTime() + 7200000) }]
                        : []),
                    ],
                  }
                : undefined,
          },
        });
        void open;
      }
    }

    // Queue jobs at the lead: completed for the completed campaign, mixed for the running one
    const now = new Date();
    const jobs = c.companies.map((data) => {
      if (c.emailState === 'sent') {
        const step = Math.random() > 0.85 ? 'send' : 'generate';
        return toQueueJob(campaign.id, c.name, data, 'completed', step, t(c.createdDaysAgo, 8));
      }
      if (c.status === 'running') {
        return toQueueJob(campaign.id, c.name, data, Math.random() > 0.7 ? 'completed' : 'queued', Math.random() > 0.7 ? 'generate' : 'research', now);
      }
      return toQueueJob(campaign.id, c.name, data, 'queued', 'queued', t(c.createdDaysAgo, 8));
    });
    // Link companyId properly after company creation
    const campaignCompanies = await prisma.company.findMany({ where: { campaignId: campaign.id } });
    for (const job of jobs) {
      const company = campaignCompanies.find((cc) => cc.website === job.companyId);
      await prisma.queueJob.create({ data: { ...job, companyId: company?.id, userId: user.id } });
    }

    // AI usage for the completed campaign
    if (c.emailState === 'sent') {
      await prisma.aIUsageRecord.createMany({
        data: [
          { ...usageBy(c.companies.length, 'gpt-4o', 'openai'), campaignId: campaign.id, createdAt: t(c.createdDaysAgo, 6) },
          { ...usageBy(Math.round(c.companies.length / 2), 'gpt-4o-mini', 'openai'), campaignId: campaign.id, createdAt: t(c.createdDaysAgo, 3) },
        ],
      });
    }

    // Activity events
    for (const data of c.companies.slice(0, 3)) {
      await prisma.activityEvent.create({
        data: {
          userId: user.id,
          type: c.emailState === 'sent' ? 'research_completed' : 'generation_started',
          message: `Researched ${data.name} in dashboard`,
          company: data.name,
          campaignName: c.name,
          timestamp: t(c.createdDaysAgo, 7),
        },
      });
    }

    // Notification for running campaign
    if (c.status === 'completed') {
      await prisma.notification.create({
        data: {
          userId: user.id,
          type: 'campaign_completed',
          title: `Campaign "${c.name}" completed`,
          message: `All ${c.companies.length} emails were processed.`,
          priority: 'normal',
          createdAt: t(c.createdDaysAgo, 0),
          read: Math.random() > 0.5,
        },
      });
    }
  }

  console.log(`Seeded demo user ${DEMO_EMAIL} (password: ${DEMO_PASSWORD}) with campaigns, templates, and sample data.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
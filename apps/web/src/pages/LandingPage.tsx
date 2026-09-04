import { useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import {
  Zap,
  Brain,
  Mail,
  Search,
  BarChart3,
  ArrowRight,
  Check,
  Building2,
  Bot,
  Send,
  Shield,
  Cpu,
  KeyRound,
  Lock,
  EyeOff,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@repo/ui/button';
import { Card, CardContent } from '@repo/ui/card';
import { Badge } from '@repo/ui/badge';
import { aiProviders } from '../config/ai-providers';

const features = [
  {
    icon: Search,
    title: 'AI Company Research',
    description:
      'Automatically researches each company — funding, industry, recent news, and key decision makers.',
  },
  {
    icon: Brain,
    title: 'LLM-Powered Personalization',
    description:
      'Generates unique, personalized cold emails using your chosen AI provider based on research context.',
  },
  {
    icon: Send,
    title: 'Automated Email Sending',
    description:
      'Sends emails directly through your Gmail or Outlook account with smart delays and daily limits.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description:
      'Track open rates, replies, bounces, and AI costs across all your campaigns.',
  },
  {
    icon: Bot,
    title: 'Live AI Activity Feed',
    description:
      'Watch the AI research companies, generate emails, and send them in real time.',
  },
  {
    icon: Shield,
    title: 'Bounce & Spam Protection',
    description:
      'Built-in safeguards prevent bounced emails and protect your sender reputation.',
  },
];

const steps = [
  {
    icon: Building2,
    title: 'Upload your targets',
    description: 'Drag and drop a CSV of companies. We handle the rest.',
  },
  {
    icon: Brain,
    title: 'AI does the research',
    description:
      'Each company is analyzed for industry, size, funding, and pain points.',
  },
  {
    icon: Mail,
    title: 'Emails are generated',
    description: 'Personalized cold emails are written by your chosen LLM.',
  },
  {
    icon: Send,
    title: 'Your email sends them',
    description:
      'Emails are sent automatically through your connected Gmail or Outlook.',
  },
];

const securityPoints = [
  {
    icon: Lock,
    title: 'Encrypted at rest',
    description: 'API keys are encrypted before storage and never returned to the browser.',
  },
  {
    icon: KeyRound,
    title: 'You own your keys',
    description: 'OutreachOS never provides or shares your AI credentials. Bring your own.',
  },
  {
    icon: EyeOff,
    title: 'No key exposure',
    description: 'After saving, only a masked identifier is shown. Never the raw key.',
  },
  {
    icon: Shield,
    title: 'OAuth for email',
    description: 'Gmail and Outlook use OAuth 2.0. We never ask for your password.',
  },
];

const faqs = [
  {
    question: 'Do I need my own AI API key?',
    answer: 'Yes. OutreachOS is a bring-your-own-key (BYOK) platform. You connect your own OpenAI, Anthropic, Google Gemini, Groq, DeepSeek, or OpenRouter API key. This means you control your AI costs and your data never passes through our servers to reach the AI provider.',
  },
  {
    question: 'Is my API key stored securely?',
    answer: 'Your API key is encrypted before storage and is never returned to the browser after saving. Only a masked identifier is displayed. You can revoke or remove your key at any time.',
  },
  {
    question: 'Which email providers are supported?',
    answer: 'OutreachOS supports Gmail and Outlook (Microsoft 365) via OAuth 2.0. We never ask for your email password — you authorize access through your provider and can revoke it at any time.',
  },
  {
    question: 'Can I review emails before they are sent?',
    answer: 'Absolutely. Every generated email goes through a review step where you can edit, approve, or reject it. Only approved emails are queued for sending.',
  },
  {
    question: 'How does the research work?',
    answer: 'OutreachOS analyzes each company website, careers page, and recent news to build a research profile. This profile is then used as context for the AI to generate a highly personalized email.',
  },
  {
    question: 'Can I use multiple AI providers?',
    answer: 'Yes. You can connect multiple providers and choose which one to use for each campaign. This lets you balance cost, speed, and quality across different outreach efforts.',
  },
];

const pricing = [
  {
    name: 'Starter',
    price: '$29',
    period: '/month',
    description: 'For solo founders testing outreach',
    features: [
      '500 emails / month',
      '1 email account',
      'Bring your own AI key',
      'Basic analytics',
      'CSV upload',
    ],
    cta: 'Start free trial',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$79',
    period: '/month',
    description: 'For teams scaling cold outreach',
    features: [
      '5,000 emails / month',
      '3 email accounts',
      'All AI providers supported',
      'Advanced analytics',
      'Priority queue',
      'Custom templates',
    ],
    cta: 'Start free trial',
    highlighted: true,
  },
  {
    name: 'Scale',
    price: '$199',
    period: '/month',
    description: 'For high-volume outreach ops',
    features: [
      '25,000 emails / month',
      '10 email accounts',
      'All AI providers + OpenRouter',
      'Team collaboration',
      'API access',
      'Dedicated support',
    ],
    cta: 'Contact sales',
    highlighted: false,
  },
];

function FAQItem({ faq }: { faq: { question: string; answer: string } }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border/50">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-5 text-left"
      >
        <span className="text-sm font-medium">{faq.question}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-sm leading-relaxed text-muted-foreground">
              {faq.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="/" className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Zap className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-sm font-semibold tracking-tight">
              OutreachOS
            </span>
          </a>
          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="relative rounded-sm text-sm text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-200 hover:text-foreground hover:after:scale-x-100"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="relative rounded-sm text-sm text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-200 hover:text-foreground hover:after:scale-x-100"
            >
              How it works
            </a>
            <a
              href="#providers"
              className="relative rounded-sm text-sm text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-200 hover:text-foreground hover:after:scale-x-100"
            >
              AI Providers
            </a>
            <a
              href="#pricing"
              className="relative rounded-sm text-sm text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-200 hover:text-foreground hover:after:scale-x-100"
            >
              Pricing
            </a>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <a href="/login">Sign in</a>
            </Button>
            <Button size="sm" asChild>
              <a href="/register">Get started</a>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial from-primary/5 to-transparent" />
        <div className="absolute inset-0 bg-dots opacity-30" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="mx-auto max-w-3xl text-center"
          >
            <Badge
              variant="outline"
              className="mb-6 border-primary/20 bg-primary/5 text-primary"
            >
              <Zap className="mr-1.5 h-3 w-3" />
              AI-Powered Outreach Automation
            </Badge>
            <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
              Research, write, and send
              <br />
              <span className="text-primary">cold emails on autopilot</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground text-balance">
              OutreachOS uses AI to research companies, generate personalized
              cold emails with your own LLM keys, and send them through your Gmail
              or Outlook — all automatically.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <a href="/register">
                  Start your free trial
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="/dashboard">View live demo</a>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              No credit card required. 100 free emails on signup.
            </p>
          </motion.div>

          {/* Preview card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
            className="mx-auto mt-16 max-w-4xl"
          >
            <Card className="overflow-hidden border-border/50 shadow-2xl">
              <CardContent className="p-0">
                <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-destructive/60" />
                    <div className="h-3 w-3 rounded-full bg-warning/60" />
                    <div className="h-3 w-3 rounded-full bg-success/60" />
                  </div>
                  <div className="ml-3 flex-1">
                    <div className="mx-auto h-5 w-48 rounded-md bg-muted/50" />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-0 sm:grid-cols-3">
                  <div className="hidden border-r border-border p-4 sm:block">
                    <div className="space-y-2">
                      {['Dashboard', 'Campaigns', 'Companies', 'Analytics'].map(
                        (s, i) => (
                          <div
                            key={s}
                            className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs ${
                              i === 0 ? 'bg-accent' : ''
                            }`}
                          >
                            <div className="h-3 w-3 rounded bg-muted" />
                            <span className="text-muted-foreground">{s}</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                  <div className="col-span-2 p-6">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-border/50 p-3"
                        >
                          <div className="h-2 w-12 rounded bg-muted" />
                          <div className="mt-2 h-5 w-16 rounded bg-foreground/80" />
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 space-y-2">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 rounded-lg border border-border/50 p-3"
                        >
                          <div className="h-8 w-8 rounded-lg bg-muted" />
                          <div className="flex-1 space-y-1.5">
                            <div className="h-2.5 w-32 rounded bg-foreground/60" />
                            <div className="h-2 w-20 rounded bg-muted" />
                          </div>
                          <div className="h-5 w-12 rounded-full bg-success/20" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border/50 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Everything you need to scale outreach
            </h2>
            <p className="mt-4 text-muted-foreground text-balance">
              From research to sending, OutreachOS automates the entire cold
              email workflow.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
<Card className="group h-full transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
                <CardContent className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                    <h3 className="mt-4 text-base font-semibold">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-t border-border/50 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              How it works
            </h2>
            <p className="mt-4 text-muted-foreground text-balance">
              Four steps from CSV to sent. No manual research or writing.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="relative"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <step.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="mt-2 text-xs font-medium text-muted-foreground">
                  Step {i + 1}
                </div>
                <h3 className="mt-1 text-base font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.description}
                </p>
                {i < steps.length - 1 && (
                  <div className="absolute -right-4 top-6 hidden h-px w-8 bg-border lg:block" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* BYOK / AI Providers */}
      <section id="providers" className="border-t border-border/50 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="outline" className="mb-4 border-primary/20 bg-primary/5 text-primary">
              <KeyRound className="mr-1.5 h-3 w-3" />
              Bring Your Own Key
            </Badge>
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Use your own AI keys
            </h2>
            <p className="mt-4 text-muted-foreground text-balance">
              OutreachOS never provides or shares your AI credentials.
              Connect your own provider and control your costs.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {aiProviders.map((provider, i) => (
              <motion.div
                key={provider.type}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <Card className="flex flex-col items-center gap-3 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${provider.color}15` }}
                  >
                    <Cpu
                      className="h-6 w-6"
                      style={{ color: provider.color }}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">{provider.shortName}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {provider.models.length} model{provider.models.length > 1 ? 's' : ''}
                    </p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Lock className="h-4 w-4 text-success" />
            Keys are encrypted before storage and never returned to the browser
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="border-t border-border/50 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Security by design
            </h2>
            <p className="mt-4 text-muted-foreground text-balance">
              Your keys, your data, your control. OutreachOS is built with
              security at its core.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {securityPoints.map((point, i) => (
              <motion.div
                key={point.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <Card className="h-full">
                  <CardContent className="p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                      <point.icon className="h-5 w-5 text-success" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold">{point.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {point.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t border-border/50 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-muted-foreground text-balance">
              Start free. Upgrade when you are ready. Cancel anytime.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
            {pricing.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Card
                  className={`relative h-full transition-all duration-300 hover:-translate-y-0.5 ${
                    plan.highlighted
                      ? 'border-primary/50 shadow-lg shadow-primary/10'
                      : 'hover:border-primary/30 hover:shadow-lg'
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-primary text-primary-foreground">
                        Most popular
                      </Badge>
                    </div>
                  )}
                  <CardContent className="p-6">
                    <h3 className="text-base font-semibold">{plan.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {plan.description}
                    </p>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-4xl font-semibold tracking-tight">
                        {plan.price}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {plan.period}
                      </span>
                    </div>
                    <Button
                      className="mt-6 w-full"
                      variant={plan.highlighted ? 'default' : 'outline'}
                      asChild
                    >
                      <a href="/register">{plan.cta}</a>
                    </Button>
                    <div className="mt-6 space-y-3">
                      {plan.features.map((feature) => (
                        <div
                          key={feature}
                          className="flex items-center gap-2.5 text-sm"
                        >
                          <Check className="h-4 w-4 text-success" />
                          <span className="text-muted-foreground">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-border/50 py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Frequently asked questions
            </h2>
            <p className="mt-4 text-muted-foreground text-balance">
              Everything you need to know about OutreachOS.
            </p>
          </div>
          <div className="mt-12">
            {faqs.map((faq) => (
              <FAQItem key={faq.question} faq={faq} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border/50 py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden rounded-2xl border border-border bg-card p-12 text-center"
          >
            <div className="absolute inset-0 bg-gradient-radial from-primary/10 to-transparent" />
            <div className="absolute inset-0 bg-dots opacity-20" />
            <div className="relative">
              <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                Ready to automate your outreach?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-muted-foreground text-balance">
                Join 500+ founders using OutreachOS to send personalized cold
                emails at scale.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button size="lg" asChild>
                  <a href="/register">
                    Start free trial
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="/dashboard">Explore the dashboard</a>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
              <Zap className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="text-sm font-semibold">OutreachOS</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Built for founders who move fast.
          </p>
        </div>
      </footer>
    </div>
    </MotionConfig>
  );
}
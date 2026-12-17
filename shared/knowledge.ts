/**
 * The bot's entire knowledge base. Both the Claude prompt (server) and the
 * simulated-mode matcher (browser) read from this one list, so they never disagree.
 *
 * Answers are taken from the FAQ on talentbridging.com.
 */
export interface Faq {
  id: string;
  topic: string;
  question: string;
  answer: string;
  /** Words and phrases customers actually type; used by the simulated-mode matcher. */
  keywords: string[];
}

export const KNOWLEDGE_BASE: Faq[] = [
  {
    id: "services",
    topic: "Our services",
    question: "What services do you offer?",
    answer:
      "Talent Bridging provides a range of services including virtual assistance, customer support, HR and payroll management, IT services, digital marketing, and more to help businesses streamline their operations and enhance productivity.",
    keywords: ["services", "service", "provide", "outsourcing", "outsource", "customer support", "bookkeeping", "marketing", "payroll", "admin", "company", "about"],
  },
  {
    id: "getting-started",
    topic: "Getting started",
    question: "How do I get started?",
    answer:
      "To get started, simply contact us through our website or email. Our team will schedule a consultation to understand your needs and match you with the best talent or service package tailored to your business.",
    keywords: ["start", "started", "begin", "sign up", "signup", "onboard", "onboarding", "hire", "hiring", "consultation", "contact", "process", "steps", "first"],
  },
  {
    id: "pricing",
    topic: "Pricing",
    question: "How much does it cost?",
    answer:
      "Our pricing varies based on the services required and the scope of the project. We offer competitive rates and flexible packages to suit different budgets. Contact us for a detailed quote.",
    keywords: ["price", "pricing", "cost", "costs", "fee", "fees", "rate", "rates", "much", "quote", "budget", "pay", "expensive", "cheap", "package", "packages"],
  },
  {
    id: "replacement",
    topic: "Not the right fit?",
    question: "What if I'm not happy with my assistant?",
    answer:
      "Your satisfaction is our priority. If you are not happy with the assigned virtual assistant, we will promptly address your concerns and provide a suitable replacement.",
    keywords: ["happy", "unhappy", "satisfied", "satisfaction", "fit", "replace", "replacement", "guarantee", "change", "swap", "wrong", "problem", "complaint"],
  },
  {
    id: "after-hours",
    topic: "After-hours support",
    question: "Do you offer support outside business hours?",
    answer:
      "Yes, we offer flexible support options, including services outside regular business hours. Please discuss your specific requirements with us, and we will arrange a suitable support plan.",
    keywords: ["hours", "after hours", "outside", "night", "overnight", "weekend", "weekends", "24/7", "time zone", "timezone", "shift", "schedule", "evening", "holiday"],
  },
];

export const SUGGESTED_QUESTIONS = KNOWLEDGE_BASE.map((faq) => faq.question);

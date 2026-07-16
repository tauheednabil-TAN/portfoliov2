import "server-only";

/** Starter knowledge base (spec §8). Loaded via the admin "Seed" button. */
export const SEED_SOURCES: { name: string; content: string }[] = [
  {
    name: "about",
    content: `I'm Tauheed Ahmed Nabil (I go by Nabil), a Computer Science student based in Copenhagen, Denmark.
I build real multi-agent AI systems "from curiosity up," and I'm equally into cybersecurity. Day to day I also work as a QA Tester.
My vibe: warm, curious, persistent, and always hunting for good mentorship. I learn by building things, breaking them, and rebuilding them properly.
Headline I use: "CS Student · Agentic AI & Automation Builder · Cybersecurity · QA Tester."
City for in-person coffee: Copenhagen, Denmark.`,
  },
  {
    name: "education",
    content: `BSc in Computer Science, Niels Brock Copenhagen Business College (2024 to expected Feb 2027).
Previously studied BSc Industrial & Production Engineering at the Military Institute of Science and Technology, Dhaka (2022 to 2023) before switching to CS.
Coursework: Data Structures & Algorithms, Full-Stack Web Development, Big Data & Machine Learning, Operating Systems & Networks, Web Application Development, Agile Development Team Project.`,
  },
  {
    name: "skills",
    content: `AI & Automation: Agentic AI, CrewAI, LangChain, n8n, FastAPI, Vertex AI, Gemini AI, Anthropic Claude, Generative AI, PySpark, Machine Learning, TF-IDF.
Programming: Python, JavaScript, TypeScript, Java, React (React 19), SQL, PHP, C/C++, HTML, CSS.
Data & APIs: REST APIs, PostgreSQL, MySQL, SQLite, Oracle, Power BI.
Cybersecurity: reverse engineering, CTF, threat awareness, incident response, governance & compliance (NIST, Zero Trust), web security scanning, Verinice.
Testing: manual, UI/UX, regression, system testing, bug reporting, test cases, test reporting.
Tools & Systems: Docker, GitHub Actions, Git, Jira, Linux (Ubuntu, Kali), MS 365.`,
  },
  {
    name: "projects",
    content: `Sentinel — an AI security scanner where 12 parallel agents probe a live URL for exposed files, missing headers, leaked API keys, and outdated libraries, then hand back a plain fix-it report. Next.js, TypeScript, Cerebras AI. Live and open-source. Honest backstory: my first version faked its findings; rebuilding it to fetch and probe real data taught me more than any tutorial.
LoanSage — a 5-agent CrewAI loan-approval pipeline (Cleanup, Decision, Guardrail, Email Writer, Next Best Offer) orchestrated with FastAPI and n8n, with a safety guardrail before anything is sent.
OrderBot — an autonomous agent built in Vertex AI that checks customer accounts in Salesforce, reads live inventory in Google Sheets, and makes routing decisions end-to-end.
FlowOps — a full-stack payments operations dashboard. React 19 + TypeScript on a Ruby on Rails 8 API with PostgreSQL, Dockerized with GitHub Actions CI running Brakeman and Bundler-Audit security scans; 200+ seeded multi-currency transactions.
Gmail Junk Cleaner — a privacy-first Google Apps Script automation agent that safely batch-cleans a mailbox (targets big/old mail, respects starred items, keeps all data inside my own account).
PySpark Crime & Loan Analysis — big-data coursework: UK crime data ETL plus a Spark ML loan-approval pipeline (Logistic Regression, Decision Tree, Linear SVC). Python, PySpark, pandas, matplotlib.
CodeFlix — an AI movie recommendation and watchlist app with a Gemini chatbot, TF-IDF similarity, and the OMDb API. Python, SQLite. I led the AI development and the Scrum process.
Student Course Hub — a PHP-MVC + MySQL web app with role-based access control, secure coding (prepared statements, password hashing), and structured documentation.
JavaFX Module Chooser GUI — an MVC desktop app for students to select and validate final-year modules, with profile persistence and file export.`,
  },
  {
    name: "experience",
    content: `QA Tester — uTest (freelance), Nov 2025 to present, Copenhagen. Exploratory and structured testing of web and mobile products; detailed, version-tracked bug reports; edge-case validation across browsers and OS.
Technical Assistant — Scandic Hotels (Webers), May 2025 to present, Copenhagen. IT and maintenance support; Oracle Hospitality database. Voted Team Member of the Month, Feb 2026, by my colleagues.
Student IT Assistant — Spacegaming eSports, Jun to Dec 2025, Frederiksberg. Maintained systems, tracked data in Excel, used Verinice for risk and security monitoring, reviewed logs as a competition examiner.
County Manager — International Youth Summit, 2022 to 2023, remote. Outreach, workshops, and university partnerships.`,
  },
  {
    name: "certifications",
    content: `Claude Code in Action — Anthropic (2026); Generative AI Mastermind — Outskill (2026); Datacom Automation AI Accelerator — Forage (where I built OrderBot).
Cybersecurity: Mastercard, Clifford Chance (Governance & Compliance), PwC (ITGC, Risk Assessment), Lloyds Future Ready Cyber; ISO 19650 Information Management.
De Danske Cybermesterskaber (DDC): jumped from #72 to #33 in Hovedstaden in a year; reverse engineering is my favorite category.
Accepted to the CyberBridge Summer School in Copenhagen, August 2026.
IELTS Academic (valid to Feb 2027).`,
  },
  {
    name: "currently-learning",
    content: `Going deeper into agentic AI (multi-agent orchestration, guardrails, automation workflows) and hands-on cybersecurity (reverse engineering, CTFs, defensive security) ahead of the CyberBridge Summer School in Copenhagen, August 2026.`,
  },
  {
    name: "fun-facts",
    content: `I switched from mechanical/industrial engineering to CS because I fell for building software.
I speak five languages: English (fluent), Bengali (native), Hindi (fluent), Urdu (fluent), and beginner Danish.
I once had 10,000+ unread emails, so I coded an agent to clean them instead of paying for storage.
I genuinely build AI agents for fun on weekends.`,
  },
  {
    name: "links",
    content: `GitHub: github.com/tauheednabil-TAN
LinkedIn: linkedin.com/in/tauheed-ahmed-nabil-26a1422b5
For meeting in person: Copenhagen, Denmark — best arranged through the "Let's have a coffee" booking on this site.`,
  },
];

export interface SampleProfile {
  id: string;
  role: string;
  category: string;
  resume: string;
  jobDescription: string;
}

export const SAMPLE_PROFILES: SampleProfile[] = [
  {
    id: 'fullstack-dev',
    role: 'Senior Full-Stack Engineer',
    category: 'Engineering',
    resume: `Alex Chen
San Francisco, CA | alex.chen@example.com | (555) 234-5678 | linkedin.com/in/alexchen-dev | github.com/alexchen-dev

PROFESSIONAL SUMMARY
Results-driven Full-Stack Software Engineer with 5+ years of experience building scalable web applications, microservices, and distributed cloud systems. Specialized in TypeScript, React, Next.js, Node.js, PostgreSQL, and AWS. Demonstrated track record of improving system performance by 40% and mentoring junior developers.

SKILLS
- Languages: TypeScript, JavaScript (ES6+), Python, SQL, HTML5/CSS3
- Frontend: React 19, Next.js 15, Tailwind CSS, Redux Toolkit, Framer Motion
- Backend: Node.js, Express, NestJS, FastAPI, RESTful APIs, GraphQL
- Databases & Cloud: PostgreSQL, MongoDB, Redis, Docker, AWS (ECS, S3, Lambda, RDS), CI/CD (GitHub Actions)
- Testing & Tools: Jest, React Testing Library, Cypress, Git, Webpack, Postman

EXPERIENCE
Senior Software Engineer | TechPulse Solutions | 2022 - Present
- Architected and delivered high-throughput client dashboard using Next.js, TypeScript, and Tailwind CSS, reducing initial page load time by 45%.
- Designed resilient backend microservices in Node.js and PostgreSQL, supporting 500,000+ daily active users with 99.98% uptime.
- Led the migration from monolithic architecture to serverless AWS Lambda functions, decreasing cloud hosting costs by $24,000 annually.
- Mentored a cohort of 4 junior and mid-level engineers in clean code standards and automated testing.

Full-Stack Developer | Apex Software Labs | 2020 - 2022
- Built custom e-commerce web applications utilizing React, Redux, and Express, handling over $2M in annual transaction volume.
- Implemented Redis caching layers to optimize heavy database queries, cutting average API response times from 350ms to 45ms.
- Integrated Stripe, PayPal, and SendGrid webhook integrations with comprehensive error recovery and idempotency checks.

EDUCATION
Bachelor of Science in Computer Science | University of California, Berkeley | 2016 - 2020

PROJECTS
- DevPulse AI (github.com/alexchen-dev/devpulse): An open-source AI developer workflow companion built with Next.js, Tailwind, and OpenAI API. (1,200+ GitHub Stars)
- Distributed Task Runner: Go & Redis based distributed task orchestration engine.`,
    jobDescription: `Position: Senior Full-Stack Engineer
Company: CloudScale Technologies
Location: Remote (US)

About the Role:
We are seeking an experienced Senior Full Stack Engineer to lead the development of our next-generation cloud infrastructure platform. You will collaborate closely with product managers and designers to build high-performance, user-centric web applications and scalable backend APIs.

Key Responsibilities:
- Build responsive, modern frontend interfaces using Next.js, React, and TypeScript.
- Design and maintain robust REST and GraphQL APIs using Node.js and PostgreSQL.
- Optimize application speed, scalability, and security across the full technology stack.
- Collaborate with cloud DevOps teams to deploy containerized services on AWS and Kubernetes.
- Drive engineering best practices, conduct code reviews, and mentor team members.

Requirements:
- 4+ years of professional software engineering experience.
- Deep proficiency with modern TypeScript, React, Next.js, and Node.js.
- Strong knowledge of relational databases (PostgreSQL preferred) and caching strategies (Redis).
- Experience with cloud platforms (AWS/GCP), CI/CD pipelines, and automated testing frameworks.
- Excellent communication skills and passion for building clean, user-focused software.`
  },
  {
    id: 'product-designer',
    role: 'Product Designer (UI/UX)',
    category: 'Design',
    resume: `Maya Lin
New York, NY | maya.lin@example.com | (555) 789-0123 | mayalin.design | linkedin.com/in/mayalindesign

SUMMARY
Creative and detail-oriented Lead Product Designer with 6 years of experience crafting intuitive digital experiences, design systems, and mobile/web applications. Proven history of increasing product onboarding conversion by 35% through user-centered research, rapid prototyping, and cross-functional leadership.

CORE COMPETENCIES
- UX/UI Design: Wireframing, User Flows, High-Fidelity Mockups, Design Systems, Responsive Web & Mobile Design
- Research & Strategy: User Interviews, Usability Testing, A/B Testing, Competitive Benchmarking, Persona Development
- Tools: Figma, FigJam, Adobe Creative Suite, Sketch, Principle, Miro, Webflow, HTML/CSS basics

PROFESSIONAL EXPERIENCE
Lead Product Designer | FinTech Next | 2022 - Present
- Spearheaded the end-to-end redesign of the core web & mobile investment dashboard, leading to a 32% increase in daily active users (DAU).
- Established the company's multi-brand design system in Figma, improving frontend delivery speed by 40% across 5 engineering squads.
- Conducted over 60 qualitative user interviews and usability testing sessions to validate new financial planning features.

UX/UI Designer | PixelCraft Studio | 2019 - 2022
- Delivered end-to-end UI/UX designs for 12+ SaaS clients across healthcare, retail, and education sectors.
- Created interactive prototypes and micro-interactions in Figma and Principle for executive stakeholder buy-in.
- Collaborated closely with frontend developers to ensure pixel-perfect implementation and WCAG AA accessibility compliance.

EDUCATION
B.F.A. in Interaction Design | School of Visual Arts (SVA), New York | 2015 - 2019`,
    jobDescription: `Position: Senior UI/UX Product Designer
Company: Nova Growth Studio
Location: Hybrid / New York

We are looking for a Senior Product Designer to shape the user experience of our SaaS analytics platform. You will lead user research, design delightful interfaces in Figma, and scale our universal design system.

What You'll Do:
- Design intuitive user journeys, wireframes, and production-ready high-fidelity Figma components.
- Partner with product managers and engineers to discover, iterate, and deliver user-centric solutions.
- Own and evolve our cross-platform design system.
- Champion accessibility standards (WCAG 2.1) and user empathy across the organization.

Qualifications:
- 4+ years of product design experience in high-growth tech or SaaS environments.
- Mastery of Figma, interactive prototyping, and component libraries.
- Strong portfolio showcasing research methods, problem-solving, and visual execution.`
  }
];

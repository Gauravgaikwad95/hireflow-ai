/**
 * Development seed script.
 * Run: node src/utils/seedData.js
 * Clears existing data and inserts realistic demo records.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.model.js';
import Company from '../models/Company.model.js';
import Job from '../models/Job.model.js';
import Application from '../models/Application.model.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/hireflow_dev';

const COMPANIES = [
  {
    name: 'Nexus Labs',
    slug: 'nexus-labs',
    industry: 'Technology',
    size: '51-200',
    location: 'San Francisco, CA',
    website: 'https://nexuslabs.io',
    description: 'Building the next generation of developer tooling.',
    plan: 'growth',
    pipelineStages: ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offer', 'Hired'],
  },
  {
    name: 'FinBridge',
    slug: 'finbridge',
    industry: 'Fintech',
    size: '11-50',
    location: 'New York, NY',
    website: 'https://finbridge.com',
    description: 'Connecting emerging markets to global financial infrastructure.',
    plan: 'starter',
    pipelineStages: ['Applied', 'Phone Screen', 'Technical', 'Final Interview', 'Hired'],
  },
];

const JOBS_TEMPLATE = [
  {
    title: 'Senior React Developer',
    description: `## About the Role\n\nWe're looking for a Senior React Developer to join our product team. You'll be building user-facing features for our core platform, collaborating closely with design and backend engineers.\n\n## Responsibilities\n- Lead frontend architecture decisions\n- Mentor junior developers\n- Own component library and design system\n- Drive performance optimisation initiatives`,
    requirements: ['5+ years React experience', 'TypeScript proficiency', 'Experience with state management (Zustand/Redux)', 'Strong CSS/Tailwind skills'],
    skills: ['react', 'typescript', 'tailwind', 'zustand', 'vite'],
    type: 'full-time', mode: 'hybrid', location: 'San Francisco, CA / Remote',
    salaryMin: 140000, salaryMax: 180000, currency: 'USD', status: 'active',
    aiScreeningEnabled: true,
  },
  {
    title: 'Backend Engineer — Node.js',
    description: `## Role Overview\n\nJoin our infrastructure team to build scalable APIs that power millions of requests per day. You'll work with Node.js, MongoDB, Redis, and cloud-native services.\n\n## What You'll Do\n- Design and implement RESTful and GraphQL APIs\n- Optimise database queries and caching strategies\n- Contribute to microservices architecture`,
    requirements: ['3+ years Node.js', 'MongoDB / PostgreSQL experience', 'Redis caching patterns', 'AWS or GCP exposure'],
    skills: ['node.js', 'express', 'mongodb', 'redis', 'aws'],
    type: 'full-time', mode: 'remote', location: 'Remote',
    salaryMin: 120000, salaryMax: 160000, currency: 'USD', status: 'active',
    aiScreeningEnabled: true,
  },
  {
    title: 'Product Designer (UI/UX)',
    description: `## The Opportunity\n\nWe need a Product Designer who obsesses over user experience and sweats the small stuff. You'll own design from concept to pixel-perfect delivery.\n\n## Responsibilities\n- Conduct user research and usability testing\n- Create wireframes, prototypes, and high-fidelity designs\n- Build and maintain the design system`,
    requirements: ['4+ years product design experience', 'Figma expert', 'Strong portfolio showing end-to-end product work', 'Experience with design systems'],
    skills: ['figma', 'user research', 'prototyping', 'design systems'],
    type: 'full-time', mode: 'hybrid', location: 'New York, NY',
    salaryMin: 110000, salaryMax: 145000, currency: 'USD', status: 'active',
    aiScreeningEnabled: false,
  },
  {
    title: 'DevOps Engineer',
    description: `## About this Role\n\nLooking for a DevOps engineer to help us scale infrastructure, improve CI/CD pipelines, and champion reliability across all services.\n\n## You'll Work On\n- Kubernetes cluster management\n- GitHub Actions pipeline optimization\n- Monitoring with Datadog / Grafana\n- Cost optimisation on AWS`,
    requirements: ['3+ years DevOps/SRE experience', 'Kubernetes (EKS/GKE)', 'Terraform IaC', 'CI/CD pipelines'],
    skills: ['kubernetes', 'terraform', 'aws', 'docker', 'github-actions'],
    type: 'full-time', mode: 'remote', location: 'Remote',
    salaryMin: 130000, salaryMax: 165000, currency: 'USD', status: 'active',
    aiScreeningEnabled: true,
  },
  {
    title: 'Frontend Intern (React)',
    description: `## Internship Overview\n\nA 3-month paid internship for students or recent grads passionate about building great web experiences. You'll ship real code on day one.\n\n## What You'll Learn\n- React 19 and modern frontend patterns\n- Working in an agile team\n- Code review and collaboration workflows`,
    requirements: ['Basic React knowledge', 'JavaScript fundamentals', 'Some CSS experience', 'Enthusiasm and willingness to learn'],
    skills: ['react', 'javascript', 'css', 'html'],
    type: 'internship', mode: 'hybrid', location: 'San Francisco, CA',
    salaryMin: 25, salaryMax: 35, currency: 'USD', status: 'active',
    aiScreeningEnabled: true,
  },
];

const APPLICANTS = [
  { name: 'Arjun Mehta', email: 'arjun@applicant.com', coverLetter: 'I have 6 years of React experience and have led frontend teams at two startups. My expertise in TypeScript and performance optimization would be a great fit.' },
  { name: 'Sofia Ricci', email: 'sofia@applicant.com', coverLetter: 'As a full-stack engineer specializing in Node.js, I have built REST APIs handling 10M+ daily requests. I am excited about your distributed systems challenges.' },
  { name: 'Marcus Chen', email: 'marcus@applicant.com', coverLetter: 'I am a product designer with 5 years at B2B SaaS companies. My portfolio showcases how I reduced user churn by 30% through systematic UX improvements.' },
  { name: 'Priya Nair', email: 'priya@applicant.com', coverLetter: 'DevOps engineer with deep Kubernetes experience. I have managed 200-node clusters on EKS and implemented GitOps workflows that cut deployment time by 60%.' },
  { name: 'Lucas Oliveira', email: 'lucas@applicant.com', coverLetter: 'Recent computer science graduate passionate about React. I have built several open-source projects and am eager to learn from a senior engineering team.' },
  { name: 'Aisha Kamara', email: 'aisha@applicant.com', coverLetter: 'Senior frontend developer with strong TypeScript skills. Contributed to major open-source React libraries and mentored 4 junior developers at my current company.' },
];

const AI_SCORES = [
  { score: 88, summary: 'Strong candidate with extensive React and TypeScript experience. Leadership background and open-source contributions are a clear differentiator.', matchedSkills: ['react', 'typescript', 'zustand'], missingSkills: [] },
  { score: 72, summary: 'Solid Node.js background with good API design skills. Redis experience is a plus, but AWS exposure could be stronger.', matchedSkills: ['node.js', 'mongodb', 'redis'], missingSkills: ['aws'] },
  { score: 91, summary: 'Outstanding portfolio and track record of measurable UX impact. Figma expertise and design systems experience are excellent matches.', matchedSkills: ['figma', 'user research', 'design systems'], missingSkills: [] },
  { score: 65, summary: 'Good Kubernetes fundamentals. Terraform and CI/CD skills are present but could be more advanced for this senior role.', matchedSkills: ['kubernetes', 'docker'], missingSkills: ['terraform', 'github-actions'] },
  { score: 45, summary: 'Entry-level candidate with enthusiasm and basic skills. Would benefit from more project experience before taking on production work independently.', matchedSkills: ['react', 'javascript'], missingSkills: ['typescript', 'testing'] },
  { score: 82, summary: 'Well-rounded senior frontend developer. TypeScript depth is impressive. Open-source contributions demonstrate ability to work at scale.', matchedSkills: ['react', 'typescript'], missingSkills: ['tailwind'] },
];

const STAGES = ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offer'];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Company.deleteMany({}),
    Job.deleteMany({}),
    Application.deleteMany({}),
  ]);
  console.log('🗑  Cleared existing data');

  const passwordHash = await bcrypt.hash('Demo@1234', 12);

  // Create companies
  const companies = await Company.insertMany(COMPANIES);
  console.log(`🏢 Created ${companies.length} companies`);

  // Create admin + recruiter per company
  const adminUser = await User.create({
    name: 'Admin User', email: 'admin@demo.com',
    passwordHash, role: 'company_admin',
    company: companies[0]._id, isVerified: true,
  });
  const recruiterUser = await User.create({
    name: 'Rachel Recruiter', email: 'recruiter@demo.com',
    passwordHash, role: 'recruiter',
    company: companies[0]._id, isVerified: true,
  });
  const interviewerUser = await User.create({
    name: 'Ivan Interviewer', email: 'interviewer@demo.com',
    passwordHash, role: 'interviewer',
    company: companies[0]._id, isVerified: true,
  });
  console.log('👤 Created staff users');

  // Create jobs
  const jobs = await Job.insertMany(
    JOBS_TEMPLATE.map((j) => ({
      ...j,
      company: companies[0]._id,
      postedBy: adminUser._id,
      views: Math.floor(Math.random() * 200) + 20,
      applicationCount: 0,
    }))
  );
  console.log(`💼 Created ${jobs.length} jobs`);

  // Create applicant users and applications
  for (let i = 0; i < APPLICANTS.length; i++) {
    const applicantData = APPLICANTS[i];
    const aiData = AI_SCORES[i];
    const job = jobs[i % jobs.length];
    const stage = STAGES[Math.floor(Math.random() * STAGES.length)];

    const applicant = await User.create({
      name: applicantData.name,
      email: applicantData.email,
      passwordHash,
      role: 'applicant',
      isVerified: true,
    });

    await Application.create({
      job: job._id,
      applicant: applicant._id,
      company: companies[0]._id,
      resume: {
        url: 'https://res.cloudinary.com/demo/raw/upload/sample.pdf',
        publicId: `hireflow/resumes/sample_${i}`,
        originalName: `${applicantData.name.toLowerCase().replace(' ', '_')}_resume.pdf`,
      },
      coverLetter: applicantData.coverLetter,
      linkedinUrl: `https://linkedin.com/in/${applicantData.name.toLowerCase().replace(' ', '-')}`,
      currentStage: stage,
      status: stage.toLowerCase() === 'hired' ? 'hired' : 'screening',
      aiScore: aiData.score,
      aiSummary: aiData.summary,
      aiSkillsMatch: aiData.matchedSkills,
      aiMissingSkills: aiData.missingSkills,
      aiScreenedAt: new Date(),
      appliedAt: new Date(Date.now() - Math.random() * 30 * 86400000),
      timeline: [
        { stage: 'Applied', movedBy: applicant._id, timestamp: new Date(Date.now() - 25 * 86400000) },
        { stage, movedBy: recruiterUser._id, timestamp: new Date() },
      ],
    });

    await Job.findByIdAndUpdate(job._id, { $inc: { applicationCount: 1 } });
  }

  console.log(`📋 Created ${APPLICANTS.length} applicants and applications`);

  // Also create a plain applicant account for demo
  await User.create({
    name: 'Demo Applicant', email: 'applicant@demo.com',
    passwordHash, role: 'applicant', isVerified: true,
  });

  console.log('\n🎉 Seed complete!');
  console.log('─────────────────────────────────');
  console.log('Demo credentials:');
  console.log('  Company Admin : admin@demo.com      / Demo@1234');
  console.log('  Recruiter     : recruiter@demo.com  / Demo@1234');
  console.log('  Interviewer   : interviewer@demo.com/ Demo@1234');
  console.log('  Applicant     : applicant@demo.com  / Demo@1234');
  console.log('─────────────────────────────────');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});

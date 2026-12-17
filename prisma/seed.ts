import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();
import { hash } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "../lib/generated/prisma";
import { normalizeReviewMonth } from "../lib/utils/dates";

const connectionString =
  process.env.DATABASE_URL || process.env.DIRECT_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL (or DIRECT_URL) must be set before seeding. Copy .env.example to .env.local and fill in your Supabase credentials."
  );
}

const adapter = new PrismaPg({
  connectionString,
  ssl:
    connectionString.includes("supabase.com") ||
    connectionString.includes("pooler.supabase")
      ? { rejectUnauthorized: false }
      : undefined,
});

const prisma = new PrismaClient({ adapter });

const EMPLOYEES: Array<{
  name: string;
  email: string;
  department: string;
}> = [
  { name: "Aisha Rahman", email: "employee1@crystal.com", department: "Engineering" },
  { name: "Ben Carter", email: "employee2@crystal.com", department: "Engineering" },
  { name: "Chloe Nguyen", email: "employee3@crystal.com", department: "Engineering" },
  { name: "Daniel Okonkwo", email: "employee4@crystal.com", department: "Engineering" },
  { name: "Elena Petrova", email: "employee5@crystal.com", department: "Product" },
  { name: "Farid Hassan", email: "employee6@crystal.com", department: "Product" },
  { name: "Grace Kim", email: "employee7@crystal.com", department: "Product" },
  { name: "Hiro Tanaka", email: "employee8@crystal.com", department: "Design" },
  { name: "Isabel Morales", email: "employee9@crystal.com", department: "Design" },
  { name: "Jamal Wright", email: "employee10@crystal.com", department: "Design" },
  { name: "Kavya Iyer", email: "employee11@crystal.com", department: "Marketing" },
  { name: "Liam O'Brien", email: "employee12@crystal.com", department: "Marketing" },
  { name: "Maya Singh", email: "employee13@crystal.com", department: "Marketing" },
  { name: "Noah Berg", email: "employee14@crystal.com", department: "Operations" },
  { name: "Olivia Chen", email: "employee15@crystal.com", department: "Operations" },
  { name: "Priya Desai", email: "employee16@crystal.com", department: "Operations" },
  { name: "Quinn Patel", email: "employee17@crystal.com", department: "Human Resources" },
  { name: "Rosa Alvarez", email: "employee18@crystal.com", department: "Human Resources" },
  { name: "Samir Khalil", email: "employee19@crystal.com", department: "Engineering" },
  { name: "Tina Brooks", email: "employee20@crystal.com", department: "Product" },
];

type SampleReview = {
  employeeEmail: string;
  monthsAgo: number;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  comment: string;
};

/** Demo historical reviews so dashboards and growth summaries work immediately. */
const SAMPLE_REVIEWS: SampleReview[] = [
  {
    employeeEmail: "employee1@crystal.com",
    monthsAgo: 3,
    outputQuality: 3,
    attendance: 4,
    teamwork: 2,
    comment:
      "Aisha delivers solid technical work but needs to collaborate more actively in stand-ups and design reviews. Attendance has been reliable.",
  },
  {
    employeeEmail: "employee1@crystal.com",
    monthsAgo: 2,
    outputQuality: 4,
    attendance: 4,
    teamwork: 3,
    comment:
      "Output quality improved this month with cleaner PRs. Teamwork is improving — she volunteered to pair with a teammate on an integration bug.",
  },
  {
    employeeEmail: "employee1@crystal.com",
    monthsAgo: 1,
    outputQuality: 4,
    attendance: 5,
    teamwork: 3,
    comment:
      "Consistent delivery and excellent attendance. Continue building facilitation skills in team discussions so teamwork rises further.",
  },
  {
    employeeEmail: "employee2@crystal.com",
    monthsAgo: 2,
    outputQuality: 5,
    attendance: 5,
    teamwork: 4,
    comment:
      "Ben produced excellent feature work and mentored a junior engineer. Attendance was perfect and collaboration was strong.",
  },
  {
    employeeEmail: "employee2@crystal.com",
    monthsAgo: 1,
    outputQuality: 5,
    attendance: 4,
    teamwork: 5,
    comment:
      "Outstanding output and leadership in cross-team syncs. One late arrival noted; otherwise a model teammate.",
  },
  {
    employeeEmail: "employee5@crystal.com",
    monthsAgo: 2,
    outputQuality: 4,
    attendance: 3,
    teamwork: 4,
    comment:
      "Elena shipped a clear PRD and aligned stakeholders well. Attendance dipped due to two unplanned absences — please flag schedule conflicts earlier.",
  },
  {
    employeeEmail: "employee5@crystal.com",
    monthsAgo: 1,
    outputQuality: 4,
    attendance: 4,
    teamwork: 4,
    comment:
      "Strong product thinking and improved attendance. Keep documenting decision rationale for the wider team.",
  },
  {
    employeeEmail: "employee8@crystal.com",
    monthsAgo: 1,
    outputQuality: 5,
    attendance: 5,
    teamwork: 4,
    comment:
      "Hiro delivered polished UI explorations and partnered effectively with engineering. Excellent month overall.",
  },
  {
    employeeEmail: "employee11@crystal.com",
    monthsAgo: 2,
    outputQuality: 3,
    attendance: 4,
    teamwork: 3,
    comment:
      "Campaign drafts met deadlines but needed more specificity in messaging. Reliable attendance; collaborate earlier with design on assets.",
  },
  {
    employeeEmail: "employee11@crystal.com",
    monthsAgo: 1,
    outputQuality: 4,
    attendance: 4,
    teamwork: 4,
    comment:
      "Clearer campaign briefs and better cross-functional coordination this month. Maintain this standard.",
  },
];

async function upsertUser(params: {
  name: string;
  email: string;
  role: Role;
  department: string | null;
  passwordHash: string;
}) {
  return prisma.user.upsert({
    where: { email: params.email },
    // Do not overwrite passwordHash on re-seed
    update: {
      name: params.name,
      role: params.role,
      department: params.department,
    },
    create: {
      name: params.name,
      email: params.email,
      role: params.role,
      department: params.department,
      passwordHash: params.passwordHash,
    },
  });
}

async function main() {
  console.log("Seeding Crystal Group demo data...");

  const managerHash = await hash("manager123", 12);
  const employeeHash = await hash("employee123", 12);

  const manager = await upsertUser({
    name: "Crystal Manager",
    email: "manager@crystal.com",
    role: Role.MANAGER,
    department: "Leadership",
    passwordHash: managerHash,
  });

  console.log(`Manager ready: ${manager.email}`);

  const employees = [];
  for (const emp of EMPLOYEES) {
    const user = await upsertUser({
      name: emp.name,
      email: emp.email,
      role: Role.EMPLOYEE,
      department: emp.department,
      passwordHash: employeeHash,
    });
    employees.push(user);
  }

  console.log(`Employees ready: ${employees.length}`);

  const employeeByEmail = new Map(employees.map((e) => [e.email, e]));
  const now = new Date();

  let reviewCount = 0;
  for (const sample of SAMPLE_REVIEWS) {
    const employee = employeeByEmail.get(sample.employeeEmail);
    if (!employee) continue;

    const monthDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - sample.monthsAgo, 1)
    );
    const reviewMonth = normalizeReviewMonth(monthDate);

    const existing = await prisma.review.findUnique({
      where: {
        employeeId_reviewMonth: {
          employeeId: employee.id,
          reviewMonth,
        },
      },
    });

    if (existing) continue;

    await prisma.review.create({
      data: {
        employeeId: employee.id,
        managerId: manager.id,
        reviewMonth,
        outputQuality: sample.outputQuality,
        attendance: sample.attendance,
        teamwork: sample.teamwork,
        comment: sample.comment,
      },
    });
    reviewCount += 1;
  }

  console.log(`Sample reviews created: ${reviewCount} (skipped existing)`);
  console.log("Seed complete.");
  console.log("");
  console.log("Demo accounts (assignment prototype only):");
  console.log("  Manager  — manager@crystal.com / manager123");
  console.log("  Employee — employee1@crystal.com / employee123  ( … employee20@crystal.com )");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

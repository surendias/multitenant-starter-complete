import "dotenv/config";
import { prisma } from "../prisma";
import { hashPassword } from "../utils/password";

async function main() {
  const org = await prisma.organization.upsert({
    where: { slug: "acme" },
    update: {},
    create: { name: "Acme Inc", slug: "acme" },
  });
  const passwordHash = await hashPassword("SuperSecret123!");
  const user = await prisma.user.upsert({
    where: { email: "admin@acme.test" },
    update: {},
    create: { email: "admin@acme.test", username: "superadmin", passwordHash, isSuperAdmin: true },
  });
  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: user.id, organizationId: org.id } },
    update: { role: "ORG_ADMIN" },
    create: { userId: user.id, organizationId: org.id, role: "ORG_ADMIN" },
  });
  console.log({ org, user });
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

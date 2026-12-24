import { PrismaClient } from "../src/generated/prisma";
import { foundationContent } from "./foundation-content";

const db = new PrismaClient();
async function refresh() {
  await db.$transaction(async tx => {
    for (const { type, slug, previous, body, excerpt, coverImage } of foundationContent) {
      const result = await tx.contentItem.updateMany({
        where: { slug, type, body: previous, status: "published" },
        data: { body, excerpt, ...(coverImage ? { coverImage } : {}) },
      });
      console.log(slug, result.count ? "updated" : "already updated or edited, skipped");
    }
    // Only clear seed attribution. Leave other authors and edit dates untouched.
    const demo = await tx.staffUser.findFirst({ where: { email: "content@jsyxi.local", name: "Chris Content" } });
    if (demo) {
      const changed = await tx.$executeRaw`UPDATE "ContentItem" SET "authorStaffId" = NULL WHERE "authorStaffId" = ${demo.id} AND "type" = 'blog' AND "status" = 'published'`;
      console.log("Demo bylines cleared", changed);
    }
  });
}

refresh().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => db.$disconnect());

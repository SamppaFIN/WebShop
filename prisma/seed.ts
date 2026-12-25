import { PrismaClient } from "../src/generated/prisma/index.js"
import { products } from "../src/data/products"

const SITE_URL = "https://samppafin.github.io/WebShop"

const prisma = new PrismaClient()

async function main() {
  console.log("Seeding WebShop products...")

  for (const { id, title, description, price, category, imageUrl, available, inventoryCount, tags, createdAt } of products) {
    await prisma.product.create({
      data: { id, title, description, price, category, imageUrl: `${SITE_URL}${imageUrl}`, available, inventoryCount, tags, createdAt },
    })
    console.log(`  ✅ ${title}`)
  }

  console.log(`\nSeeded ${products.length} products.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

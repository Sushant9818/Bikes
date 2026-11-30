const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function test() {
  try {
    const offers = await prisma.offer.findMany()
    console.log('Offers in DB:', JSON.stringify(offers, null, 2))
    
    const now = new Date()
    console.log('\nCurrent date:', now)
    
    const activeOffers = await prisma.offer.findMany({
      where: {
        AND: [
          { startDate: { lte: now } },
          { endDate: { gte: now } }
        ]
      }
    })
    console.log('Active offers:', JSON.stringify(activeOffers, null, 2))
  } catch (err) {
    console.error('Error:', err.message)
  } finally {
    await prisma.$disconnect()
  }
}

test()

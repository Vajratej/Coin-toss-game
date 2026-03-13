
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    const email = 'vayyurulk@gmail.com'
    try {
        const deletedUser = await prisma.user.delete({
            where: { email },
        })
        console.log(`Deleted user: ${deletedUser.email}`)
    } catch (e) {
        if (e.code === 'P2025') {
            console.log('User not found, nothing to delete.')
        } else {
            console.error(e)
        }
    }
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

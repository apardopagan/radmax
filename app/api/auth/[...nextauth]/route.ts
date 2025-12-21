import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

const handler = NextAuth({
  session: { strategy: "jwt" },
  pages: {
    signIn: '/login',
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        // 1. Fetch User AND their Company info (to get the specialty)
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { company: true } 
        })

        if (!user) return null

        const isValid = await bcrypt.compare(credentials.password, user.password)
        if (!isValid) return null

        // 2. Return user data + company specialty
        return { 
          id: user.id, 
          name: user.name, 
          email: user.email, 
          role: user.role,
          // If the user has a company, use its specialty. Otherwise default to Radiology.
          specialty: user.company?.specialty || "Radiology" 
        }
      }
    })
  ],
  callbacks: {
    // 1. Add specialty to the JWT token
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.specialty = (user as any).specialty
      }
      return token
    },
    // 2. Add specialty to the client Session
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        // @ts-ignore
        session.user.specialty = token.specialty as string
      }
      return session
    }
  }
})

export { handler as GET, handler as POST }
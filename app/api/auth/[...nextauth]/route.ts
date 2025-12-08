import NextAuth, { NextAuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import { prisma } from "@/lib/prisma"

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: { params: { prompt: "consent", access_type: "offline", response_type: "code" } },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt", // JWT-based session
  },
  callbacks: {
    async jwt({ token, user, account }) {
      // user is only defined on first sign in
      if (user) {
        token.id = user.id      // Prisma user ID
        token.accessToken = account?.access_token || null
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        const sessionUser = session.user as (typeof session.user & { id?: string });
        sessionUser.id = token.id as string
        const accessToken = (token as { accessToken?: string | null }).accessToken ?? null
        ;(session as { accessToken?: string | null }).accessToken = accessToken
      }
      return session
    },
  },
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }

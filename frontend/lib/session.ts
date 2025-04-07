import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

interface SessionContent {
  id?: number;
  role?: string;
}

export default async function getSession() {
  const cookieStore = await cookies();

  console.log("cookieStore", cookieStore);
  console.log("cookieStore.get('delicious-karrot')", cookieStore.get("delicious-karrot"));
  console.log("cookieStore", process.env.NEXT_PUBLIC_COOKIE_PASSWORD);

  return getIronSession<SessionContent>(cookieStore, {
    cookieName: "delicious-karrot",
    password: process.env.NEXT_PUBLIC_COOKIE_PASSWORD!,
  });
}

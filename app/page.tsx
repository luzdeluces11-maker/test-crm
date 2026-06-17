import { redirect } from "next/navigation";

export default function Home() {
  // La pantalla de inicio de la app es el Dashboard.
  redirect("/dashboard");
}

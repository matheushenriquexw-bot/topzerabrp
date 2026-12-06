import { createFileRoute } from "@tanstack/react-router";
import { AuthCard } from "@/components/topzera/AuthCard";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/auth/")({ head: () => pageHead("Autorizar Discord", "Entre no Topzera com sua conta Discord."), component: () => <AuthCard mode="login" /> });

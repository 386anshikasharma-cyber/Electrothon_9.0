import type { Metadata } from "next";
import MainPage from "@/components/MainPage/MainPage";

export const metadata: Metadata = { title: "Electrothon 9.0 | Kintsugi of Paragons", description: "Electrothon, the hackathon by SPEC at NIT Hamirpur." };

export default function Home() { return <MainPage />; }

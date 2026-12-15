import MainPage from "@/components/MainPage/MainPage";
import EventsGallery from "@/components/Gallery/EventsGallery";
import AssortedPrizes from "@/components/assortedprizes/AssortedPrizes";

export const metadata = { title: "Electrothon 9.0 | Kintsugi of Paragons", description: "Electrothon, the hackathon by SPEC at NIT Hamirpur." };

export default function Home() { return <>
<MainPage />
<EventsGallery />
<AssortedPrizes />
</>; 
}

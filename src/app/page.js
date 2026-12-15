"use client";
import MainPage from "@/components/MainPage/MainPage";
import EventsGallery from "@/components/Gallery/EventsGallery";
import Sponsors from "@/components/Sponsors/Sponsors";
import RunOfShow from "@/components/Timeline/RunOfShow";
//import AssortedPrizes from "@/components/assortedprizes/AssortedPrizes";



export default function Home() { return <>
<MainPage />
<EventsGallery />
<Sponsors />
<RunOfShow />
</>; 
}

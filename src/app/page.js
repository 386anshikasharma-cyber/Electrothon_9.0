"use client";
import MainPage from "@/components/MainPage/MainPage";
import EventsGallery from "@/components/Gallery/EventsGallery";
import Sponsers from "@/components/Sponsers/Sponsers";
import RunOfShow from "@/components/Timeline/RunOfShow";
//import AssortedPrizes from "@/components/assortedprizes/AssortedPrizes";


export default function Home() { return <>
<MainPage />
<EventsGallery />
<Sponsers/>
<RunOfShow />
</>; 
}

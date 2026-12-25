import { mount } from "svelte";
import KamonCrest from "./KamonCrest.svelte";

mount(KamonCrest, { target: document.getElementById("app"), props: { id: "mitsuba-aoi", label: "Three hollyhock leaves" } });

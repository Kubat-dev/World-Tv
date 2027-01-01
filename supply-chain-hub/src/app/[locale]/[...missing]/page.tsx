import { notFound } from "next/navigation";

/** Unknown addresses get the translated not-found page instead of the framework's. */
export default function Missing(): never { notFound(); }

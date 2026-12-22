import TurfExplorer from "@/components/turf/TurfExplorer";

export default function TurfsPage() {
  return (
    <>
      <h1>Find a turf</h1>
      <p className="muted">Filter by city, sport and price. Results update as you type.</p>
      <TurfExplorer />
    </>
  );
}

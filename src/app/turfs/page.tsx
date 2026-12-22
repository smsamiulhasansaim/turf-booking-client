import TurfExplorer from "@/components/turf/TurfExplorer";

export default function TurfsPage() {
  return (
    <>
      <div className="page-head">
        <span className="eyebrow dark">All grounds</span>
        <h1>Find a turf</h1>
        <p>Filter by city, surface and price. Results update as you type — pick a ground to see live slots.</p>
      </div>
      <TurfExplorer />
    </>
  );
}

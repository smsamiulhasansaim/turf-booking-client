"use client";
import dynamic from "next/dynamic";
const TurfScene = dynamic(() => import("./TurfScene"), { ssr: false, loading: () => <div className="turf-scene turf-scene-loading">Loading 3D turf…</div> });
export default function TurfSceneClient() { return <TurfScene />; }

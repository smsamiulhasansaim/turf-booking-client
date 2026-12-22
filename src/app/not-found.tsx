import Link from "next/link";
import { Empty } from "@/components/ui/States";

export default function NotFound() {
  return <Empty title="Page not found" hint="The page you are looking for does not exist."
    action={<Link className="btn btn-primary" href="/">Go home</Link>} />;
}

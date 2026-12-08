import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap narrow">
      <h1 className="page-title">Nahi. That page isn&apos;t here.</h1>
      <p><Link href="/browse" className="btn">Browse all titles</Link></p>
    </div>
  );
}

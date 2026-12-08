import fs from "node:fs/promises";
import path from "node:path";

export const metadata = { title: "Source code" };

export default async function Source() {
  const readme = await fs.readFile(path.join(process.cwd(), "README.md"), "utf8").catch(() => "");
  return (
    <div className="wrap narrow">
      <h1 className="page-title">Source code</h1>
      <p>The full source is MIT licensed. <a className="btn" href="/sahinahi-source.zip" download>Download the source ZIP</a></p>
      <h2 className="sub">README</h2>
      <pre className="readme">{readme}</pre>
    </div>
  );
}

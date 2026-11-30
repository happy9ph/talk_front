import Link from "next/link";

export default function NotFound() {
  return <div className="container detail"><h1>404</h1><p><Link href="/" className="btn">Talk The Talk</Link></p></div>;
}

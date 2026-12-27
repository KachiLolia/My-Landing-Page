import Link from 'next/link';
import { Window } from '@/components/Window';

export default function NotFound() {
  return (
    <main className="desk grid min-h-dvh place-items-center p-4">
      <Window title="error.exe" className="w-full max-w-sm">
        <h1 className="big-title text-3xl">404</h1>
        <p>File not found. The cat may have pushed it off the desk.</p>
        <Link href="/" className="btn">back to the desktop</Link>
      </Window>
    </main>
  );
}

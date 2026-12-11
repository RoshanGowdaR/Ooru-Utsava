import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md space-y-4">
        <Compass className="w-16 h-16 text-primary/40 mx-auto animate-spin duration-1000" />
        <h1 className="font-headline font-extrabold text-4xl text-on-surface">404</h1>
        <h2 className="font-headline font-bold text-lg text-on-surface">Page Not Found in Hassan</h2>
        <p className="text-xs text-on-surface-variant leading-relaxed">
          The event, festival, or ward page you are looking for might have concluded or moved.
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-2.5 bg-primary text-white text-xs font-bold rounded-pill shadow hover:bg-primary-container transition"
        >
          Return to Hassan Home
        </Link>
      </div>
    </div>
  );
}

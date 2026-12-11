import React, { useState } from 'react';
import { X, Copy, Check, MessageCircle, Share2 } from 'lucide-react';

export default function ShareModal({ event, isOpen, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const url = window.location.href;
  const shareText = `Check out "${event?.title}" happening in Hassan! View details on Ooru Utsava: ${url}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-card max-w-md w-full p-6 shadow-2xl border border-outline-variant/30 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-low transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-secondary-container/40 text-secondary rounded-full flex items-center justify-center mx-auto mb-3">
            <Share2 className="w-6 h-6" />
          </div>
          <h3 className="font-headline font-bold text-lg text-on-surface">Share This Event</h3>
          <p className="text-xs text-on-surface-variant mt-1">Spread the word to fellow Hassan citizens</p>
        </div>

        <div className="space-y-4">
          {/* WhatsApp Button */}
          <button
            onClick={handleWhatsApp}
            className="w-full flex items-center justify-center gap-2 py-3 bg-[#25D366] text-white text-xs font-bold rounded-pill hover:bg-[#20bd5a] transition shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Share via WhatsApp</span>
          </button>

          {/* Copy Link Input */}
          <div className="flex items-center gap-2 p-1.5 border border-outline-variant/60 rounded-pill bg-surface-low">
            <input
              type="text"
              readOnly
              value={url}
              className="w-full px-3 text-xs bg-transparent border-none text-on-surface-variant focus:outline-none truncate"
            />
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-4 py-2 bg-primary text-white text-xs font-bold rounded-pill hover:bg-primary-container transition flex-shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

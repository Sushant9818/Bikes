'use client';

import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Clock, MapPin, Copy, Check } from 'lucide-react';

interface PickupInfoProps {
  pickupCode: string | null;
  pickupLocation: string | null;
  estimatedPickupTime: string | null;
}

export default function PickupInfo({
  pickupCode,
  pickupLocation,
  estimatedPickupTime,
}: PickupInfoProps) {
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (pickupCode && qrCanvasRef.current) {
      QRCode.toCanvas(
        qrCanvasRef.current,
        pickupCode,
        {
          width: 200,
          margin: 1,
          color: {
            dark: '#000000',
            light: '#ffffff',
          },
        },
        (error) => {
          if (error) console.error('QR Code generation error:', error);
        }
      );
    }
  }, [pickupCode]);

  const handleCopyCode = () => {
    if (pickupCode) {
      navigator.clipboard.writeText(pickupCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!pickupCode) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-6">Pickup Information</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* QR Code Section */}
        <div className="flex flex-col items-center">
          <div className="mb-4">
            <canvas
              ref={qrCanvasRef}
              className="w-48 h-48 bg-white dark:bg-zinc-800 p-2 rounded-lg border border-zinc-200 dark:border-zinc-700"
            />
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 text-center">
            Show this QR code at pickup
          </p>
        </div>

        {/* Pickup Details Section */}
        <div className="space-y-6">
          {/* Pickup Code */}
          <div>
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 block mb-2">
              Pickup Code
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg p-3">
                <code className="text-base font-mono text-zinc-900 dark:text-white tracking-wider">
                  {pickupCode}
                </code>
              </div>
              <button
                onClick={handleCopyCode}
                className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
                title="Copy pickup code"
              >
                {copied ? (
                  <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
                ) : (
                  <Copy className="h-5 w-5 text-zinc-600 dark:text-zinc-300" />
                )}
              </button>
            </div>
          </div>

          {/* Pickup Location */}
          {pickupLocation && (
            <div>
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4" />
                Store Address
              </label>
              <p className="text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg p-3">
                {pickupLocation}
              </p>
            </div>
          )}

          {/* Estimated Time */}
          {estimatedPickupTime && (
            <div>
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4" />
                Estimated Pickup Time
              </label>
              <p className="text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg p-3">
                {new Date(estimatedPickupTime).toLocaleString('en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                })}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

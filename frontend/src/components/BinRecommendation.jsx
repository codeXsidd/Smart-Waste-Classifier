import React from 'react';
import { Trash2, Recycle, AlertTriangle, CheckCircle2, ExternalLink } from 'lucide-react';
import MapLocator from './MapLocator';

// Classes that require special drop-off, not just curbside bins
const NEEDS_DROPOFF = ['battery', 'brown-glass', 'green-glass', 'white-glass', 'metal', 'clothes', 'shoes'];

export default function BinRecommendation({ result }) {
  if (!result || result.class === 'unknown') return null;

  const { class: predictedClass, bin, disposal, recyclable } = result;

  const needsDropoff = NEEDS_DROPOFF.includes(predictedClass);

  const googleMapsQuery = encodeURIComponent(`${predictedClass} recycling drop-off near me`);
  const googleMapsUrl = `https://www.google.com/maps/search/${googleMapsQuery}`;

  const getBinColor = (binName) => {
    const lower = binName.toLowerCase();
    if (lower.includes('plastic') || lower.includes('dry')) return 'bg-blue-50 border-blue-200 text-blue-800';
    if (lower.includes('glass')) return 'bg-emerald-50 border-emerald-200 text-emerald-800';
    if (lower.includes('paper')) return 'bg-yellow-50 border-yellow-200 text-yellow-800';
    if (lower.includes('wet') || lower.includes('compost')) return 'bg-green-50 border-green-200 text-green-800';
    if (lower.includes('metal')) return 'bg-gray-100 border-gray-300 text-gray-800';
    if (lower.includes('e-waste') || lower.includes('hazardous')) return 'bg-red-50 border-red-200 text-red-800';
    if (lower.includes('textile') || lower.includes('donation')) return 'bg-purple-50 border-purple-200 text-purple-800';
    return 'bg-gray-50 border-gray-200 text-gray-800';
  };

  const getBinIcon = (binName) => {
    const lower = binName.toLowerCase();
    if (lower.includes('e-waste') || lower.includes('hazardous')) return <AlertTriangle className="w-8 h-8" />;
    if (recyclable) return <Recycle className="w-8 h-8" />;
    return <Trash2 className="w-8 h-8" />;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 w-full">
      <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Disposal Guide</h2>

      <div className={`rounded-xl border p-5 flex items-start gap-4 mb-6 ${getBinColor(bin)}`}>
        <div className="mt-1 opacity-80">
          {getBinIcon(bin)}
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider opacity-80 mb-1">Recommended Bin</p>
          <p className="text-2xl font-black">{bin}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5">
            {recyclable ? (
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
            )}
          </div>
          <div>
            <p className="font-semibold text-gray-800">{recyclable ? 'Recyclable' : 'Not Recyclable'}</p>
            <p className="text-sm text-gray-600">
              {recyclable
                ? 'This item can be processed and reused. Please ensure it is sorted correctly.'
                : 'This item goes to landfill or requires special disposal. Do not mix with recyclables.'}
            </p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
          <p className="text-sm font-bold text-gray-700 mb-1">Instructions</p>
          <p className="text-gray-600">{disposal}</p>
        </div>
      </div>

      {/* Map Section for items needing special drop-off */}
      {needsDropoff && (
        <div className="mt-6 border-t pt-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-base font-bold text-gray-800">📍 Find Nearest Drop-off Center</h3>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-blue-600 hover:underline"
            >
              Open Google Maps <ExternalLink size={12} />
            </a>
          </div>
          <p className="text-xs text-gray-400 mb-3">
            This item requires a specialized drop-off point. Nearby recycling centers from OpenStreetMap are shown below.
          </p>
          <MapLocator materialName={predictedClass} />
        </div>
      )}
    </div>
  );
}

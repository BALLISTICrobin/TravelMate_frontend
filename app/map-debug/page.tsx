"use client"

export default function MapDebugPage() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Map Debug Information</h1>
      
      <div className="space-y-4">
        <div className="p-4 bg-gray-100 rounded">
          <h2 className="font-semibold">API Key Status</h2>
          <p>Key available: {apiKey ? 'Yes' : 'No'}</p>
          <p>Key length: {apiKey?.length || 0}</p>
          <p>Key preview: {apiKey ? `${apiKey.substring(0, 10)}...` : 'Not found'}</p>
        </div>

        <div className="p-4 bg-gray-100 rounded">
          <h2 className="font-semibold">Environment Variables</h2>
          <pre className="text-sm">
            {JSON.stringify({
              NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? 'SET' : 'NOT SET',
              NEXT_PUBLIC_GEOAPIFY_API_KEY: process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY ? 'SET' : 'NOT SET',
            }, null, 2)}
          </pre>
        </div>

        <div className="p-4 bg-gray-100 rounded">
          <h2 className="font-semibold">Direct Google Maps Test</h2>
          <div id="test-map" className="w-full h-96 bg-gray-200 rounded mt-2"></div>
        </div>
      </div>

      <script
        dangerouslySetInnerHTML={{
          __html: `
            console.log('Debug page loaded');
            console.log('API Key from env:', '${apiKey}');
            
            window.initTestMap = function() {
              console.log('Google Maps loaded successfully');
              const map = new google.maps.Map(document.getElementById('test-map'), {
                zoom: 8,
                center: { lat: 46.8182, lng: 8.2275 }
              });
              
              new google.maps.Marker({
                position: { lat: 47.04619, lng: 8.309397 },
                map: map,
                title: 'Lucerne'
              });
            };
            
            if (typeof google === 'undefined') {
              const script = document.createElement('script');
              script.src = 'https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initTestMap';
              script.async = true;
              script.onerror = function() {
                console.error('Failed to load Google Maps script');
                document.getElementById('test-map').innerHTML = '<div class="flex items-center justify-center h-full text-red-600">Failed to load Google Maps</div>';
              };
              document.head.appendChild(script);
            } else {
              initTestMap();
            }
          `
        }}
      />
    </div>
  )
}

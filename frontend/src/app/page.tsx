"use client";
import { useState } from 'react';

type SearchResult = {
  text: string;
  score: number;
  html: string;
};

function ResultCard({ result }: { result: SearchResult }) {
  const [showHtml, setShowHtml] = useState(false);

  return (
    <div className="relative rounded-lg border border-gray-200 bg-white p-6 text-left shadow-md transition-shadow hover:shadow-lg">
      <div className="absolute top-4 right-4 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
        {result.score}% match
      </div>

      <p className="pr-24 text-gray-800">{result.text}</p>

      <div className="mt-4">
        <button onClick={() => setShowHtml(!showHtml)} className="text-sm font-medium text-blue-600 hover:underline">
          {showHtml ? 'Hide HTML' : '<> View HTML'}
        </button>
        {showHtml && (
          <pre className="mt-2 w-full overflow-auto rounded-md bg-gray-800 p-4 text-sm text-white">
            <code>{result.html}</code>
          </pre>
        )}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [url, setUrl] = useState('');
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setResults([]);
    setError(null);
    try {
      const response = await fetch('http://127.0.0.1:8000/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ website_url: url, search_query: query }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Something went wrong');
      }
      const data = await response.json();
      setResults(data.results);
    } catch (err: any) {
      if (err.message && (err.message.includes("Could not fetch") || err.message.includes("Could not extract"))) {
        setError("The provided URL may be invalid or inaccessible. Please check it and try again.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center bg-gray-50 pl-8 pt-2 sm:pt-4 sm:pl-24">
      <div className="w-full max-w-2xl">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800">Website Content Search</h1>
          <p className="mt-2 text-lg text-gray-600">Search through website content with precision</p>
        </div>
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-globe" viewBox="0 0 16 16">
                <path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m7.5-6.923c-.67.204-1.335.82-1.887 1.855A8 8 0 0 0 5.145 4H7.5zM4.09 4a9.3 9.3 0 0 1 .64-1.539 7 7 0 0 1 .597-.933A7.03 7.03 0 0 0 2.255 4zm-.582 3.5c.03-.877.138-1.718.312-2.5H1.674a7 7 0 0 0-.656 2.5zM4.847 5a12.5 12.5 0 0 0-.338 2.5H7.5V5zM8.5 5v2.5h2.99a12.5 12.5 0 0 0-.337-2.5zM4.51 8.5a12.5 12.5 0 0 0 .337 2.5H7.5V8.5zm3.99 0V11h2.653c.187-.765.306-1.608.338-2.5zM5.145 12q.208.58.468 1.068c.552 1.035 1.218 1.65 1.887 1.855V12zm.182 2.472a7 7 0 0 1-.597-.933A9.3 9.3 0 0 1 4.09 12H2.255a7 7 0 0 0 3.072 2.472M3.82 11a13.7 13.7 0 0 1-.312-2.5h-2.49c.062.89.291 1.733.656 2.5zm6.853 3.472A7 7 0 0 0 13.745 12H11.91a9.3 9.3 0 0 1-.64 1.539 7 7 0 0 1-.597.933M8.5 12v2.923c.67-.204 1.335-.82 1.887-1.855q.26-.487.468-1.068zm3.68-1h2.146c.365-.767.594-1.61.656-2.5h-2.49a13.7 13.7 0 0 1-.312 2.5m2.802-3.5a7 7 0 0 0-.656-2.5H12.18c.174.782.282 1.623.312 2.5zM11.27 2.461c.247.464.462.98.64 1.539h1.835a7 7 0 0 0-3.072-2.472c.218.284.418.598.597.933M10.855 4a8 8 0 0 0-.468-1.068C9.835 1.897 9.17 1.282 8.5 1.077V4z" />
              </svg>
            </div>
            <input type="url" placeholder="Enter website URL" className="w-full rounded-md border border-gray-300 p-3 pl-10 text-gray-800 shadow-sm focus:border-blue-500 focus:ring-blue-500" value={url} onChange={(e) => setUrl(e.target.value)} required />
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5 text-gray-400"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
            </div>
            <input type="text" placeholder="Enter your search query" className="w-full rounded-md border border-gray-300 p-3 pl-10 text-gray-800 shadow-sm focus:border-blue-500 focus:ring-blue-500" value={query} onChange={(e) => setQuery(e.target.value)} required />
            <button type="submit" className="absolute inset-y-0 right-0 m-1 flex items-center rounded-md bg-blue-600 px-6 text-white hover:bg-blue-700 disabled:bg-gray-400" disabled={isLoading}>{isLoading ? 'Searching...' : 'Search'}</button>
          </div>
        </form>

        <div className="mt-12">
          {isLoading && <p className="text-center text-gray-500">Loading results...</p>}
          {error && <p className="text-center text-red-500">Error: {error}</p>}
          {results.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold text-gray-800">Search Results</h2>
              {results.map((result, index) => (
                <ResultCard key={index} result={result} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
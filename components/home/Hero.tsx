export function Hero() {
  return (
    <section className="bg-slate-900 px-4 py-24 text-center text-white">
      <h1 className="text-3xl font-bold sm:text-5xl">
        Find Your Mall, Plan Your Visit
      </h1>

      <form
        action="/search"
        method="GET"
        role="search"
        className="mx-auto mt-8 flex max-w-xl gap-2"
      >
        <label htmlFor="search-input" className="sr-only">
          Ask a question about Ayala Malls
        </label>
        <input
          id="search-input"
          name="q"
          type="search"
          placeholder="Ask a full question, e.g. What are the parking guidelines at Ayala Malls Manila Bay?"
          className="w-full rounded-md px-4 py-3 text-slate-900"
        />
        <button
          type="submit"
          className="shrink-0 rounded-md bg-white px-4 py-3 font-medium text-slate-900"
        >
          Search
        </button>
      </form>

      <div className="mx-auto mt-4 flex max-w-xl flex-wrap justify-center gap-2">
        {SUGGESTION_CHIPS.map((chip) => (
          <a
            key={chip}
            href={`/search?q=${encodeURIComponent(chip)}`}
            className="rounded-full border border-white/40 px-3 py-1 text-sm"
          >
            {chip}
          </a>
        ))}
      </div>
    </section>
  );
}

const SUGGESTION_CHIPS = [
  "What time do the malls open?",
  "Where can I park at Glorietta?",
  "What events are happening this weekend?",
];

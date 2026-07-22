import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FaqListClient } from "@/components/faqs/FaqListClient";
import type { Faq } from "@/sanity/lib/queries";

const FAQS: Faq[] = [
  {
    _id: "1",
    question: "Is parking available at Glorietta?",
    answer: [{ _type: "block", children: [{ text: "Yes, basement and rooftop parking." }] }],
    topicCategory: "Parking",
    mallSlug: "glorietta",
  },
  {
    _id: "2",
    question: "What are Glorietta's weekday hours?",
    answer: [{ _type: "block", children: [{ text: "10:00 AM to 9:00 PM." }] }],
    topicCategory: "Hours",
    mallSlug: "glorietta",
  },
];

describe("FaqListClient", () => {
  it("renders all FAQs grouped by topic category", () => {
    render(<FaqListClient mallName="Glorietta" faqs={FAQS} />);
    expect(screen.getByText("Is parking available at Glorietta?")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Parking" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Hours" })).toBeInTheDocument();
  });

  it("filters by keyword across question and answer text", () => {
    render(<FaqListClient mallName="Glorietta" faqs={FAQS} />);
    fireEvent.change(screen.getByLabelText("Search FAQs"), {
      target: { value: "rooftop" },
    });
    expect(screen.getByText("Is parking available at Glorietta?")).toBeInTheDocument();
    expect(screen.queryByText("What are Glorietta's weekday hours?")).not.toBeInTheDocument();
  });

  it("shows the no-match empty state with the exact documented copy", () => {
    render(<FaqListClient mallName="Glorietta" faqs={FAQS} />);
    fireEvent.change(screen.getByLabelText("Search FAQs"), {
      target: { value: "zzznomatch" },
    });
    expect(screen.getByTestId("faqs-no-results")).toHaveTextContent(
      'No questions match that search. Try a simpler keyword like "parking" or "hours".'
    );
  });

  it("shows the no-FAQs-published empty state when the list is empty", () => {
    render(<FaqListClient mallName="Glorietta" faqs={[]} />);
    expect(screen.getByTestId("faqs-empty-state")).toBeInTheDocument();
  });
});

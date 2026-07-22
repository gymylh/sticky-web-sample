import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { InquiryForm } from "@/components/forms/InquiryForm";
import type { FieldConfig } from "@/lib/forms/fieldConfig";

const FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "message", label: "Message", type: "textarea", required: false },
];

describe("InquiryForm", () => {
  it("renders every configured field with the correct label, input type, and required state", () => {
    render(<InquiryForm fields={FIELDS} action={vi.fn()} confirmationMessage="Thanks." />);

    const fullName = screen.getByLabelText("Full name *");
    expect(fullName).toHaveAttribute("type", "text");
    expect(fullName).toBeRequired();

    const email = screen.getByLabelText("Email *");
    expect(email).toHaveAttribute("type", "email");
    expect(email).toBeRequired();

    const message = screen.getByLabelText("Message");
    expect(message.tagName).toBe("TEXTAREA");
    expect(message).not.toBeRequired();
  });

  it("renders a hidden honeypot field excluded from the tab order", () => {
    render(<InquiryForm fields={FIELDS} action={vi.fn()} confirmationMessage="Thanks." />);
    const honeypot = document.querySelector('input[name="_gotcha"]');
    expect(honeypot).not.toBeNull();
    expect(honeypot).toHaveAttribute("tabindex", "-1");
    expect(honeypot).toHaveAttribute("aria-hidden", "true");
  });

  function fillRequiredFields() {
    fireEvent.change(screen.getByLabelText("Full name *"), { target: { value: "Jane Doe" } });
    fireEvent.change(screen.getByLabelText("Email *"), { target: { value: "jane@example.com" } });
  }

  it("shows the confirmation message after a successful submit", async () => {
    const action = vi.fn().mockResolvedValue({ success: true });
    render(
      <InquiryForm fields={FIELDS} action={action} confirmationMessage="Thanks, we have your details." />
    );

    fillRequiredFields();
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByTestId("inquiry-success")).toHaveTextContent(
      "Thanks, we have your details."
    );
  });

  it("shows an inline field error after a failed submit, without unmounting the form", async () => {
    const action = vi.fn().mockResolvedValue({
      success: false,
      errors: { email: "Enter a valid email address." },
    });
    render(<InquiryForm fields={FIELDS} action={action} confirmationMessage="Thanks." />);

    fillRequiredFields();
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email *")).toBeInTheDocument();
  });

  it("shows a generic form-level error when the action returns one", async () => {
    const action = vi.fn().mockResolvedValue({
      success: false,
      errors: { _form: "Something went wrong. Please try again." },
    });
    render(<InquiryForm fields={FIELDS} action={action} confirmationMessage="Thanks." />);

    fillRequiredFields();
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(
      await screen.findByText("Something went wrong. Please try again.")
    ).toBeInTheDocument();
  });
});

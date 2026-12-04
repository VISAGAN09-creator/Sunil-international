import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const submitEnquiry = vi.hoisted(() => vi.fn());
vi.mock("@/lib/firebase", () => ({ firebaseConfigured: true, db: null }));
vi.mock("@/lib/cms", () => ({ submitEnquiry }));

import ContactSection from "@/components/ContactSection";

afterEach(() => {
  cleanup();
  submitEnquiry.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const fillValidForm = () => {
  for (const [label, value] of [
    ["Name", "A Customer"], ["Company name", "Example Manufacturing"], ["Mobile number", "+91 98765 43210"],
    ["Email address", "customer@example.com"], ["Type of cargo", "Industrial equipment"],
    ["Expected storage duration", "3 months"], ["Required warehouse space (sq. ft.)", "1200"],
  ]) fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

describe("warehouse enquiry form", () => {
  it("validates required details and mobile number before submitting", async () => {
    render(<ContactSection />);
    fireEvent.click(screen.getByRole("button", { name: "Submit Your Enquiry" }));
    expect(await screen.findByText("Enter your name.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid mobile number with 10 to 15 digits.")).toBeInTheDocument();
    expect(submitEnquiry).not.toHaveBeenCalled();
  });

  it("submits valid enquiries to the configured Firebase service", async () => {
    vi.stubEnv("VITE_ENQUIRY_ENDPOINT", "");
    submitEnquiry.mockResolvedValue(undefined);
    render(<ContactSection />);
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: "Submit Your Enquiry" }));
    await waitFor(() => expect(submitEnquiry).toHaveBeenCalledWith(expect.objectContaining({ name: "A Customer", companyName: "Example Manufacturing", phone: "+91 98765 43210", requiredSpace: "1200" })));
    expect(await screen.findByText("Your enquiry has been sent.")).toBeInTheDocument();
  });

  it("forwards submitted enquiries to VITE_ENQUIRY_ENDPOINT after saving to Firebase", async () => {
    submitEnquiry.mockResolvedValue(undefined);
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    vi.stubEnv("VITE_ENQUIRY_ENDPOINT", "https://script.google.com/macros/s/demo/exec");
    vi.stubGlobal("fetch", fetchMock);

    render(<ContactSection />);
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: "Submit Your Enquiry" }));

    await waitFor(() => expect(submitEnquiry).toHaveBeenCalled());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(
      "https://script.google.com/macros/s/demo/exec",
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining("\"toEmail\":\"sales@sunil-international.com\""),
      }),
    ));
    expect(await screen.findByText("Your enquiry has been sent.")).toBeInTheDocument();
  });

  it("does not show success when the Firebase submission fails", async () => {
    submitEnquiry.mockRejectedValue(new Error("Unavailable"));
    render(<ContactSection />);
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: "Submit Your Enquiry" }));
    expect(await screen.findByText("The enquiry could not be sent. Your details are still in the form; please try again.")).toBeInTheDocument();
    expect(screen.queryByText("Your enquiry has been sent.")).not.toBeInTheDocument();
  });

  it("re-enables the submit button cleanly when the mail webhook rejects after saving to Firebase", async () => {
    submitEnquiry.mockResolvedValue(undefined);
    vi.stubEnv("VITE_ENQUIRY_ENDPOINT", "https://script.google.com/macros/s/demo/exec");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Webhook timeout")));

    render(<ContactSection />);
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: "Submit Your Enquiry" }));

    expect(await screen.findByText("Your enquiry has been saved, though the email notification could not be sent right now.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Submit Your Enquiry" })).not.toBeDisabled();
  });
});

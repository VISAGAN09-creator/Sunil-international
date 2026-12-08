import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "@/App";
import CookieConsent from "@/components/CookieConsent";
import Footer from "@/components/Footer";
import { COOKIE_CONSENT_STORAGE_KEY, readCookieConsent } from "@/lib/cookieConsent";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function clearConsentStorage() {
  Object.defineProperty(window, "sessionStorage", {
    value: createMemoryStorage(),
    configurable: true,
    writable: true,
  });
  Object.defineProperty(window, "localStorage", {
    value: createMemoryStorage(),
    configurable: true,
    writable: true,
  });
  delete document.documentElement.dataset.cookieConsent;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("scrollTo", vi.fn());
  window.scrollTo = vi.fn();
  clearConsentStorage();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  cleanup();
  clearConsentStorage();
});

describe("CookieConsent", () => {
  it("shows the cookie notice after 2 seconds on the main website route", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.queryByRole("region", { name: "Cookie consent notice" })).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByRole("region", { name: "Cookie consent notice" })).toBeInTheDocument();
  });

  it("waits 2 seconds before showing the cookie notice and persists Accept All in sessionStorage", () => {
    render(<CookieConsent />);

    expect(screen.queryByRole("region", { name: "Cookie consent notice" })).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1999);
    });
    expect(screen.queryByRole("region", { name: "Cookie consent notice" })).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole("region", { name: "Cookie consent notice" })).toBeInTheDocument();
    expect(screen.getByText("Your privacy preferences")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Accept All" }));

    expect(screen.queryByRole("region", { name: "Cookie consent notice" })).not.toBeInTheDocument();
    const saved = readCookieConsent();
    expect(saved).toMatchObject({
      necessary: true,
      analytics: true,
      functional: true,
      version: 3,
    });
    expect(document.documentElement.dataset.cookieConsent).toBe("all");
    expect(window.sessionStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)).toBeTruthy();
  });

  it("persists Essential Only choice and hides the banner", () => {
    render(<CookieConsent />);

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    fireEvent.click(screen.getByRole("button", { name: "Essential Only" }));

    expect(screen.queryByRole("region", { name: "Cookie consent notice" })).not.toBeInTheDocument();
    const saved = readCookieConsent();
    expect(saved).toMatchObject({
      necessary: true,
      analytics: false,
      functional: false,
      version: 3,
    });
    expect(document.documentElement.dataset.cookieConsent).toBe("essential");
  });

  it("allows customizing categories in Cookie Settings and re-opening from Footer", () => {
    render(
      <MemoryRouter>
        <Footer />
        <CookieConsent />
      </MemoryRouter>,
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    fireEvent.click(screen.getAllByRole("button", { name: "Cookie Settings" })[1]);

    const dialog = screen.getByRole("dialog", { name: "Cookie Preferences" });
    expect(dialog).toBeInTheDocument();

    const switches = screen.getAllByRole("switch");
    expect(switches).toHaveLength(2);
    expect(switches[0]).toHaveAttribute("aria-checked", "true");
    expect(switches[1]).toHaveAttribute("aria-checked", "true");

    // Disable analytics, keep functional enabled
    fireEvent.click(switches[0]);
    expect(switches[0]).toHaveAttribute("aria-checked", "false");

    fireEvent.click(screen.getByRole("button", { name: "Save Preferences" }));

    expect(screen.queryByRole("dialog", { name: "Cookie Preferences" })).not.toBeInTheDocument();
    expect(readCookieConsent()).toMatchObject({
      necessary: true,
      analytics: false,
      functional: true,
    });
    expect(document.documentElement.dataset.cookieConsent).toBe("custom");

    // Re-open from Footer Cookie Settings button and verify persisted switch state
    fireEvent.click(screen.getByRole("button", { name: "Cookie Settings" }));
    const reopenedSwitches = screen.getAllByRole("switch");
    expect(reopenedSwitches[0]).toHaveAttribute("aria-checked", "false");
    expect(reopenedSwitches[1]).toHaveAttribute("aria-checked", "true");
  });

  it("stays hidden within the same tab session when consent was already chosen", () => {
    window.sessionStorage.setItem(
      COOKIE_CONSENT_STORAGE_KEY,
      JSON.stringify({
        necessary: true,
        analytics: true,
        functional: false,
        updatedAt: "2026-12-08T00:00:00.000Z",
        version: 3,
      }),
    );

    render(<CookieConsent />);

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.queryByRole("region", { name: "Cookie consent notice" })).not.toBeInTheDocument();
    expect(document.documentElement.dataset.cookieConsent).toBe("custom");
  });
});

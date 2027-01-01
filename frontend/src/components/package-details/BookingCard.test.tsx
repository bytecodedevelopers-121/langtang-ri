import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { sampleBookingOptions } from "@/features/bookings/data/sample-booking-options";
import { samplePackages } from "@/features/packages/data/sample-packages";
import { BookingCard } from "./BookingCard";

// jsdom has no screen sizes: this is a phone, where the card stays in view.
beforeEach(() => vi.stubGlobal("matchMedia", () => ({ matches: false })));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const departure = { spotsLeft: 10, endDate: "2099-04-14" };

it("shows the price of the kind of trip and the date that are chosen", () => {
  const { container } = render(
    <BookingCard
      item={{ ...samplePackages[0]!, price: 800 }}
      departures={[
        { ...departure, startDate: "2099-04-10", price: 1200, hasOwnPrice: true },
        { ...departure, startDate: "2099-05-10", price: 800, hasOwnPrice: false },
      ]}
      groupPrices={[{ minPeople: 1, maxPeople: 6, price: 800, offerPrice: 600 }, { minPeople: 7, maxPeople: 10, price: 600, offerPrice: 500 }]}
      options={sampleBookingOptions}
    />,
  );
  const headline = () => container.querySelector("#book > div")!.textContent;
  const total = () => screen.getAllByRole("status").at(-1)!.textContent;

  expect(headline()).toBe("Price per PersonUS$1,200");
  expect(total()).toBe("US$2,400");

  fireEvent.click(screen.getByRole("button", { name: "Private trip" }));
  expect(headline()).toContain("Starts FromUS$500");
  expect(total()).toBe("US$1,200");

  fireEvent.click(screen.getByRole("button", { name: "Group departure" }));
  expect(headline()).toBe("Price per PersonUS$1,200");
  fireEvent.change(screen.getByLabelText("Departure Date"), { target: { value: "2099-05-10" } });
  expect(headline()).toContain("Starts FromUS$500");
});

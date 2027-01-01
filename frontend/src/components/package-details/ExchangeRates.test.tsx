import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { ExchangeRates } from "./ExchangeRates";

afterEach(cleanup);

const euro = { code: "EUR", name: "Euro", rate: 160 };

it("shows the rates, then what the trek costs in each currency", () => {
  render(<ExchangeRates rates={[{ code: "USD", name: "US Dollar", rate: 150 }, euro]} from={1200} />);
  expect(screen.getByText("NPR 160.00")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Trek Cost" }));
  expect(screen.getByText("€1,125")).toBeInTheDocument();
  expect(screen.getByText("US$1,200")).toBeInTheDocument();
  expect(screen.getByText("Per person, from US$1,200")).toBeInTheDocument();
});

it("can't work out the trek cost without the dollar's rate", () => {
  render(<ExchangeRates rates={[euro]} from={1200} />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByText("NPR 160.00")).toBeInTheDocument();
});

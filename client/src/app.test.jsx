import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import Dashboard from "./components/Dashboard.jsx";
import AdminPanel from "./components/AdminPanel.jsx";

const teams = [
  {
    _id: "t1",
    name: "Chennai Super Kings",
    short: "CSK",
    captain: "A",
    headCoach: "B",
    homeGround: "C",
    titles: 5,
    wins: 9,
    losses: 5,
    points: 18,
  },
  {
    _id: "t2",
    name: "Mumbai Indians",
    short: "MI",
    captain: "D",
    headCoach: "E",
    homeGround: "F",
    titles: 5,
    wins: 7,
    losses: 7,
    points: 14,
  },
];
const calls = [];
beforeEach(() => {
  calls.length = 0;
  vi.stubGlobal(
    "WebSocket",
    class {
      close() {}
    },
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url, opt = {}) => {
      calls.push([opt.method || "GET", url, opt.body]);
      const data = url.includes("/teams")
        ? teams
        : url.includes("/subscriptions")
          ? [{ team: "t1", fields: [] }]
          : [];
      return { ok: true, status: 200, json: async () => data };
    }),
  );
});

describe("Dashboard smoke test (no blank page)", () => {
  it("renders greeting, my teams and discover list", async () => {
    render(
      <Dashboard
        user={{ username: "rahul", role: "user" }}
        onLogout={() => {}}
      />,
    );
    await waitFor(() =>
      expect(screen.getByText("Chennai Super Kings")).toBeTruthy(),
    );
    expect(screen.getByText(/Following 1 team/)).toBeTruthy();
    expect(screen.getByText("Discover teams")).toBeTruthy();
    expect(screen.queryByLabelText("Admin panel")).toBeNull();
    cleanup();
  });
  it("admin sees the admin panel", async () => {
    render(
      <Dashboard
        user={{ username: "admin", role: "admin" }}
        onLogout={() => {}}
      />,
    );
    await waitFor(() =>
      expect(screen.getByLabelText("Admin panel")).toBeTruthy(),
    );
    cleanup();
  });
});
describe("AdminPanel", () => {
  it("sends ONLY changed fields in one PATCH (→ one grouped notification)", async () => {
    render(<AdminPanel teams={teams} />);
    fireEvent.change(screen.getByLabelText("Team"), {
      target: { value: "t1" },
    });
    fireEvent.change(screen.getByLabelText("Wins"), {
      target: { value: "10" },
    });
    fireEvent.change(screen.getByLabelText("Points"), {
      target: { value: "20" },
    });
    fireEvent.click(screen.getByText("Push update"));
    await waitFor(() =>
      expect(screen.getByText(/Pushed 2 field/)).toBeTruthy(),
    );
    const patch = calls.find((c) => c[0] === "PATCH");
    expect(patch[1]).toBe("/api/admin/teams/t1");
    expect(JSON.parse(patch[2])).toEqual({ wins: 10, points: 20 });
    cleanup();
  });
  it("refuses when nothing changed", async () => {
    render(<AdminPanel teams={teams} />);
    fireEvent.change(screen.getByLabelText("Team"), {
      target: { value: "t1" },
    });
    fireEvent.click(screen.getByText("Push update"));
    expect(await screen.findByText("Nothing changed.")).toBeTruthy();
    cleanup();
  });
});

import ScoreControls from "./components/ScoreControls.jsx";
describe("ScoreControls", () => {
  it("posts the clicked outcome to the admin endpoint", async () => {
    render(<ScoreControls />);
    fireEvent.click(screen.getByLabelText("Ball 6"));
    await waitFor(() =>
      expect(calls.find((c) => c[1] === "/api/admin/match/ball")).toBeTruthy(),
    );
    expect(
      JSON.parse(calls.find((c) => c[1] === "/api/admin/match/ball")[2]),
    ).toEqual({ outcome: "6" });
    fireEvent.click(screen.getByLabelText("Ball Wicket"));
    await waitFor(() =>
      expect(
        calls.filter((c) => c[1] === "/api/admin/match/ball"),
      ).toHaveLength(2),
    );
    cleanup();
  });
});

import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import Notifications from "./components/Notifications.jsx";
import LiveScore from "./components/LiveScore.jsx";
import { MyTeam } from "./components/TeamCard.jsx";

const n = (o) => ({
  _id: Math.random() + "",
  teamShort: "GT",
  teamName: "Gujarat Titans",
  createdAt: new Date(),
  read: false,
  ...o,
});
const items = [
  n({
    changes: [
      { field: "wins", value: 10 },
      { field: "losses", value: 5 },
    ],
  }),
  n({
    read: true,
    teamShort: "CSK",
    changes: [{ field: "captain", value: "MS Dhoni" }],
  }),
];
describe("Notifications", () => {
  it("shows grouped notification, filters unread, marks all read", () => {
    const onMarkAll = vi.fn();
    render(<Notifications items={items} onMarkAll={onMarkAll} />);
    expect(screen.getAllByTestId("notif")).toHaveLength(2);
    expect(screen.getByText("2 fields updated")).toBeTruthy();
    fireEvent.click(screen.getByText(/^Unread/));
    expect(screen.getAllByTestId("notif")).toHaveLength(1);
    fireEvent.click(screen.getByText("Mark all read"));
    expect(onMarkAll).toHaveBeenCalled();
    cleanup();
  });
});
describe("LiveScore", () => {
  it("renders score, strike marker and balls", () => {
    const match = {
      battingTeam: "RCB",
      bowlingTeam: "CSK",
      runs: 117,
      wickets: 3,
      overs: "12.5",
      totalOvers: 20,
      batters: [
        { name: "Liam Livingstone", runs: 26, balls: 18, onStrike: true },
        { name: "Jitesh Sharma", runs: 9, balls: 3, onStrike: false },
      ],
      bowler: { name: "Khaleel Ahmed", overs: "3.5", runs: 44, wickets: 2 },
      thisOver: ["3", "W", "2", "6", "Wd"],
    };
    render(<LiveScore match={match} live />);
    expect(screen.getByText("117/3", { exact: false })).toBeTruthy();
    expect(screen.getByLabelText("on strike")).toBeTruthy();
    expect(screen.getByText("9.12")).toBeTruthy();
    expect(screen.getByText("W").className).toContain("w");
    cleanup();
  });
});
describe("MyTeam field-level filters", () => {
  const team = {
    _id: "1",
    short: "CSK",
    name: "Chennai",
    titles: 5,
    wins: 9,
    losses: 5,
    points: 18,
    captain: "A",
    headCoach: "B",
    homeGround: "C",
  };
  it("toggling Captain sends only that field; Everything sends []", () => {
    const onFields = vi.fn();
    render(
      <MyTeam
        team={team}
        sub={{ fields: [] }}
        count={0}
        onUnfollow={() => {}}
        onFields={onFields}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Captain" }));
    expect(onFields).toHaveBeenCalledWith("1", ["captain"]);
    fireEvent.click(screen.getByRole("button", { name: "Everything" }));
    expect(onFields).toHaveBeenLastCalledWith("1", []);
    cleanup();
  });
});

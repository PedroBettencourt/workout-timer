import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router";
import Register from "./register";

function History() {
    return <p>History</p>;
}

function setup() {
    render(
        <MemoryRouter initialEntries={[{ pathname: "/register" }]}>
            <Routes>
                <Route path="register" element={<Register />} />
                <Route path="/history" element={<History />} />
            </Routes>
        </MemoryRouter>
    );
};

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

describe("Register", () => {

    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it("renders register page", () => {
        setup();

        expect(screen.getAllByText("Register")[0]).toBeInTheDocument();
    });

    it("register button is disabled when fields are empty", () => {
        setup();

        expect(screen.getByRole("button")).toBeDisabled();
    });

    it("register button is enabled when fields are filled", () => {
        setup();

        fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "testemail" } });
        fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "testpass" } });

        expect(screen.getByRole("button")).toBeEnabled();
    });

    it("username field is optional", () => {
        setup();

        fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "username" } });
        expect(screen.getByRole("button")).toBeDisabled();

        fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "testemail" } });
        fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "testpass" } });
        expect(screen.getByRole("button")).toBeEnabled();
    })

    it("shows error when credentials are invalid", async () => {
        mockFetch.mockResolvedValue({ ok: false, json: async () => ({ errors: ["Invalid credentials"] }) });

        setup();

        fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "test@test.com" } });
        fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "wrongpass" } });
        fireEvent.click(screen.getByRole("button"));

        await waitFor(() => {
            expect(screen.getByRole("alert")).toBeInTheDocument();
            expect(screen.getByText("Invalid credentials")).toBeInTheDocument();
        });
    });

    it("shows generic message when server is unreachable", async () => {
        mockFetch.mockRejectedValue(new Error("Network error"));

        setup();

        fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "test@test.com" } });
        fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "wrongpass" } });
        fireEvent.click(screen.getByRole("button"));

        await waitFor(() => {
            expect(screen.getByRole("alert")).toBeInTheDocument();
            expect(screen.getByText("Could not connect to server")).toBeInTheDocument();
        });
    });

    it("saves token and redirects to history on a successful register", async () => {
        mockFetch.mockResolvedValue({ ok: true, json: async () => ({ token: "test-token" })});

        setup();

        fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "test@test.com" } });
        fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "wrongpass" } });
        fireEvent.click(screen.getByRole("button"));

        await waitFor(() => {
            expect(screen.getByText("History")).toBeInTheDocument();
        });

        expect(localStorage.getItem("token")).toBe("test-token");
    });
});
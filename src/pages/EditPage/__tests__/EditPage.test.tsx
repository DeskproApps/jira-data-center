import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { render } from "../../../../testing";
import { updateIssue } from "../../../services/jira";
import { useIssueDeps } from "../hooks";
import { EditPage } from "../EditPage";
import type { FC } from "react";
import type { IssueFormData } from "../../../services/jira/types";
import type { IssueFormProps } from "../../../components/IssueForm/types";

jest.mock("../hooks");
jest.mock("../../../services/deskpro", () => ({
  setEntityService: jest.fn().mockResolvedValue(undefined),
}));
jest.mock("../../../services/jira", () => ({
  JiraError: class extends Error {},
  updateIssue: jest.fn().mockResolvedValue({}),
}));

let mockSubmitted: Partial<IssueFormData> = {};

jest.mock("../../../components", () => ({
  Edit: (({ onSubmit }) => (
    <button onClick={() => onSubmit({ ...mockValues, ...mockSubmitted }, {} as never, {})}>
      Update
    </button>
  )) satisfies FC<Omit<IssueFormProps, "type">>,
}));

const mockValues = {
  summary: "Printer on fire",
  description: "It is on fire",
  issueTypeId: "10001",
  projectId: "10000",
  reporterUserId: "jsmith",
  assigneeUserId: "",
  labels: [],
  priority: "",
  customFields: {},
  attachments: [],
  parentKey: "",
} satisfies IssueFormData;

const submit = async (changes: Partial<IssueFormData>) => {
  mockSubmitted = changes;
  render(
    <Routes>
      <Route path="/edit/:issueKey" element={<EditPage />} />
      <Route path="/view/:issueKey" element={null} />
    </Routes>,
    { wrappers: { router: "/edit/DKA-1" } },
  );
  await act(async () => {
    fireEvent.click(await screen.findByRole("button", { name: "Update" }));
  });
  return jest.mocked(updateIssue).mock.calls[0][2];
};

describe("EditPage", () => {
  beforeEach(() => {
    jest.mocked(useIssueDeps).mockReturnValue({ isLoading: false, values: mockValues, editMeta: {} });
  });

  afterEach(() => {
    jest.clearAllMocks();
    cleanup();
  });

  test("does not send the reporter when it was left unchanged", async () => {
    const data = await submit({ summary: "Printer still on fire" });

    expect(data).not.toHaveProperty("reporterUserId");
    expect(data).toHaveProperty("summary", "Printer still on fire");
  });

  test("sends the reporter when it was changed", async () => {
    const data = await submit({ reporterUserId: "adoe" });

    expect(data).toHaveProperty("reporterUserId", "adoe");
  });
});

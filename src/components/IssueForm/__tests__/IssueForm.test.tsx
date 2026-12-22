import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { HashRouter } from "react-router-dom";
import { lightTheme, ThemeProvider } from "@deskpro/deskpro-ui";
import { useFormDeps } from "../hooks";
import { IssueForm } from "../IssueForm";
import type { FC } from "react";
import type { FieldHelperProps } from "formik";
import type { IssueFormData } from "../../../services/jira/types";

jest.mock("../hooks");

jest.mock("../../common", () => ({
  ...jest.requireActual("../../common"),
  UserSelect: (({ id, value, helpers }) => (
    <input id={id} value={value} onChange={(e) => helpers.setValue(e.target.value)} />
  )) satisfies FC<{ id: string, value: string, helpers: FieldHelperProps<string> }>,
}));

const issue = {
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

const onSubmit = jest.fn();

const form = (values: IssueFormData) => (
  <ThemeProvider theme={lightTheme}>
    <HashRouter>
      <IssueForm type="update" issueKey="DKA-1" values={values} onSubmit={onSubmit} />
    </HashRouter>
  </ThemeProvider>
);

const update = async () => {
  await act(async () => {
    fireEvent.click(await screen.findByRole("button", { name: "Update" }));
  });
  return onSubmit.mock.calls[0][0];
};

describe("IssueForm", () => {
  beforeEach(() => {
    jest.mocked(useFormDeps).mockReturnValue({
      isLoading: false,
      projects: [],
      labels: [],
      extraLabels: [],
      projectOptions: [],
      users: [],
      userOptions: [],
      labelOptions: [],
      issueTypeOptions: [],
      priorityOptions: [],
      customFields: {},
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    cleanup();
  });

  test("does not send a reporter the user left unchanged", async () => {
    render(form(issue));

    const data = await update();

    expect(data).not.toHaveProperty("reporterUserId");
    expect(data).toHaveProperty("summary", "Printer on fire");
  });

  test("does not send the reporter when the issue reloads with a different one after the form opened", async () => {
    const { rerender } = render(form(issue));
    rerender(form({ ...issue, reporterUserId: "adoe" }));

    const data = await update();

    expect(data).not.toHaveProperty("reporterUserId");
  });

  test("sends the reporter when the user changed it", async () => {
    render(form(issue));

    fireEvent.change(await screen.findByLabelText("Reporter"), { target: { value: "adoe" } });
    const data = await update();

    expect(data).toHaveProperty("reporterUserId", "adoe");
  });
});

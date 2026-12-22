import { get } from "lodash";
import { baseRequest } from "../baseRequest";
import { createIssue } from "../createIssue";
import { updateIssue } from "../updateIssue";
import { mockClient } from "../../../../testing";
import type { SubmitIssueFormData } from "../../../components/IssueForm/types";

jest.mock("../baseRequest");

const formData = {
  summary: "Printer on fire",
  description: "It is on fire",
  issueTypeId: "10001",
  projectId: "10000",
  customFields: {},
  attachments: [],
  parentKey: "",
} satisfies SubmitIssueFormData;

const sentFields = () => get(jest.mocked(baseRequest).mock.calls[0][1], ["data", "fields"]);

describe("issue reporter", () => {
  beforeEach(() => {
    jest.mocked(baseRequest).mockResolvedValue({ id: "1", key: "DKA-1" });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test("createIssue leaves reporter out when none is chosen", async () => {
    await createIssue(mockClient as never, { ...formData, reporterUserId: "" }, {});

    expect(sentFields()).not.toHaveProperty("reporter");
  });

  test("createIssue sends a chosen reporter", async () => {
    await createIssue(mockClient as never, { ...formData, reporterUserId: "jsmith" }, {});

    expect(sentFields()).toHaveProperty("reporter", { name: "jsmith" });
  });

  test("updateIssue leaves reporter out when it is not given", async () => {
    await updateIssue(mockClient as never, "DKA-1", formData, {});

    expect(sentFields()).not.toHaveProperty("reporter");
  });
});

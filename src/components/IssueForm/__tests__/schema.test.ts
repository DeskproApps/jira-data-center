import { schema } from "../utils";

describe("IssueForm schema", () => {
  test("accepts an issue without a reporter", async () => {
    await expect(schema.isValid({
      projectId: "10000",
      issueTypeId: "10001",
      summary: "Printer on fire",
      description: "It is on fire",
      reporterUserId: "",
    })).resolves.toBe(true);
  });
});

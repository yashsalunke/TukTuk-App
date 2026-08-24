import { useEffect, useMemo, useState } from "react";
import { collection, getDocs, getFirestore } from "firebase/firestore";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import * as XLSX from "xlsx";
import { firebaseApp } from "../../services/firebase/firebase";

type Field = { id: string; label: string };
type Poll = { id: string; title?: string; options?: string[] };
type Form = { id: string; title?: string; fields?: Field[] };
type User = { id: string; displayName?: string; email?: string };
type PollResponse = {
  id: string;
  pollId?: string;
  userId?: string;
  option?: string;
};
type FormResponse = {
  id: string;
  formId?: string;
  userId?: string;
  answers?: Record<string, string | boolean>;
};

export function ResponsesAdminPage() {
  const [data, setData] = useState<{
    polls: Poll[];
    forms: Form[];
    users: User[];
    pollResponses: PollResponse[];
    formResponses: FormResponse[];
  }>();
  const [error, setError] = useState<string>();
  useEffect(() => {
    const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
    if (!db) {
      setData({
        polls: [],
        forms: [],
        users: [],
        pollResponses: [],
        formResponses: [],
      });
      return;
    }
    void Promise.all([
      getDocs(collection(db, "polls")),
      getDocs(collection(db, "forms")),
      getDocs(collection(db, "users")),
      getDocs(collection(db, "pollResponses")),
      getDocs(collection(db, "formResponses")),
    ])
      .then(([polls, forms, users, pollResponses, formResponses]) =>
        setData({
          polls: polls.docs.map(
            (item) => ({ id: item.id, ...item.data() }) as Poll,
          ),
          forms: forms.docs.map(
            (item) => ({ id: item.id, ...item.data() }) as Form,
          ),
          users: users.docs.map(
            (item) => ({ id: item.id, ...item.data() }) as User,
          ),
          pollResponses: pollResponses.docs.map(
            (item) => ({ id: item.id, ...item.data() }) as PollResponse,
          ),
          formResponses: formResponses.docs.map(
            (item) => ({ id: item.id, ...item.data() }) as FormResponse,
          ),
        }),
      )
      .catch((caught) =>
        setError(
          caught instanceof Error
            ? caught.message
            : "Unable to load responses.",
        ),
      );
  }, []);
  const userName = useMemo(
    () =>
      new Map(
        data?.users.map((user) => [
          user.id,
          user.displayName || user.email || "Unknown user",
        ]),
      ),
    [data],
  );
  if (!data)
    return (
      <Box sx={{ display: "grid", minHeight: "40vh", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  const responseName = (userId?: string) =>
    userName.get(userId ?? "") ?? "Unknown user";
  function downloadFormResponses(form: Form, responses: FormResponse[]) {
    const rows = responses.map((response) => ({
      Member: responseName(response.userId),
      ...Object.fromEntries(
        (form.fields ?? []).map((field) => [
          field.label,
          String(response.answers?.[field.id] ?? ""),
        ]),
      ),
    }));
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Responses");
    const filename = `${
      (form.title ?? "form")
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/(^-|-$)/g, "")
        .toLowerCase() || "form"
    }-responses.xlsx`;
    XLSX.writeFile(workbook, filename);
  }
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 960, mx: "auto" }}>
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="h4">Responses</Typography>
          <Typography color="text.secondary">
            Poll votes and submitted form answers.
          </Typography>
        </Box>
        {error && (
          <Alert severity="error">Unable to load responses: {error}</Alert>
        )}
        <Typography variant="h6">Poll votes</Typography>
        {data.polls.length ? (
          data.polls.map((poll) => {
            const responses = data.pollResponses.filter(
              (response) => response.pollId === poll.id,
            );
            return (
              <Accordion key={poll.id} defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ width: "100%", mr: 1 }}
                  >
                    <Typography fontWeight={700}>
                      {poll.title ?? "Untitled poll"}
                    </Typography>
                    <Typography color="text.secondary">
                      {responses.length} vote{responses.length === 1 ? "" : "s"}
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Member</TableCell>
                          <TableCell>Vote</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {responses.map((response) => (
                          <TableRow key={response.id}>
                            <TableCell>
                              {responseName(response.userId)}
                            </TableCell>
                            <TableCell>
                              {response.option ?? "No option"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  {!responses.length && (
                    <Typography color="text.secondary">
                      No votes yet.
                    </Typography>
                  )}
                </AccordionDetails>
              </Accordion>
            );
          })
        ) : (
          <Card>
            <CardContent>
              <Typography color="text.secondary">
                No polls created yet.
              </Typography>
            </CardContent>
          </Card>
        )}
        <Typography variant="h6">Form submissions</Typography>
        {data.forms.length ? (
          data.forms.map((form) => {
            const responses = data.formResponses.filter(
              (response) => response.formId === form.id,
            );
            return (
              <Accordion key={form.id}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ width: "100%", mr: 1 }}
                  >
                    <Typography fontWeight={700}>
                      {form.title ?? "Untitled form"}
                    </Typography>
                    <Typography color="text.secondary">
                      {responses.length} response
                      {responses.length === 1 ? "" : "s"}
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails>
                  <Stack spacing={1.5}>
                    <Button
                      variant="outlined"
                      onClick={() => downloadFormResponses(form, responses)}
                      disabled={!responses.length}
                      sx={{ alignSelf: "start" }}
                    >
                      Download Excel
                    </Button>
                    {responses.length > 0 && (
                      <TableContainer sx={{ overflowX: "auto" }}>
                        <Table size="small" sx={{ minWidth: 560 }}>
                          <TableHead>
                            <TableRow>
                              <TableCell>Member</TableCell>
                              {form.fields?.map((field) => (
                                <TableCell key={field.id}>
                                  {field.label}
                                </TableCell>
                              ))}
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {responses.map((response) => (
                              <TableRow key={response.id}>
                                <TableCell sx={{ fontWeight: 700 }}>
                                  {responseName(response.userId)}
                                </TableCell>
                                {form.fields?.map((field) => (
                                  <TableCell key={field.id}>
                                    {String(
                                      response.answers?.[field.id] ?? "-",
                                    )}
                                  </TableCell>
                                ))}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    )}
                    {!responses.length && (
                      <Typography color="text.secondary">
                        No form submissions yet.
                      </Typography>
                    )}
                  </Stack>
                </AccordionDetails>
              </Accordion>
            );
          })
        ) : (
          <Card>
            <CardContent>
              <Typography color="text.secondary">
                No forms created yet.
              </Typography>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Box>
  );
}

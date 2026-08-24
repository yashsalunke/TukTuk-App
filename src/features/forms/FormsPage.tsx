import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useParams } from "react-router-dom";
import type { FormField, TeamForm } from "../../models/Engagement";
import {
  getActiveForms,
  getForm,
  saveFormResponse,
} from "../../services/firebase/engagement";
import { useAuth } from "../auth/AuthProvider";

export function FormsPage() {
  const { formId } = useParams();
  const [forms, setForms] = useState<TeamForm[]>();
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [message, setMessage] = useState<string>();
  const { user } = useAuth();
  useEffect(() => {
    const request = formId
      ? getForm(formId).then((form) => (form ? [form] : []))
      : getActiveForms();
    void request.then(setForms).catch((error) => {
      setForms([]);
      setMessage(
        `Unable to load forms: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    });
  }, [formId]);
  const key = (form: TeamForm, field: FormField) => `${form.id}_${field.id}`;
  const formPath = (form: TeamForm) => `/forms/${form.id}`;
  function renderField(form: TeamForm, field: FormField) {
    const value = values[key(form, field)] ?? "";
    const set = (next: string | boolean) =>
      setValues({ ...values, [key(form, field)]: next });
    if (field.type === "checkbox")
      return (
        <FormControlLabel
          key={field.id}
          label={field.label}
          control={
            <Checkbox
              checked={Boolean(value)}
              onChange={(event) => set(event.target.checked)}
            />
          }
        />
      );
    if (field.type === "radio")
      return (
        <Stack key={field.id}>
          <Typography>
            {field.label}
            {field.required && " *"}
          </Typography>
          <RadioGroup
            value={String(value)}
            onChange={(event) => set(event.target.value)}
          >
            {(field.options ?? []).map((option) => (
              <FormControlLabel
                key={option}
                value={option}
                control={<Radio />}
                label={option}
              />
            ))}
          </RadioGroup>
        </Stack>
      );
    return (
      <TextField
        key={field.id}
        select={field.type === "select"}
        label={field.label}
        type={
          field.type === "date" || field.type === "number" ? field.type : "text"
        }
        multiline={field.type === "textarea"}
        minRows={field.type === "textarea" ? 3 : undefined}
        required={field.required}
        value={String(value)}
        onChange={(event) => set(event.target.value)}
        slotProps={
          field.type === "date" ? { inputLabel: { shrink: true } } : undefined
        }
      >
        {field.type === "select" &&
          (field.options ?? []).map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
      </TextField>
    );
  }
  function share(form: TeamForm) {
    const url = `${window.location.origin}${formPath(form)}`;
    if (navigator.clipboard)
      void navigator.clipboard.writeText(url).then(
        () => setMessage("Share link copied."),
        () => window.prompt("Copy this form link", url),
      );
    else window.prompt("Copy this form link", url);
  }
  async function submit(form: TeamForm) {
    if (!user) {
      setMessage("Sign in to complete this form.");
      return;
    }
    const missing = form.fields.find(
      (field) => field.required && !values[key(form, field)],
    );
    if (missing) {
      setMessage(`Complete the required field: ${missing.label}.`);
      return;
    }
    try {
      await saveFormResponse(
        form.id,
        user.uid,
        Object.fromEntries(
          form.fields.map((field) => [
            field.id,
            values[key(form, field)] ?? "",
          ]),
        ),
      );
      setMessage("Form submitted.");
    } catch (error) {
      setMessage(
        `Unable to submit form: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }
  if (!forms)
    return (
      <Box sx={{ display: "grid", minHeight: "40vh", placeItems: "center" }}>
        <Typography color="text.secondary">Loading form…</Typography>
      </Box>
    );
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 720, mx: "auto" }}>
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="h4">
            {formId ? "Team form" : "Team forms"}
          </Typography>
          <Typography color="text.secondary">
            Complete active forms shared by your team.
          </Typography>
        </Box>
        {message && (
          <Alert severity={message.startsWith("Unable") ? "error" : "info"}>
            {message}
          </Alert>
        )}
        {!user && (
          <Alert severity="info">
            Sign in before submitting. You will return to this form
            automatically.
          </Alert>
        )}
        {!forms.length && (
          <Card>
            <CardContent>
              <Typography fontWeight={700}>
                {formId ? "This form is unavailable" : "No active forms"}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {formId
                  ? "The link may be incorrect or the form has been removed."
                  : "New forms will appear here when an admin publishes them."}
              </Typography>
            </CardContent>
          </Card>
        )}
        {forms.map((form) => (
          <Card key={form.id}>
            <CardContent>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="h6">{form.title}</Typography>
                  {form.description && (
                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                      {form.description}
                    </Typography>
                  )}
                </Box>
                {!formId && (
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                    <Button
                      component={RouterLink}
                      to={formPath(form)}
                      variant="outlined"
                    >
                      Open shareable form
                    </Button>
                    <Button onClick={() => share(form)}>Copy link</Button>
                  </Stack>
                )}
                {form.active ? (
                  <>
                    {form.fields.map((field) => renderField(form, field))}
                    {user ? (
                      <Button
                        variant="contained"
                        onClick={() => void submit(form)}
                      >
                        Submit form
                      </Button>
                    ) : (
                      <Button
                        component={RouterLink}
                        to="/login"
                        state={{ from: formPath(form) }}
                        variant="contained"
                      >
                        Sign in to complete
                      </Button>
                    )}
                  </>
                ) : (
                  <Alert severity="info">
                    This form is no longer accepting responses.
                  </Alert>
                )}
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}

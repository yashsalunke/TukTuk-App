import { useState, type ChangeEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import {
  CricHeroesPdfProvider,
  type ImportPreview,
} from "../../services/cricketData/CricHeroesPdfParser";
import { extractPdfText } from "../../services/pdf/PdfTextExtractor";
import { importConfirmedScorecard } from "../../services/firebase/scorecardImport";

export function PdfImportPage() {
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState<ImportPreview>();
  const [error, setError] = useState<string>();
  const [imported, setImported] = useState<string>();
  const [uploading, setUploading] = useState(false);
  async function select(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    setError(undefined);
    setImported(undefined);
    setFile(selected);
    try {
      setPreview(
        await new CricHeroesPdfProvider().importMatch(
          await extractPdfText(selected),
        ),
      );
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "PDF extraction failed.",
      );
    }
  }
  async function confirm() {
    if (!preview?.scorecard || !file) return;
    setUploading(true);
    try {
      setImported(await importConfirmedScorecard(preview.scorecard, file));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Import failed.");
    } finally {
      setUploading(false);
    }
  }
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 720, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4">Import scorecard PDF</Typography>
        <Typography color="text.secondary">
          Review the parsed values before confirming. The original PDF is stored
          with the completed scorecard.
        </Typography>
        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Button
                component="label"
                variant="contained"
                disabled={uploading}
              >
                Select PDF
                <input
                  hidden
                  type="file"
                  accept="application/pdf"
                  onChange={select}
                />
              </Button>
              {error && <Alert severity="error">{error}</Alert>}
              {imported && (
                <Alert severity="success">
                  Imported and uploaded successfully. Match ID: {imported}
                </Alert>
              )}
              {preview?.scorecard && (
                <>
                  <Alert severity="success">
                    {preview.filename}: {preview.extractedPages} pages parsed.
                  </Alert>
                  <Typography variant="h6">
                    {preview.scorecard.teamA} vs {preview.scorecard.teamB}
                  </Typography>
                  <Typography>{preview.scorecard.result}</Typography>
                  {preview.scorecard.innings.map((innings) => (
                    <Card key={innings.battingTeam} variant="outlined">
                      <CardContent>
                        <Typography fontWeight={700}>
                          {innings.battingTeam} {innings.runs}/{innings.wickets}
                        </Typography>
                        <Typography variant="body2">
                          Batting rows: {innings.batting.length} · Bowling rows:{" "}
                          {innings.bowling.length}
                        </Typography>
                      </CardContent>
                    </Card>
                  ))}
                  <Button
                    variant="contained"
                    color="success"
                    onClick={() => void confirm()}
                    disabled={Boolean(imported) || uploading}
                  >
                    {uploading ? (
                      <>
                        <CircularProgress
                          size={18}
                          color="inherit"
                          sx={{ mr: 1 }}
                        />
                        Uploading…
                      </>
                    ) : (
                      "Confirm, upload and import"
                    )}
                  </Button>
                </>
              )}
              {preview?.warnings.map((warning) => (
                <Alert
                  key={warning.message}
                  severity={warning.severity === "error" ? "error" : "warning"}
                >
                  {warning.message}
                </Alert>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}

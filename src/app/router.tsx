import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "../layouts/AppShell";
import { LoginPage } from "../features/placeholders/Pages";
import { AdminRoute, ProtectedRoute } from "../features/auth/RouteGuards";
import { TeamPage } from "../features/players/TeamPage";
import { PlayerDetailPage } from "../features/players/PlayerDetailPage";
import { TeamAdminPage } from "../features/admin/TeamAdminPage";
import { MatchesPage } from "../features/matches/MatchesPage";
import { MatchDetailPage } from "../features/matches/MatchDetailPage";
import { HomePage } from "../features/dashboard/HomePage";
import { MatchAdminPage } from "../features/admin/MatchAdminPage";
import { SquadAdminPage } from "../features/admin/SquadAdminPage";
import { PdfImportPage } from "../features/imports/PdfImportPage";
import { StatsPage } from "../features/stats/StatsPage";
import { TeamHubPage } from "../features/more/TeamHubPage";
import { AnnouncementAdminPage } from "../features/admin/AnnouncementAdminPage";
import { AdminHubPage } from "../features/admin/AdminHubPage";
import { PlayerAdminPage } from "../features/admin/PlayerAdminPage";
import { RouteErrorPage } from "./RouteErrorPage";
import { PollPage } from "../features/polls/PollPage";
import { EngagementAdminPage } from "../features/admin/EngagementAdminPage";
import { FormsPage } from "../features/forms/FormsPage";
import { PollResultsPage } from "../features/polls/PollResultsPage";
import { AwardsPage } from "../features/awards/AwardsPage";
import { NotificationSettingsPage } from "../features/more/NotificationSettingsPage";
import { ResponsesAdminPage } from "../features/admin/ResponsesAdminPage";
import { MemberRolesAdminPage } from "../features/admin/MemberRolesAdminPage";
export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/matches", element: <MatchesPage /> },
      { path: "/matches/:matchId", element: <MatchDetailPage /> },
      { path: "/stats", element: <StatsPage /> },
      { path: "/team", element: <TeamPage /> },
      { path: "/team/:playerId", element: <PlayerDetailPage /> },
      { path: "/more", element: <TeamHubPage /> },
      { path: "/notifications", element: <NotificationSettingsPage /> },
      { path: "/polls", element: <PollPage /> },
      { path: "/forms", element: <FormsPage /> },
      { path: "/forms/:formId", element: <FormsPage /> },
      { path: "/awards", element: <AwardsPage /> },
      { path: "/poll-results", element: <PollResultsPage /> },
      { path: "/login", element: <LoginPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AdminRoute />,
            children: [
              { path: "/admin", element: <AdminHubPage /> },
              { path: "/admin/settings", element: <TeamAdminPage /> },
              { path: "/admin/players", element: <PlayerAdminPage /> },
              { path: "/admin/members", element: <MemberRolesAdminPage /> },
              { path: "/admin/matches", element: <MatchAdminPage /> },
              {
                path: "/admin/matches/:matchId/squad",
                element: <SquadAdminPage />,
              },
              { path: "/admin/imports", element: <PdfImportPage /> },
              {
                path: "/admin/announcements",
                element: <AnnouncementAdminPage />,
              },
              { path: "/admin/engagement", element: <EngagementAdminPage /> },
              { path: "/admin/responses", element: <ResponsesAdminPage /> },
            ],
          },
        ],
      },
    ],
  },
]);

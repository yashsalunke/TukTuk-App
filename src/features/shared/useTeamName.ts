import { useEffect, useState } from "react";
import {
  getTeamSettings,
  mockTeamSettings,
} from "../../services/firebase/team";

export function useTeamName() {
  const [teamName, setTeamName] = useState(mockTeamSettings.teamName);

  useEffect(() => {
    document.title = teamName;
  }, [teamName]);

  useEffect(() => {
    void getTeamSettings()
      .then((settings) => setTeamName(settings.teamName))
      .catch(() => undefined);
  }, []);
  return teamName;
}
